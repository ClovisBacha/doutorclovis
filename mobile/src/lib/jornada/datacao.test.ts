import { describe, expect, test } from "bun:test";
import {
  ajustarADatacao,
  alinharADatacao,
  CHAVE_CICLO,
  CHAVE_ORIGEM,
  datacaoMudou,
  depoisDaCorrecao,
  origemDaContagem,
  origemDoPerfil,
} from "./datacao";
import { CHAVE_FEITOS, CHAVE_FIGURINHAS, diasComAlgumMomento } from "./momentos";
import { mesclarBlob } from "./sincronia";

const hoje = new Date(2026, 11, 10);
const feito = { desafio: true };

describe("a data corrigida", () => {
  test("a origem é o dia em que D = 0", () => {
    expect(origemDaContagem(hoje, 0)).toBe("2026-12-10");
    expect(origemDaContagem(hoje, 100)).toBe("2026-09-01");
  });

  test("na primeira vez só anota a origem", () => {
    const blob = { "dc-path-day-99": feito };
    expect(ajustarADatacao(blob, "2026-09-01", false)).toEqual({
      ...blob,
      [CHAVE_ORIGEM]: "2026-09-01",
    });
  });

  test("a mesma origem não muda nada", () => {
    expect(ajustarADatacao({ [CHAVE_ORIGEM]: "2026-09-01" }, "2026-09-01", false)).toBeNull();
  });

  test("gestação 5 dias menor: hoje não aparece feito sem ela ter feito", () => {
    const blob = {
      [CHAVE_ORIGEM]: "2026-09-01",
      "dc-path-day-95": feito,
      "dc-path-day-99": feito,
      [CHAVE_FEITOS]: [99],
      [CHAVE_FIGURINHAS]: [14],
    };
    /* A nova data põe a origem 5 dias depois: o D de hoje cai de 100 para 95. */
    const novo = ajustarADatacao(blob, "2026-09-06", false)!;
    expect(diasComAlgumMomento(novo)).toEqual([90, 94]);
    expect(novo["dc-path-day-95"]).toBeUndefined();
    expect(novo[CHAVE_FEITOS]).toEqual([94]);
    expect(novo[CHAVE_FIGURINHAS]).toEqual([14]);
  });

  test("gestação 5 dias maior: o que era ontem continua sendo ontem", () => {
    const blob = { [CHAVE_ORIGEM]: "2026-09-01", "dc-path-day-99": feito };
    const novo = ajustarADatacao(blob, "2026-08-27", false)!;
    expect(diasComAlgumMomento(novo)).toEqual([104]);
  });

  test("dias seguidos andam juntos, sem um engolir o outro", () => {
    const blob = {
      [CHAVE_ORIGEM]: "2026-09-01",
      "dc-path-day-10": { desafio: true },
      "dc-path-day-11": { w_movement: true },
    };
    const novo = ajustarADatacao(blob, "2026-08-31", false)!;
    expect(novo["dc-path-day-11"]).toEqual({ desafio: true });
    expect(novo["dc-path-day-12"]).toEqual({ w_movement: true });
    expect(novo["dc-path-day-10"]).toBeUndefined();
  });

  test("o pós-parto anda sozinho, sem tocar na gestação", () => {
    const blob = {
      "dc-path-origem-pos": "2026-11-01",
      "dc-path-day-99": feito,
      "dc-path-pos-day-40": feito,
    };
    const novo = ajustarADatacao(blob, "2026-11-03", true)!;
    expect(novo["dc-path-pos-day-38"]).toEqual(feito);
    expect(novo["dc-path-day-99"]).toEqual(feito);
  });
});

describe("o que a correção leva junto", () => {
  test("no pós-parto, a lista dos dias completos anda também", () => {
    const blob = {
      "dc-path-origem-pos": "2026-11-01",
      "dc-path-pos-day-39": feito,
      "dc-path-pos-done-days": [39],
    };
    const novo = ajustarADatacao(blob, "2026-11-02", true)!;
    expect(novo["dc-path-pos-day-38"]).toEqual(feito);
    expect(novo["dc-path-pos-done-days"]).toEqual([38]);
  });

  test("a aula sem recibo muda de número com o dia", () => {
    const blob = { [CHAVE_ORIGEM]: "2026-09-01", "dc-path-aula-sem-recibo": { "100": 4 } };
    const novo = ajustarADatacao(blob, "2026-09-06", false)!;
    expect(novo["dc-path-aula-sem-recibo"]).toEqual({ "95": 4 });
  });

  test("nada vai para o futuro", () => {
    /* A DUM digitada como hoje: o que ela fez ficou no D 7. */
    const blob = { [CHAVE_ORIGEM]: "2026-12-10", "dc-path-day-7": feito };
    const novo = ajustarADatacao(blob, origemDaContagem(hoje, 35), false, hoje)!;
    expect(diasComAlgumMomento(novo)).toEqual([35]);
  });

  test("a mudança do perfil fica anotada; o alinhamento de blobs, não", () => {
    const blob = { [CHAVE_ORIGEM]: "2026-09-01", "dc-path-day-99": feito };
    expect(datacaoMudou(ajustarADatacao(blob, "2026-09-06", false, hoje)!)).toEqual({
      em: "2026-12-10",
      ate: 99,
    });
    expect(datacaoMudou(ajustarADatacao(blob, "2026-09-06", false)!)).toBeNull();
    expect(datacaoMudou(alinharADatacao(blob, { [CHAVE_ORIGEM]: "2026-09-06" }))).toBeNull();
  });

  test("depois da correção, a aba não traz nem paga de novo o que é de antes", () => {
    const blob = { "dc-path-datacao-mudou": { em: "2026-12-10", ate: 100 } };
    /* No dia da correção. */
    expect(depoisDaCorrecao(blob, 95, "2026-12-10")).toEqual({ importar: false, pagar: false });
    /* Nos dias seguintes paga, mas só traz do servidor o que passar do 100. */
    expect(depoisDaCorrecao(blob, 96, "2026-12-11")).toEqual({ importar: false, pagar: true });
    expect(depoisDaCorrecao(blob, 101, "2026-12-16")).toEqual({ importar: true, pagar: true });
    expect(depoisDaCorrecao({}, 95, "2026-12-10")).toEqual({ importar: true, pagar: true });
  });

  test("o blob do aparelho antigo se alinha antes de juntar", () => {
    const novo = { [CHAVE_ORIGEM]: "2026-09-06", "dc-path-day-94": feito };
    const velho = { [CHAVE_ORIGEM]: "2026-09-01", "dc-path-day-99": feito };
    const junto = mesclarBlob(alinharADatacao(velho, novo), novo).blob;
    expect(diasComAlgumMomento(junto)).toEqual([94]);
  });
});

