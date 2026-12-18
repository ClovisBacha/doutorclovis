import { describe, expect, test } from "bun:test";
import {
  atividadesSemRecibo,
  bonusResolvido,
  diasDaReconciliacao,
  aulasSemRecibo,
  CHAVE_AULA_SEM_RECIBO,
  comAulaSemRecibo,
} from "./reconciliacao";

describe("a reconciliação da aba", () => {
  test("hoje e ontem — a janela de ±1 dia do servidor —, nunca antes do dia 7", () => {
    expect(diasDaReconciliacao(171)).toEqual([171, 170]);
    expect(diasDaReconciliacao(7)).toEqual([7]);
  });

  test("paga só o que está marcado aqui e o servidor não registrou", () => {
    const flags = { desafio: true, w_movement: true, w_gratitude: true };
    expect(atividadesSemRecibo(flags, ["movement"])).toEqual(["gratitude"]);
    expect(atividadesSemRecibo(flags, ["movement", "gratitude"])).toEqual([]);
  });

  test("o zero do bônus só é final com as quatro atividades no servidor", () => {
    expect(bonusResolvido(["movement", "meditation", "bonding", "gratitude"], [])).toBe(true);
    expect(bonusResolvido(["movement", "meditation", "bonding"], ["gratitude"])).toBe(true);
    /* O pagamento da quarta falhou agora: o zero é provisório. */
    expect(bonusResolvido(["movement", "meditation", "bonding"], [])).toBe(false);
  });
});

describe("a aula sem recibo", () => {
  const vazio = {};

  test("anota o dia com os acertos e tira quando o servidor responde", () => {
    const blob = { [CHAVE_AULA_SEM_RECIBO]: comAulaSemRecibo(vazio, 100, 4) };
    expect(aulasSemRecibo(blob)).toEqual({ "100": 4 });
    expect(comAulaSemRecibo(blob, 100, null)).toEqual({});
    /* Sem mexer no blob que veio. */
    expect(aulasSemRecibo(blob)).toEqual({ "100": 4 });
  });

  test("lixo na chave não vira pagamento", () => {
    expect(aulasSemRecibo({ [CHAVE_AULA_SEM_RECIBO]: [1, 2] })).toEqual({});
    expect(aulasSemRecibo({ [CHAVE_AULA_SEM_RECIBO]: { x: 3, "9": "4" } })).toEqual({});
  });
});
