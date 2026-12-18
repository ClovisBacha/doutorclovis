/**
 * O ASSUNTO DO DIA (16/12/2026) — sobre o que a Bolha puxa conversa.
 *
 * Entre o "bom dia" e o "como você está?" vai UM assunto, escolhido assim:
 *
 * 1. o que só acontece hoje (ela voltou depois de dias, uma data, um marco da
 *    contagem, a semana nova, a chama de sete em sete);
 * 2. senão, entre os que se aplicam (como ela estava ontem, o que ela contou, a
 *    lembrança que guardou, o plano que montou, a novidade da Casa, o recado do
 *    dia…), o que está há mais tempo sem aparecer, cada um no seu intervalo.
 *
 * ⚠️ Nada é inventado: cada assunto só existe se o dado existe. E o que pesa
 * nunca vira cobrança: dia sem vir, cuidado que faltou e chama que apagou não
 * são assunto.
 */

import type { ContextoDaBolha, Destino } from "~/lib/bolha/conversa";
import { faixaDa } from "~/lib/bolha/conversa";
import {
  DATAS,
  DA_PREOCUPACAO,
  DIA_DAS_MAES,
  DO_PILAR,
  DO_SENTIR,
  CANSADA_HA_DIAS,
  CHAMA,
  CHAMA_CHEIA,
  FALTAM,
  FECHOU_ONTEM,
  FEZ_ONTEM,
  FORMOU,
  JEITO,
  LEMBRANCA,
  MESVERSARIO,
  ONTEM,
  PENSAMENTOS,
  PRIMEIRA_VEZ,
  QUARTINHO,
  VOLTA,
  type Linha,
} from "~/lib/bolha/falas";
import { descanso, escolher, temDescansada, type Valores } from "~/lib/bolha/escolher";
import {
  diasDesde,
  diasFora,
  gostoPor,
  humorDeOntem,
  seguidosCom,
  type Dita,
} from "~/lib/bolha/memoria";
import { perguntaPorId, respostaNaFrase } from "~/lib/bolha/perguntas";
import RECADOS from "~/lib/bolha/recados.json";

type Assunto = {
  chave: string;
  linhas: readonly Linha[];
  valores?: Valores;
  /** A frase já pergunta como ela está: a Bolha não pergunta de novo. */
  jaPergunta?: boolean;
  /** Só acontece hoje: passa na frente de tudo. */
  deHoje?: boolean;
  /** De quantos em quantos dias o assunto pode voltar. */
  intervalo: number;
  /** O que mais fica anotado como dito (a lembrança, a resposta). */
  junto?: Dita;
  /** Quantos dias as frases dele descansam (`DESCANSO_DA_FRASE`, se não disser). */
  descanso?: number;
};

export type AssuntoEscolhido = {
  chave: string;
  texto: string;
  jaPergunta: boolean;
  ditas: Dita[];
};

/** Quanto tempo uma frase de assunto descansa antes de voltar. */
export const DESCANSO_DA_FRASE = 60;
/** Lembrar que ontem foi puxado vale mais que a novidade: essas descansam menos. */
const DESCANSO_DO_PUXADO = 12;

const PUXADOS: ReadonlySet<string> = new Set(["Cansada", "Enjoada", "Triste"]);

const GESTACAO = RECADOS.gestacao as Readonly<Record<string, string>>;
const POS = RECADOS.pos as Readonly<Record<string, string>>;

/** O recado do dia `D`: a conversa puxa o assunto da aula (ou do desafio). */
export function recadoDoDia(modo: "gestacao" | "pos", D: number): Linha | null {
  const texto = (modo === "pos" ? POS : GESTACAO)[String(D)];
  return texto ? { id: `recado-${modo}:${D}`, texto } : null;
}

/** O segundo domingo de maio. */
export function ehDiaDasMaes(hoje: string): boolean {
  if (hoje.slice(5, 7) !== "05") return false;
  const dia = Number(hoje.slice(8, 10));
  const semana = new Date(`${hoje}T12:00:00Z`).getUTCDay();
  return semana === 0 && dia >= 8 && dia <= 14;
}

/** "há duas semanas", "há um mês", "há 4 meses". */
export function quandoFoi(dias: number): { quando: string; atras: string } {
  const t =
    dias < 21
      ? "duas semanas"
      : dias < 28
        ? "três semanas"
        : dias < 45
          ? "um mês"
          : `${Math.round(dias / 30)} meses`;
  return { quando: `há ${t}`, atras: `${t} atrás` };
}

