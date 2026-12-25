import { describe, expect, test } from "bun:test";
import type { DailyQuiz, QuizQuestion } from "@/lib/daily-quizzes";
import { bebeDaSemana } from "~/lib/bebe-da-semana";
import T1 from "~/lib/jornada/aulas-do-app.t1.json";
import T2 from "~/lib/jornada/aulas-do-app.t2.json";
import T3 from "~/lib/jornada/aulas-do-app.t3.json";

/**
 * NADA ADIANTADO (pedido do dono, 10/12/2026): "nenhum exercício o bebê já
 * deve ter nascido", e o que se conta do bebê acompanha a semana.
 *
 * A catraca varre o que a aula AFIRMA (a lição, a curiosidade, o porquê e as
 * opções certas) e o texto da semana na aba do Bebê. As erradas ficam de fora:
 * um distrator pode dizer o que ainda não acontece. Ela pega as afirmações
 * que a auditoria achou adiantadas; não substitui a leitura de quem entende.
 */

const AULAS = { ...T1, ...T2, ...T3 } as unknown as Record<string, DailyQuiz>;

/** Quem fala do que ainda vem não está adiantando nada. */
const AINDA_NAO =
  /\bainda\b|\blogo\b|\bem breve\b|mais adiante|mais para (o fim|a frente)|\bmais tarde\b|\bs[oó] depois\b|\bvem depois\b/i;

/** "Na semana 26 os olhos começam a abrir", dito na 25, é anúncio. */
const anunciaASemana = (frase: string, desde: number) =>
  [...frase.matchAll(/semana (\d{1,2})/gi)].some((m) => Number(m[1]) >= desde);

const CEDO_DEMAIS: { o: string; re: RegExp; desde: number }[] = [
  {
    o: "o bebê reconhece vozes, sons ou histórias",
    re: /reconhec(e|em|er|endo|ido|ida)\b[^.!?]{0,25}\b(voz|vozes|som|sons|m[uú]sica|hist[oó]ria|melodia)/i,
    desde: 32,
  },
  {
    o: "o bebê já ouve",
    re: /(?<![a-zà-ú])beb[eê](?![a-zà-ú])[^.!?]{0,40}(?<![a-zà-ú])(ouve|escuta|consegue ouvir|pode ouvir)(?![a-zà-ú])/i,
    desde: 18,
  },
  {
    o: "o bebê percebe a luz",
    re: /\b(percebe|sente|enxerga)(m|r|ndo)?\b[^.!?]{0,15}\b(a |à )?(luz|claridade)\b/i,
    desde: 26,
  },
  {
    o: "os olhos se abrem",
    re: /(p[aá]lpebras|olhos|olhinhos)[^.!?:;,]{0,40}\b(abrem?|abrindo|se separar)\b|\babrem? os olh/i,
    desde: 26,
  },
  {
    o: "os pulmões estão prontos",
    re: /pulm(ão|ões|ãozinhos?)[^.!?]{0,40}\b(pront|madur)/i,
    desde: 36,
  },
  { o: "pronto para nascer", re: /pront[oa]s? para nascer/i, desde: 37 },
  { o: "falta pouco", re: /\bfalta pouco\b/i, desde: 36 },
];

/** Na gestação, o bebê não nasceu: o depois fica para o pós-parto. */
const JA_NASCIDO =
  /rec[eé]m-?nascid|depois d[oa] (parto|nascimento|chegada)|ap[oó]s o (parto|nascimento)|ao nascer\b|depois de nascer|quando nascer|amament|puerp|p[oó]s-parto|primeiro (ano|anivers[aá]rio|passeio|banho)|(dias|semanas|meses) de vida|aqui fora|\bno colo\b(?! do [uú]tero)|\bmamada|primeiros dias (com|em casa)/i;

/** A pergunta que pede o que NÃO vale tem a "certa" falsa de propósito. */
const PEDE_O_FALSO = /ainda n[aã]o|\bn[aã]o (é|vale|faz|acontece)\b|\bfals[oa]\b/i;

function afirmacoes(a: DailyQuiz): string[] {
  const textos = [a.teach, a.funFact ?? ""];
  for (const q of a.questions as QuizQuestion[]) {
    const certas = (Array.isArray(q.a) ? q.a : [q.a]).map((i) => q.o[i as number]!);
    textos.push(q.why);
    if (certas.length === 1 && /^falso$/i.test(certas[0]!)) continue;
    textos.push(q.q);
    if (!PEDE_O_FALSO.test(q.q)) textos.push(...certas);
  }
  /* Pergunta não afirma. */
  return textos.flatMap((t) => t.split(/(?<=[.!?])\s+/)).filter((f) => !f.endsWith("?"));
}

function adiantadas(semana: number, frases: string[], onde: string): string[] {
  return frases.flatMap((frase) =>
    CEDO_DEMAIS.filter(
      ({ re, desde }) =>
        semana < desde && re.test(frase) && !AINDA_NAO.test(frase) && !anunciaASemana(frase, desde),
    ).map(({ o }) => `${onde} (${o}): ${frase}`),
  );
}

const DIAS = Object.keys(AULAS)
  .map(Number)
  .sort((a, b) => a - b);

describe("nada adiantado nas aulas e na semana", () => {
  test("a catraca pega o que a auditoria achou adiantado", () => {
    const antes: [number, string][] = [
      [22, "O bebê já reconhece sons externos."],
      [27, "O bebê já reconhece a sua voz."],
      [12, "Nesta fase o bebê já ouve a música."],
      [15, "Pode perceber a luz através das pálpebras."],
      [24, "Os olhinhos já abrem e fecham."],
    ];
    for (const [semana, frase] of antes) expect(adiantadas(semana, [frase], "x")).not.toEqual([]);
  });

  test("nenhuma aula afirma antes da hora o que o bebê faz", () => {
    const achou = DIAS.flatMap((D) =>
      adiantadas(Math.floor(D / 7), afirmacoes(AULAS[String(D)]!), `D${D}`),
    );
    expect(achou).toEqual([]);
  });

  test("o texto da semana na aba do Bebê também não", () => {
    const achou = Array.from({ length: 39 }, (_, i) => i + 4).flatMap((semana) =>
      adiantadas(semana, [bebeDaSemana(semana).desc], `semana ${semana}`),
    );
    expect(achou).toEqual([]);
  });

  test("em nenhuma aula da gestação o bebê já nasceu", () => {
    const achou = DIAS.flatMap((D) => {
      const a = AULAS[String(D)]!;
      const tudo = [
        a.teach,
        a.funFact ?? "",
        ...a.questions.flatMap((q) => [q.q, ...q.o, q.why]),
      ].join(" \n ");
      const m = tudo.match(JA_NASCIDO);
      return m ? [`D${D}: ${m[0]}`] : [];
    });
    expect(achou).toEqual([]);
  });
});
