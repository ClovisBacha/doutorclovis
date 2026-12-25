import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MOVIMENTOS } from "@/lib/exercicios";
import { SESSAO_DO_CASAL } from "@/lib/sessao-do-casal";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  DEMONSTRACOES,
  demonstracaoNoTempo,
  FOLEGO_MS,
  fraseDoQuePrecisa,
  tempoDeChegar,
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
const blocosDe = (mapa: string) =>
  [...mapa.matchAll(/\n {2}"?([\w-]+)"?: \{([\s\S]*?)\n {2}\}/g)].map((m) => {
    const n = (chave: string) => Number(new RegExp(`${chave}: (\\d+)`).exec(m[2]!)?.[1] ?? 0);
    const arquivo = (trecho: RegExp) => trecho.exec(m[2]!)?.[1];
    return {
      nome: m[1]!,
      texto: m[2]!,
      caixa: [n("largura"), n("altura")] as const,
      meios: n("meios"),
      faixa: arquivo(/fonte: require\("[./]+assets\/poses\/([\w/-]+\.webp)"\)/),
      ciclo: /ciclo: true/.test(m[2]!),
      cheio: arquivo(/cheio: require\("[./]+assets\/poses\/([\w/-]+\.webp)"\)/),
      fotos: [...m[2]!.matchAll(/poses\/((?:pos\/)?[\w-]+-[12]\.webp)/g)].map((x) => x[1]!),
    };
  });
/** O tamanho de um WebP com transparência (o cabeçalho VP8X). */
function tamanhoDe(arquivo: string): readonly [number, number] {
  const b = readFileSync(join(RAIZ, "assets/poses", arquivo));
  expect(b.toString("latin1", 12, 16)).toBe("VP8X");
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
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
      /* Uma posição só: a de quem fica (as pernas no alto). */
      if (!q.some((f) => f.includes("mov/")))
        expect({ id, passos: d.passos.length }).toEqual({ id, passos: 1 });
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
    expect(palco).toMatch(/dois =\s+quieto && !d\.parada/);
    expect(palco).toMatch(/quadro=\{0\}[\s\S]*?quieto \/>[\s\S]*?quadro=\{1\}[\s\S]*?quieto/);
  });
});

/* O movimento do corpo (23/12/2026, o dono: "cada vez mais fiéis ao movimento do
   corpo humano"). */
