import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MOVIMENTOS } from "@/lib/exercicios";
import { SESSAO_DO_CASAL } from "@/lib/sessao-do-casal";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  DEMONSTRACOES,
  demonstracaoNoTempo,
  fraseDoQuePrecisa,
  type Demonstracao,
} from "./poses-do-mexer";

/* As posições em figura (23/12/2026): todo movimento mostra o começo e o fim, com
   duas instruções curtas, e ninguém fica grávida no pós-parto. */

const RAIZ = join(import.meta.dir, "..", "..", "..");
const fonte = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, "src", ...p), "utf8"));
const MAPA = fonte("componentes", "jornada", "artes-das-poses.ts");
const [GESTANTE, POS] = ["GESTANTE", "POS"].map(
  (n) => new RegExp(`const ${n}\\b[\\s\\S]*?\\n};`).exec(MAPA)![0],
) as [string, string];

/** Os arquivos de uma figura num dos mapas. */
function quadrosDe(mapa: string, figura: string): string[] {
  const chave = /-/.test(figura) ? `"${figura}"` : figura;
  const bloco = new RegExp(`\\n {2}${chave}: \\{[\\s\\S]*?\\n {2}\\}`).exec(mapa)?.[0] ?? "";
  return [...bloco.matchAll(/assets\/poses\/([\w/-]+\.webp)/g)].map((m) => m[1]!);
}
const todas = Object.entries(DEMONSTRACOES) as [string, Demonstracao][];

describe("as posições do Mexer", () => {
  test("todo movimento do catálogo tem a demonstração dele, e nenhuma sobra", () => {
    expect(Object.keys(DEMONSTRACOES).sort()).toEqual(MOVIMENTOS.map((m) => m.id).sort());
  });

  test("o começo e o fim existem em arquivo", () => {
    for (const [id, d] of todas) {
      const q = quadrosDe(GESTANTE, d.figura);
      expect({ id, tem: q.length }).not.toEqual({ id, tem: 0 });
      /* Uma figura só: o que é por dentro, o que é só ficar, e a bola que balança. */
      if (q.length < 2)
        expect({ id, ok: !!d.brilho || !!d.balanca || d.passos.length === 1 }).toEqual({
          id,
          ok: true,
        });
      for (const f of q)
        expect({ f, existe: existsSync(join(RAIZ, "assets/poses", f)) }).toEqual({
          f,
          existe: true,
        });
    }
  });

  test("no pós-parto e no Modo Cuidado ninguém está grávida", () => {
    for (const m of MOVIMENTOS.filter((m) => (m.fases as readonly string[]).includes("pos"))) {
      const f = DEMONSTRACOES[m.id]!.figura;
      const q = quadrosDe(POS, f);
      expect({ f, tem: q.length }).toEqual({ f, tem: quadrosDe(GESTANTE, f).length });
      for (const a of q) {
        expect(a).toStartWith("pos/");
        expect(existsSync(join(RAIZ, "assets/poses", a))).toBe(true);
      }
    }
    expect(fonte("app", "jornada", "mexer.tsx")).toMatch(
      /corpo: Corpo = at\.pos \|\| at\.cuidado \? "pos" : "gestante"/,
    );
  });

  test("as instruções são curtas e não prometem nada", () => {
    for (const [id, d] of todas)
      for (const p of [d.onde, ...d.passos]) {
        expect({ id, p, cabe: p.length <= (d.passos.length === 1 ? 60 : 38) }).toEqual({
          id,
          p,
          cabe: true,
        });
        expect(p).not.toMatch(/alivia|cura|reduz|melhora|previne|faz bem/i);
        expect(p).not.toMatch(/—|você deve|evite|médic/i);
      }
  });

  test("a demonstração dura o movimento, e o que tem dois lados troca na metade", () => {
    for (const m of MOVIMENTOS) {
      const d = DEMONSTRACOES[m.id]!;
      const t = demonstracaoNoTempo(d, m.secs);
      const total = t.reduce((s, x) => s + x.ms, 0) / 1000;
      const ciclo = d.ritmo[1] === "segura" ? 1 : d.ritmo[0] + d.ritmo[1];
      expect({
        id: m.id,
        perto: Math.abs(total - m.secs) <= (d.lados ? ciclo : ciclo / 2) + 0.01,
      }).toEqual({
        id: m.id,
        perto: true,
      });
      expect(t.some((x) => x.espelhada)).toBe(!!d.lados);
      if (d.lados) {
        /* "Agora, do outro lado" se diz uma vez só, e o celular avisa. */
        expect(t.filter((x) => x.troca)).toHaveLength(1);
        expect(t.find((x) => x.troca)).toBe(t.find((x) => x.espelhada)!);
        const um = t.filter((x) => !x.espelhada).reduce((s, x) => s + x.ms, 0);
        expect(Math.abs(um - (total * 1000) / 2)).toBeLessThan(1);
        /* E o passo a passo escrito também manda trocar. */
        expect(m.passos.join(" ")).toMatch(/outro lado|troque|cada lado/i);
      }
    }
  });

  test("diz o que deixar por perto, uma vez cada coisa", () => {
    expect(fraseDoQuePrecisa(["ombros", "bracos"])).toBeNull();
    expect(fraseDoQuePrecisa(["ombros", "torcao"])).toBe("Deixe por perto: uma cadeira firme.");
    expect(fraseDoQuePrecisa(["pescoco", "torcao", "pelve", "joelho-ao-peito"])).toBe(
      "Deixe por perto: uma cadeira firme, uma parede livre, um tapete ou a cama e travesseiros.",
    );
  });

  test("com reduzir movimento, o começo e o fim ficam lado a lado, parados", () => {
    const palco = fonte("componentes", "jornada", "palco-do-movimento.tsx");
    expect(palco).toMatch(/const quieto = useMovimentoReduzido\(\);/);
    expect(palco).toMatch(/dois = quieto && !d\.parada/);
    expect(palco).toMatch(/quadro=\{0\}[\s\S]*?quieto \/>[\s\S]*?quadro=\{1\}[\s\S]*?quieto/);
  });
});

describe("as figuras do Para vocês dois", () => {
  test("cada gesto da sessão tem a sua, em arquivo", () => {
    for (const f of new Set(SESSAO_DO_CASAL.blocos.map((b) => b.figura).filter(Boolean))) {
      expect(MAPA).toContain(`assets/poses/casal-${f}-1.webp`);
      expect(existsSync(join(RAIZ, "assets/poses", `casal-${f}-1.webp`))).toBe(true);
    }
  });
});
