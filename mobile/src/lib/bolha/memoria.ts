/**
 * O CADERNINHO DA BOLHA (16/12/2026) — o que ela lembra da mãe.
 *
 * O dono: "como que a gente vai programar o bebê bolha para estar sempre ali
 * interagindo todos os dias de uma maneira personalizada, de uma maneira que
 * nunca pareça igual?". Até aqui a Bolha lia o momento e não lembrava de nada:
 * em 189 dias simulados eram sete aberturas, e a mesma voltava a cada três
 * dias. Agora ela guarda:
 *
 * - o humor de cada dia ("ontem você estava cansada");
 * - o que já disse, para a frase usada descansar antes de voltar;
 * - o que ela contou (`perguntas.ts`), para voltar ao assunto;
 * - o que ela aceita e recusa a cada hora, para oferecer melhor;
 * - as coisas boas que ela guardou na gratidão, e o que há de novo no quartinho.
 *
 * ⚠️ FICA SÓ NO APARELHO (`dc-bolha:<uid>`, apagado ao sair da conta): nunca
 * vai para o servidor, e a tela "O que a Bolha sabe de você" mostra e apaga.
 * A Privacidade diz isto com estas palavras; mudou o que se guarda aqui, muda
 * lá (`memoria.test.ts` cobra).
 *
 * ⚠️ É DESTA GESTAÇÃO (`desdeQuando`): o que ela contou numa gestação que não
 * seguiu nunca volta na seguinte. O Modo Cuidado não usa nada disto.
 *
 * Puro, sem react-native: o aparelho é `guardar-memoria.ts`.
 */

import type { Faixa } from "~/lib/bolha/conversa";

/** Uma frase dita: em que lugar da conversa, e qual. */
export type Dita = { lugar: string; id: string; assunto?: string };

export type Lembranca = { texto: string; quando: string };

export type Gosto = { d: string; f: Faixa; ok: boolean; q: string };

export type MemoriaDaBolha = {
  v: 1;
  /** Os dias em que ela abriu a conversa (aaaa-mm-dd), do mais velho ao mais novo. */
  visitas: string[];
  humores: Record<string, string>;
  /** Frase → o último dia em que foi dita. */
  ditas: Record<string, string>;
  /** Assunto → o último dia em que veio à conversa. */
  assuntos: Record<string, string>;
  /** O que já foi escolhido hoje (a mesma fala o dia todo). */
  hoje: { dia: string; lugares: Record<string, string>; assuntos: string[] };
  respostas: Record<string, { valor: string; quando: string }>;
  /** Pergunta → o dia em que ela pulou. */
  puladas: Record<string, string>;
  gostos: Gosto[];
  /** As coisas boas da gratidão, copiadas para o aparelho (as mais novas primeiro). */
  lembrancas: Lembranca[];
  /** Os itens do quartinho que a Bolha já viu, e os que chegaram depois. */
  itens: { vistos: string[]; novo: { id: string; quando: string } | null } | null;
  /** Ela apagou tudo neste dia: as coisas boas de antes não são copiadas de novo. */
  apagouEm: string | null;
};

export const MEMORIA_VAZIA: MemoriaDaBolha = {
  v: 1,
  visitas: [],
  humores: {},
  ditas: {},
  assuntos: {},
  hoje: { dia: "", lugares: {}, assuntos: [] },
  respostas: {},
  puladas: {},
  gostos: [],
  lembrancas: [],
  itens: null,
  apagouEm: null,
};

/* Os limites: o caderninho não cresce para sempre. */
const DIAS_DE_HUMOR = 120;
const DIAS_DE_FRASE = 200;
const MAXIMO_DE_VISITAS = 120;
const MAXIMO_DE_GOSTOS = 120;
const MAXIMO_DE_LEMBRANCAS = 60;
/** A lembrança cabe no balão: a longa fica só no diário. */
export const MAIOR_LEMBRANCA = 90;

/* ── Datas civis ("aaaa-mm-dd"), sem fuso ───────────────────────────────── */

const DIA_MS = 86_400_000;
const ehDia = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const emMs = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

