import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MOVIMENTOS } from "@/lib/exercicios";
import { semComentarios } from "@/lib/sem-comentarios";
import { familiasDeSom } from "@/lib/som-receitas";
import { SONS_DA_PROVA } from "~/lib/assinatura/plano";
import {
  celulaFalada,
  cenasDaVitrine,
  indiceDoFoco,
  MOVIMENTOS_DA_VITRINE,
  sobrelinhaDaVenda,
  SONS_DA_VITRINE,
  tabelaDoPlano,
} from "~/lib/assinatura/vitrine";
import { GESTOS_DO_CASAL, blocosDoCasalNoApp } from "~/lib/jornada/casal";
import { conteudoDoApp } from "~/lib/plano/numeros";

const GENERO = /\b(ele|ela|dele|dela|nele|nela|da [A-Z]|do [A-Z])\b/;
const PROMESSA =
  /reduz|diminu|melhora|ansiedade|estresse|insônia|sono melhor|faz bem|saudável|cura|tratamento|você deve|garant/i;

const RAIZ = join(import.meta.dir, "..", "..");
const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

describe("as cenas do carrossel", () => {
  test("as cinco atividades na gestação; no pós-parto, sem o Para vocês dois", () => {
    const g = cenasDaVitrine({ nomeDoBebe: "Theo", posParto: false });
    expect(g.map((c) => c.id)).toEqual(["meditar", "sons", "mexer", "ler", "casal"]);
    const p = cenasDaVitrine({ nomeDoBebe: "Theo", posParto: true });
    expect(p.map((c) => c.id)).toEqual(["meditar", "sons", "mexer", "ler"]);
  });

  test("os números das etiquetas se contam do conteúdo do app", () => {
    for (const posParto of [false, true]) {
      const n = conteudoDoApp({ posParto });
      const de = Object.fromEntries(
        cenasDaVitrine({ nomeDoBebe: null, posParto }).map((c) => [c.id, c.etiqueta]),
      );
      expect(de.meditar).toBe(`${n.meditacoes} momentos, até 10 min`);
      expect(de.sons).toBe(`${n.sons} sons e ${n.historias} histórias`);
      expect(de.mexer).toContain(`${n.movimentos} movimentos`);
      expect(de.ler).toContain(`${n.cartas} cartas`);
    }
  });

  test("o cadeado de uma atividade abre o carrossel nela; um foco estranho, na primeira", () => {
    const cenas = cenasDaVitrine({ nomeDoBebe: null, posParto: false });
    expect(cenas[indiceDoFoco(cenas, "mexer")]!.id).toBe("mexer");
    for (const x of ["trilha", "", null, undefined, 3]) expect(indiceDoFoco(cenas, x)).toBe(0);
  });

  test("o título cabe em duas linhas, e a etiqueta numa só", () => {
    for (const nomeDoBebe of [null, "Helena", "Maria Antonieta"])
      for (const c of cenasDaVitrine({ nomeDoBebe, posParto: false })) {
        expect({ t: c.titulo, cabe: c.titulo.length <= 54 }).toEqual({ t: c.titulo, cabe: true });
        expect({ e: c.etiqueta, cabe: c.etiqueta.length <= 30 }).toEqual({
          e: c.etiqueta,
          cabe: true,
        });
      }
  });

  test("a amostra usa o que existe: os sons, os movimentos e os gestos da sessão", () => {
    const sons = familiasDeSom(false).flatMap((f) => f.sons);
    for (const s of SONS_DA_VITRINE) expect(sons).toContain(s);
    expect(new Set(SONS_DA_VITRINE).size).toBe(6);
    expect(SONS_DA_VITRINE.slice(0, 3)).toEqual([...SONS_DA_PROVA]);
    for (const id of MOVIMENTOS_DA_VITRINE) {
      const m = MOVIMENTOS.find((x) => x.id === id)!;
      /* Sem chão, e para qualquer fase: a amostra não sabe como ela está hoje. */
      expect({ id, chao: m.chao }).toEqual({ id, chao: false });
      expect([...m.fases].sort()).toEqual(["parto", "pos", "t1", "t2", "t3"]);
    }
    const figuras = new Set(blocosDoCasalNoApp().map((b) => b.figura));
    for (const g of GESTOS_DO_CASAL) expect(figuras.has(g.figura)).toBe(true);
  });
});

describe("a tabela Grátis × Plus", () => {
  test("o que é grátis vem primeiro, e o Plus tem tudo", () => {
    for (const posParto of [false, true]) {
      const linhas = tabelaDoPlano({ nomeDoBebe: "Helena", posParto });
      const soPlus = linhas.findIndex((l) => l.gratis !== true);
      expect(soPlus).toBe(4);
      for (const l of linhas.slice(soPlus)) expect(l.gratis).not.toBe(true);
      for (const l of linhas) expect(l.plus).not.toBeNull();
      expect(linhas.some((l) => l.nome.startsWith("Para vocês dois"))).toBe(!posParto);
    }
  });

  test("a célula se lê em voz alta", () => {
    expect(celulaFalada(true)).toBe("incluído");
    expect(celulaFalada(null)).toBe("não incluído");
    expect(celulaFalada("até 10 min")).toBe("até 10 min");
  });
});

