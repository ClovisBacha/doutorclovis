import { describe, expect, test } from "bun:test";
import { isMultiQuestion } from "@/lib/daily-quizzes";
import {
  comecarPerguntas,
  continuar,
  corretas,
  escolher,
  INICIO_DA_AULA,
  verificar,
  type EstadoDaAula,
} from "~/lib/jornada/aula";
import { aulaDoAppNoDia, DIAS_COM_AULA_DO_APP } from "~/lib/jornada/aulas-do-app";
import {
  afirmacao,
  assuntoDaAula,
  CABE_NO_CARTAO,
  cartoesDaLicao,
  ehVerdadeiroOuFalso,
  passosDaAula,
  seguidas,
} from "~/lib/jornada/licao-em-cartoes";

const AULAS = DIAS_COM_AULA_DO_APP.map((D) => ({ D, aula: aulaDoAppNoDia(D)! }));

describe("a lição em cartões", () => {
  test("nenhuma palavra da lição se perde nem muda de ordem, nas 294 aulas", () => {
    expect(AULAS).toHaveLength(294);
    for (const { D, aula } of AULAS) {
      const cartoes = cartoesDaLicao(aula, D);
      const capa = cartoes[0]!;
      const textos = cartoes.flatMap((c) => (c.tipo === "texto" ? [c.texto] : []));
      const junto = textos.join(" ");
      const inteira = aula.teach.trim().replace(/\s+/g, " ");
      expect(capa.tipo).toBe("capa");
      const temTitulo = inteira.startsWith((capa as { titulo: string }).titulo);
      expect(temTitulo ? `${(capa as { titulo: string }).titulo} ${junto}` : junto).toBe(inteira);
      if (!temTitulo) expect((capa as { titulo: string }).titulo).toBe(assuntoDaAula(D).nome);
      expect(cartoes.at(-1)).toEqual({ tipo: "sabia", texto: aula.funFact! });
    }
  });

  test("de três a oito toques, e nenhum cartão vira parede de texto", () => {
    for (const { D, aula } of AULAS) {
      const cartoes = cartoesDaLicao(aula, D);
      expect({ D, n: cartoes.length, ok: cartoes.length >= 3 && cartoes.length <= 8 }).toEqual({
        D,
        n: cartoes.length,
        ok: true,
      });
      for (const c of cartoes)
        if (c.tipo === "texto" && /[.!?]\s/.test(c.texto))
          expect(c.texto.length).toBeLessThanOrEqual(CABE_NO_CARTAO + 60);
    }
  });
});

describe("as perguntas da aula", () => {
  test("toda pergunta de duas opções é um verdadeiro ou falso que se arrasta", () => {
    const perguntas = AULAS.flatMap(({ aula }) => aula.questions);
    const vf = perguntas.filter(ehVerdadeiroOuFalso);
    expect(vf.length).toBeGreaterThan(50);
    expect(perguntas.filter((q) => q.o.length === 2 && !isMultiQuestion(q))).toHaveLength(
      vf.length,
    );
    for (const q of vf) {
      expect(afirmacao(q)).not.toMatch(/verdadeiro ou falso/i);
      expect(afirmacao(q)).toMatch(/^[0-9A-ZÀ-Ý].*\.$/);
    }
  });

  test("a barra do alto conta o que houve, e a sequência só soma as certas seguidas", () => {
    const { aula } = AULAS.find((a) => a.aula.questions.length === 5)!;
    const qs = aula.questions;
    const responder = (e: EstadoDaAula, certo: boolean) => {
      const q = qs[e.indice]!;
      const certas = corretas(q);
      const escolhas = certo ? certas : [q.o.findIndex((_, i) => !certas.includes(i))];
      return verificar(
        escolhas.reduce((x, i) => escolher(x, q, i), e),
        q,
      );
    };
    let e = comecarPerguntas(INICIO_DA_AULA);
    expect(passosDaAula(INICIO_DA_AULA, 5)).toEqual(["falta", "falta", "falta", "falta", "falta"]);
    expect(passosDaAula(e, 5)).toEqual(["agora", "falta", "falta", "falta", "falta"]);
    expect(seguidas(e)).toBe(0);
    e = responder(e, true);
    e = responder(continuar(e, 5), true);
    expect(seguidas(e)).toBe(2);
    expect(passosDaAula(e, 5)).toEqual(["certo", "certo", "falta", "falta", "falta"]);
    e = continuar(e, 5);
    expect(seguidas(e)).toBe(2);
    e = responder(e, false);
    expect(seguidas(e)).toBe(0);
    expect(passosDaAula(e, 5)).toEqual(["certo", "certo", "quase", "falta", "falta"]);
    e = responder(continuar(e, 5), true);
    e = responder(continuar(e, 5), true);
    expect(seguidas(e)).toBe(2);
    e = continuar(e, 5);
    expect(e.voltando).toBe(0);
    expect(passosDaAula(e, 5)).toEqual(["certo", "certo", "quase", "certo", "certo"]);
    expect(seguidas(e)).toBe(0);
  });
});