/** Quantos dias de `antes` até `depois` (as duas em aaaa-mm-dd). */
export function diasDesde(antes: string, depois: string): number {
  return Math.round((emMs(depois) - emMs(antes)) / DIA_MS);
}

export function somarDias(dia: string, n: number): string {
  return new Date(emMs(dia) + n * DIA_MS).toISOString().slice(0, 10);
}

/* ── Ler ───────────────────────────────────────────────────────────────── */

const objeto = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

function diasPorChave(v: unknown): Record<string, string> {
  const fora: Record<string, string> = {};
  for (const [k, d] of Object.entries(objeto(v))) if (ehDia(d)) fora[k] = d;
  return fora;
}

const FAIXAS: readonly string[] = ["madrugada", "manha", "tarde", "noite"];

/** Lê o guardado, tolerante: o que não reconhece fica de fora, e nada derruba a conversa. */
export function lerMemoria(bruto: unknown): MemoriaDaBolha {
  const o = objeto(bruto);
  const hoje = objeto(o.hoje);
  const humores: Record<string, string> = {};
  for (const [d, h] of Object.entries(objeto(o.humores)))
    if (ehDia(d) && typeof h === "string") humores[d] = h;
  const respostas: MemoriaDaBolha["respostas"] = {};
  for (const [id, r] of Object.entries(objeto(o.respostas))) {
    const x = objeto(r);
    if (typeof x.valor === "string" && x.valor && ehDia(x.quando))
      respostas[id] = { valor: x.valor, quando: x.quando };
  }
  const lugares: Record<string, string> = {};
  for (const [k, id] of Object.entries(objeto(hoje.lugares)))
    if (typeof id === "string") lugares[k] = id;
  const itens = objeto(o.itens);
  const novo = objeto(itens.novo);
  return {
    v: 1,
    visitas: Array.isArray(o.visitas) ? o.visitas.filter(ehDia) : [],
    humores,
    ditas: diasPorChave(o.ditas),
    assuntos: diasPorChave(o.assuntos),
    hoje: {
      dia: ehDia(hoje.dia) ? hoje.dia : "",
      lugares,
      assuntos: Array.isArray(hoje.assuntos)
        ? hoje.assuntos.filter((x): x is string => typeof x === "string")
        : [],
    },
    respostas,
    puladas: diasPorChave(o.puladas),
    gostos: Array.isArray(o.gostos)
      ? o.gostos.flatMap((g): Gosto[] => {
          const x = objeto(g);
          return typeof x.d === "string" &&
            typeof x.f === "string" &&
            FAIXAS.includes(x.f) &&
            typeof x.ok === "boolean" &&
            ehDia(x.q)
            ? [{ d: x.d, f: x.f as Faixa, ok: x.ok, q: x.q }]
            : [];
        })
      : [],
    lembrancas: Array.isArray(o.lembrancas)
      ? o.lembrancas.flatMap((l): Lembranca[] => {
          const x = objeto(l);
          return typeof x.texto === "string" && ehDia(x.quando)
            ? [{ texto: x.texto, quando: x.quando }]
            : [];
        })
      : [],
    itens: Array.isArray(itens.vistos)
      ? {
          vistos: itens.vistos.filter((x): x is string => typeof x === "string"),
          novo:
            typeof novo.id === "string" && ehDia(novo.quando)
              ? { id: novo.id, quando: novo.quando }
              : null,
        }
      : null,
    apagouEm: ehDia(o.apagouEm) ? o.apagouEm : null,
  };
}

/* ── Lembrar (cada função devolve um caderninho novo, ou o mesmo se nada mudou) ── */

