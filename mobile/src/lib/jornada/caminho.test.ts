import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { HUMORES_DA_CONVERSA } from "~/lib/bolha/conversa";
import { tituloDaAulaDoApp } from "~/lib/jornada/aulas-do-app";
import {
  ajusteDoProximoCartao,
  cartaoDepoisDeHoje,
  ALTURA,
  BALAO_DE_HOJE,
  cenaDaSemana,
  coresDaSemana,
  degradeDaMoeda,
  FASE_BONUS,
  FASES,
  HUMORES,
  lugarDaCena,
  MARCOS,
  marcouHumorHoje,
  meioDeHoje,
  montarCaminho,
  novoCheckin,
  tomFuturo,
  tomPerdido,
  xDoPasso,
} from "~/lib/jornada/caminho";

/* O fonte do Caminho do site — a referência que esta régua copia. */
const SITE = readFileSync(
  join(import.meta.dir, "..", "..", "..", "..", "src", "components", "gestacao-path.tsx"),
  "utf8",
);

function canal(hex: string): number[] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Igual ao hex do site com no máximo 1 de diferença por canal (arredondamento). */
function quase(obtido: string, esperado: string) {
  const a = canal(obtido);
  const b = canal(esperado);
  for (let i = 0; i < 3; i++) expect(Math.abs(a[i] - b[i])).toBeLessThanOrEqual(1);
}

describe("o Caminho do app é o mesmo do site", () => {
  test("as fases são as mesmas semanas; só duas têm nome do app", () => {
    /* "Primeiros chutes" virava prazo e "Reta final" começava na 29ª. */
    const NOMES_DO_APP: Record<string, string> = {
      "Sentidos despertando": "Primeiros chutes",
      "Ganhando corpo": "Reta final",
    };
    for (const f of [...FASES, FASE_BONUS]) {
      const nome = NOMES_DO_APP[f.name] ?? f.name;
      const linha = `{ n: ${f.n}, from: ${f.from}, to: ${f.to}, emoji: "${f.emoji}", name: "${nome}" }`;
      expect(SITE).toContain(linha);
    }
  });

  test("os marcos que ficaram são os do site; os de exame e conduta saíram", () => {
    for (const [semana, m] of Object.entries(MARCOS)) {
      const trocados: Record<string, string> = {
        "Dedinhos surgindo": "Coração batendo",
        "Olhinhos amadurecendo": "Sente a luz",
      };
      const label = trocados[m.label] ?? m.label;
      expect(SITE).toContain(`${semana}: { emoji: "${m.emoji}", label: "${label}" }`);
      expect(m.label).not.toMatch(
        /nucal|morfológico|viabilidade|crescimento|monitoramento|indução/i,
      );
    }
    expect(Object.keys(MARCOS).map(Number)).toEqual([4, 8, 16, 28, 36, 40]);
  });

  test("os humores do check-in são os mesmos", () => {
    /* Os cinco do site, e o "Triste", que é do app (é ele que abre o apoio). */
    expect(HUMORES.map((h) => h.label)).toEqual([...HUMORES_DA_CONVERSA]);
    for (const h of HUMORES)
      if (h.label !== "Triste")
        expect(SITE).toContain(`{ emoji: "${h.emoji}", label: "${h.label}" }`);
  });

  test("as alturas da trilha são as do site, menos a folga do balão de hoje", () => {
    expect(SITE).toContain(`const IDAY_ROW = ${ALTURA.dia};`);
    /* O balão do app diz o assunto da aula em até duas linhas (16/12/2026). */
    expect(ALTURA.folgaDeHoje).toBeGreaterThanOrEqual(100);
    expect(SITE).toContain(`const IWEEK_HEADER = ${ALTURA.semana};`);
    expect(SITE).toContain(`const IBANNER_ROW = ${ALTURA.fase};`);
  });

  test("a onda das bolinhas é a do site", () => {
    expect(SITE).toContain("casaDoDesenho(50 + 26 * Math.sin((r * Math.PI) / 4))");
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(xDoPasso)).toEqual([
      50, 68.385, 76, 68.385, 50, 31.615, 24, 31.615,
    ]);
  });
});

