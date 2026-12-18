import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  bloquear,
  chaveDasBloqueadas,
  lerBloqueadas,
  linkDaDenuncia,
  semAsBloqueadas,
} from "./bloqueio";

const RAIZ = join(import.meta.dir, "..", "..");
const codigo = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

describe("denunciar e bloquear nas Amigas (02/12/2026)", () => {
  test("a lista do aparelho: lida com cuidado, sem repetir, e por conta", () => {
    expect(lerBloqueadas(null)).toEqual([]);
    expect(lerBloqueadas("x")).toEqual([]);
    expect(lerBloqueadas('["a", 3, "", "a", "b"]')).toEqual(["a", "b"]);
    expect(lerBloqueadas(["a", null, "c"])).toEqual(["a", "c"]);
    expect(bloquear(["a"], "a")).toEqual(["a"]);
    expect(bloquear(["a"], "b")).toEqual(["a", "b"]);
    /* `dc-`: apagada no sair, como todo cache por conta. */
    expect(chaveDasBloqueadas("u1")).toBe("dc-amigas-bloqueadas:u1");
  });

  test("os pedidos de quem ela bloqueou não aparecem", () => {
    const pedidos = [
      { id: "a", nome: "Ana" },
      { id: "b", nome: "Bia" },
    ];
    expect(semAsBloqueadas(pedidos, ["a"]).map((p) => p.id)).toEqual(["b"]);
    expect(semAsBloqueadas(pedidos, [])).toEqual(pedidos);
  });

  test("a denúncia vai por e-mail ao contato, com o nome e o código", () => {
    const l = linkDaDenuncia("contato@x.com", "Ana Paula", "id-123");
    expect(l.startsWith("mailto:contato@x.com?subject=")).toBe(true);
    expect(decodeURIComponent(l)).toContain("Ana Paula (código id-123)");
  });

  test("a tela da amiga tem Denunciar, Bloquear e Sair; os pedidos passam pelo filtro", () => {
    const tela = codigo("app", "amigas", "[id].tsx");
    for (const t of ["Denunciar", "Bloquear", "Sair da amizade"]) expect(tela).toContain(`"${t}"`);
    expect(tela).toMatch(/linkDaDenuncia\(/);
    expect(tela).toMatch(/chaveDasBloqueadas\(/);
    const economia = codigo("componentes", "amigas", "economia.ts");
    expect(economia.match(/semAsBloqueadas\(/g)?.length).toBeGreaterThanOrEqual(2);
  });
});
