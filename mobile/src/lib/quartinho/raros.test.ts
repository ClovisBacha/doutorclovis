import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CANTINHO_BY_ID } from "@/lib/cantinho";
import { semComentarios } from "@/lib/sem-comentarios";
import { sqlDaLojaPorFase } from "~/lib/jornada/loja-por-fase-sql";
import { linhasDaTabela } from "~/lib/jornada/loja-por-fase";
import { falaDaFloresta, falaDaLuzDaBandeja } from "./coisas";
import {
  ajustarItem,
  alternar,
  CATEGORIAS,
  caixaNaPintura,
  comMeta,
  COMODOS,
  decorarAoAcaso,
  ehDoTeto,
  ehRaro,
  emOrdemDeDesenho,
  ITEM_POR_ID,
  ITENS,
  ITENS_A_VENDA_NO_QUARTO,
  itensDoComodo,
  lerQuartinho,
  lugarNoQuarto,
  luminariaDoTeto,
  metaDela,
  moverItem,
  muralDe,
  podeGirar,
  podeMover,
  RAROS_AO_ACASO,
  rarosAVista,
  situacaoDoItem,
  vendaNoQuarto,
  type IdDoItem,
  type Quartinho,
  type VitrineDoQuarto,
} from "./quarto";
import {
  andamentoDaMeta,
  diasParaJuntar,
  emMilhares,
  fraseDaMeta,
  fraseDoRitmo,
  idDoRaroNaLoja,
  linhasDosRaros,
  MAIOR_ESPERA,
  RARIDADES_DA_CASA,
  RARO_POR_ID,
  raroDaLoja,
  RAROS,
} from "./raros";

const RAIZ = join(import.meta.dir, "..", "..", "..");
const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, "src", ...p), "utf8"));
const BANCO = new Map(
  [...linhasDaTabela(), ...linhasDosRaros()].map((l) => [
    l.item_id,
    { preco: l.preco, semana: l.semana_minima },
  ]),
);
const vitrine = (posse: string[] = [], porFase: VitrineDoQuarto["porFase"] = BANCO) =>
  ({ posse: new Set(posse), porFase, semana: 8 }) satisfies VitrineDoQuarto;
const quarto = (postos: IdDoItem[] = []): Quartinho => ({
  v: 1,
  postos,
  missoes: {},
  memorias: [],
});