describe("as cores das semanas", () => {
  /* Os hex de referência saem das fórmulas do site (oklch e color-mix em
     oklab), convertidos para sRGB. */
  test("semana 1: rosé da marca, nos três estados", () => {
    const c = coresDaSemana(1);
    quase(c.main, "#d15d9d");
    quase(c.lip, "#903169");
    quase(tomFuturo(c).main, "#f9dfeb");
    quase(tomFuturo(c).lip, "#e3c4d3");
    const d = degradeDaMoeda(c, 0.55, 0.82);
    quase(d.brilho, "#eaa7c9");
    quase(d.borda, "#a04578");
  });

  test("o dia que passou sem fazer é névoa: longe da cor do dia feito, em toda semana", () => {
    /* A distância entre as cores, em oklab: a 42% os dois liam como o mesmo verde. */
    for (let w = 1; w <= 42; w++) {
      const cheia = coresDaSemana(w).mainLab;
      const passou = tomPerdido(coresDaSemana(w)).mainLab;
      const longe = Math.hypot(cheia.L - passou.L, cheia.a - passou.a, cheia.b - passou.b);
      expect({ w, ok: longe > 0.2 }).toEqual({ w, ok: true });
    }
  });

  test("o matiz gira pela gestação: violeta, verde, âmbar", () => {
    quase(coresDaSemana(8).main, "#9873e2");
    quase(coresDaSemana(8).lip, "#65459f");
    quase(coresDaSemana(29).main, "#44a443");
    quase(coresDaSemana(29).lip, "#186e1a");
    quase(coresDaSemana(42).main, "#d8671c");
  });
});

describe("a montagem da trilha", () => {
  test("uma faixa por fase e um bloco por semana, com a folga só no dia de hoje", () => {
    const blocos = montarCaminho(FASES, 139);
    expect(blocos.filter((b) => b.tipo === "fase")).toHaveLength(6);
    const semanas = blocos.filter((b) => b.tipo === "semana");
    expect(semanas).toHaveLength(40);
    const comHoje = semanas.find((b) => b.tipo === "semana" && b.dias.some((d) => d.hoje));
    expect(comHoje?.tipo === "semana" ? comHoje.semana : null).toBe(19);
    /* Hoje (139) é o sétimo dia: o anel não encosta na barra da semana 20. */
    expect(comHoje?.altura).toBe(
      ALTURA.semana + 7 * ALTURA.dia + ALTURA.folgaDeHoje + ALTURA.folgaDepoisDeHoje,
    );
    const noMeio = montarCaminho(FASES, 136).find((b) => b.tipo === "semana" && b.semana === 19);
    expect(noMeio?.altura).toBe(ALTURA.semana + 7 * ALTURA.dia + ALTURA.folgaDeHoje);
    const outra = semanas.find((b) => b.tipo === "semana" && b.semana === 18);
    expect(outra?.altura).toBe(ALTURA.semana + 7 * ALTURA.dia);
  });

  test("a altura total é a mesma do site (buildFullJourney)", () => {
    const blocos = montarCaminho(FASES, 138);
    const total = blocos.reduce((s, b) => s + b.altura, 0);
    // y começa em 8 no site e termina com +40 de respiro: o miolo é o mesmo.
    expect(total).toBe(
      6 * ALTURA.fase + 40 * ALTURA.semana + 280 * ALTURA.dia + ALTURA.folgaDeHoje,
    );
  });

  test("a fase que ainda não começou fica travada", () => {
    const blocos = montarCaminho(FASES, 139);
    const fases = blocos.filter((b) => b.tipo === "fase");
    expect(fases.map((f) => (f.tipo === "fase" ? f.travada : null))).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });
});

describe("o check-in do humor", () => {
  const hoje = new Date(2026, 9, 14, 10);
  test("a sequência cresce só quando o último foi ontem", () => {
    expect(novoCheckin({ last: "2026-10-13", streak: 4 }, "Bem", hoje)).toEqual({
      last: "2026-10-14",
      streak: 5,
      mood: "Bem",
    });
    expect(novoCheckin({ last: "2026-10-10", streak: 4 }, "Bem", hoje).streak).toBe(1);
  });
  test("o cartão some depois do check-in de hoje", () => {
    expect(marcouHumorHoje({ last: "2026-10-14", streak: 1 }, hoje)).toBe(true);
    expect(marcouHumorHoje({ last: "2026-10-13", streak: 1 }, hoje)).toBe(false);
  });
});

