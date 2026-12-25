import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SEMENTINHAS_A_VENDA } from "~/config";
import { semComentarios } from "@/lib/sem-comentarios";
import { VERSAO_DOS_TERMOS } from "~/lib/juridico/aceite";
import { PACOTES_NA_PRIVACIDADE, SEMENTINHAS_A_VENDA_NOS_TERMOS } from "~/lib/juridico/sementinhas";
import { RAROS } from "~/lib/quartinho/raros";
import {
  aMaisQueOMenor,
  depoisDoPacote,
  fraseDoPacote,
  fraseDoQueCabe,
  leituraDoPacote,
  melhorPreco,
  notaDoAMais,
  oQueCabe,
  pacoteDoProduto,
  PACOTES,
  pacotesEmOrdem,
  pacoteSugerido,
  textoDoBotaoDoPacote,
  type PacoteDaLoja,
} from "~/lib/sementinhas/pacotes";
import { avisarSementinhas, ouvirSementinhas } from "~/lib/sementinhas/saldo";

/** Os preços combinados com o dono (22/12/2026). A tela só mostra os do StoreKit. */
const LOJA: PacoteDaLoja[] = [
  { id: "carroca", precoTexto: "R$ 59,90", preco: 59.9, moeda: "BRL" },
  { id: "saquinho", precoTexto: "R$ 14,90", preco: 14.9, moeda: "BRL" },
  { id: "cesta", precoTexto: "R$ 29,90", preco: 29.9, moeda: "BRL" },
];

describe("os pacotes", () => {
  test("três consumíveis, com o id igual à quantidade", () => {
    expect(PACOTES.map((p) => p.sementinhas)).toEqual([1000, 3000, 7000]);
    for (const p of PACOTES) {
      expect(p.produto).toBe(`br.com.obstetrica.app.sementinhas.${p.sementinhas}`);
      expect(pacoteDoProduto(p.produto)).toBe(p);
    }
    expect(pacoteDoProduto("br.com.obstetrica.app.plus.anual")).toBeFalsy();
  });

  test("em ordem, com o a mais contado dos preços da loja", () => {
    expect(pacotesEmOrdem(LOJA).map((p) => p.id)).toEqual(["saquinho", "cesta", "carroca"]);
    expect(aMaisQueOMenor(LOJA)).toEqual({ cesta: 49, carroca: 74 });
    expect(melhorPreco(LOJA)).toBe("carroca");
    expect(notaDoAMais(LOJA)).toBe(
      "+49% e +74%: quantas sementinhas a mais você leva pelo mesmo valor, em comparação com o Saquinho.",
    );
  });

  test("sem vantagem de verdade, nenhum selo", () => {
    const iguais = LOJA.map((p) => ({
      ...p,
      preco: PACOTES.find((x) => x.id === p.id)!.sementinhas / 100,
    }));
    expect(aMaisQueOMenor(iguais)).toEqual({});
    expect(melhorPreco(iguais)).toBeNull();
    expect(notaDoAMais(iguais)).toBeNull();
    expect(aMaisQueOMenor([LOJA[0]!])).toEqual({});
    expect(melhorPreco([])).toBeNull();
    /* Moedas diferentes não se comparam. */
    expect(aMaisQueOMenor([LOJA[1]!, { ...LOJA[2]!, moeda: "USD" }])).toEqual({});
  });

  test("nasce escolhido o MENOR que completa o item, nunca o maior", () => {
    expect(pacoteSugerido(LOJA, 1)).toBe("saquinho");
    expect(pacoteSugerido(LOJA, 1000)).toBe("saquinho");
    expect(pacoteSugerido(LOJA, 1001)).toBe("cesta");
    expect(pacoteSugerido(LOJA, 3000)).toBe("cesta");
    expect(pacoteSugerido(LOJA, 3001)).toBe("carroca");
    expect(pacoteSugerido(LOJA, 90_000)).toBe("carroca");
    /* Sem item em vista, ou com o item já ao alcance, o do meio. */
    expect(pacoteSugerido(LOJA, null)).toBe("cesta");
    expect(pacoteSugerido(LOJA, 0)).toBe("cesta");
    expect(pacoteSugerido([], 500)).toBeNull();
  });

  test("a conta na frase bate com a conta", () => {
    expect(fraseDoPacote(1240, "cesta", 2800)).toBe("Com a Cesta, dá para levar, e sobram 1.440.");
    expect(fraseDoPacote(1240, "saquinho", 2800)).toBe("Com o Saquinho, faltam 560.");
    expect(fraseDoPacote(1800, "saquinho", 2800)).toBe("Com o Saquinho, dá para levar.");
    expect(fraseDoPacote(1799, "saquinho", 2800)).toBe("Com o Saquinho, falta 1.");
    expect(depoisDoPacote(0, "carroca", 3000)).toEqual({
      novo: 7000,
      completa: true,
      sobra: 4000,
      falta: 0,
    });
  });

  test("“vale um lendário” é verdade para QUALQUER lendário", () => {
    expect(oQueCabe(1000)).toEqual({ lendarios: 0, epicos: 1 });
    expect(oQueCabe(3000)).toEqual({ lendarios: 1, epicos: 0 });
    expect(oQueCabe(7000)).toEqual({ lendarios: 2, epicos: 1 });
    const maisCaro = Math.max(...RAROS.map((r) => r.preco));
    expect(maisCaro).toBeLessThanOrEqual(3000);
    expect(fraseDoQueCabe("saquinho")).toBe("O Saquinho vale um épico da Casa.");
    expect(fraseDoQueCabe("cesta")).toBe("A Cesta vale um lendário da Casa.");
    expect(fraseDoQueCabe("carroca")).toBe(
      "A Carroça florida vale dois lendários e um épico da Casa.",
    );
  });

  test("o botão e o leitor de tela dizem o preço da loja, sem mexer nele", () => {
    const p = { ...LOJA[2]!, precoTexto: "<preço da loja>" };
    expect(textoDoBotaoDoPacote(p)).toBe("Levar 3.000 por <preço da loja>");
    expect(leituraDoPacote(p, 49, "É o que falta")).toBe(
      "Cesta, 3.000 sementinhas, <preço da loja>. 49% a mais pelo mesmo valor. É o que falta",
    );
  });
});

