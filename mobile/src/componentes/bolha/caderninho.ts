import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { paraLike } from "@/lib/like-seguro";
import { PREFIXO_GRATIDAO, textoDaGratidao } from "@/lib/gratidao";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import type { ContextoDaBolha } from "~/lib/bolha/conversa";
import {
  abrirMemoria,
  esquecerPlano,
  mudarMemoria,
  useEstadoDoCaderninho,
  type ExemploDoCaderninho,
} from "~/lib/bolha/guardar-memoria";
import {
  desdeQuando,
  guardarLembrancas,
  MEMORIA_VAZIA,
  somarDias,
  verQuartinho,
  visitar,
  type MemoriaDaBolha,
} from "~/lib/bolha/memoria";
import { ymdLocal } from "~/lib/gestacao";
import { desdeDestaGestacao } from "~/lib/jornada/cartas";
import type { EstadoDaLoja } from "~/lib/jornada/loja";
import { RESPOSTAS_VAZIAS } from "~/lib/plano/respostas";
import {
  CHAVE_DO_QUARTINHO,
  ITEM_POR_ID,
  lerQuartinho,
  QUARTO_INICIAL,
} from "~/lib/quartinho/quarto";
import type { Perfil } from "~/lib/sessao";
import { supabase } from "~/servidor/supabase";

/**
 * O CADERNINHO NAS TELAS (16/12/2026): abre o que a Bolha lembra, recorta o que
 * é DESTA gestação, e traz para ele o que mora noutros lugares — as coisas boas
 * da gratidão (que estão no diário dela, no servidor) e o que há de novo no
 * quartinho. O que a tela recebe entra direto no `ContextoDaBolha`.
 *
 * Bancada: `&bolha=amiga` (um mês de conversa) ou, sem nada, o primeiro dia.
 */

export type LembrarDaBolha = (f: (m: MemoriaDaBolha) => MemoriaDaBolha) => MemoriaDaBolha;

export type Caderninho = {
  /** Já dá para a Bolha abrir a conversa (antes disso ela "está escrevendo"). */
  pronto: boolean;
  /** O que a Bolha sabe, pronto para entrar no contexto. */
  sabe: Pick<ContextoDaBolha, "hoje" | "memoria" | "plano" | "novoNaCasa">;
  /** Muda o caderninho e devolve o recorte novo na hora. */
  lembrar: LembrarDaBolha;
};

/** Quantos dias antes do começo da gestação o caderninho ainda guarda (a data pode ser acertada). */
const FOLGA_DA_DATACAO = 45;

/** As coisas boas do diário dela. `false`: não deu para ler, e ficam as que já estavam. */
async function copiarLembrancas(uid: string, desde: string | null): Promise<boolean> {
  try {
    let busca = supabase
      .from("journal_entries")
      .select("content, created_at")
      .eq("user_id", uid)
      .ilike("content", `${paraLike(PREFIXO_GRATIDAO)}%`);
    if (desde) busca = busca.gte("created_at", `${desde}T00:00:00`);
    const { data, error } = await busca.order("created_at", { ascending: false }).limit(90);
    if (error || !data) return false;
    const lista = (data as { content: string; created_at: string }[]).map((r) => ({
      texto: textoDaGratidao(r.content),
      quando: ymdLocal(new Date(r.created_at)),
    }));
    mudarMemoria((m) => guardarLembrancas(m, lista));
    return true;
  } catch {
    return false;
  }
}

