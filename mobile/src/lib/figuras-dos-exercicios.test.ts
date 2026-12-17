import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { CARTAS } from "@/lib/cartas-do-bebe";
import { SONS_CONTINUOS } from "@/lib/som-receitas";
import { semComentarios } from "@/lib/sem-comentarios";
import { COMO_ESTOU, TEMAS_DE_MEDITACAO } from "~/lib/jornada/meditacao";
import { PERGUNTAS_NO_APP, semEmoji } from "~/lib/jornada/gratidao";

/**
 * AS FIGURAS DOS EXERCÍCIOS (17/12/2026), no desenho da Casa. O dono: "a imagem
 * do rolinho de yoga, a imagem do respirar com o bebê, todos esses ícones, eles
 * ainda são antigos". Aqui se lê o fonte (o mapa tem `require`).
 */
const SRC = resolve(import.meta.dir, "..");
const MAPA = "componentes/figuras-dos-exercicios.ts";
const ler = (f: string) => semComentarios(readFileSync(join(SRC, f), "utf8"));
const fonte = ler(MAPA);
const telas = (readdirSync(SRC, { recursive: true }) as string[]).filter(
  (f) => /\.tsx?$/.test(f) && !f.includes(".test."),
);

describe("as figuras dos exercícios", () => {
  test("todo arquivo do mapa e dos sons existe e tem conteúdo", () => {
    const sons = ler("lib/audio/sons-de-fundo.ts");
    for (const [texto, pasta] of [
      [fonte, "componentes"],
      [sons, "lib/audio"],
    ] as const)
      for (const [, caminho] of texto.matchAll(/require\("([^"]+\.webp)"\)/g)) {
        const arquivo = resolve(SRC, pasta, caminho!);
        expect({ caminho, existe: existsSync(arquivo) }).toEqual({ caminho, existe: true });
        expect(statSync(arquivo).size).toBeGreaterThan(1000);
      }
  });

  test("nenhuma tela dos exercícios volta às artes antigas do site", () => {
    const antigas = telas.filter((f) => /src\/assets\/(grades|sons|bebe)\//.test(ler(f)));
    expect(antigas.map((f) => relative(".", f))).toEqual([]);
  });

  test("todo tema, toda resposta do fim e todo som têm a sua figura", () => {
    const bloco = (nome: string) => {
      const i = fonte.indexOf(`const ${nome}`);
      return fonte.slice(i, fonte.indexOf("\n}", i));
    };
    const chaves = (b: string) => [...b.matchAll(/^ {2}"?([^":\n]+)"?: /gm)].map((m) => m[1]!);
    expect(chaves(bloco("FIGURA_DO_TEMA"))).toEqual(TEMAS_DE_MEDITACAO.map((t) => t.tema));
    expect(chaves(bloco("CARINHA_DO_FECHAMENTO"))).toEqual(COMO_ESTOU.map((c) => c.label));
    const sons = ler("lib/audio/sons-de-fundo.ts");
    const artes = sons.slice(sons.indexOf("ARTE_DO_SOM"));
    const doMapa = chaves(artes.slice(0, artes.indexOf("\n}")));
    expect(new Set(doMapa)).toEqual(new Set(SONS_CONTINUOS));
  });

  test("toda carta tem a sua figura, sem cair no envelope de reserva", () => {
    const mapa = fonte.slice(fonte.indexOf("const FIGURA_DA_CARTA"));
    const emojis = [
      ...CARTAS.map((c) => c.emoji),
      ...readFileSync(join(SRC, "lib/jornada/cartas.ts"), "utf8").matchAll(
        /^ {4}emoji: "([^"]+)"/gm,
      ),
    ].map((m) => (typeof m === "string" ? m : m[1]!));
    expect(emojis.length).toBeGreaterThan(30);
    expect([...new Set(emojis)].filter((e) => !mapa.includes(`"${e}":`))).toEqual([]);
  });

  test("os exercícios não desenham emoji do sistema, nem nas fichinhas", () => {
    for (const t of ["meditar", "bebe", "gratidao", "mexer", "casal"])
      expect(ler(`app/jornada/${t}.tsx`)).not.toMatch(/\{\s*\w+\.emoji\s*\}/);
    for (const { app, site } of Object.values(PERGUNTAS_NO_APP))
      for (const f of [...app.fichas, ...site.fichas]) {
        expect(semEmoji(f)).toMatch(/^[A-ZÀ-Ý].*[a-zà-ÿ]$/);
        expect(f.startsWith(semEmoji(f))).toBe(true);
      }
  });
});