describe("o recado de que chegaram", () => {
  test("a Casa ouve; o item a abrir espera por ela, uma vez só", () => {
    avisarSementinhas();
    avisarSementinhas({ abrir: "roda-gigante" });
    const ouvidos: unknown[] = [];
    const parar = ouvirSementinhas((r) => ouvidos.push(r));
    expect(ouvidos).toEqual([{ abrir: "roda-gigante" }]);
    avisarSementinhas();
    expect(ouvidos).toHaveLength(2);
    parar();
    avisarSementinhas();
    expect(ouvidos).toHaveLength(2);
    ouvirSementinhas((r) => ouvidos.push(r))();
    expect(ouvidos).toHaveLength(2);
  });
});

describe("a entrega (lib/assinatura/loja.ts)", () => {
  const fonte = semComentarios(
    readFileSync(join(import.meta.dir, "..", "assinatura", "loja.ts"), "utf8"),
  );
  test("a compra só termina DEPOIS de o servidor confirmar, e como consumível", () => {
    const f = fonte.slice(fonte.indexOf("function aoReceberPacote("));
    const recusa = f.indexOf("if (!r.ok)");
    const termina = f.indexOf("isConsumable: true", recusa);
    expect(f.indexOf("entregarPacote(")).toBeGreaterThan(-1);
    expect(recusa).toBeGreaterThan(f.indexOf("entregarPacote("));
    expect(termina).toBeGreaterThan(recusa);
    expect(f.slice(recusa, termina)).toContain("return false");
  });
  test("a compra leva a conta dela dentro do recibo", () => {
    expect(fonte).toContain("appAccountToken: uid");
  });
  test("o que ficou por entregar é tentado de novo a cada abertura", () => {
    const vigia = readFileSync(join(import.meta.dir, "..", "assinatura", "usar-plano.ts"), "utf8");
    expect(vigia).toContain("if (SEMENTINHAS_A_VENDA) void loja.entregarPendentes()");
  });
});

describe("ligar a venda", () => {
  test("os textos da venda dizem o que a lei e a Apple cobram", () => {
    const t = SEMENTINHAS_A_VENDA_NOS_TERMOS.join("\n");
    for (const trecho of [
      "cobrada pela Apple",
      "não têm valor em dinheiro",
      "não vencem",
      "reportaproblem.apple.com",
      "Código de Defesa do Consumidor",
      "Se você excluir essa conta, elas se perdem",
    ])
      expect(t).toContain(trecho);
    expect(t).not.toContain("não podem ser compradas");
    expect(PACOTES_NA_PRIVACIDADE.guarda).toContain("o número da compra");
  });
  test.skipIf(!SEMENTINHAS_A_VENDA)("ligada, pede o aceite de uma versão nova dos Termos", () => {
    expect(VERSAO_DOS_TERMOS > "2026-12-22").toBe(true);
  });
});
