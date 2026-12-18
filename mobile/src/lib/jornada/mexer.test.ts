import { describe, expect, test } from "bun:test";
import { linhaDoTempo, mexerContaComoFeito, montarSessao, ABRE_OU_CRUZA_AS_PERNAS } from "./mexer";

describe("o tempo escolhido e o que conta", () => {
  test("a sessão chega perto dos minutos pedidos, sem passar muito, com um assoalho só", () => {
    for (const minutos of [2, 5, 10] as const) {
      for (let D = 7; D <= 300; D += 3) {
        const seq = montarSessao({
          D,
          minutos,
          semana: Math.floor(D / 7),
          posParto: false,
          cuidado: false,
          sintoma: null,
        });
        const total = linhaDoTempo(seq).total;
        expect(total).toBeGreaterThanOrEqual(minutos * 60 * 0.75);
        expect(total).toBeLessThanOrEqual(minutos * 60);
        expect(seq.filter((m) => m.tipo === "assoalho").length).toBeLessThanOrEqual(1);
      }
    }
  });

  test("pular quase tudo não conta; pular o que não serve conta", () => {
    expect(mexerContaComoFeito(300, 0)).toBe(true);
    expect(mexerContaComoFeito(300, 150)).toBe(true);
    expect(mexerContaComoFeito(300, 151)).toBe(false);
  });
});

describe("hoje sem abrir ou cruzar as pernas (10/12/2026)", () => {
  test("nenhum movimento da lista entra, e a sessão continua do tamanho escolhido", () => {
    for (let D = 100; D < 128; D++) {
      for (const semana of [14, 30, 38]) {
        const base = { D, semana, posParto: false, cuidado: false, sintoma: null } as const;
        const seq = montarSessao({ ...base, minutos: 5, semAbrir: true });
        expect(seq.some((m) => ABRE_OU_CRUZA_AS_PERNAS.has(m.id))).toBe(false);
        expect(seq.reduce((t, m) => t + m.secs, 0)).toBeGreaterThanOrEqual(180);
      }
    }
  });
});
