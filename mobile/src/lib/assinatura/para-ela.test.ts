import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  cenasParaEla,
  cobrancasEm,
  contaDela,
  linhaDoPreco,
  porQueEstaCena,
} from "~/lib/assinatura/para-ela";
import { PRODUTOS, type Plano } from "~/lib/assinatura/plano";
import type { ProdutoDaLoja } from "~/lib/assinatura/precos";
import { cenasDaVitrine } from "~/lib/assinatura/vitrine";
import type { Pilar } from "~/lib/plano/respostas";

const cenas = cenasDaVitrine({ nomeDoBebe: "Helena", posParto: false });
const ordem = (p: Pilar[]) => cenasParaEla(cenas, p).map((c) => c.id);
const loja = (precos: Partial<Record<Plano, number>>): ProdutoDaLoja[] =>
  (Object.entries(precos) as [Plano, number][]).map(([plano, preco]) => ({
    plano,
    id: PRODUTOS[plano],
    precoTexto: `R$ ${preco.toFixed(2).replace(".", ",")}`,
    preco,
    moeda: "BRL",
    oferta: null,
  }));
const TRES = loja({ anual: 99.9, mensal: 34.9, vitalicio: 249.9 });

describe("o carrossel começa pelo que ela escolheu", () => {
  test("cada escolha traz a sua atividade para a frente", () => {
    expect(ordem([])).toEqual(cenas.map((c) => c.id));
    expect(ordem(["mexer"])[0]).toBe("mexer");
    expect(ordem(["vinculo"])[0]).toBe("ler");
    expect(ordem(["calma"]).slice(0, 2)).toEqual(["meditar", "sons"]);
    /* O que é grátis inteiro não empurra nada. */
    expect(ordem(["aprender", "memorias"])).toEqual(cenas.map((c) => c.id));
    for (const p of [["mexer"], ["calma", "vinculo"]] as Pilar[][])
      expect([...ordem(p)].sort()).toEqual(cenas.map((c) => c.id).sort());
  });

  test("diz por quê, numa linha só, e só do que ela escolheu mesmo", () => {
    expect(porQueEstaCena("meditar", ["calma"])).toBe("Você escolheu momentos de calma");
    expect(porQueEstaCena("ler", ["calma"])).toBeNull();
    expect(porQueEstaCena("casal", ["vinculo"])).toBeNull();
    for (const c of cenas)
      for (const p of ["calma", "mexer", "vinculo", "aprender", "memorias"] as Pilar[])
        expect((porQueEstaCena(c.id, [p]) ?? "").length).toBeLessThanOrEqual(31);
  });

  test("⚠️ o que ela sente e o que a preocupa não entram na venda", () => {
    const raiz = join(import.meta.dir, "../..");
    for (const f of [
      "lib/assinatura/para-ela.ts",
      "lib/assinatura/vitrine.ts",
      "lib/assinatura/bonus.ts",
      "componentes/assinatura/tela.tsx",
      "componentes/assinatura/vitrine.tsx",
      "componentes/assinatura/presente.tsx",
    ]) {
      const s = semComentarios(readFileSync(join(raiz, f), "utf8"));
      expect({ f, usa: /\bsentir\b|preocupac/i.test(s) }).toEqual({ f, usa: false });
    }
  });
});

describe("a conta das semanas dela", () => {
  test("73 dias são três cobranças do mensal: o anual sai menos", () => {
    const c = contaDela(TRES, 73)!;
    expect(c.titulo).toBe("Faltam 73 dias para a data provável");
    expect(c.linhas).toEqual([
      { rotulo: "Mensal até lá, 3 cobranças", valor: "R$ 104,70" },
      { rotulo: "Anual, os 12 meses", valor: "R$ 99,90" },
    ]);
    expect(c.nota).toStartWith("O anual custa menos");
  });

  test("⚠️ perto do parto, a conta diz que o mensal sai menos", () => {
    for (const dias of [1, 20, 45, 60]) {
      const c = contaDela(TRES, dias)!;
      expect(c.nota).toStartWith("Só até lá, o mensal custa menos.");
    }
    expect(contaDela(TRES, 45)!.linhas[0]!.valor).toBe("R$ 69,80");
    expect(contaDela(TRES, 1)!.titulo).toBe("Falta 1 dia para a data provável");
  });

  test("as cobranças: a primeira é hoje, e depois uma a cada 30 dias", () => {
    expect([1, 30, 31, 60, 61, 224].map(cobrancasEm)).toEqual([1, 1, 2, 2, 3, 8]);
  });

  test("sem os dois preços, com oferta, em outra moeda ou depois do parto: nenhuma conta", () => {
    expect(contaDela(null, 73)).toBeNull();
    expect(contaDela(loja({ anual: 99.9 }), 73)).toBeNull();
    expect(contaDela(TRES, null)).toBeNull();
    expect(contaDela(TRES, 0)).toBeNull();
    const oferta = TRES.map((p) =>
      p.plano === "anual"
        ? {
            ...p,
            oferta: {
              modo: "gratis" as const,
              precoTexto: "",
              periodo: { unidade: "dia" as const, quantidade: 7 },
              repeticoes: 1,
            },
          }
        : p,
    );
    expect(contaDela(oferta, 73)).toBeNull();
    expect(
      contaDela(
        TRES.map((p) => (p.plano === "mensal" ? { ...p, moeda: "USD" } : p)),
        73,
      ),
    ).toBeNull();
  });

  test("o preço da primeira tela é o da loja, e some quando ela não responde", () => {
    expect(linhaDoPreco(TRES)).toBe("R$ 99,90 por ano, ou R$ 34,90 por mês");
    expect(linhaDoPreco(loja({ mensal: 34.9 }))).toBe("R$ 34,90 por mês");
    const comGratis = TRES.map((p) =>
      p.plano === "anual"
        ? {
            ...p,
            oferta: {
              modo: "gratis" as const,
              precoTexto: "",
              periodo: { unidade: "semana" as const, quantidade: 1 },
              repeticoes: 1,
            },
          }
        : p,
    );
    expect(linhaDoPreco(comGratis)).toBe("7 dias grátis, depois R$ 99,90 por ano");
    expect(linhaDoPreco(null)).toBeNull();
    expect(linhaDoPreco([])).toBeNull();
  });
});
