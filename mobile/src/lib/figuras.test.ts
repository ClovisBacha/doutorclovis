import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { bebeDaSemana } from "~/lib/bebe-da-semana";
import { CENAS, FASE_BONUS, FASES, HUMORES } from "~/lib/jornada/caminho";
import {
  desafioDoPos,
  FASES_DO_POS,
  HUMORES_DO_POS,
  SEMANAS_DO_POS,
} from "~/lib/jornada/pos-parto";
import { COMODOS } from "~/lib/quartinho/quarto";

/**
 * AS FIGURAS DO APP (16/12/2026): o humor, a fruta da semana, a fase da trilha
 * e a Bolha pelo caminho e pela casa são arte do app, e não emoji do sistema.
 * Os mapas moram em componentes (têm `require`): aqui se lê o fonte, e se
 * confere que toda chave que a regra pede existe e que o arquivo está lá.
 */
const COMPONENTES = join(import.meta.dir, "..", "componentes");
const ler = (nome: string) => semComentarios(readFileSync(join(COMPONENTES, nome), "utf8"));
const FIGURAS = ler("figuras.ts");
const ARTES = ler("artes.ts");
const bloco = (fonte: string, nome: string) => {
  const i = fonte.indexOf(`const ${nome}`);
  expect(i).toBeGreaterThanOrEqual(0);
  return fonte.slice(i, fonte.indexOf("\n}", i));
};

describe("as figuras", () => {
  test("todo arquivo dos dois mapas existe e tem conteúdo", () => {
    for (const fonte of [FIGURAS, ARTES])
      for (const [, caminho] of fonte.matchAll(/require\("([^"]+)"\)/g)) {
        const arquivo = join(dirname(join(COMPONENTES, "figuras.ts")), caminho!);
        expect({ caminho, existe: existsSync(arquivo) }).toEqual({ caminho, existe: true });
        expect(statSync(arquivo).size).toBeGreaterThan(1000);
      }
  });

  test("cada semana com tamanho tem a sua fruta, e nenhuma fruta sobra", () => {
    const mapa = bloco(FIGURAS, "FRUTAS");
    const doMapa = [...mapa.matchAll(/^ {2}"?([^":\n]+)"?: require/gm)].map((m) => m[1]!);
    const dasSemanas = Array.from({ length: 39 }, (_, i) => bebeDaSemana(i + 4).fruit);
    expect(new Set(doMapa)).toEqual(new Set(dasSemanas));
    expect(doMapa).toHaveLength(39);
  });

  test("todo humor tem a sua carinha, e toda fase, a sua ficha", () => {
    const carinhas = bloco(ARTES, "CARINHA");
    for (const h of [...HUMORES, ...HUMORES_DO_POS]) expect(carinhas).toContain(`  ${h.label}: `);
    const fichas = bloco(FIGURAS, "FICHA_DA_FASE");
    for (const f of [...FASES, FASE_BONUS, ...FASES_DO_POS])
      expect(fichas).toContain(`"${f.emoji}"`);
    expect(
      FIGURAS.slice(FIGURAS.indexOf("const DO_POS")).split("\n]")[0]!.match(/,$/gm),
    ).toHaveLength(SEMANAS_DO_POS);
  });

  test("todo desafio do 4º trimestre tem a sua figura, sem cair na de reserva", () => {
    const mapa = FIGURAS.slice(FIGURAS.indexOf("const FIGURA_DO_DESAFIO")).split("\n];")[0]!;
    const emojis = [...mapa.matchAll(/^ {2}\[[\w.]+, "([^"]+)"\],$/gm)].flatMap((m) =>
      m[1]!.split(" "),
    );
    expect(new Set(emojis).size).toBe(emojis.length);
    const dosDesafios = Array.from({ length: 84 }, (_, i) => desafioDoPos(i + 7)!.emoji);
    expect(new Set(emojis)).toEqual(new Set(dosDesafios));
    /* E nem a bolinha nem o painel do dia escrevem o emoji. */
    for (const t of [join("caminho", "blocos.tsx"), join("jornada", "hoje-pos.tsx")]) {
      expect(ler(t)).not.toMatch(/\{(desafio\.)?emoji\}<|>\s*\{(desafio\.)?emoji\}/);
      expect(ler(t)).toMatch(/figuraDoDesafio\(/);
    }
  });

  test("toda cena da trilha e todo cômodo têm a sua Bolha", () => {
    const cenas = bloco(ARTES, "CENA_DA_TRILHA");
    for (const c of [...CENAS, "festa"]) expect(cenas).toContain(`  ${c}: require`);
    const casa = bloco(ARTES, "BOLHA_DA_CASA");
    for (const c of COMODOS) expect(casa).toContain(`  ${c.id}: {`);
  });

  test("a conversa, a trilha e o painel da semana não desenham emoji do sistema", () => {
    expect(ler(join("bolha", "conversa.tsx"))).not.toMatch(/emoji/i);
    expect(ler(join("jornada", "bebe-nesta-semana.tsx"))).not.toMatch(/emoji/i);
    const blocos = ler(join("caminho", "blocos.tsx"));
    expect(blocos).toMatch(/figuraDaFase\(emoji\)/);
    /* A cena é paisagem: não responde ao toque, e o leitor de tela passa. */
    const cena = blocos.slice(
      blocos.indexOf("const CenaDaSemana"),
      blocos.indexOf("TracadoDoBloco = "),
    );
    expect(cena).toMatch(/pointerEvents="none"/);
    expect(cena).toMatch(/accessibilityElementsHidden/);
    expect(cena).not.toMatch(/filter:/);
  });
});
