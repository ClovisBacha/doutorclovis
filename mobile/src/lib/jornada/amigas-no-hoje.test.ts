import { describe, expect, test } from "bun:test";
import { primeiroNomeDaAmiga } from "~/lib/jornada/amigas";

describe("as amigas no Hoje", () => {
  test("o primeiro nome", () => {
    expect(primeiroNomeDaAmiga("Juliana Almeida")).toBe("Juliana");
    expect(primeiroNomeDaAmiga("  ")).toBe("sua amiga");
    expect(primeiroNomeDaAmiga(null)).toBe("sua amiga");
  });
});

describe("a faixa das amigas nas telas do Hoje", () => {
  const { readFileSync } = require("node:fs") as typeof import("node:fs");
  const { join } = require("node:path") as typeof import("node:path");
  const { semComentarios } = require("@/lib/sem-comentarios") as {
    semComentarios: (s: string) => string;
  };
  const RAIZ = join(import.meta.dir, "..", "..");
  const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

  test("na gestação e no pós-parto, e não no Modo Cuidado", () => {
    const hoje = ler("app", "(abas)", "jornada.tsx");
    expect(hoje).toContain("amigas={<AmigasNoHoje pos={false} />}");
    expect(hoje).toContain("amigas={<AmigasNoHoje pos />}");
    /* O Modo Cuidado é a TelaDoCuidado (18/11/2026): ela não traz as amigas. */
    expect(hoje).toContain("if (dia.cuidado) return <TelaDoCuidado");
    expect(ler("componentes", "jornada", "cuidado.tsx")).not.toContain("AmigasNoHoje");
  });

  test("a linha só aparece com a novidade (16/12/2026): as Amigas moram na trilha", () => {
    const faixa = ler("componentes", "amigas", "faixa-do-hoje.tsx");
    expect(faixa).toContain("if (ganho <= 0) return null;");
    /* O selo da aba da Trilha e a cobrança do bônus continuam saindo daqui. */
    expect(faixa).toContain("mudarSelos({ amigas:");
  });

  test("o bônus da dupla só se cobra na gestação, fora do Modo Cuidado, com a dupla ativa", () => {
    const faixa = ler("componentes", "amigas", "faixa-do-hoje.tsx");
    expect(faixa).toContain('if (!pos && !l.careMode && l.dupla?.estado === "ativa")');
  });
});
