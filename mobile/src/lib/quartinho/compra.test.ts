import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { avisoDoApoio, falaDaRecusa, falaDoApoioQueFalta, leituraNova } from "./compra";
import { alternar, faltaOApoio, PRECISA_DE, QUARTO_INICIAL, type IdDoItem } from "./quarto";

const TELA = semComentarios(
  readFileSync(join(import.meta.dir, "../../app/(abas)/quartinho.tsx"), "utf8"),
);
const COMPRA = /const comprar = useCallback\(async[\s\S]*?\n {2}\}, \[/.exec(TELA)![0];

describe("a compra na Casa (a revisão de 23/12/2026)", () => {
  test("a recusa fala com a mãe, e nunca mostra o código do banco", () => {
    expect(falaDaRecusa({ motivo: "saldo_insuficiente", balance: 40 }, 100)).toBe(
      "Faltam 60 sementinhas para este.",
    );
    expect(falaDaRecusa({ motivo: "saldo_insuficiente", balance: 99 }, 100)).toBe(
      "Falta 1 sementinha para este.",
    );
    expect(falaDaRecusa({ motivo: "saldo_insuficiente", balance: 1000 }, 3000)).toContain("2.000");
    for (const motivo of ["erro_de_banco", "Erro no banco: 42883", null, undefined]) {
      const fala = falaDaRecusa({ motivo }, 100);
      expect(fala).not.toMatch(/banco|erro|undefined|null|_/i);
      expect(fala).toContain("continuam aí");
    }
    expect(COMPRA).not.toMatch(/r\.error/);
  });

  test("o que fica em cima de um móvel avisa antes, e não diz que entrou", () => {
    for (const id of Object.keys(PRECISA_DE) as IdDoItem[]) {
      const vazio = { ...QUARTO_INICIAL, postos: [] };
      expect(alternar(vazio, id).postos).not.toContain(id);
      expect(avisoDoApoio(vazio, id)).toContain("não está no quarto");
      expect(falaDoApoioQueFalta(vazio, id)).toMatch(/^É seu! Ponha/);
      const com = { ...vazio, postos: [PRECISA_DE[id]!] };
      expect(faltaOApoio(com, id)).toBeNull();
      expect(avisoDoApoio(com, id)).toBeNull();
      expect(falaDoApoioQueFalta(com, id)).toBeNull();
    }
    /* "Já pus" só depois de conferir que o item entrou. */
    expect(COMPRA.indexOf("if (!entrou)")).toBeGreaterThan(0);
    expect(COMPRA.indexOf("Já pus")).toBeGreaterThan(COMPRA.indexOf("if (!entrou)"));
  });

  test("a leitura que falha não apaga o saldo que estava na tela", () => {
    const saldo = { balance: 10 };
    expect(leituraNova(saldo, null)).toBe(saldo);
    expect(leituraNova<typeof saldo>("lendo", null)).toBeNull();
    expect(leituraNova<typeof saldo>(null, saldo)).toBe(saldo);
  });

  test("o saldo é lido a cada volta à Casa, e uma leitura velha não escreve por cima", () => {
    expect(TELA).toMatch(/if \(!aVista \|\| .*RELER_DEPOIS_DE_MS\) return;\s*void reler\(\);/);
    expect(TELA).toMatch(/if \(vez !== leitura\.current\) return null;/);
    expect(COMPRA.indexOf("leitura.current++")).toBeLessThan(COMPRA.indexOf("comprarItem("));
  });

  test("dois toques não compram duas vezes, e a rede que cai é conferida", () => {
    expect(COMPRA).toMatch(/naCompra\.current \|\| !quarto/);
    expect(COMPRA).toMatch(/finally \{\s*naCompra\.current = false;/);
    expect(COMPRA).toMatch(/if \(!r\) \{\s*const c = await reler\(\);\s*if \(c\?\.owned\.includes/);
  });
});
