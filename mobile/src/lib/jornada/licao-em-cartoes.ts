/**
 * A LIÇÃO EM CARTÕES (17/12/2026), a parte sem tela.
 *
 * O dono, da aula: "deixar algumas coisas um pouco mais claras, um pouco mais
 * interativo [...] um pouco mais imersivo, um pouco mais tecnológico". A lição
 * era um artigo num cartão branco; agora é uma história de toque em toque: a
 * capa, uma ideia por cartão e o "Você sabia?" dentro de uma bolha de sabão.
 *
 * O TEXTO NÃO MUDA: os cartões são as frases da lição, na ordem, inteiras.
 * `licao-em-cartoes.test.ts` cobra isso nas 294 aulas.
 */
import { isMultiQuestion, type DailyQuiz, type QuizQuestion } from "@/lib/daily-quizzes";
import { dividirLicao, type EstadoDaAula } from "~/lib/jornada/aula";

/** O assunto do dia, no ritmo das aulas do app (`D % 7`): decide a figura e o nome na capa. */
export type Assunto = "bebe" | "voce" | "planos" | "familia" | "sentidos" | "rotina" | "revisao";

const ASSUNTOS: readonly { chave: Assunto; nome: string }[] = [
  { chave: "bebe", nome: "O bebê nesta semana" },
  { chave: "voce", nome: "Um olhar para você" },
  { chave: "planos", nome: "Planos e preparativos" },
  { chave: "familia", nome: "Vocês e quem está perto" },
  { chave: "sentidos", nome: "O mundo do bebê" },
  { chave: "rotina", nome: "O dia a dia" },
  { chave: "revisao", nome: "Revisão da semana" },
];

export const assuntoDaAula = (D: number) => ASSUNTOS[((Math.floor(D) % 7) + 7) % 7]!;

export type Cartao =
  | { tipo: "capa"; titulo: string }
  | { tipo: "texto"; texto: string }
  | { tipo: "sabia"; texto: string };

/** Quanto cabe num cartão sem virar parede: umas seis linhas de letra grande. */
export const CABE_NO_CARTAO = 200;
/** Uma frase solta menor que isto não merece um cartão só para ela. */
const POUCO = 70;

/** As frases, agrupadas em cartões: cada um com uma ideia que se lê de uma vez. */
export function emCartoes(corpo: string): string[] {
  const grupos: string[] = [];
  for (const frase of corpo.trim().split(/(?<=[.!?])\s+/)) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo != null && ultimo.length + 1 + frase.length <= CABE_NO_CARTAO)
      grupos[grupos.length - 1] = `${ultimo} ${frase}`;
    else grupos.push(frase);
  }
  const fim = grupos[grupos.length - 1];
  const antes = grupos[grupos.length - 2];
  if (fim && antes && fim.length < POUCO && antes.length + fim.length < CABE_NO_CARTAO + 60)
    grupos.splice(-2, 2, `${antes} ${fim}`);
  return grupos.filter(Boolean);
}

/** A aula inteira: a capa, os cartões da lição e, no fim, a curiosidade na bolha. */
export function cartoesDaLicao(quiz: Pick<DailyQuiz, "teach" | "funFact">, D: number): Cartao[] {
  const { titulo, corpo } = dividirLicao(quiz.teach);
  return [
    { tipo: "capa", titulo: titulo ?? assuntoDaAula(D).nome },
    ...emCartoes(corpo).map((texto) => ({ tipo: "texto" as const, texto })),
    ...(quiz.funFact ? [{ tipo: "sabia" as const, texto: quiz.funFact }] : []),
  ];
}

/* ── As perguntas ─────────────────────────────────────────────────────── */

const ABRE_VF = /^verdadeiro ou falso:\s*/i;

/** "Verdadeiro ou falso": vira um cartão que ela arrasta para um dos lados. */
export function ehVerdadeiroOuFalso(q: QuizQuestion): boolean {
  return !isMultiQuestion(q) && q.o.length === 2 && q.o[0] === "Verdadeiro" && q.o[1] === "Falso";
}

/** A afirmação, sem o "Verdadeiro ou falso:" (que já está no rótulo do cartão). */
export function afirmacao(q: QuizQuestion): string {
  const t = q.q.replace(ABRE_VF, "").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export type Passo = "certo" | "quase" | "agora" | "falta";

/** Cada pergunta na barra do alto: o que ela acertou, o que escapou e onde está. */
export function passosDaAula(e: EstadoDaAula, total: number): Passo[] {
  return Array.from({ length: total }, (_, i) => {
    if (e.etapa === "licao") return "falta";
    const respondida = e.voltando != null || i < e.indice || (i === e.indice && e.verificada);
    if (respondida) return e.erradas.includes(i) ? "quase" : "certo";
    return i === e.indice ? "agora" : "falta";
  });
}

/** Quantas certas seguidas, até a última respondida (a volta das erradas não conta). */
export function seguidas(e: EstadoDaAula): number {
  if (e.etapa !== "pergunta" || e.voltando != null) return 0;
  let n = 0;
  for (let i = e.verificada ? e.indice : e.indice - 1; i >= 0 && !e.erradas.includes(i); i--) n++;
  return n;
}