/** Os meses completos HOJE (o dia do mês bate), ou `null`. */
export function mesesCompletosHoje(nascimento: string, hoje: string): number | null {
  const [a, m, d] = nascimento.split("-").map(Number) as [number, number, number];
  const [A, M, D] = hoje.split("-").map(Number) as [number, number, number];
  const ultimo = new Date(Date.UTC(A, M, 0)).getUTCDate();
  if (D !== Math.min(d, ultimo)) return null;
  const n = (A - a) * 12 + (M - m);
  return n > 0 ? n : null;
}

const A_ESTA_HORA = {
  madrugada: "de madrugada",
  manha: "de manhã",
  tarde: "à tarde",
  noite: "à noite",
} as const;

const solta = (id: string, texto: string): readonly Linha[] => [{ id, texto }];

/** Tudo o que poderia ser assunto agora, do mais ao menos importante. */
function candidatos(c: ContextoDaBolha): Assunto[] {
  const fora: Assunto[] = [];
  const { memoria: m, hoje } = c;
  const pos = c.modo === "pos";
  const formou = !!c.doPos?.formou;

  /* ── 1. O que só acontece hoje ── */
  if (m && hoje) {
    const fim = diasFora(m, hoje);
    if (fim != null && fim >= 4)
      fora.push({
        chave: "volta",
        linhas: VOLTA[fim < 8 ? "curta" : fim < 30 ? "media" : "longa"],
        valores: { n: fim },
        deHoje: true,
        intervalo: 1,
      });
  }
  if (hoje) {
    const data = ehDiaDasMaes(hoje) ? DIA_DAS_MAES : DATAS[hoje.slice(5)];
    if (data)
      fora.push({
        chave: "data",
        linhas: solta(`data:${hoje.slice(5)}`, data),
        deHoje: true,
        intervalo: 1,
      });
  }
  if (!pos && c.faltam != null && FALTAM[c.faltam])
    fora.push({
      chave: "faltam",
      linhas: solta(`faltam:${c.faltam}`, FALTAM[c.faltam]!),
      deHoje: true,
      intervalo: 1,
    });
  if (formou && hoje && c.nascimento) {
    const n = mesesCompletosHoje(c.nascimento, hoje);
    if (n && n >= 3)
      fora.push({
        chave: "mesversario",
        linhas: MESVERSARIO,
        valores: { n },
        deHoje: true,
        intervalo: 1,
      });
  }
  /* O recado puxa a aula (ou o desafio): feita a aula, ele não é mais assunto. */
  const recado =
    formou || (pos ? !!c.doPos?.desafioFeito : c.feitos.includes("aula"))
      ? null
      : recadoDoDia(c.modo, c.D);
  const viradaDaSemana = pos
    ? c.D % 7 === 0 || c.D === 37 || c.D === 67
    : c.D % 7 === 0 || c.D === 197;
  if (recado && viradaDaSemana)
    fora.push({ chave: "recado", linhas: [recado], deHoje: true, intervalo: 1 });
  /* De sete em sete no primeiro mês; depois, de duas em duas semanas. */
  if (c.chama >= 7 && c.chama % (c.chama <= 28 ? 7 : 14) === 0)
    fora.push({
      chave: "chama-cheia",
      linhas: CHAMA_CHEIA,
      valores: { n: c.chama },
      deHoje: true,
      intervalo: 1,
    });

  /* ── 2. Os que se revezam ── */
  if (m && hoje) {
    const ontem = humorDeOntem(m, hoje);
    const cansada = seguidosCom(m, "Cansada", hoje);
    if (cansada >= 3)
      fora.push({
        chave: "cansada-seguida",
        linhas: CANSADA_HA_DIAS,
        valores: { n: cansada },
        jaPergunta: true,
        intervalo: 4,
        descanso: DESCANSO_DO_PUXADO,
      });
    if (ontem && ontem in ONTEM)
      fora.push({
        chave: "ontem",
        linhas: ONTEM[ontem as keyof typeof ONTEM],
        jaPergunta: true,
        intervalo: ontem === "Triste" ? 1 : PUXADOS.has(ontem) ? 2 : 4,
        descanso: PUXADOS.has(ontem) ? DESCANSO_DO_PUXADO : DESCANSO_DA_FRASE,
      });
    const novo = m.itens?.novo;
    if (novo && c.novoNaCasa && diasDesde(novo.quando, hoje) <= 7) {
      const falou = m.assuntos.quartinho;
      if (!falou || falou < novo.quando)
        fora.push({
          chave: "quartinho",
          linhas: QUARTINHO,
          valores: { r: c.novoNaCasa },
          intervalo: 1,
        });
    }
    const contado = oQueElaContou(c);
    if (contado) fora.push(contado);
    const boa = umaLembranca(c);
    if (boa) fora.push(boa);
    const f = faixaDa(c.hora);
    const costume = (
      ["aula", "movement", "meditation", "bonding", "gratitude", "dormir"] as const
    ).find((d) => gostoPor(m, d, f, hoje) > 0 && !(c.feitos as readonly Destino[]).includes(d));
    if (costume)
      fora.push({
        chave: "jeito",
        linhas: JEITO[costume],
        valores: { hora: A_ESTA_HORA[f] },
        intervalo: 25,
      });
  }
  if (c.fechouOntem) fora.push({ chave: "fechou-ontem", linhas: FECHOU_ONTEM, intervalo: 6 });
  else if (c.ontemFeitos?.length) {
    const d = c.ontemFeitos[0]!;
    fora.push({ chave: "fez-ontem", linhas: FEZ_ONTEM[d], intervalo: 6 });
  }
  const plano = c.plano;
  if (plano) {
    const p = plano.preocupacoes.filter(
      (x) =>
        x !== "nenhuma" &&
        (pos ? x !== "semanas" && x !== "parto" : x !== "mundo-do-bebe" && x !== "sono"),
    ) as Exclude<(typeof plano.preocupacoes)[number], "nenhuma">[];
    const linhasP = p.flatMap((x) => DA_PREOCUPACAO[x]);
    if (linhasP.length) fora.push({ chave: "preocupacao", linhas: linhasP, intervalo: 8 });
    const linhasPilar = plano.pilares
      .filter((x) => !pos || (x !== "aprender" && x !== "mexer"))
      .flatMap((x) => DO_PILAR[x]);
    if (linhasPilar.length) fora.push({ chave: "pilar", linhas: linhasPilar, intervalo: 10 });
    if (plano.sentir && m && m.visitas.length >= 4)
      fora.push({
        chave: "sentir",
        linhas: DO_SENTIR[plano.sentir],
        jaPergunta: true,
        intervalo: 30,
      });
    if (plano.primeira === true)
      fora.push({ chave: "primeira-vez", linhas: PRIMEIRA_VEZ, intervalo: 25 });
  }
  if (formou) fora.push({ chave: "formou", linhas: FORMOU, intervalo: 12 });
  if (recado) fora.push({ chave: "recado", linhas: [recado], intervalo: 2 });
  if (c.chama >= 3)
    fora.push({ chave: "chama", linhas: CHAMA, valores: { n: c.chama }, intervalo: 9 });
  fora.push({ chave: "pensamento", linhas: PENSAMENTOS, intervalo: 3 });
  return fora;
}