describe("a origem sai das datas do perfil, não do relógio", () => {
  test("DUM, ultrassom (que manda) e nascimento", () => {
    expect(origemDoPerfil({ lmp_date: "2026-09-01" })).toBe("2026-09-01");
    expect(
      origemDoPerfil({
        lmp_date: "2026-09-01",
        reference_date: "2026-11-10",
        reference_weeks: 9,
        reference_days: 3,
      }),
    ).toBe("2026-09-05");
    expect(origemDoPerfil({ lmp_date: "2026-09-01", birth_date: "2027-06-01" })).toBe("2027-06-01");
    expect(origemDoPerfil({})).toBeNull();
  });

  test("bate com o D que o app mostra", () => {
    const perfil = { lmp_date: "2026-09-01" };
    expect(origemDoPerfil(perfil)).toBe(origemDaContagem(hoje, 100));
  });
});

describe("errar a data e consertar não apaga nada", () => {
  const dias = Array.from({ length: 131 }, (_, i) => i + 20);
  const blob = {
    [CHAVE_ORIGEM]: "2026-09-01",
    ...Object.fromEntries(dias.map((D) => [`dc-path-day-${D}`, feito])),
    [CHAVE_FEITOS]: [20, 90, 150],
  };
  const quando = new Date(2027, 0, 29); /* o D 150 */

  test("um mês depois, e 105 dias depois", () => {
    for (const errada of ["2026-10-01", "2026-12-15"]) {
      const ida = ajustarADatacao(blob, errada, false, quando)!;
      const volta = ajustarADatacao(ida, "2026-09-01", false, quando)!;
      expect(diasComAlgumMomento(volta)).toEqual(dias);
      expect(volta[CHAVE_FEITOS]).toEqual([20, 90, 150]);
    }
  });

  test("o dia que cai antes de zero some das telas, e não se mistura", () => {
    const ida = ajustarADatacao(blob, "2026-12-15", false, quando)!;
    expect(diasComAlgumMomento(ida)[0]).toBe(0);
    expect(ida["dc-path-day--85"]).toEqual(feito);
    expect(diasComAlgumMomento(ida)).toHaveLength(46);
  });

  test("a mescla não perde o dia escondido", () => {
    const junto = mesclarBlob(
      { "dc-path-day--3": { desafio: true } },
      { "dc-path-day--3": { w_movement: true } },
    ).blob;
    expect(junto["dc-path-day--3"]).toEqual({ desafio: true, w_movement: true });
  });
});

describe("o ciclo e as sobras", () => {
  test("o ciclo mudar sem a conta mudar também anota", () => {
    const blob = {
      [CHAVE_ORIGEM]: "2026-09-01",
      [CHAVE_CICLO]: "2026-10-01",
      "dc-path-day-99": feito,
    };
    expect(ajustarADatacao(blob, "2026-09-01", false, hoje, "2026-10-01")).toBeNull();
    const novo = ajustarADatacao(blob, "2026-09-01", false, hoje, "2026-11-12")!;
    expect(novo["dc-path-day-99"]).toEqual(feito);
    expect(datacaoMudou(novo)).toEqual({ em: "2026-12-10", ate: 99 });
    expect(novo[CHAVE_CICLO]).toBe("2026-11-12");
  });

  test("a primeira vez que o ciclo é anotado não conta como mudança", () => {
    const blob = { [CHAVE_ORIGEM]: "2026-09-01" };
    const novo = ajustarADatacao(blob, "2026-09-01", false, hoje, "2026-09-01")!;
    expect(datacaoMudou(novo)).toBeNull();
  });

  test("outra gestação não deixa nota", () => {
    const blob = { [CHAVE_ORIGEM]: "2025-01-01", "dc-path-day-280": feito };
    const novo = ajustarADatacao(blob, "2026-09-01", false, hoje, "2026-09-01")!;
    expect(datacaoMudou(novo)).toBeNull();
    expect(diasComAlgumMomento(novo)).toEqual([]);
  });

  test("a aula sem recibo anotada aqui não some na mescla", () => {
    const junto = mesclarBlob(
      { "dc-path-aula-sem-recibo": { "99": 4 } },
      { "dc-path-aula-sem-recibo": {} },
    ).blob;
    expect(junto["dc-path-aula-sem-recibo"]).toEqual({ "99": 4 });
  });
});
