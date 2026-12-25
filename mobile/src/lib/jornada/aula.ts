/**
 * A AULA DO DIA como máquina de estados — uma tentativa que conta por pergunta.
 *
 *   lição → pergunta (escolhe) → Verificar → mostra certo/errado + porquê →
 *   Continuar → … → as que ela errou, mais uma vez (não contam nem pagam) → fim
 *
 * A correção é a do site (`isAnswerCorrect`): "marque todas" só vale com o
 * conjunto exato. Sem react-native aqui: é testado pelo bun.
 */

import { isAnswerCorrect, isMultiQuestion, type QuizQuestion } from "@/lib/daily-quizzes";

export type EstadoDaAula = {
  etapa: "licao" | "pergunta" | "fim";
  indice: number;
  /** A escolha atual: um índice (escolha única) ou vários ("marque todas"). */
  escolha: number[];
  /** Já verificou esta pergunta? (uma tentativa só) */
  verificada: boolean;
  acertou: boolean | null;
  acertos: number;
  /** As que ela errou na primeira passada: voltam antes da festa. */
  erradas: number[];
  /** A posição em `erradas` quando está na volta; `null` na primeira passada. */
  voltando: number | null;
};

export const INICIO_DA_AULA: EstadoDaAula = {
  etapa: "licao",
  indice: 0,
  escolha: [],
  verificada: false,
  acertou: null,
  acertos: 0,
  erradas: [],
  voltando: null,
};

export function comecarPerguntas(e: EstadoDaAula): EstadoDaAula {
  return {
    ...e,
    etapa: "pergunta",
    indice: 0,
    escolha: [],
    verificada: false,
    acertou: null,
    erradas: [],
    voltando: null,
  };
}

/** Toca numa alternativa. Depois de verificar, nada muda. */
export function escolher(e: EstadoDaAula, q: QuizQuestion, opcao: number): EstadoDaAula {
  if (e.etapa !== "pergunta" || e.verificada) return e;
  if (opcao < 0 || opcao >= q.o.length) return e;
  if (!isMultiQuestion(q)) return { ...e, escolha: [opcao] };
  const tem = e.escolha.includes(opcao);
  const escolha = tem ? e.escolha.filter((i) => i !== opcao) : [...e.escolha, opcao];
  return { ...e, escolha: escolha.sort((a, b) => a - b) };
}

export function podeVerificar(e: EstadoDaAula): boolean {
  return e.etapa === "pergunta" && !e.verificada && e.escolha.length > 0;
}

export function verificar(e: EstadoDaAula, q: QuizQuestion): EstadoDaAula {
  if (!podeVerificar(e)) return e;
  const resposta = isMultiQuestion(q) ? e.escolha : e.escolha[0];
  const acertou = isAnswerCorrect(q, resposta);
  /* Na volta, a resposta ensina mas não conta de novo. */
  if (e.voltando != null) return { ...e, verificada: true, acertou };
  return {
    ...e,
    verificada: true,
    acertou,
    acertos: e.acertos + (acertou ? 1 : 0),
    erradas: acertou ? e.erradas : [...e.erradas, e.indice],
  };
}

export function continuar(e: EstadoDaAula, total: number): EstadoDaAula {
  if (e.etapa !== "pergunta" || !e.verificada) return e;
  const fim: EstadoDaAula = { ...e, etapa: "fim", escolha: [], verificada: false };
  const para = (indice: number, voltando: number | null): EstadoDaAula => ({
    ...e,
    indice,
    voltando,
    escolha: [],
    verificada: false,
    acertou: null,
  });
  if (e.voltando == null) {
    if (e.indice + 1 < total) return para(e.indice + 1, null);
    return e.erradas.length ? para(e.erradas[0]!, 0) : fim;
  }
  const proxima = e.voltando + 1;
  return proxima < e.erradas.length ? para(e.erradas[proxima]!, proxima) : fim;
}

/** Os índices corretos de uma pergunta, sempre como lista. */
export function corretas(q: QuizQuestion): number[] {
  return Array.isArray(q.a) ? q.a : [q.a];
}

/**
 * A REVISÃO da aula de hoje já feita ("Revisar as respostas", como no site):
 * cada pergunta abre com o gabarito marcado e o porquê à vista. Não conta
 * acerto nem paga de novo — é para reler.
 */