describe("o caminho do começo ao fim", () => {
  const todos = [...blocosDe(GESTANTE), ...blocosDe(POS)];

  test("as 34 figuras têm os quadros do meio, na mesma caixa", () => {
    expect(todos).toHaveLength(34);
    for (const b of todos) {
      for (const f of [...b.fotos, ...(b.cheio ? [b.cheio] : [])])
        expect({ f, caixa: tamanhoDe(f) }).toEqual({ f, caixa: b.caixa });
      if (b.nome === "pernas-elevadas") continue;
      /* Poucos quadros viram um salto; o arquivo tem que ter os que o mapa diz. */
      expect({ nome: b.nome, basta: b.meios >= 5 }).toEqual({ nome: b.nome, basta: true });
      const [l, a] = b.caixa;
      const deitada = l > a;
      expect({ nome: b.nome, faixa: tamanhoDe(b.faixa!) }).toEqual({
        nome: b.nome,
        faixa: deitada ? [l + 4, (a + 4) * b.meios] : [(l + 4) * b.meios, a + 4],
      });
      /* O iPhone não desenha imagem com mais de 16.384 px de lado. */
      expect(Math.max(...tamanhoDe(b.faixa!))).toBeLessThan(16384);
    }
  });

  test("quem fica na posição continua respirando", () => {
    const [puxa, solta] = FOLEGO_MS;
    expect(solta).toBeGreaterThan(puxa);
    for (const [id, d] of todas) {
      if (d.ritmo[1] !== "segura") continue;
      for (const lista of [blocosDe(GESTANTE), blocosDe(POS)]) {
        const b = lista.find((x) => x.nome === d.figura);
        if (b) expect({ id, respira: !!b.cheio }).toEqual({ id, respira: true });
      }
    }
  });

  test("um círculo volta ao começo sem parar, metade em cada passo", () => {
    const circulos = blocosDe(GESTANTE).filter((b) => b.ciclo);
    expect(circulos.map((b) => b.nome).sort()).toEqual(["circulos-bola", "tornozelo"]);
    /* Ímpar no meio: com o do começo, as duas metades têm o mesmo número de quadros. */
    for (const b of [...circulos, ...blocosDe(POS).filter((b) => b.ciclo)])
      expect(b.meios % 2).toBe(1);
    for (const [, d] of todas)
      if (circulos.some((b) => b.nome === d.figura)) expect(d.ritmo[0]).toBe(d.ritmo[1] as number);
  });

  test("chega dentro do passo, devagar o bastante para acompanhar", () => {
    for (const [id, d] of todas)
      for (const q of [0, 1] as const) {
        const passo = d.ritmo[q] === "segura" ? 60 : (d.ritmo[q] as number);
        const ms = tempoDeChegar(d, q);
        expect({ id, q, cabe: ms <= passo * 1000 }).toEqual({ id, q, cabe: true });
        if (d.passos.length === 1 || d.parada) continue;
        expect({ id, q, calma: ms >= 1000 }).toEqual({ id, q, calma: true });
        /* O ar entra e sai no passo inteiro. */
        if (d.respira) expect(ms).toBeGreaterThan(passo * 900);
      }
  });

  test("quem apoia não sai do lugar", async () => {
    type Juntas = Record<string, readonly [number, number]>;
    const { MOVIMENTOS: receita } = (await import("../../../scripts/juntas-das-poses.mjs")) as {
      MOVIMENTOS: {
        nome: string;
        fonte?: "a" | "b";
        a: Juntas;
        b?: Juntas;
        ca?: Juntas;
        cb?: Juntas;
        ciclo?: (t: number, j: Juntas) => Juntas;
      }[];
    };
    expect(receita.map((m) => m.nome).sort()).toEqual(
      blocosDe(GESTANTE)
        .map((b) => b.nome)
        .sort(),
    );
    /** Onde cada junta está no começo e no fim, como `mover-poses.mjs` as lê. */
    const juntas = (nome: string) => {
      const m = receita.find((x) => x.nome === nome)!;
      const b = { ...m.a, ...m.b };
      const base = m.fonte === "b" ? b : m.a;
      return { de: { ...base, ...m.ca }, ate: { ...(m.fonte ? base : b), ...m.cb } };
    };
    const APOIO: Record<string, readonly string[]> = {
      "agachamento-parede": ["tor", "pon", "cal"], // os pés
      balanco: ["joe", "pun"], // os joelhos e as mãos
      "panturrilha-parede": ["mao", "toF", "ptF", "caF"], // as mãos e o pé da frente
      "costelas-parede": ["mao", "tor"], // as mãos na parede e os pés
      quadril: ["peE", "peD"], // as solas dos pés
      pelve: ["topo", "nuca", "omb", "cal", "pon"], // a cabeça, os ombros e os pés
      piriforme: ["quad"], // o quadril na cadeira
    };
    for (const [nome, fixas] of Object.entries(APOIO)) {
      const { de, ate } = juntas(nome);
      for (const j of fixas) expect({ nome, j, em: ate[j] }).toEqual({ nome, j, em: de[j]! });
    }
    /* No agachamento o joelho não passa da ponta do pé, e as costas deslizam retas. */
    const { de, ate } = juntas("agachamento-parede");
    expect(ate.joe![0]).toBeLessThanOrEqual(ate.pon![0]);
    for (const j of ["topo", "quad", "omb"]) expect(ate[j]![0]).toBe(de[j]![0]);
    /* No balanço e na parede quem viaja é o quadril, para trás. */
    for (const nome of ["balanco", "costelas-parede"])
      expect(juntas(nome).ate.quad![0]).toBeLessThan(juntas(nome).de.quad![0]);
    /* O tornozelo desenha o círculo sem passar do que ele vira (45 graus). */
    const t = receita.find((m) => m.nome === "tornozelo")!;
    const giros = Array.from({ length: 36 }, (_, i) => {
      const { pon } = t.ciclo!(i / 36, t.a);
      return (Math.atan2(pon![1] - t.a.tor![1], pon![0] - t.a.tor![0]) * 180) / Math.PI;
    });
    const neutro = Math.min(...giros);
    expect(Math.max(...giros) - neutro).toBeLessThanOrEqual(60);
  });

  /* Sem canto e tamanho, a camada das setas saía do lugar no iPhone: uma delas
     apontava para o vazio, à direita da figura (23/12/2026). */
  test("as setas ficam presas na caixa da figura", () => {
    const palco = fonte("componentes", "jornada", "palco-do-movimento.tsx");
    const camada = /d\.setas \? \(\s*<Animated\.View\s*style=\{\{([\s\S]*?)<Setas/.exec(palco)?.[1];
    expect(camada).toMatch(/\.\.\.imagem,\s*left: 0,\s*top: 0,/);
  });

  test("tudo no fio nativo, sem laço e sem relógio de quadro em quadro", () => {
    const palco = fonte("componentes", "jornada", "palco-do-movimento.tsx");
    expect(palco).not.toMatch(
      /Animated\.loop|requestAnimationFrame|setInterval|useNativeDriver: false/,
    );
    /* A pausa para a figura onde está, e o fôlego tem fim. */
    expect(palco).toMatch(/if \(!anda \|\| parado \|\| !pronta\) return;/);
    expect(palco).toMatch(/const vezes = Math\.floor\(/);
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
