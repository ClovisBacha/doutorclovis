import { PACOTES } from "~/lib/sementinhas/pacotes";

/**
 * O SQL dos pacotes de sementinhas, escrito a partir da régua do app
 * (`pacotes.ts`): quantas sementinhas cada produto da App Store vale mora num
 * lugar só. Grava-se com `bun scripts/gerar-pacotes-sql.ts` e se confere em
 * `pacotes-sql.test.ts`.
 *
 * Idempotente: rodar de novo é seguro. Só cria coisa nova; das tabelas do site,
 * usa a `sementinhas_ledger`, com linhas novas e nada mudado.
 */
export function sqlDosPacotes(): string {
  const linhas = PACOTES.map(
    (p) => `  ('${p.produto}', ${p.sementinhas}, '${p.nome} de sementinhas')`,
  ).join(",\n");
  return `-- ════════════════════════════════════════════════════════════════════════
-- PACOTES DE SEMENTINHAS (app Mãe Esperta) — GERADO, não edite à mão.
-- Fonte: mobile/src/lib/sementinhas/pacotes.ts
-- Gerar: cd mobile && bun scripts/gerar-pacotes-sql.ts
--
-- Idempotente: pode rodar de novo. Quem chama estas funções é só a função
-- \`sementinhas\` (mobile/supabase/functions/sementinhas), depois de conferir a
-- assinatura da Apple. O app não as alcança.
-- ════════════════════════════════════════════════════════════════════════

-- Quanto vale cada produto da App Store. (Um pacote antigo não se apaga: quem o
-- comprou ontem ainda pode estar esperando a entrega.)
CREATE TABLE IF NOT EXISTS public.pacotes_de_sementinhas (
  produto     text    PRIMARY KEY,
  sementinhas integer NOT NULL CHECK (sementinhas > 0),
  texto       text    NOT NULL
);

INSERT INTO public.pacotes_de_sementinhas (produto, sementinhas, texto) VALUES
${linhas}
ON CONFLICT (produto) DO UPDATE
  SET sementinhas = EXCLUDED.sementinhas, texto = EXCLUDED.texto;

-- Uma linha por compra, pelo número que a Apple dá. É ela que impede creditar
-- duas vezes. Apagar a conta tira o vínculo (user_id vira NULL) e deixa a linha:
-- sem isso, o mesmo recibo valeria de novo numa conta nova.
CREATE TABLE IF NOT EXISTS public.compras_de_sementinhas (
  transacao    text        PRIMARY KEY,
  user_id      uuid        REFERENCES auth.users ON DELETE SET NULL,
  produto      text,
  quantidade   integer,
  sementinhas  integer     NOT NULL DEFAULT 0,
  ambiente     text,
  comprada_em  timestamptz,
  creditada_em timestamptz,
  devolvida_em timestamptz,
  debitadas    integer     NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS compras_de_sementinhas_user
  ON public.compras_de_sementinhas (user_id);

ALTER TABLE public.pacotes_de_sementinhas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compras_de_sementinhas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pacotes_de_sementinhas FROM anon, authenticated;
REVOKE ALL ON public.compras_de_sementinhas FROM anon, authenticated;
GRANT ALL ON public.pacotes_de_sementinhas TO service_role;
GRANT ALL ON public.compras_de_sementinhas TO service_role;

-- Põe um pacote na conta. O mesmo número de compra credita uma vez só.
CREATE OR REPLACE FUNCTION public.creditar_sementinhas_compradas(
  p_transacao text, p_user uuid, p_produto text, p_quantidade integer,
  p_ambiente text, p_comprada_em timestamptz
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_pacote  public.pacotes_de_sementinhas%ROWTYPE;
  v_compra  public.compras_de_sementinhas%ROWTYPE;
  v_quantos integer := LEAST(10, GREATEST(1, COALESCE(p_quantidade, 1)));
  v_total   integer;
BEGIN
  IF COALESCE(p_transacao, '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'compra');
  END IF;

  -- O número da compra trava primeiro: duas entregas juntas esperam a vez.
  PERFORM pg_advisory_xact_lock(hashtext('compra:' || p_transacao));
  SELECT * INTO v_compra FROM public.compras_de_sementinhas WHERE transacao = p_transacao;
  IF v_compra.devolvida_em IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'devolvida');
  END IF;
  IF v_compra.creditada_em IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'novo', false, 'sementinhas', v_compra.sementinhas);
  END IF;

  SELECT * INTO v_pacote FROM public.pacotes_de_sementinhas WHERE produto = p_produto;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'produto');
  END IF;
  IF p_user IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user) THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'sem_conta');
  END IF;

  -- A mesma trava da compra de um item: o saldo dela muda uma vez de cada vez.
  PERFORM pg_advisory_xact_lock(hashtext(p_user::text));
  v_total := v_pacote.sementinhas * v_quantos;

  INSERT INTO public.compras_de_sementinhas AS c
    (transacao, user_id, produto, quantidade, sementinhas, ambiente, comprada_em, creditada_em)
  VALUES
    (p_transacao, p_user, p_produto, v_quantos, v_total, p_ambiente, p_comprada_em, now())
  ON CONFLICT (transacao) DO UPDATE SET
    user_id = EXCLUDED.user_id, produto = EXCLUDED.produto, quantidade = EXCLUDED.quantidade,
    sementinhas = EXCLUDED.sementinhas, ambiente = EXCLUDED.ambiente,
    comprada_em = EXCLUDED.comprada_em, creditada_em = EXCLUDED.creditada_em;

  INSERT INTO public.sementinhas_ledger (user_id, amount, reason, dedupe_key)
  VALUES (p_user, v_total, v_pacote.texto, 'compra:' || p_transacao)
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'novo', true, 'sementinhas', v_total);
END;
$$;

-- A Apple devolveu o dinheiro: as sementinhas saem, e o saldo nunca fica
-- negativo (o que ela já gastou fica com ela). Se a devolução chega antes da
-- entrega, a compra fica marcada e não é mais creditada.
CREATE OR REPLACE FUNCTION public.devolver_sementinhas_compradas(p_transacao text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_compra public.compras_de_sementinhas%ROWTYPE;
  v_tira   integer := 0;
BEGIN
  IF COALESCE(p_transacao, '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'compra');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('compra:' || p_transacao));
  INSERT INTO public.compras_de_sementinhas (transacao) VALUES (p_transacao)
  ON CONFLICT (transacao) DO NOTHING;
  SELECT * INTO v_compra FROM public.compras_de_sementinhas WHERE transacao = p_transacao;
  IF v_compra.devolvida_em IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'novo', false);
  END IF;

  IF v_compra.creditada_em IS NOT NULL AND v_compra.user_id IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext(v_compra.user_id::text));
    SELECT LEAST(v_compra.sementinhas, GREATEST(0, COALESCE(SUM(amount), 0)))
      INTO v_tira
      FROM public.sementinhas_ledger WHERE user_id = v_compra.user_id;
    IF v_tira > 0 THEN
      INSERT INTO public.sementinhas_ledger (user_id, amount, reason, dedupe_key)
      VALUES (v_compra.user_id, -v_tira, 'Compra devolvida pela Apple', NULL);
    END IF;
  END IF;

  UPDATE public.compras_de_sementinhas
     SET devolvida_em = now(), debitadas = v_tira
   WHERE transacao = p_transacao;
  RETURN jsonb_build_object('ok', true, 'novo', true, 'debitadas', v_tira);
END;
$$;

-- A Apple desfez a devolução: volta o que tinha saído.
CREATE OR REPLACE FUNCTION public.refazer_sementinhas_compradas(p_transacao text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_compra public.compras_de_sementinhas%ROWTYPE;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('compra:' || COALESCE(p_transacao, '')));
  SELECT * INTO v_compra FROM public.compras_de_sementinhas WHERE transacao = p_transacao;
  IF v_compra.devolvida_em IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'novo', false);
  END IF;
  IF v_compra.debitadas > 0 AND v_compra.user_id IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext(v_compra.user_id::text));
    INSERT INTO public.sementinhas_ledger (user_id, amount, reason, dedupe_key)
    VALUES (v_compra.user_id, v_compra.debitadas, 'Compra confirmada pela Apple', NULL);
  END IF;
  UPDATE public.compras_de_sementinhas
     SET devolvida_em = NULL, debitadas = 0
   WHERE transacao = p_transacao;
  RETURN jsonb_build_object('ok', true, 'novo', true);
END;
$$;

REVOKE ALL ON FUNCTION public.creditar_sementinhas_compradas(text, uuid, text, integer, text, timestamptz)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.devolver_sementinhas_compradas(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.refazer_sementinhas_compradas(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.creditar_sementinhas_compradas(text, uuid, text, integer, text, timestamptz)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.devolver_sementinhas_compradas(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.refazer_sementinhas_compradas(text) TO service_role;

NOTIFY pgrst, 'reload schema';
`;
}