export function revisao(q: QuizQuestion, indice: number): EstadoDaAula {
  return {
    etapa: "pergunta",
    indice,
    escolha: corretas(q),
    verificada: true,
    acertou: true,
    acertos: 0,
    erradas: [],
    voltando: null,
  };
}

/** O que cada alternativa mostra depois de verificar. */
export function estadoDaOpcao(
  e: EstadoDaAula,
  q: QuizQuestion,
  opcao: number,
): "neutra" | "escolhida" | "certa" | "errada" | "faltou" {
  const marcada = e.escolha.includes(opcao);
  if (!e.verificada) return marcada ? "escolhida" : "neutra";
  const certa = corretas(q).includes(opcao);
  if (certa && marcada) return "certa";
  if (certa) return "faltou";
  if (marcada) return "errada";
  return "neutra";
}

/**
 * A lição em título + corpo: a primeira frase vira título quando é curta o
 * bastante para ser um; senão a lição vai inteira, sem título (repetir a
 * frase cortada no título e de novo no corpo lia como erro).
 */
export function dividirLicao(teach: string): { titulo: string | null; corpo: string } {
  const t = (teach ?? "").trim();
  const m = /^(.+?[.!?])(\s+|$)/.exec(t);
  if (!m || m[1].length > 90) return { titulo: null, corpo: t };
  const corpo = t.slice(m[0].length).trim();
  return corpo ? { titulo: m[1].trim(), corpo } : { titulo: null, corpo: t };
}

/** A primeira frase da lição vira o título da aula (o quiz não tem título). */
export function tituloDaLicao(teach: string): string {
  const t = (teach ?? "").trim();
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  const frase = (m ? m[1] : t).trim();
  return frase.length > 90 ? `${frase.slice(0, 87).trimEnd()}…` : frase;
}

/**
 * O assunto da aula numa linha curta (a folha do dia, a Semana e o lembrete):
 * a primeira frase da lição, sem o ponto, cortada no espaço perto de 46
 * caracteres. As aulas não seguem o ritmo de temas por dia da semana — por
 * isso o rótulo de cada dia sai da própria lição, e não de `temaDoDia`.
 */
export function tituloCurtoDaAula(teach: string): string {
  const frase = (teach ?? "")
    .trim()
    .split(/(?<=[.!?])\s/)[0]!
    .replace(/[.!?]+$/, "")
    .trim();
  if (frase.length <= 46) return frase;
  const corte = frase.slice(0, 44);
  const espacoFinal = corte.lastIndexOf(" ");
  /* Sem vírgula ou dois-pontos colados nas reticências (",…" lia como erro). */
  const base = (espacoFinal > 24 ? corte.slice(0, espacoFinal) : corte).replace(/[\s,;:–—-]+$/, "");
  return `${base}…`;
}

/**
 * O GESTO DEPOIS DA AULA (10/12/2026, a auditoria da trilha): um convite
 * opcional para levar a aula para fora da tela. Um por vez, girando pelo dia,
 * e só o que ainda não foi feito hoje.
 */
export type Gesto = "bonding" | "meditation" | "gratitude";
export const GESTOS: Readonly<Record<Gesto, { rotulo: string; rota: string }>> = {
  bonding: { rotulo: "Ler para o bebê", rota: "/jornada/bebe" },
  meditation: { rotulo: "Respirar um pouco", rota: "/jornada/meditar" },
  gratitude: { rotulo: "Guardar uma coisa boa", rota: "/jornada/gratidao" },
};

export function gestoDepoisDaAula(
  feitos: Readonly<Partial<Record<Gesto, boolean>>>,
  D: number,
): Gesto | null {
  const abertos = (Object.keys(GESTOS) as Gesto[]).filter((g) => !feitos[g]);
  return abertos.length ? abertos[D % abertos.length]! : null;
}

/** "Achei um erro nesta aula": o e-mail ao suporte, com o dia já escrito. */
export function linkDoErroNaAula(contato: string, D: number): string {
  const assunto = `Erro na aula do dia ${D} (Mãe Esperta)`;
  const corpo = [`Semana ${Math.floor(D / 7)}, dia ${D}.`, "", "O que está errado:", ""].join("\n");
  return `mailto:${contato}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}
