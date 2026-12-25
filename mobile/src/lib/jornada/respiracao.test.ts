import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { DURACAO_DA_FASE, instanteNoTempo, toquesDaFase } from "./respiracao";

const intervalos = (ms: number[]) => ms.slice(1).map((t, i) => t - ms[i]!);

describe("a vibração no ritmo da respiração (23/11/2026)", () => {
  test("inspirar aperta o passo e ganha força; segurar é silêncio; soltar espaça", () => {
    const inspire = toquesDaFase("inspire");
    const solte = toquesDaFase("solte");
    expect(toquesDaFase("segure")).toEqual([]);
    expect(inspire.length).toBeGreaterThanOrEqual(10);
    expect(solte.length).toBeGreaterThanOrEqual(10);
    const ai = intervalos(inspire.map((t) => t.ms));
    const as = intervalos(solte.map((t) => t.ms));
    for (let i = 1; i < ai.length; i++) expect(ai[i]!).toBeLessThan(ai[i - 1]!);
    for (let i = 1; i < as.length; i++) expect(as[i]!).toBeGreaterThan(as[i - 1]!);
    expect(inspire[0]!.forca).toBe("macio");
    expect(inspire.at(-1)!.forca).toBe("medio");
    expect(solte.at(-1)!.forca).toBe("macio");
    expect(solte.some((t) => t.forca === "medio")).toBe(false);
  });

  test("todo toque cai dentro da fase, e o primeiro marca o começo dela", () => {
    for (const fase of ["inspire", "solte"] as const) {
      const t = toquesDaFase(fase);
      expect(t[0]!.ms).toBe(0);
      for (const x of t) expect(x.ms).toBeLessThan(DURACAO_DA_FASE[fase] * 1000);
    }
  });
});

describe("a tela de respirar (catraca do fonte)", () => {
  const RAIZ = join(import.meta.dir, "..", "..");
  const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

  const sessao = () =>
    /\nfunction Sessao\(\{[\s\S]*?\n\}\n/.exec(ler("app", "jornada", "meditar.tsx"))![0];

  test("a sessão é a flor no azul-noite, e vibra no ritmo", () => {
    const tela = ler("app", "jornada", "meditar.tsx");
    expect(sessao()).toMatch(/<FlorDeBolhas respiro=\{respiro\}/);
    expect(tela).not.toMatch(/function Circulo|<Circulo/);
    expect(tela).toMatch(/toquesDaFase\(inst\.fase\)/);
    expect(sessao()).toMatch(/<FundoDaSessao \/>/);
    expect(tela).toMatch(/rotulo="Vibrar no ritmo"/);
  });

  test("a flor enche e esvazia sem tranco, e nada ali fica em laço", () => {
    expect(sessao()).toMatch(
      /toValue: ESCALA_RESPIRO\[inst\.fase\][\s\S]{0,160}easing: Easing\.inOut\(Easing\.sin\)/,
    );
    expect(sessao()).not.toMatch(/Animated\.loop/);
    expect(ler("componentes", "jornada", "flor-de-bolhas.tsx")).not.toMatch(
      /Animated\.loop|useNativeDriver: false|shadowRadius/,
    );
  });

  test("a chegada não gasta o tempo da sessão, e um toque a pula", () => {
    const s = sessao();
    expect(s).toMatch(/const parado = pausada \|\| chegando;/);
    for (const trava of [
      /if \(parado\) return;\s*const r = relogio\.current;/,
      /if \(parado \|\| t >= total\) return;/,
      /if \(parado \|\| !vibrar/,
      /if \(parado \|\| !voz \|\| !falaAgora\)/,
    ])
      expect(s).toMatch(trava);
    expect(s).toMatch(
      /onPress=\{\(\) => \(chegando \? setChegando\(false\) : cromo\.alternar\(\)\)\}/,
    );
  });

  test("os controles saem da frente, e nunca de quem usa o leitor de tela", () => {
    const tela = ler("app", "jornada", "meditar.tsx");
    expect(sessao()).toMatch(/useCromo\(parado \|\| folha\)/);
    expect(tela).toMatch(/const fica = preso \|\| leitor;/);
    /* O vidro do iOS não pode ficar dentro de uma vista translúcida: desliza. */
    expect(sessao()).toMatch(/translateY: cromo\.valor[\s\S]*?<ControlesDaSessao/);
  });

  test("as pétalas são luz que soma, numa família só, e a Bolha dorme antes", () => {
    const flor = ler("componentes", "jornada", "flor-de-bolhas.tsx");
    expect(flor).toMatch(/mixBlendMode: "screen"/);
    expect(flor).toMatch(/isolation: "isolate"/);
    expect(flor).toMatch(/source=\{BOLHA\.dormindo\}/);
    const petalas = /florDoRespiro = \{\s*petalas: \[([^\]]+)\]/
      .exec(ler("tema", "index.ts"))![1]!
      .match(/#[0-9a-f]{6}/g)!;
    expect(petalas).toHaveLength(6);
    /* Do azul ao lilás: em todas, o azul é a cor que manda. */
    for (const p of petalas) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.slice(i, i + 2), 16)) as [
        number,
        number,
        number,
      ];
      expect({ p, azul: b >= r && b >= g }).toEqual({ p, azul: true });
    }
  });
});

describe("sem segurar o ar (10/12/2026)", () => {
  test("o ciclo tem os mesmos 16 s, sem a pausa de ar preso", () => {
    const ciclo = Array.from({ length: 16 }, (_, s) => instanteNoTempo(s, true).fase);
    expect(ciclo).toEqual([
      ...Array(4).fill("inspire"),
      ...Array(8).fill("solte"),
      ...Array(4).fill("livre"),
    ]);
    expect(instanteNoTempo(16, true)).toMatchObject({ ciclo: 1, fase: "inspire" });
    expect(toquesDaFase("livre")).toEqual([]);
  });

  test("sem a escolha, o compasso continua o 4-4-8 do site", () => {
    expect(instanteNoTempo(4).fase).toBe("segure");
    expect(instanteNoTempo(8).fase).toBe("solte");
  });
});