describe("as palavras da vitrine", () => {
  test("sem gênero para o bebê, sem promessa de efeito, sem travessão", () => {
    const textos = [true, false].flatMap((posParto) =>
      ["Helena", null].flatMap((nomeDoBebe) => [
        ...cenasDaVitrine({ nomeDoBebe, posParto }).flatMap((c) => [
          c.titulo,
          c.etiqueta,
          c.convite,
        ]),
        ...tabelaDoPlano({ nomeDoBebe, posParto }).map((l) => l.nome),
      ]),
    );
    textos.push(sobrelinhaDaVenda("plano", "Marina"), sobrelinhaDaVenda(null, null));
    for (const t of textos) {
      /* "que nasce dela": a carta nasce da gratidão, e não do bebê. */
      const sem = t.replace("que nasce dela", "");
      expect({ t, genero: GENERO.test(sem) }).toEqual({ t, genero: false });
      expect({ t, promessa: PROMESSA.test(t) }).toEqual({ t, promessa: false });
      expect({ t, tracao: /—|–/.test(t) }).toEqual({ t, tracao: false });
    }
  });

  test("a sobrelinha diz de onde ela veio", () => {
    expect(sobrelinhaDaVenda("plano", "Marina")).toBe("Marina, o seu plano está pronto");
    expect(sobrelinhaDaVenda("portao", "Marina")).toBe("Marina, conheça o Plus");
    expect(sobrelinhaDaVenda("perfil", "  ")).toBe("Conheça o Plus");
  });
});

describe("as cenas são as peças do app", () => {
  test("a vitrine desenha com os componentes das próprias atividades", () => {
    const cenas = ler("componentes", "assinatura", "cenas.tsx");
    for (const [peca, tela] of [
      ["FlorDeBolhas", "meditar.tsx"],
      ["CartaoDeSom", "dormir.tsx"],
      ["PalcoDoMovimento", "mexer.tsx"],
      ["LinhaQueTroca", "bebe.tsx"],
      ["FiguraDoCasal", "casal.tsx"],
    ] as const) {
      expect({ peca, naVitrine: cenas.includes(`<${peca}`) }).toEqual({ peca, naVitrine: true });
      const s = ler("app", "jornada", tela);
      expect({ peca, naTela: s.includes(`<${peca}`) }).toEqual({ peca, naTela: true });
    }
  });

  test("no carrossel nada toca som nem vibra: só na amostra, com o dedo dela", () => {
    const vitrine = ler("componentes", "assinatura", "vitrine.tsx");
    expect(vitrine).not.toMatch(/tocarAmostra|tocarSomDeFundo|tocarVoz|impactAsync/);
    const cenas = ler("componentes", "assinatura", "cenas.tsx");
    const sons = cenas.slice(cenas.indexOf("function CenaDosSons"));
    expect(sons.indexOf("if (vitrine) return;")).toBeGreaterThan(-1);
    expect(sons.indexOf("if (vitrine) return;")).toBeLessThan(sons.indexOf("tocarAmostra("));
  });

  test("o carrossel para com o toque dela, com reduzir movimento e quando ela veio de um cadeado", () => {
    const vitrine = ler("componentes", "assinatura", "vitrine.tsx");
    expect(vitrine).toContain(
      "if (fica || pausada || dela || volta || reduzido || cenas.length < 2) return;",
    );
    expect(vitrine).toContain("onScrollBeginDrag={() => setDela(true)}");
  });

  test("dedo que andou passa a cena, e nunca abre a amostra", () => {
    const vitrine = ler("componentes", "assinatura", "vitrine.tsx");
    /* Para cima ou para baixo ela queria rolar a tela: não abre a amostra. */
    expect(vitrine).toContain("if (subiu > FOLGA_DO_TOQUE && subiu > Math.abs(andou)) return;");
    const regra = vitrine.indexOf("if (Math.abs(andou) > FOLGA_DO_TOQUE)");
    expect(regra).toBeGreaterThan(0);
    expect(regra).toBeLessThan(vitrine.indexOf("aoExperimentar(cena.id);"));
  });
});

/** O contraste da WCAG entre duas cores cheias. */
function contraste(a: string, b: string): number {
  const luz = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

describe("o cartão do vitalício se lê", () => {
  test("o branco, a linha miúda e o ouro passam de 4,5:1 em todo o degradê", () => {
    /* O tema puxa o React Native, que o `bun test` não lê: as cores saem do texto. */
    const tema = ler("tema", "index.ts");
    const bloco = (nome: string) => {
      const i = tema.indexOf(`export const ${nome} = {`);
      expect(i).toBeGreaterThan(-1);
      return tema.slice(i, tema.indexOf("} as const", i));
    };
    const plus = bloco("plus");
    const fundos = /fundo: \[([^\]]+)\]/.exec(plus)![1]!.match(/#[0-9a-f]{6}/g)!;
    const apoio = /apoio: "(#[0-9a-f]{6})"/.exec(plus)![1]!;
    const claro = /claro: "(#[0-9a-f]{6})"/.exec(bloco("ouro"))![1]!;
    expect(fundos.length).toBe(3);
    for (const fundo of fundos)
      for (const tinta of ["#ffffff", apoio, claro])
        expect({ fundo, tinta, passa: contraste(tinta, fundo) >= 4.5 }).toEqual({
          fundo,
          tinta,
          passa: true,
        });
  });
});