/** Ela abriu a conversa hoje. Vira o dia do caderninho e apaga o que envelheceu. */
export function visitar(m: MemoriaDaBolha, dia: string): MemoriaDaBolha {
  if (m.hoje.dia === dia && m.visitas.at(-1) === dia) return m;
  const novo = (d: string, limite: number) => diasDesde(d, dia) <= limite;
  const recentes = (r: Record<string, string>, limite: number) =>
    Object.fromEntries(Object.entries(r).filter(([, d]) => novo(d, limite)));
  return {
    ...m,
    visitas: [...m.visitas.filter((d) => d !== dia), dia].slice(-MAXIMO_DE_VISITAS),
    humores: Object.fromEntries(Object.entries(m.humores).filter(([d]) => novo(d, DIAS_DE_HUMOR))),
    ditas: recentes(m.ditas, DIAS_DE_FRASE),
    assuntos: recentes(m.assuntos, DIAS_DE_FRASE),
    gostos: m.gostos.filter((g) => novo(g.q, 60)),
    hoje: m.hoje.dia === dia ? m.hoje : { dia, lugares: {}, assuntos: [] },
  };
}

/** A Bolha disse isto hoje. */
export function dizer(m: MemoriaDaBolha, ditas: readonly Dita[], dia: string): MemoriaDaBolha {
  const base = m.hoje.dia === dia ? m : visitar(m, dia);
  const novas = ditas.filter((d) => base.hoje.lugares[d.lugar] !== d.id);
  if (!novas.length) return base;
  const lugares = { ...base.hoje.lugares };
  const frases = { ...base.ditas };
  const assuntos = { ...base.assuntos };
  const deHoje = [...base.hoje.assuntos];
  for (const d of novas) {
    lugares[d.lugar] = d.id;
    frases[d.id] = dia;
    if (!d.assunto) continue;
    assuntos[d.assunto] = dia;
    if (!deHoje.includes(d.assunto)) deHoje.push(d.assunto);
  }
  return { ...base, ditas: frases, assuntos, hoje: { dia, lugares, assuntos: deHoje } };
}

export function lembrarHumor(m: MemoriaDaBolha, humor: string, dia: string): MemoriaDaBolha {
  if (m.humores[dia] === humor) return m;
  return { ...m, humores: { ...m.humores, [dia]: humor } };
}

export function responderPergunta(
  m: MemoriaDaBolha,
  id: string,
  valor: string,
  dia: string,
): MemoriaDaBolha {
  const limpo = valor.trim();
  if (!limpo) return m;
  const puladas = { ...m.puladas };
  delete puladas[id];
  return { ...m, puladas, respostas: { ...m.respostas, [id]: { valor: limpo, quando: dia } } };
}

export function pularPergunta(m: MemoriaDaBolha, id: string, dia: string): MemoriaDaBolha {
  return { ...m, puladas: { ...m.puladas, [id]: dia } };
}

export function esquecerResposta(m: MemoriaDaBolha, id: string): MemoriaDaBolha {
  if (!m.respostas[id]) return m;
  const respostas = { ...m.respostas };
  delete respostas[id];
  return { ...m, respostas };
}

/** Ela aceitou (abriu) ou recusou ("Agora não") o que a Bolha ofereceu nesta hora. */
export function lembrarGosto(
  m: MemoriaDaBolha,
  g: { destino: string; faixa: Faixa; aceitou: boolean },
  dia: string,
): MemoriaDaBolha {
  return {
    ...m,
    gostos: [...m.gostos, { d: g.destino, f: g.faixa, ok: g.aceitou, q: dia }].slice(
      -MAXIMO_DE_GOSTOS,
    ),
  };
}

/** As coisas boas dela (as mais novas primeiro). Só as que cabem no balão. */
export function guardarLembrancas(m: MemoriaDaBolha, lista: readonly Lembranca[]): MemoriaDaBolha {
  const cabem = lista
    .map((l) => ({ texto: l.texto.trim().replace(/\s+/g, " "), quando: l.quando.slice(0, 10) }))
    .filter((l) => l.texto.length >= 4 && l.texto.length <= MAIOR_LEMBRANCA && ehDia(l.quando))
    .filter((l) => !m.apagouEm || l.quando > m.apagouEm)
    .slice(0, MAXIMO_DE_LEMBRANCAS);
  if (
    cabem.length === m.lembrancas.length &&
    cabem.every(
      (l, i) => l.texto === m.lembrancas[i]!.texto && l.quando === m.lembrancas[i]!.quando,
    )
  )
    return m;
  return { ...m, lembrancas: cabem };
}