/** Uma resposta dela que já descansou: a que está há mais tempo sem voltar. */
function oQueElaContou(c: ContextoDaBolha): Assunto | null {
  const { memoria: m, hoje } = c;
  if (!m || !hoje) return null;
  let melhor: { assunto: Assunto; faz: number } | null = null;
  const deHoje = m.hoje.dia === hoje ? Object.values(m.hoje.lugares) : [];
  for (const [id, r] of Object.entries(m.respostas)) {
    const p = perguntaPorId(id);
    if (!p || diasDesde(r.quando, hoje) < 4) continue;
    /* A pergunta da gestação ficou para trás quando o bebê nasceu. */
    if (p.fase !== "sempre" && p.fase !== c.modo) continue;
    const dita = respostaNaFrase(p, r.valor);
    if (!dita) continue;
    const linhas = p.retomadas.map((texto, i) => ({ id: `retomada:${id}:${i}`, texto }));
    const assunto: Assunto = { chave: "contou", linhas, valores: { r: dita }, intervalo: 3 };
    /* Ela reabriu a conversa: o assunto é o mesmo de antes. */
    if (linhas.some((l) => deHoje.includes(l.id))) return assunto;
    if (!temDescansada(linhas, c, DESCANSO_DA_FRASE)) continue;
    /* A mesma resposta não volta duas vezes na mesma quinzena. */
    const faz = Math.min(...linhas.map((l) => descanso(l.id, c)));
    if (faz < 14) continue;
    if (!melhor || faz > melhor.faz) melhor = { faz, assunto };
  }
  return melhor?.assunto ?? null;
}

