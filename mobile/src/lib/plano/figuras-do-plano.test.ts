import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  OPCOES_DA_FASE,
  opcoesDaPreocupacao,
  OPCOES_DO_MOMENTO,
  OPCOES_DO_PILAR,
  OPCOES_DO_SENTIR,
} from "~/lib/plano/passos";

/**
 * TODA RESPOSTA DO FUNIL TEM A SUA FIGURA (23/12/2026): os cartões que se tocam
 * no lugar das listas. Uma opção nova sem figura abriria um cartão vazio.
 */

const ARQUIVO = join(import.meta.dir, "../../componentes/figuras-do-plano.ts");
const FONTE = semComentarios(readFileSync(ARQUIVO, "utf8"));

/** As chaves de um mapa do arquivo (`export const X ... = { ... };`). */
function chaves(nome: string): string[] {
  const corpo = FONTE.split(`export const ${nome}`)[1]!.split("= {")[1]!.split("};")[0]!;
  return [...corpo.matchAll(/^\s*"?([\w-]+)"?:/gm)].map((m) => m[1]!).sort();
}

describe("as figuras do funil", () => {
  test("cada opção tem uma, e nenhuma sobra", () => {
    const valores = (o: readonly { valor: string }[]) => [...new Set(o.map((x) => x.valor))].sort();
    expect(chaves("FIGURA_DA_FASE")).toEqual(valores(OPCOES_DA_FASE));
    expect(chaves("FIGURA_DO_SENTIR")).toEqual(valores(OPCOES_DO_SENTIR));
    expect(chaves("FIGURA_DA_PREOCUPACAO")).toEqual(
      valores([...opcoesDaPreocupacao("gravida"), ...opcoesDaPreocupacao("nasceu")]),
    );
    expect(chaves("FIGURA_DO_PILAR")).toEqual(valores(OPCOES_DO_PILAR));
    expect(chaves("FIGURA_DO_MOMENTO")).toEqual(valores(OPCOES_DO_MOMENTO));
  });

  test("todo arquivo existe, e nenhum é um bebê desenhado", () => {
    const artes = [...FONTE.matchAll(/require\("([^"]+)"\)/g)].map((m) => m[1]!);
    expect(artes.length).toBeGreaterThan(10);
    expect(artes.filter((a) => !existsSync(resolve(dirname(ARQUIVO), a)))).toEqual([]);
    expect(artes.filter((a) => /bebe/i.test(a))).toEqual([]);
  });
});