export function useCaderninho(o: {
  /** Só onde a Bolha conversa, e nunca no Modo Cuidado. */
  ligado: boolean;
  uid: string;
  perfil: Perfil;
  loja: EstadoDaLoja;
  hoje: Date;
}): Caderninho {
  const { ligado, uid, loja } = o;
  const estado = useEstadoDoCaderninho();
  const dia = ymdLocal(o.hoje);
  const desde = useMemo(
    () => desdeDestaGestacao(o.perfil, new Date(`${dia}T12:00:00`)),
    [dia, o.perfil],
  );

  useEffect(() => {
    if (ligado) void abrirMemoria(uid, ehBancada() ? exemploDaBancada(dia) : undefined);
  }, [ligado, uid, dia]);

  const aberto = ligado && estado.pronto && estado.uid === uid;

  /* O que é de uma gestação anterior sai do aparelho, e não só da conversa. */
  const { plano } = estado;
  const completoEm = plano?.completoEm?.slice(0, 10);
  useEffect(() => {
    if (!aberto || !desde) return;
    const limite = somarDias(desde, -FOLGA_DA_DATACAO);
    mudarMemoria((m) => desdeQuando(m, limite));
    if (completoEm && completoEm < limite) void esquecerPlano();
  }, [aberto, desde, completoEm]);

  /* Uma vez por dia. */
  const copiadas = useRef("");
  useEffect(() => {
    const marca = `${uid}:${dia}:${desde}`;
    if (!aberto || ehBancada() || copiadas.current === marca) return;
    copiadas.current = marca;
    void copiarLembrancas(uid, desde).then((ok) => {
      if (!ok && copiadas.current === marca) copiadas.current = "";
    });
  }, [aberto, uid, desde, dia]);

  /* A novidade do quartinho: só com a jornada já conferida com a nuvem (num
     aparelho novo, tudo o que chega dela pareceria comprado agora). */
  const daNuvem = loja.pronto && (loja.nuvem === "ok" || loja.bancada);
  const guardado = loja.blob[CHAVE_DO_QUARTINHO];
  /* Os de boas-vindas vieram com a casa: não são novidade dela. */
  const postos = useMemo(
    () => lerQuartinho(guardado).postos.filter((id) => !QUARTO_INICIAL.postos.includes(id)),
    [guardado],
  );
  useEffect(() => {
    if (aberto && daNuvem) mudarMemoria((m) => verQuartinho(m, postos, dia));
  }, [aberto, daNuvem, postos, dia]);

  const recortar = useCallback(
    (m: MemoriaDaBolha) => desdeQuando(visitar(m, dia), desde),
    [dia, desde],
  );
  const lembrar = useCallback<LembrarDaBolha>((f) => recortar(mudarMemoria(f)), [recortar]);

  const memoria = useMemo(
    () => (aberto ? recortar(estado.memoria) : null),
    [aberto, recortar, estado.memoria],
  );
  const novo = memoria?.itens?.novo?.id;
  const item = postos.find((p) => p === novo);
  const nome = item ? ITEM_POR_ID[item].nome : null;
  /* O plano de uma gestação que não seguiu não fala nesta. */
  const planoVale = aberto && plano && (!desde || !completoEm || completoEm >= desde);

  const sabe = useMemo(
    () => ({
      hoje: dia,
      memoria,
      plano: planoVale ? plano : null,
      novoNaCasa: nome ? nome.charAt(0).toLocaleLowerCase("pt-BR") + nome.slice(1) : null,
    }),
    [dia, memoria, planoVale, plano, nome],
  );
  return { pronto: aberto && loja.pronto, sabe, lembrar };
}

/**
 * O que ela ACABOU de fazer, para a Bolha comentar antes de seguir: o que está
 * feito agora e não estava no desenho anterior, no mesmo dia. O dia que chega
 * do aparelho (ou da nuvem) na abertura não é "acabou de fazer".
 */
export function useAcabouDeFazer<T extends string>(
  D: number,
  pronto: boolean,
  feitos: readonly T[],
): { chave: string; recem: readonly T[] } {
  const chave = `${D}:${feitos.join(",")}`;
  /* O padrão do React para "guardar o que veio antes": o estado se ajusta no
     próprio desenho, sem efeito. */
  const [marca, setMarca] = useState<{ chave: string; pronto: boolean; recem: readonly T[] }>({
    chave,
    pronto,
    recem: [],
  });
  if (marca.chave !== chave || marca.pronto !== pronto) {
    const [diaAntes, antes = ""] = marca.chave.split(":");
    const ja = diaAntes === String(D) ? antes.split(",") : [];
    const recem = marca.pronto && pronto ? feitos.filter((p) => !ja.includes(p)) : [];
    setMarca({ chave, pronto, recem });
  }
  const vale = marca.chave === chave && marca.pronto === pronto;
  return { chave, recem: vale ? marca.recem : NADA };
}

const NADA: readonly never[] = [];

/* ── A bancada ────────────────────────────────────────────────────────── */

/** Um mês de conversa, no MESMO formato que o aparelho guarda. */
export function exemploDaBancada(hoje: string): ExemploDoCaderninho {
  if (parametroDaBancada("bolha") !== "amiga") return { memoria: MEMORIA_VAZIA, plano: null };
  const ha = (n: number) => somarDias(hoje, -n);
  const visitas = Array.from({ length: 30 }, (_, i) => ha(30 - i));
  const humores = ["Bem", "Cansada", "Ótima", "Normal", "Cansada"];
  return {
    memoria: {
      ...MEMORIA_VAZIA,
      visitas,
      humores: Object.fromEntries(
        visitas.map((d, i) => [d, i === 29 ? "Cansada" : humores[i % humores.length]!]),
      ),
      respostas: {
        musica: { valor: "Aquarela", quando: ha(20) },
        "quem-faz-rir": { valor: "Minha irmã", quando: ha(12) },
        lugar: { valor: "mar", quando: ha(6) },
      },
      gostos: [1, 3, 5, 8].map((n) => ({
        d: "meditation",
        f: "noite" as const,
        ok: true,
        q: ha(n),
      })),
      lembrancas: [
        { texto: "Minha mãe trouxe bolo de fubá", quando: ha(16) },
        { texto: "Caminhei na praça com a minha irmã", quando: ha(30) },
      ],
    },
    plano: {
      ...RESPOSTAS_VAZIAS,
      primeira: true,
      sentir: "animada",
      preocupacoes: ["tempo"],
      pilares: ["calma", "vinculo"],
      completoEm: `${ha(30)}T12:00:00.000Z`,
    },
  };
}
