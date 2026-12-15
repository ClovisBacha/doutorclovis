import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  acompanharPinca,
  ANDOU,
  deslocamentoDasPaginas,
  gestoDaAlca,
  intencaoDoDedo,
  paginaDepoisDoGesto,
  SEGURAR_PARA_MOVER_MS,
  TRAVAR_PAGINAS_MS,
} from "./gesto";

describe("o gesto num item do quartinho e as páginas dos cômodos (07/12/2026)", () => {
  test("as páginas travam bem antes de o item levantar", () => {
    expect(TRAVAR_PAGINAS_MS).toBeLessThan(SEGURAR_PARA_MOVER_MS / 2);
  });

  test("parado é toque; de lado, com as páginas travadas, anda as páginas; para cima, nada", () => {
    expect(intencaoDoDedo(4, -3, true)).toBe("esperando");
    expect(intencaoDoDedo(-ANDOU - 1, 2, true)).toBe("paginas");
    expect(intencaoDoDedo(3, ANDOU + 5, true)).toBe("nada");
  });

  test("antes da trava, quem anda de lado deixa a rolagem do iPhone virar a página", () => {
    expect(intencaoDoDedo(-30, 0, false)).toBe("nada");
  });

  test("as páginas andam com o dedo, sem passar das pontas", () => {
    const L = 400;
    expect(deslocamentoDasPaginas(1, -100, L, 3)).toBe(500);
    expect(deslocamentoDasPaginas(0, 120, L, 3)).toBe(0);
    expect(deslocamentoDasPaginas(2, -150, L, 3)).toBe(800);
  });

  test("ao soltar: passou da meta ou foi rápido vira; curto e devagar volta; nunca passa das pontas", () => {
    const L = 400;
    expect(paginaDepoisDoGesto(0, -140, 0, L, 3)).toBe(1);
    expect(paginaDepoisDoGesto(1, 140, 0, L, 3)).toBe(0);
    expect(paginaDepoisDoGesto(1, -40, -0.6, L, 3)).toBe(2);
    expect(paginaDepoisDoGesto(1, -40, -0.1, L, 3)).toBe(1);
    expect(paginaDepoisDoGesto(0, 200, 1, L, 3)).toBe(0);
    expect(paginaDepoisDoGesto(2, -200, -1, L, 3)).toBe(2);
  });

  test("a tela: a rolagem trava pelo componente das páginas, e o item só levanta com ela travada", () => {
    const tela = semComentarios(
      readFileSync(join(import.meta.dir, "..", "..", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    const gesto = semComentarios(
      readFileSync(
        join(import.meta.dir, "..", "..", "componentes", "quartinho", "gesto-do-item.ts"),
        "utf8",
      ),
    );
    expect(tela).toMatch(/<PaginasDosComodos/);
    expect(tela).toMatch(/scrollEnabled=\{!travada\}/);
    expect(gesto).toMatch(/PanResponder\.create\(/);
    expect(gesto).toMatch(
      /onPanResponderTerminationRequest: \(\) => modo === "esperando" \|\| modo === "nada"/,
    );
    expect(gesto).toMatch(/TRAVAR_PAGINAS_MS/);
    expect(gesto).toMatch(/paginas\.travadas\(\)/);
    expect(tela).not.toMatch(/scrollEnabled=\{!arrastando\}/);
  });

  test("dois dedos: abrir aumenta, rodar gira, e a conta continua quando o dedo volta", () => {
    const d = (pageX: number, pageY: number) => ({ pageX, pageY });
    const p = acompanharPinca();
    expect(p([d(0, 0)])).toEqual({ fator: 1, giro: 0 });
    expect(p([d(0, 0), d(100, 0)])).toEqual({ fator: 1, giro: 0 });
    const g = p([d(0, 0), d(0, 200)]);
    expect(g.fator).toBeCloseTo(2, 6);
    expect(g.giro).toBeCloseTo(90, 6);
    expect(p([d(0, 0)])).toEqual(g);
    p([d(0, 0), d(100, 0)]);
    expect(p([d(0, 0), d(50, 0)]).fator).toBeCloseTo(1, 6);
  });

  test("as alças: afastar do meio aumenta, rodar em volta dele gira pelo caminho curto", () => {
    expect(gestoDaAlca("tamanho", [100, 100], [150, 100], [200, 100])).toEqual({
      fator: 2,
      giro: 0,
    });
    const g = gestoDaAlca("giro", [0, 0], [-10, 1], [-10, -1]);
    expect(g.giro).toBeGreaterThan(0);
    expect(g.giro).toBeLessThan(20);
  });
});