/** Uma coisa boa que ela guardou há duas semanas ou mais. */
function umaLembranca(c: ContextoDaBolha): Assunto | null {
  const { memoria: m, hoje } = c;
  if (!m || !hoje) return null;
  const velhas = m.lembrancas.filter((l) => diasDesde(l.quando, hoje) >= 14);
  if (!velhas.length) return null;
  const id = (l: { quando: string; texto: string }) => `lembranca-de:${l.quando}:${l.texto.length}`;
  const jaHoje = m.hoje.dia === hoje ? m.hoje.lugares["lembranca-de"] : null;
  const l =
    velhas.find((x) => id(x) === jaHoje) ??
    velhas.reduce((a, b) => (descanso(id(b), c) > descanso(id(a), c) ? b : a));
  if (descanso(id(l), c) < DESCANSO_DA_FRASE && id(l) !== jaHoje) return null;
  const { quando, atras } = quandoFoi(diasDesde(l.quando, hoje));
  return {
    chave: "lembranca",
    linhas: LEMBRANCA,
    valores: {
      r: `“${l.texto.replace(/[.\s]+$/, "")}”`,
      quando,
      Quando: quando.charAt(0).toUpperCase() + quando.slice(1),
      atras,
    },
    intervalo: 6,
    junto: { lugar: "lembranca-de", id: id(l) },
  };
}

function pronto(a: Assunto, lugar: string, c: ContextoDaBolha): AssuntoEscolhido {
  const e = escolher(lugar, a.linhas, c, a.valores, a.chave);
  return {
    chave: a.chave,
    texto: e.texto,
    jaPergunta: !!a.jaPergunta,
    ditas: a.junto ? [e.dita, a.junto] : [e.dita],
  };
}

/**
 * O assunto deste lugar da conversa. `sem`: os que não cabem (já vieram hoje,
 * ou perguntam do humor que ela já contou).
 */
export function assuntoDoMomento(
  c: ContextoDaBolha,
  lugar: string,
  o: { sem?: readonly string[]; humorContado?: boolean } = {},
): AssuntoEscolhido | null {
  const sem = new Set(o.sem);
  const todos = candidatos(c).filter((a) => !sem.has(a.chave) && !(o.humorContado && a.jaPergunta));
  const { memoria: m, hoje } = c;

  /* Já puxou assunto neste lugar hoje: o mesmo, se ainda vale. */
  const ditoAqui = m && hoje && m.hoje.dia === hoje ? m.hoje.lugares[lugar] : null;
  const mesmo = ditoAqui ? todos.find((a) => a.linhas.some((l) => l.id === ditoAqui)) : null;
  if (mesmo) return pronto(mesmo, lugar, c);

  const unico = todos.find(
    (a) => a.deHoje && (a.linhas.length > 1 || descanso(a.linhas[0]!.id, c) > 0),
  );
  if (unico) return pronto(unico, lugar, c);

  const revezam = todos.filter((a) => !a.deHoje);
  if (!m || !hoje) {
    /* Sem o caderninho, um por dia, na roda. */
    return revezam.length
      ? pronto(revezam[((c.D % revezam.length) + revezam.length) % revezam.length]!, lugar, c)
      : null;
  }
  let melhor: { a: Assunto; nota: number } | null = null;
  for (const a of revezam) {
    const dias = a.descanso ?? DESCANSO_DA_FRASE;
    if (!temDescansada(a.linhas, c, dias)) continue;
    const ultimo = m.assuntos[a.chave];
    /* Quantas vezes o intervalo já passou; o que nunca veio espera a sua vez, e não fura a fila. */
    const nota = ultimo ? diasDesde(ultimo, hoje) / a.intervalo : 2;
    if (nota < 1) continue;
    if (!melhor || nota > melhor.nota) melhor = { a, nota };
  }
  /* Nada descansou: o recado do dia (é só de hoje) ou um pensamento, o mais antigo. */
  const escolhido =
    melhor?.a ??
    revezam.find((a) => a.chave === "recado" && descanso(a.linhas[0]!.id, c) > 0) ??
    revezam.find((a) => a.chave === "pensamento");
  return escolhido ? pronto(escolhido, lugar, c) : null;
}