/**
 * O que está no quartinho agora. A primeira vez só anota: sem isso, a Bolha
 * comentaria como novidade a cômoda que sempre esteve lá.
 */
export function verQuartinho(
  m: MemoriaDaBolha,
  postos: readonly string[],
  dia: string,
): MemoriaDaBolha {
  if (!m.itens) return { ...m, itens: { vistos: [...postos], novo: null } };
  const vistos = m.itens.vistos;
  const chegaram = postos.filter((p) => !vistos.includes(p));
  if (!chegaram.length) return m;
  return {
    ...m,
    itens: {
      vistos: [...vistos, ...chegaram],
      novo: { id: chegaram.at(-1)!, quando: dia },
    },
  };
}

export const esquecerHumores = (m: MemoriaDaBolha): MemoriaDaBolha => ({ ...m, humores: {} });

export const esquecerGostos = (m: MemoriaDaBolha): MemoriaDaBolha => ({ ...m, gostos: [] });

/** As coisas boas saem do caderninho, e as guardadas até hoje não voltam para ele. */
export function esquecerLembrancas(m: MemoriaDaBolha, dia: string): MemoriaDaBolha {
  return { ...m, lembrancas: [], apagouEm: dia };
}

/** Tudo apagado: sobra só a data, para nada do que já passou voltar. */
export function esquecerTudo(dia: string): MemoriaDaBolha {
  return { ...MEMORIA_VAZIA, apagouEm: dia };
}

/**
 * Só o que é DESTA gestação: o que ela contou, sentiu e guardou antes de
 * `desde` não volta. As frases já ditas continuam descansando (são da Bolha).
 */
export function desdeQuando(m: MemoriaDaBolha, desde: string | null): MemoriaDaBolha {
  if (!desde) return m;
  const vale = (d: string) => d >= desde;
  const dela = [
    ...m.visitas,
    ...Object.keys(m.humores),
    ...Object.values(m.respostas).map((r) => r.quando),
    ...Object.values(m.puladas),
    ...m.lembrancas.map((l) => l.quando),
  ];
  if (dela.every(vale)) return m;
  return {
    ...m,
    visitas: m.visitas.filter(vale),
    humores: Object.fromEntries(Object.entries(m.humores).filter(([d]) => vale(d))),
    respostas: Object.fromEntries(Object.entries(m.respostas).filter(([, r]) => vale(r.quando))),
    puladas: Object.fromEntries(Object.entries(m.puladas).filter(([, d]) => vale(d))),
    lembrancas: m.lembrancas.filter((l) => vale(l.quando)),
  };
}

/* ── Perguntar ao caderninho ───────────────────────────────────────────── */

/** Quantos dias ela ficou sem vir (`null`: a primeira vez). */
export function diasFora(m: MemoriaDaBolha, dia: string): number | null {
  const antes = m.visitas.filter((d) => d < dia).at(-1);
  return antes ? diasDesde(antes, dia) : null;
}

export const humorDeOntem = (m: MemoriaDaBolha, dia: string): string | null =>
  m.humores[somarDias(dia, -1)] ?? null;

/** Quantos dias seguidos, até ontem, ela disse o mesmo humor. */
export function seguidosCom(m: MemoriaDaBolha, humor: string, dia: string): number {
  let n = 0;
  while (m.humores[somarDias(dia, -1 - n)] === humor) n++;
  return n;
}

/**
 * O jeito dela nesta hora do dia: positivo, ela costuma aceitar; negativo,
 * costuma recusar. Só conta o último mês, e um "agora não" solto não é recusa.
 */
export function gostoPor(m: MemoriaDaBolha, d: string, f: Faixa, dia: string): number {
  const destes = m.gostos.filter((g) => g.d === d && g.f === f && diasDesde(g.q, dia) <= 30);
  const sim = destes.filter((g) => g.ok).length;
  const nao = destes.length - sim;
  if (sim >= 3 && sim >= nao * 2) return 1;
  if (nao >= 3 && nao >= sim * 2) return -1;
  return 0;
}
