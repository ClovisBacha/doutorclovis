import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CONQUISTAS } from "@/lib/conquistas";
import { semComentarios } from "@/lib/sem-comentarios";
import { MARCOS } from "~/lib/jornada/caminho";
import { SECOES } from "~/lib/jornada/conquistas";
import { MARCOS_DA_REDE } from "~/lib/jornada/marcos-da-rede";

/**
 * A sala de troféus tem o desenho da Casa (23/12/2026), e não o emoji do
 * sistema. O mapa se lê do código, porque o `require` de uma arte não abre aqui.
 */
const SRC = join(import.meta.dir, "..");
const COMPONENTES = join(SRC, "componentes");
const de = (...p: string[]) => semComentarios(readFileSync(join(SRC, ...p), "utf8"));
const MAPA = de("componentes", "figuras-das-conquistas.ts");
const estrela = /const ESTRELA: number = require\("([^"]+)"\)/.exec(MAPA)![1]!;

function doMapa(nome: string): Map<string, string> {
  const bloco = new RegExp(`export const ${nome}[^=]*= \\{([\\s\\S]*?)\\n\\};`).exec(MAPA)![1]!;
  return new Map(
    [...bloco.matchAll(/^\s*"?([\w-]+)"?: (?:require\("([^"]+)"\)|ESTRELA),$/gm)].map((m) => [
      m[1]!,
      m[2] ?? estrela,
    ]),
  );
}

describe("as figuras das conquistas", () => {
  test("cada conquista tem a sua, e nenhuma se repete", () => {
    const mapa = doMapa("FIGURA_DA_CONQUISTA");
    expect([...mapa.keys()].sort()).toEqual(CONQUISTAS.map((c) => c.key).sort());
    expect(new Set(mapa.values()).size).toBe(mapa.size);
  });

  test("cada seção e cada marco também", () => {
    expect([...doMapa("FIGURA_DA_SECAO").keys()].sort()).toEqual(SECOES.map((s) => s.chave).sort());
    expect([...doMapa("FIGURA_DO_MARCO_DA_REDE").keys()].sort()).toEqual(
      MARCOS_DA_REDE.map((m) => m.chave).sort(),
    );
    expect([...doMapa("FIGURA_DO_MARCO_DA_SEMANA").keys()].sort()).toEqual(
      Object.keys(MARCOS).sort(),
    );
  });

  test("toda arte do mapa existe", () => {
    const faltam = [...MAPA.matchAll(/require\("([^"]+)"\)/g)]
      .map((m) => m[1]!)
      .filter((caminho) => !existsSync(join(COMPONENTES, caminho)));
    expect(faltam).toEqual([]);
  });

  test("nenhuma tela volta a desenhar o emoji de uma conquista ou de um marco", () => {
    for (const tela of [
      ["componentes", "recompensas", "conquistas.tsx"],
      ["componentes", "recompensas", "marcos-da-rede.tsx"],
      ["componentes", "recompensas", "pecas.tsx"],
      ["app", "jornada", "semana.tsx"],
      ["app", "(abas)", "jornada.tsx"],
    ]) {
      const codigo = de(...tela);
      expect({ tela: tela.at(-1), emoji: /\.emoji\b|🌱/.test(codigo) }).toEqual({
        tela: tela.at(-1),
        emoji: false,
      });
    }
  });
});