describe("o dia de hoje na trilha (16/12/2026)", () => {
  const ler = (f: string) =>
    semComentarios(
      readFileSync(join(import.meta.dir, "..", "..", "componentes", "caminho", f), "utf8"),
    );
  test("hoje é framboesa, e só o que ela fez tem a cor da semana", () => {
    expect(ler("blocos.tsx")).toMatch(/TOM_DE_HOJE: Tom = tomDeHex\(cor\.primaria/);
    for (const f of ["caminho.tsx", "caminho-pos.tsx"])
      expect(ler(f)).toMatch(/fechado\s*\? tons\.cheia\s*: hoje\s*\? TOM_DE_HOJE/);
  });
  test("o assunto da aula cabe em duas linhas do balão", () => {
    for (let D = 7; D <= 300; D++) {
      const t = tituloDaAulaDoApp(D);
      expect({ D, cabe: !!t && t.length <= 48 }).toEqual({ D, cabe: true });
    }
  });
});

describe("a Bolha pelo caminho", () => {
  test("toda semana tem a sua cena, e nenhuma se repete por perto; a 40 é a festa", () => {
    const todas = Array.from({ length: 42 }, (_, i) => cenaDaSemana(i + 1, 40));
    expect(todas[39]).toBe("festa");
    expect(todas.filter((c) => c === "festa")).toHaveLength(1);
    for (let i = 0; i < todas.length; i++)
      expect(todas.slice(i + 1, i + 12)).not.toContain(todas[i]!);
  });

  test("o cartão seguinte abre inteiro ou escondido, e a tela quase não anda", () => {
    for (const cartao of [
      { alto: 1008, altura: 64 },
      { alto: 1020, altura: 80 },
    ])
      for (let fim = 900; fim < 1180; fim += 3) {
        const a = ajusteDoProximoCartao(fim, cartao, 30);
        expect(Math.abs(a)).toBeLessThanOrEqual(55);
        const f = fim + a;
        expect(f <= cartao.alto || f >= cartao.alto + cartao.altura + 30).toBe(true);
      }
  });

  test("depois de hoje vem a barra da semana seguinte, ou a faixa da fase nova", () => {
    const soma = (hoje: number, ate: number) => {
      const blocos = montarCaminho(FASES, hoje);
      const i = blocos.findIndex((b) => b.tipo === "semana" && b.semana === ate);
      return blocos.slice(0, i + 1).reduce((s, b) => s + b.altura, 0);
    };
    expect(cartaoDepoisDeHoje(montarCaminho(FASES, 136))).toEqual({
      alto: soma(136, 19) + 8,
      altura: 64,
    });
    /* A última semana de uma fase: a faixa da seguinte. */
    const ultima = FASES[0]!.to;
    expect(cartaoDepoisDeHoje(montarCaminho(FASES, ultima * 7 + 2))).toEqual({
      alto: soma(ultima * 7 + 2, ultima) + 20,
      altura: 80,
    });
    expect(cartaoDepoisDeHoje(montarCaminho(FASES, 40 * 7 + 1))).toBeNull();
  });

  test("a cena não encosta nos nós, na barra nem no balão de hoje, em nenhum dia", () => {
    const fases = [...FASES, FASE_BONUS];
    for (const largura of [320, 375, 390, 402, 440]) {
      for (let hoje = 7; hoje <= 300; hoje++) {
        const w = Math.floor(hoje / 7);
        const bloco = montarCaminho(fases, hoje).find((b) => b.tipo === "semana" && b.semana === w);
        if (bloco?.tipo !== "semana") throw new Error("sem a semana de hoje");
        const c = lugarDaCena(bloco, largura);
        if (!c) throw new Error(`sem lugar no dia ${hoje}`);
        const [dir, pe] = [c.left + c.lado, c.top + c.lado];
        expect(c.left).toBeGreaterThanOrEqual(0);
        expect(dir).toBeLessThanOrEqual(largura);
        expect(c.lado).toBeGreaterThan(100);
        /* Ela abre inteira: perto de hoje, e nunca debaixo do placar. Sobram,
           num iPhone de 852, uns 280 pontos para cada lado do meio. */
        const meio = meioDeHoje(bloco, largura);
        if (largura < 440) {
          expect(c.top).toBeGreaterThan(meio - 220);
          expect(pe).toBeLessThan(meio + 220);
        }
        /* A barra da semana termina em 72, e o bloco, na altura dele. */
        expect(c.top).toBeGreaterThan(74);
        expect(pe).toBeLessThanOrEqual(bloco.altura);
        for (const d of bloco.dias) {
          const r = d.hoje ? 42 : 32;
          const [cx, cy] = [(d.x / 100) * largura, d.y];
          const [dx, dy] = [Math.max(c.left - cx, 0, cx - dir), Math.max(c.top - cy, 0, cy - pe)];
          /* O quadrado da arte tem os cantos vazios: a folga é da borda ao nó. */
          expect(Math.hypot(dx, dy)).toBeGreaterThan(r - 6);
          if (d.hoje) {
            const solta = pe <= cy - BALAO_DE_HOJE.ate || c.top >= cy - BALAO_DE_HOJE.de;
            expect(solta).toBe(true);
          }
        }
      }
    }
  });
});