/** O contraste de duas cores `#rrggbb` (WCAG). */
function contraste(a: string, b: string): number {
  const luz = (h: string) => {
    const [r, g, z] = [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * z!;
  };
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

describe("os raros: o catálogo", () => {
  test("cada raro é um item da Casa, na aba dele, com arte, arte acesa e as frases", () => {
    expect(RAROS).toHaveLength(11);
    expect(
      ITENS.filter(ehRaro)
        .map((i) => i.id)
        .sort(),
    ).toEqual(RAROS.map((r) => r.id).sort());
    for (const r of RAROS) {
      const i = ITEM_POR_ID[r.id];
      expect(i.lojinha).toBe(idDoRaroNaLoja(r.id));
      expect(raroDaLoja(i.lojinha!)).toBe(r);
      /* O id do banco nunca é o de um item do site. */
      expect(CANTINHO_BY_ID[i.lojinha!]).toBeUndefined();
      for (const nome of [r.id, `${r.id}-aceso`])
        expect(existsSync(join(RAIZ, "assets", "quartinho", `${nome}.webp`))).toBe(true);
      /* Todo raro FAZ alguma coisa, e a folha de compra diz o quê. */
      expect(i.acende || i.mural).toBe(true);
      expect(r.faz.length).toBeGreaterThan(15);
      expect(r.faz.length).toBeLessThan(75);
    }
  });

  test("o preço mora na faixa da raridade, e as faixas não se encostam", () => {
    for (const r of RAROS) {
      const [de, ate] = RARIDADES_DA_CASA[r.raridade].faixa;
      expect(r.preco >= de && r.preco <= ate).toBe(true);
    }
    expect(RARIDADES_DA_CASA.epico.faixa[1]).toBeLessThan(RARIDADES_DA_CASA.lendario.faixa[0]);
    /* O mais barato dos raros ainda custa mais que tudo o que a lojinha já vendia. */
    const maisCaro = Math.max(...linhasDaTabela().map((l) => l.preco));
    expect(Math.min(...RAROS.map((r) => r.preco))).toBeGreaterThan(maisCaro);
  });

  test("a etiqueta se lê: branco sobre a cor da raridade passa de 4,5:1", () => {
    for (const r of Object.values(RARIDADES_DA_CASA))
      expect(contraste("#ffffff", r.cor)).toBeGreaterThan(4.5);
  });

  test("a aba Raros existe nos três cômodos, e nunca é a que abre", () => {
    for (const c of COMODOS) {
      const abas = CATEGORIAS[c.id].map((a) => a.id);
      expect(abas).toContain("raros");
      expect(abas[0]).not.toBe("raros");
      expect(itensDoComodo(c.id).filter(ehRaro).length).toBeGreaterThan(0);
    }
  });

  test("sem sorteio, sem pressa e sem promessa de saúde nos textos", () => {
    const proibido =
      /surpresa|sorte|chance|só hoje|última|acaba|corre|desconto|grátis|acalma|relaxa|melhora|ansiedade|o bebê vai/i;
    for (const r of RAROS) expect(r.faz).not.toMatch(proibido);
    for (const arquivo of ["compra.tsx", "meta.tsx"])
      expect(ler("componentes", "quartinho", arquivo)).not.toMatch(/só hoje|última chance|corre/i);
    for (const r of RAROS)
      if (ITEM_POR_ID[r.id].acende) {
        expect(falaDaLuzDaBandeja(r.id, true)).not.toBe("Luz acesa!");
        expect(falaDaLuzDaBandeja(r.id, false)).not.toBe("Luz apagada.");
      }
    expect(new Set([0, 1, 2, 3].map(falaDaFloresta)).size).toBe(4);
  });
});

describe("os raros: a venda", () => {
  test("só se vendem com a linha no banco, e pelo preço dela", () => {
    const i = ITEM_POR_ID.cabaninha;
    expect(vendaNoQuarto(i.lojinha!, BANCO, 0)).toEqual({
      tipo: "comprar",
      preco: 1200,
      lojinha: "raro-cabaninha",
      daFase: true,
    });
    const caro = new Map([["raro-cabaninha", { preco: 1500, semana: 0 }]]);
    expect(vendaNoQuarto(i.lojinha!, caro, 0)).toMatchObject({ preco: 1500 });
    /* O banco de antes do SQL (a 1.0.4): nenhum raro à vista, e nada a comprar. */
    const antes = new Map(
      linhasDaTabela().map((l) => [l.item_id, { preco: l.preco, semana: l.semana_minima }]),
    );
    for (const porFase of [antes, null]) {
      expect(vendaNoQuarto(i.lojinha!, porFase, 40).tipo).toBe("em-breve");
      for (const c of COMODOS) expect(rarosAVista(c.id, vitrine([], porFase))).toEqual([]);
    }
    /* O que ela comprou é dela, mesmo se a linha sair da loja. */
    expect(rarosAVista("quarto", vitrine(["raro-cabaninha"], null)).map((x) => x.id)).toEqual([
      "cabaninha",
    ]);
    expect(situacaoDoItem(i, quarto(), vitrine(["raro-cabaninha"])).tipo).toBe("livre");
  });

  test("abrem desde o começo, em qualquer semana", () => {
    for (const r of RAROS)
      expect(situacaoDoItem(ITEM_POR_ID[r.id], quarto(), { ...vitrine(), semana: 0 })).toEqual({
        tipo: "comprar",
        preco: r.preco,
        lojinha: idDoRaroNaLoja(r.id),
        daFase: true,
      });
  });

  test("o SQL leva as linhas dos raros e o saldo contado no banco, só para ela", () => {
    const sql = sqlDaLojaPorFase();
    for (const r of RAROS) expect(sql).toContain(`('raro-${r.id}', ${r.preco}, 0)`);
    expect(sql).toMatch(/FUNCTION public\.minhas_sementinhas\(\)/);
    expect(sql).toMatch(/WHERE user_id = auth\.uid\(\)/);
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.minhas_sementinhas\(\) FROM PUBLIC, anon/);
  });

  test("os troféus e a lojinha do site não os contam", () => {
    for (const r of RAROS) expect(ITENS_A_VENDA_NO_QUARTO.has(idDoRaroNaLoja(r.id))).toBe(false);
  });
});

describe("os raros: na Casa", () => {
  test("a floresta é a parede: uma pintura, e não uma coisa na cena", () => {
    const f = ITEM_POR_ID["floresta-encantada"];
    const q = alternar(quarto(["berco"]), "floresta-encantada");
    expect(muralDe(q.postos, "quarto")).toBe("floresta-encantada");
    expect(muralDe(q.postos, "banho")).toBeNull();
    expect(emOrdemDeDesenho(q.postos).map((i) => i.id)).toEqual(["berco"]);
    expect(podeMover(f)).toBe(false);
    expect(muralDe(alternar(q, "floresta-encantada").postos, "quarto")).toBeNull();
    const tela = ler("app", "(abas)", "quartinho.tsx");
    for (const h of ["dia", "noite"]) {
      expect(existsSync(join(RAIZ, "assets", "quartinho", `quarto-floresta-${h}.webp`))).toBe(true);
      expect(tela).toContain(`quarto-floresta-${h}.webp`);
    }
  });

  test("o balanço da lua pende do teto: anda só de lado, e não tira a luz do cômodo", () => {
    const lua = ITEM_POR_ID["balanco-da-lua"];
    expect(ehDoTeto(lua)).toBe(false);
    expect(podeGirar(lua)).toBe(false);
    const q = alternar(quarto(["teto-nuvem"]), "balanco-da-lua");
    expect(luminariaDoTeto(q.postos, "quarto")).toBe("teto-nuvem");
    const andou = moverItem(q, "balanco-da-lua", 0.3, 0.66);
    const l = lugarNoQuarto(lua, andou.lugares, andou.ajustes);
    expect(l.x).toBeCloseTo(0.3, 2);
    expect(l.base).toBeCloseTo(lua.lugar.base, 3);
    /* Aumentada, cresce para baixo: o gancho fica no teto. */
    const topo = (q2: Quartinho) =>
      caixaNaPintura({ ...lua, lugar: lugarNoQuarto(lua, q2.lugares, q2.ajustes) })[1];
    expect(topo(ajustarItem(q, "balanco-da-lua", { escala: 1.3 }))).toBeCloseTo(topo(q), 2);
  });

  test("a banheira de concha é um modelo da banheira: uma tira a outra", () => {
    const q = alternar(quarto(["banheira-classica"]), "banheira-concha");
    expect(q.postos).toEqual(["banheira-concha"]);
  });

  test("o dado põe no máximo dois raros por cômodo, fora o mural", () => {
    const livres = itensDoComodo("quarto").map((i) => i.id);
    const q = decorarAoAcaso(quarto(), livres, () => 0, "quarto");
    const raros = q.postos.filter((id) => ehRaro(ITEM_POR_ID[id]) && !ITEM_POR_ID[id].mural);
    expect(raros).toHaveLength(RAROS_AO_ACASO);
    expect(muralDe(q.postos, "quarto")).toBe("floresta-encantada");
  });

  test("o movimento descansa, é do fio nativo, e respeita o reduzir movimento", () => {
    const f = ler("componentes", "quartinho", "raros.tsx");
    expect(f).not.toMatch(/useNativeDriver: false/);
    expect(f).not.toMatch(/Animated\.loop\(/);
    expect(f).not.toMatch(/shadowRadius/);
    expect(f).toMatch(/useMovimentoReduzido\(\)/);
    /* Todo raro que acende tem o desenho vivo dele. */
    const vivos = f.slice(f.indexOf("const VIVOS"));
    for (const r of RAROS) if (ITEM_POR_ID[r.id].acende) expect(vivos).toContain(r.id);
  });

  test("a vitrola só toca com o dedo dela, para sozinha, e cala ao sair", () => {
    const m = ler("componentes", "quartinho", "musica-da-vitrola.ts");
    expect(m).toMatch(/ehBancada\(\)\s*\?\s*null/);
    expect(m).toMatch(/setTimeout\(/);
    expect(m).toMatch(/background/);
    const tela = ler("app", "(abas)", "quartinho.tsx");
    /* A música não se guarda: a Casa abre em silêncio. */
    expect(tela).toMatch(
      /const \[musica, setMusica\] = useState\(\(\) => parametroDaBancada\("musica"\) === "1"\)/,
    );
    expect(tela).toMatch(/useEffect\(\(\) => \(aVista \? pararAMusica : undefined\)/);
  });

  test("ver no quarto não guarda nada", () => {
    const tela = ler("app", "(abas)", "quartinho.tsx");
    const provar = tela.slice(
      tela.indexOf("const provar = useCallback"),
      tela.indexOf("const desfazer = useCallback"),
    );
    expect(provar.length).toBeGreaterThan(50);
    expect(provar).not.toMatch(/guardar\(|mudar\(|setQuarto\(/);
  });
});

describe("a meta", () => {
  test("uma de cada vez, só do que se compra, e sobrevive à leitura do blob", () => {
    const q = comMeta(quarto(), "cabaninha");
    expect(lerQuartinho(JSON.parse(JSON.stringify(q))).meta).toBe("cabaninha");
    expect(comMeta(q, "roda-gigante").meta).toBe("roda-gigante");
    expect(comMeta(q, null).meta).toBeUndefined();
    /* O varal é presente da Bolha: não há o que juntar. */
    expect(comMeta(q, "varal").meta).toBeUndefined();
    expect(lerQuartinho({ v: 1, postos: [], meta: "varal" }).meta).toBeUndefined();
    expect(lerQuartinho({ v: 1, postos: [], meta: "nao-existe" }).meta).toBeUndefined();
  });

  test("some quando ela tem o item, ou se ele sai da loja", () => {
    const q = comMeta(quarto(), "cabaninha");
    expect(metaDela(q, vitrine())).toMatchObject({ preco: 1200 });
    expect(metaDela(q, vitrine(["raro-cabaninha"]))).toBeNull();
    expect(metaDela(q, vitrine([], null))).toBeNull();
    expect(metaDela(quarto(), vitrine())).toBeNull();
  });

  test("a frase diz o que falta, sem prazo nem cobrança", () => {
    expect(fraseDaMeta(1200, 820)).toBe("Faltam 380 sementinhas");
    expect(fraseDaMeta(3000, 200)).toBe("Faltam 2.800 sementinhas");
    expect(fraseDaMeta(1200, 1199)).toBe("Falta 1 sementinha");
    expect(fraseDaMeta(1200, 1200)).toBe("Já dá para levar!");
    expect(andamentoDaMeta(1200, 600)).toEqual({ falta: 600, parte: 0.5, jaDa: false });
    expect(andamentoDaMeta(1200, -5).parte).toBe(0);
    expect(emMilhares(1234567)).toBe("1.234.567");
  });

  test("os dias só se dizem quando a conta é honesta", () => {
    const dela = (ganhou: number, dias: number) => ({ saldo: 0, ganhou, dias });
    expect(diasParaJuntar(300, dela(420, 14))).toBe(10);
    expect(fraseDoRitmo(300, dela(420, 14))).toBe("No seu ritmo, uns 10 dias.");
    expect(fraseDoRitmo(20, dela(420, 14))).toBe("No seu ritmo, mais um dia.");
    /* Chegou ontem, não ganhou nada, longe demais, ou o banco não contou. */
    expect(fraseDoRitmo(300, dela(60, 2))).toBeNull();
    expect(fraseDoRitmo(300, dela(0, 14))).toBeNull();
    expect(fraseDoRitmo(30 * MAIOR_ESPERA + 31, dela(420, 14))).toBeNull();
    expect(fraseDoRitmo(300, null)).toBeNull();
  });

  test("no fim do exercício, só com o crédito confirmado, e nunca no Modo Cuidado", () => {
    expect(ler("componentes", "jornada", "fim.tsx")).toMatch(
      /<LinhaDaMeta ligada=\{ganhouConfirmado && !cuidado\} reservar=\{pagavel\} \/>/,
    );
  });
});

test("todo raro do banco tem o preço do catálogo, e a ordem é do mais barato ao mais caro", () => {
  const precos = RAROS.map((r) => r.preco);
  expect([...precos].sort((a, b) => a - b)).toEqual(precos);
  expect(linhasDosRaros().map((l) => l.preco)).toEqual(precos);
  expect(Object.keys(RARO_POR_ID)).toHaveLength(RAROS.length);
});
