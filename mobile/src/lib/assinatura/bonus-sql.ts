import { PLANOS_DO_PRESENTE, PRESENTE_DO_PLANO } from "~/lib/assinatura/bonus";
import { NOME_DO_PLANO, PRODUTOS } from "~/lib/assinatura/plano";
import { nomeDoPlano } from "~/lib/assinatura/precos";

/**
 * O SQL do presente de quem assina, escrito a partir da régua do app
 * (`bonus.ts`). Grava-se com `bun scripts/gerar-bonus-sql.ts` e se confere em
 * `bonus-sql.test.ts`.
 *
 * Idempotente, como o dos pacotes. Não depende dele: tem as tabelas dele, e das
 * do site só usa a `sementinhas_ledger`, com linhas novas.
 */
export function sqlDoPresente(): string {
  const linhas = PLANOS_DO_PRESENTE.map(
    (p) =>
      `  ('${PRODUTOS[p]}', ${PRESENTE_DO_PLANO[p]}, 'Presente do ${NOME_DO_PLANO} (${nomeDoPlano(p).toLowerCase()})')`,
  ).join(",\n");
  return `-- ════════════════════════════════════════════════════════════════════════
-- AS SEMENTINHAS DE PRESENTE DE QUEM ASSINA (app Mãe Esperta) — GERADO, não
-- edite à mão. Fonte: mobile/src/lib/assinatura/bonus.ts
-- Gerar: cd mobile && bun scripts/gerar-bonus-sql.ts
--
-- Idempotente: pode rodar de novo. Quem chama estas funções é só a função
-- \`sementinhas\` (mobile/supabase/functions/sementinhas), depois de conferir a
-- assinatura da Apple. O app não as alcança.
-- ════════════════════════════════════════════════════════════════════════

-- Quanto vale o presente de cada plano.
CREATE TABLE IF NOT EXISTS public.presentes_do_plus (
  produto     text    PRIMARY KEY,
  sementinhas integer NOT NULL CHECK (sementinhas > 0),
  texto       text    NOT NULL
);

INSERT INTO public.presentes_do_plus (produto, sementinhas, texto) VALUES
${linhas}
ON CONFLICT (produto) DO UPDATE
  SET sementinhas = EXCLUDED.sementinhas, texto = EXCLUDED.texto;

-- Uma linha por pagamento que rendeu presente. \`original\` é o número da
-- assinatura na Apple: o mesmo em todas as renovações e trocas de plano. Apagar
-- a conta tira o vínculo e deixa a linha, para a mesma assinatura não render
-- de novo numa conta nova.
CREATE TABLE IF NOT EXISTS public.presentes_recebidos (
  transacao    text        PRIMARY KEY,
  original     text        NOT NULL,
  user_id      uuid        REFERENCES auth.users ON DELETE SET NULL,
  produto      text,
  sementinhas  integer     NOT NULL DEFAULT 0,
  ambiente     text,
  comprada_em  timestamptz,
  creditada_em timestamptz,
  devolvida_em timestamptz,
  debitadas    integer     NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS presentes_recebidos_user
  ON public.presentes_recebidos (user_id);
CREATE INDEX IF NOT EXISTS presentes_recebidos_original
  ON public.presentes_recebidos (original);

ALTER TABLE public.presentes_do_plus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presentes_recebidos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.presentes_do_plus FROM anon, authenticated;
REVOKE ALL ON public.presentes_recebidos FROM anon, authenticated;
GRANT ALL ON public.presentes_do_plus TO service_role;
GRANT ALL ON public.presentes_recebidos TO service_role;

-- Põe na conta o que FALTA do presente do plano: o valor dele menos o que esta
-- conta, ou esta assinatura, já recebeu e guardou. A primeira cobrança rende o
-- presente inteiro; a renovação, nada; a troca de plano, a diferença.
CREATE OR REPLACE FUNCTION public.creditar_presente_do_plus(
  p_transacao text, p_original text, p_user uuid, p_produto text,
  p_ambiente text, p_comprada_em timestamptz
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_presente public.presentes_do_plus%ROWTYPE;
  v_linha    public.presentes_recebidos%ROWTYPE;
  v_ja       integer;
  v_falta    integer;
BEGIN
  IF COALESCE(p_transacao, '') = '' OR COALESCE(p_original, '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'compra');
  END IF;

  -- A assinatura trava primeiro: o app e o aviso da Apple podem chegar juntos.
  PERFORM pg_advisory_xact_lock(hashtext('presente:' || p_original));
  SELECT * INTO v_linha FROM public.presentes_recebidos WHERE transacao = p_transacao;
  IF v_linha.devolvida_em IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'devolvida');
  END IF;
  IF v_linha.creditada_em IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'novo', false, 'sementinhas', v_linha.sementinhas);
  END IF;

  SELECT * INTO v_presente FROM public.presentes_do_plus WHERE produto = p_produto;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'produto');
  END IF;
  IF p_user IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user) THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'sem_conta');
  END IF;

  -- A mesma trava da compra de um item: o saldo dela muda uma vez de cada vez.
  PERFORM pg_advisory_xact_lock(hashtext(p_user::text));
  SELECT COALESCE(SUM(sementinhas - debitadas), 0) INTO v_ja
    FROM public.presentes_recebidos
   WHERE user_id = p_user OR original = p_original;
  v_falta := GREATEST(0, v_presente.sementinhas - v_ja);
  IF v_falta = 0 THEN
    RETURN jsonb_build_object('ok', true, 'novo', false, 'sementinhas', 0);
  END IF;

  INSERT INTO public.presentes_recebidos
    (transacao, original, user_id, produto, sementinhas, ambiente, comprada_em, creditada_em)
  VALUES
    (p_transacao, p_original, p_user, p_produto, v_falta, p_ambiente, p_comprada_em, now());

  INSERT INTO public.sementinhas_ledger (user_id, amount, reason, dedupe_key)
  VALUES (p_user, v_falta, v_presente.texto, 'presente:' || p_transacao)
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'novo', true, 'sementinhas', v_falta);
END;
$$;

-- A Apple devolveu o dinheiro daquele pagamento: o presente dele sai, e o saldo
-- nunca fica negativo (o que ela já gastou fica com ela, e conta como recebido).
CREATE OR REPLACE FUNCTION public.devolver_presente_do_plus(p_transacao text, p_original text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_linha public.presentes_recebidos%ROWTYPE;
  v_tira  integer := 0;
BEGIN
  IF COALESCE(p_transacao, '') = '' OR COALESCE(p_original, '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'compra');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('presente:' || p_original));
  INSERT INTO public.presentes_recebidos (transacao, original) VALUES (p_transacao, p_original)
  ON CONFLICT (transacao) DO NOTHING;
  SELECT * INTO v_linha FROM public.presentes_recebidos WHERE transacao = p_transacao;
  IF v_linha.devolvida_em IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'novo', false);
  END IF;

  IF v_linha.creditada_em IS NOT NULL AND v_linha.user_id IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext(v_linha.user_id::text));
    SELECT LEAST(v_linha.sementinhas, GREATEST(0, COALESCE(SUM(amount), 0)))
      INTO v_tira
      FROM public.sementinhas_ledger WHERE user_id = v_linha.user_id;
    IF v_tira > 0 THEN
      INSERT INTO public.sementinhas_ledger (user_id, amount, reason, dedupe_key)
      VALUES (v_linha.user_id, -v_tira, 'Compra devolvida pela Apple', NULL);
    END IF;
  END IF;

  UPDATE public.presentes_recebidos
     SET devolvida_em = now(), debitadas = v_tira
   WHERE transacao = p_transacao;
  RETURN jsonb_build_object('ok', true, 'novo', true, 'debitadas', v_tira);
END;
$$;

-- A Apple desfez a devolução: volta o que tinha saído.
CREATE OR REPLACE FUNCTION public.refazer_presente_do_plus(p_transacao text, p_original text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_linha public.presentes_recebidos%ROWTYPE;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('presente:' || COALESCE(p_original, '')));
  SELECT * INTO v_linha FROM public.presentes_recebidos WHERE transacao = p_transacao;
  IF v_linha.devolvida_em IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'novo', false);
  END IF;
  IF v_linha.debitadas > 0 AND v_linha.user_id IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext(v_linha.user_id::text));
    INSERT INTO public.sementinhas_ledger (user_id, amount, reason, dedupe_key)
    VALUES (v_linha.user_id, v_linha.debitadas, 'Compra confirmada pela Apple', NULL);
  END IF;
  UPDATE public.presentes_recebidos
     SET devolvida_em = NULL, debitadas = 0
   WHERE transacao = p_transacao;
  RETURN jsonb_build_object('ok', true, 'novo', true);
END;
$$;

REVOKE ALL ON FUNCTION public.creditar_presente_do_plus(text, text, uuid, text, text, timestamptz)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.devolver_presente_do_plus(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.refazer_presente_do_plus(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.creditar_presente_do_plus(text, text, uuid, text, text, timestamptz)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.devolver_presente_do_plus(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.refazer_presente_do_plus(text, text) TO service_role;

NOTIFY pgrst, 'reload schema';
`;
}
