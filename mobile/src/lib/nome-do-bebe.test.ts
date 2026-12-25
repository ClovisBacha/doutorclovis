import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { preencher } from "~/lib/bolha/escolher";
import { comPreposicao, contrairSemNome } from "~/lib/nome-do-bebe";

/* Quem ainda não escolheu o nome lia "Cuidar de você é cuidar de o bebê"
   (23/12/2026). O nome vai sem artigo; "o bebê" junta o dele à preposição. */

const SRC = join(import.meta.dir, "..");
const ERRADO = /(^|[^\p{L}])(de|em|a|por) o bebê/iu;

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) return arquivos(p);
    return /\.(tsx?|json)$/.test(nome) && !/\.test\.tsx?$/.test(nome) ? [p] : [];
  });
}

describe("o nome do bebê depois de uma preposição", () => {
  test("com nome, sem artigo; sem nome, contraído", () => {
    expect(comPreposicao("de", "Helena")).toBe("de Helena");
    expect(comPreposicao("de", null)).toBe("do bebê");
    expect(comPreposicao("em", "  ")).toBe("no bebê");
    expect(comPreposicao("a")).toBe("ao bebê");
    expect(comPreposicao("por")).toBe("pelo bebê");
  });

  test("só a preposição solta contrai: 'para {bebe}' e o meio de uma palavra ficam", () => {
    expect(contrairSemNome("Ler para {bebe}, e o sono de {bebe}.")).toBe(
      "Ler para {bebe}, e o sono do bebê.",
    );
    expect(contrairSemNome("Já {bebe} dorme")).toBe("Já {bebe} dorme");
  });

  /* Todo molde do app, lido do fonte: os recados, as falas, as perguntas. */
  test("nenhum molde do app escreve 'de o bebê' para quem não tem nome", () => {
    const moldes = arquivos(join(SRC, "lib")).flatMap((p) =>
      [
        ...semComentarios(readFileSync(p, "utf8")).matchAll(
          /"((?:[^"\\\n]|\\.)*\{bebe\}[^"\n]*)"/g,
        ),
      ].map((m) => m[1]!),
    );
    expect(moldes.length).toBeGreaterThan(80);
    const contraidos = moldes.filter((m) => contrairSemNome(m) !== m);
    expect(contraidos.length).toBeGreaterThan(5);
    for (const m of moldes) {
      expect(preencher(m, { nomeDela: "Ana", nomeDoBebe: null })).not.toMatch(ERRADO);
      expect(preencher(m, { nomeDela: "Ana", nomeDoBebe: "Helena" })).not.toMatch(
        /\b(da|na|à|pela|do|no|ao|pelo) Helena/,
      );
    }
  });

  /* Nas telas: um "de {quem}" com "o bebê" de reserva é o defeito voltando. */
  test("nenhuma tela junta a preposição a uma variável que pode ser 'o bebê'", () => {
    for (const p of [...arquivos(join(SRC, "app")), ...arquivos(join(SRC, "componentes"))]) {
      const texto = semComentarios(readFileSync(p, "utf8"));
      const nomes = [...texto.matchAll(/const (\w+) = [^;\n]*(?:\?\?|\|\|) "o bebê"/g)].map(
        (m) => m[1]!,
      );
      for (const n of nomes) {
        const solta = new RegExp(`(^|[^\\p{L}])(de|em|a|por) \\$?\\{${n}\\}`, "mu");
        expect({ p, n, erra: solta.test(texto) }).toEqual({ p, n, erra: false });
      }
    }
  });
});
