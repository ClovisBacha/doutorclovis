import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CANTINHO_BY_ID } from "@/lib/cantinho";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  ACABAMENTOS,
  acabamentoDe,
  alternar,
  escalaNaProfundidade,
  GEOMETRIA,
  lugarNoQuarto,
  LUZ_DO_TETO,
  luzQueChega,
  pontoDaLuz,
  type IdDoItem,
  moverItem,
  podeMover,
  APOIO,
  FRENTE_DO_CHAO,
  escolherAcabamento,
  CATEGORIAS,
  CHAVE_DO_QUARTINHO,
  COMODOS,
  contaDaCompra,
  decorarAoAcaso,
  cumprirSePronta,
  ehNoiteNoQuarto,
  emOrdemDeDesenho,
  falaDoEmBreve,
  guardarMemoria,
  ITEM_POR_ID,
  ITENS,
  itensDoComodo,
  lerQuartinho,
  missaoDoDia,
  MISSOES,
  presenteDaMissao,
  QUARTO_INICIAL,
  REGUA_DA_LUZ,
  alternarAr,
  situacaoDoAr,
  situacaoDoItem,
  vendaNoQuarto,
  vendeAlgumDia,
  type Quartinho,
  type VitrineDoQuarto,
} from "./quarto";
import { linhasDaTabela, type ItemPorFase } from "~/lib/jornada/loja-por-fase";

const RAIZ = join(import.meta.dir, "..", "..", "..");
const preco = (id: string) => CANTINHO_BY_ID[id]?.price;
/** A loja por fase como o banco a devolve (a tabela gerada do mesmo arquivo). */
const FASES: ReadonlyMap<string, ItemPorFase> = new Map(
  linhasDaTabela().map((l) => [l.item_id, { preco: l.preco, semana: l.semana_minima }]),
);
const vitrine = (posse: string[] | null, semana = 24): VitrineDoQuarto => ({
  posse: posse ? new Set(posse) : null,
  porFase: FASES,
  semana,
});
const quarto = (postos: Quartinho["postos"], missoes: Quartinho["missoes"] = {}): Quartinho => ({
  v: 1,
  postos,
  missoes,
  memorias: [],
});

describe("o quartinho: os itens", () => {
  test("todo item tem a sua arte, e o quarto tem a dele e a janela da noite", () => {
    for (const i of ITENS)
      expect({
        i: i.id,
        tem: existsSync(join(RAIZ, "assets", "quartinho", `${i.id}.webp`)),
      }).toEqual({ i: i.id, tem: true });
    for (const q of [
      "quarto-dia",
      "quarto-noite",
      "estrelas-noite",
      "cozinha-dia",
      "cozinha-noite",
    ])
      expect(existsSync(join(RAIZ, "assets", "quartinho", `${q}.webp`))).toBe(true);
  });

  test("o item da lojinha é um item que existe no catálogo, com preço", () => {
    for (const i of ITENS.filter((x) => x.lojinha)) {
      expect(CANTINHO_BY_ID[i.lojinha!]).toBeDefined();
      expect(preco(i.lojinha!)).toBeGreaterThan(0);
    }
    /* Dois itens do quarto nunca são o MESMO item da lojinha. */
    const ids = ITENS.flatMap((i) => (i.lojinha ? [i.lojinha] : []));
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("os lugares cabem na tela: fora das laterais cortadas e acima da bandeja", () => {
    /* A pintura cobre a tela: num iPhone comprido sobram 8,8% de cada lado
       (25/11/2026), e a linha dos botões soltos começa em 0,665 (medida no simulador). */
    for (const i of ITENS) {
      const { x, base, largura } = i.lugar;
      expect({ i: i.id, esquerda: x - largura / 2 >= 0.085 }).toEqual({ i: i.id, esquerda: true });
      expect({ i: i.id, direita: x + largura / 2 <= 0.915 }).toEqual({ i: i.id, direita: true });
      /* Os pendentes de vidro pendem do teto (26/11/2026): só eles ficam acima. */
      expect(base).toBeGreaterThan(i.id === "pendentes" ? 0.2 : 0.3);
      expect({ i: i.id, acimaDaBandeja: base <= 0.7 }).toEqual({ i: i.id, acimaDaBandeja: true });
    }
    const ordem = emOrdemDeDesenho(["ursinho", "berco", "prateleira", "tapete"]).map((i) => i.id);
    expect(ordem).toEqual(["prateleira", "tapete", "berco", "ursinho"]);
  });
});

describe("o quartinho: os cômodos (o quarto e a cozinha, 25/11/2026)", () => {
  test("todo item mora num cômodo, e cada cômodo tem as abas dos itens dele", () => {
    for (const c of COMODOS) {
      const itens = itensDoComodo(c.id);
      expect(itens.length).toBeGreaterThan(0);
      const abas = new Set(CATEGORIAS[c.id].map((a) => a.id));
      for (const i of itens)
        expect({ i: i.id, aba: abas.has(i.categoria) }).toEqual({ i: i.id, aba: true });
      /* O ícone da aba é um item do próprio cômodo, e nenhuma aba fica vazia. */
      for (const a of CATEGORIAS[c.id]) {
        expect(ITEM_POR_ID[a.icone].comodo).toBe(c.id);
        expect(itens.some((i) => i.categoria === a.id)).toBe(true);
      }
    }
    /* O banho entra à direita do quarto (27/11/2026); a cozinha fica por último. */
    expect(COMODOS.map((c) => c.id)).toEqual(["quarto", "banho", "cozinha"]);
    expect(ITENS.length).toBe(
      itensDoComodo("quarto").length +
        itensDoComodo("banho").length +
        itensDoComodo("cozinha").length,
    );
  });

  test("os itens da lojinha que foram para a cozinha", () => {
    const daCozinha = itensDoComodo("cozinha").flatMap((i) => (i.lojinha ? [i.lojinha] : []));
    expect(daCozinha.sort()).toEqual(
      [
        "objeto-chaleira",
        "planta-cacto",
        "planta-girassol",
        "planta-hortela",
        "planta-suculenta",
        "planta-trevo",
        "planta-tulipa",
      ].sort(),
    );
  });

  test("decorar ao acaso mexe só no cômodo da tela", () => {
    const q = quarto(["berco", "comoda", "cafeteira"]);
    const livres = ["comoda", "ursinho", "cafeteira", "panela", "potes"] as const;
    const naCozinha = decorarAoAcaso(q, livres, () => 0.1, "cozinha");
    /* O quarto ficou como estava; a cozinha foi sorteada. */
    expect(naCozinha.postos.filter((id) => ITEM_POR_ID[id].comodo === "quarto")).toEqual([
      "berco",
      "comoda",
    ]);
    expect(naCozinha.postos.filter((id) => ITEM_POR_ID[id].comodo === "cozinha")).toEqual([
      "cafeteira",
      "panela",
      "potes",
    ]);
  });

  test("as missões da cozinha e a do banho dão presente do próprio cômodo, depois das do quarto", () => {
    const ids = MISSOES.map((m) => m.id);
    expect(ids.slice(-3)).toEqual(["bancada", "verde", "banho"]);
    const banho = MISSOES.find((x) => x.id === "banho")!;
    expect(presenteDaMissao(banho)?.id).toBe("banheirinha");
    for (const grupo of banho.precisa)
      for (const i of grupo) expect(ITEM_POR_ID[i].comodo).toBe("banho");
    for (const id of ["bancada", "verde"] as const) {
      const m = MISSOES.find((x) => x.id === id)!;
      expect(presenteDaMissao(m)?.comodo).toBe("cozinha");
      for (const grupo of m.precisa)
        for (const i of grupo) expect(ITEM_POR_ID[i].comodo).toBe("cozinha");
    }
  });
});

describe("o quartinho: o banho e os acabamentos (27/11/2026)", () => {
  test("o banho tem as pinturas de cada parede e janela, de dia e de noite, e a camada do chão", () => {
    for (const parede of ["a", "b"])
      for (const janela of ["a", "b"])
        for (const hora of ["dia", "noite"])
          expect(
            existsSync(join(RAIZ, "assets", "quartinho", `banho-${parede}-${janela}-${hora}.webp`)),
          ).toBe(true);
    for (const hora of ["dia", "noite"])
      expect(existsSync(join(RAIZ, "assets", "quartinho", `banho-chao-b-${hora}.webp`))).toBe(true);
    for (const a of ACABAMENTOS)
      for (const o of ["a", "b"])
        expect(
          existsSync(join(RAIZ, "assets", "quartinho", `banho-amostra-${a.id}-${o}.webp`)),
        ).toBe(true);
  });

  test("escolher um acabamento guarda só o que não é o de sempre, e a leitura filtra", () => {
    const q = escolherAcabamento(quarto([]), "chao", "b");
    expect(q.acabamentos).toEqual({ chao: "b" });
    expect(acabamentoDe(q, "chao")).toBe("b");
    expect(acabamentoDe(q, "parede")).toBe("a");
    expect(escolherAcabamento(q, "chao", "a").acabamentos).toEqual({});
    expect(
      lerQuartinho({ postos: [], acabamentos: { chao: "b", janela: "x", teto: "b" } }).acabamentos,
    ).toEqual({
      chao: "b",
    });
    expect(lerQuartinho({ postos: [] }).acabamentos).toBeUndefined();
  });

  test("as duas banheiras e os dois tapetes de banho são modelos de uma vaga", () => {
    expect(alternar(quarto(["banheira-classica"]), "banheirinha").postos).toEqual(["banheirinha"]);
    expect(alternar(quarto(["tapete-nuvem"]), "tapete-listrado").postos).toEqual([
      "tapete-listrado",
    ]);
  });
});

describe("o quartinho: mover os itens (27/11/2026)", () => {
  const I = (id: Parameters<typeof lugarNoQuarto>[0]["id"]) => ITENS.find((i) => i.id === id)!;

  test("no chão: anda da linha do fundo até a frente, e cresce indo para a frente", () => {
    const q = moverItem(quarto(["poltrona"]), "poltrona", 0.5, 0.99);
    expect(q.lugares?.poltrona?.base).toBe(0.7);
    const fundo = moverItem(quarto(["poltrona"]), "poltrona", 0.5, 0.1);
    expect(fundo.lugares?.poltrona?.base).toBeCloseTo(GEOMETRIA.quarto.fundo + 0.008, 4);
    const frente = lugarNoQuarto(I("poltrona"), q.lugares).largura;
    const atras = lugarNoQuarto(I("poltrona"), fundo.lugares).largura;
    expect(frente).toBeGreaterThan(I("poltrona").lugar.largura);
    expect(atras).toBeLessThan(I("poltrona").lugar.largura);
    /* Nunca além do amaciado da perspectiva. */
    expect(escalaNaProfundidade("quarto", 0.545, 0.7)).toBeLessThanOrEqual(1.5);
    expect(escalaNaProfundidade("quarto", 0.7, 0.553)).toBeGreaterThanOrEqual(0.65);
    /* E dentro da parte que a tela mostra. */
    const longe = moverItem(quarto([]), "poltrona", 0.01, 0.65).lugares!.poltrona!;
    expect(
      longe.x - lugarNoQuarto(I("poltrona"), { poltrona: longe }).largura / 2,
    ).toBeGreaterThanOrEqual(0.085 - 1e-9);
  });

  test("na parede: anda pela parede do fundo, sem mudar de tamanho", () => {
    const q = moverItem(quarto([]), "quadro-urso", 0.99, 0.99);
    const p = q.lugares!["quadro-urso"]!;
    expect(p.x).toBeLessThanOrEqual(GEOMETRIA.quarto.parede.x1);
    expect(p.base).toBeLessThanOrEqual(GEOMETRIA.quarto.parede.chao);
    expect(lugarNoQuarto(I("quadro-urso"), q.lugares).largura).toBe(I("quadro-urso").lugar.largura);
  });

  test("o que está em cima de um móvel vai junto com ele, e não anda sozinho", () => {
    expect(podeMover(I("coelhinho"))).toBe(false);
    expect(moverItem(quarto([]), "coelhinho", 0.3, 0.5).lugares).toBeUndefined();
    const q = moverItem(quarto(["comoda", "coelhinho"]), "comoda", 0.4, 0.6);
    const comoda = lugarNoQuarto(I("comoda"), q.lugares);
    const coelho = lugarNoQuarto(I("coelhinho"), q.lugares);
    /* O coelhinho continua no mesmo ponto da cômoda (em escala). */
    const s = comoda.largura / I("comoda").lugar.largura;
    expect(coelho.x).toBeCloseTo(comoda.x + (I("coelhinho").lugar.x - I("comoda").lugar.x) * s, 6);
    expect(coelho.largura).toBeCloseTo(I("coelhinho").lugar.largura * s, 6);
    /* E é desenhado logo depois dela. */
    const ordem = emOrdemDeDesenho(["coelhinho", "comoda", "ursinho"], q.lugares).map((i) => i.id);
    expect(ordem.indexOf("coelhinho")).toBe(ordem.indexOf("comoda") + 1);
  });

  test("na bancada da cozinha só anda de lado; as luzes desenhadas não se movem", () => {
    const q = moverItem(quarto([]), "cafeteira", 0.5, 0.9);
    expect(q.lugares?.cafeteira?.base).toBe(I("cafeteira").lugar.base);
    expect(podeMover(I("varal"))).toBe(false);
    expect(moverItem(quarto([]), "varal", 0.5, 0.5).lugares).toBeUndefined();
  });

  test("o que ela moveu é guardado e lido de volta (e o que não cabe volta para dentro)", () => {
    const lido = lerQuartinho({
      postos: ["poltrona"],
      lugares: { poltrona: { x: 0.4, base: 2 }, sumido: { x: 0.5, base: 0.6 }, berco: "x" },
    });
    expect(lido.lugares).toEqual({ poltrona: { x: 0.4, base: 0.7 } });
    expect(lerQuartinho({ postos: [] }).lugares).toBeUndefined();
  });

  test("puxado para a frente, o item passa a ser desenhado na frente do que ficou atrás", () => {
    const q = moverItem(quarto(["berco", "ursinho"]), "berco", 0.44, 0.69);
    const ordem = emOrdemDeDesenho(["berco", "ursinho"], q.lugares).map((i) => i.id);
    expect(ordem).toEqual(["ursinho", "berco"]);
  });

  test("nada em pé passa da frente medida, e o tapete vai até a beirada (02/12/2026)", () => {
    /* A frente é o alto dos botões, medido na tela: o pé não some atrás deles. */
    const q = moverItem(quarto(["poltrona"]), "poltrona", 0.5, 0.99, 0.64);
    expect(q.lugares?.poltrona?.base).toBe(0.64);
    const t = moverItem(quarto(["tapete"]), "tapete", 0.5, 0.99, 0.64);
    expect(t.lugares?.tapete?.base).toBe(FRENTE_DO_CHAO);
    /* E ninguém NASCE atrás dos botões (o iPhone 17 Pro: eles começam em 0,668). */
    for (const i of ITENS) {
      const a = APOIO[i.id];
      if (a === "tapete" || a === "parede") continue;
      expect({ id: i.id, base: i.lugar.base <= 0.665 }).toEqual({ id: i.id, base: true });
    }
  });

  test("o arrasto segue a regra de soltar a cada passo, e o projetor anda com a cômoda", () => {
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    /* Enquanto anda, o lugar é o de `limitarLugar`, com a frente medida. */
    expect(tela).toMatch(/seguirODedo\(g\.dx, g\.dy\)/);
    expect(tela).toMatch(/limitarLugar\(\s*ITEM_POR_ID\[item\.id\]/);
    expect(tela).toMatch(/moverItem\(quarto, id, l\.x \+ dx, l\.base \+ dy, frente\)/);
    /* O que está em cima cresce junto com o móvel (a mesma escala). */
    expect(tela).toMatch(/\{ scale: arrasto\.escala \}/);
    const luzes = semComentarios(
      readFileSync(join(RAIZ, "src", "componentes", "quartinho", "luzes.tsx"), "utf8"),
    );
    expect(luzes).not.toMatch(/0\.655 \* L/);
    expect(luzes).toMatch(/cx=\{lugar\.x\}/);
  });

  test("a tela: segurar e arrastar, sem o cômodo trocar de página, e as ações do leitor de tela", () => {
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    /* 07/12/2026: a trava das páginas é da rolagem (`PaginasDosComodos`),
       posta ANTES de o item levantar; o resto está em `gesto.test.ts`. */
    expect(tela).toMatch(/scrollEnabled=\{!travada\}/);
    expect(tela).toMatch(/PanResponder\.create\(/);
    expect(tela).toMatch(
      /onPanResponderTerminationRequest: \(\) => modo === "esperando" \|\| modo === "nada"/,
    );
    expect(tela).toMatch(/label: "Mover para a esquerda"/);
    expect(tela).toMatch(/emOrdemDeDesenho\(postos, lugares\)/);
  });
});

describe("o quartinho: a luz de cada item", () => {
  test("todo item declara a sua luz (ou que não tem), num degrau da régua", () => {
    const degraus = new Set<number>(Object.values(REGUA_DA_LUZ));
    for (const i of ITENS) {
      /* `undefined` é item novo sem a ficha: a régua é obrigatória. */
      expect({ i: i.id, declarou: i.luz !== undefined }).toEqual({ i: i.id, declarou: true });
      if (!i.luz) continue;
      expect({ i: i.id, naRegua: degraus.has(i.luz.potencia) }).toEqual({ i: i.id, naRegua: true });
      expect(i.luz.tom).toMatch(/^#[0-9a-f]{6}$/i);
      for (const f of i.luz.de) {
        expect(f).toBeGreaterThanOrEqual(0);
        expect(f).toBeLessThanOrEqual(1);
      }
      /* Só quem ilumina de verdade lança luz no chão. */
      if (i.luz.chao) expect(i.luz.potencia).toBeGreaterThanOrEqual(REGUA_DA_LUZ.luzNoturna);
    }
  });

  test("a proporção é a da vida real: a lâmpada manda, e o que não acende fica apagado", () => {
    expect(ITEM_POR_ID.luminaria.luz?.potencia).toBe(REGUA_DA_LUZ.lampada);
    expect(ITEM_POR_ID.mobile.luz?.potencia).toBe(REGUA_DA_LUZ.brilhaNoEscuro);
    for (const id of ["poltrona", "ursinho", "coelhinho", "berco", "comoda", "tapete"] as const)
      expect(ITEM_POR_ID[id].luz).toBeNull();
    const degraus = Object.values(REGUA_DA_LUZ);
    expect([...degraus].sort((a, b) => b - a)).toEqual(degraus);
  });
});

describe("o quartinho: pôr, tirar e ter", () => {
  test("lê o guardado com cuidado: lixo vira o quarto de saída", () => {
    expect(lerQuartinho(null)).toEqual(QUARTO_INICIAL);
    expect(
      lerQuartinho({ postos: ["berco", "nada", "berco"], missoes: { ursinho: "ontem" } }),
    ).toEqual(quarto(["berco"]));
  });

  test("pôr e tirar; o móbile só vai com o berço, e sai com ele", () => {
    const q = quarto(["comoda"]);
    expect(alternar(q, "ursinho").postos).toEqual(["comoda", "ursinho"]);
    expect(alternar(alternar(q, "ursinho"), "ursinho").postos).toEqual(["comoda"]);
    expect(alternar(q, "mobile")).toBe(q);
    const comBerco = alternar(alternar(q, "berco"), "mobile");
    expect(comBerco.postos).toEqual(["comoda", "berco", "mobile"]);
    expect(alternar(comBerco, "berco").postos).toEqual(["comoda"]);
  });

  test("da lojinha: livre se ela tem; se não tem, à venda quando a fase dela chega", () => {
    const q = quarto([]);
    const berco = ITEM_POR_ID.berco;
    expect(situacaoDoItem(berco, q, vitrine(["objeto-berco"]))).toEqual({ tipo: "livre" });
    /* O berço abre no 3º trimestre: na semana 24 ele ainda não se vende. */
    expect(situacaoDoItem(berco, q, vitrine([], 24))).toEqual({
      tipo: "em-breve",
      lojinha: "objeto-berco",
      quando: "No 3º trimestre",
    });
    expect(situacaoDoItem(berco, q, vitrine([], 30))).toEqual({
      tipo: "comprar",
      preco: FASES.get("objeto-berco")!.preco,
      lojinha: "objeto-berco",
      daFase: true,
    });
  });

  test("a venda no quarto é a MESMA da vitrine da lojinha", () => {
    /* O que não é Premium: à venda pelo preço do catálogo, sem a loja por fase. */
    expect(vendaNoQuarto("objeto-cestinho", null, 0)).toEqual({
      tipo: "comprar",
      preco: preco("objeto-cestinho")!,
      lojinha: "objeto-cestinho",
      daFase: false,
    });
    /* Premium sem a tabela do banco: o servidor do site recusa, então não vende. */
    expect(vendaNoQuarto("objeto-luminaria", null, 40).tipo).toBe("em-breve");
    /* O preço que vale é o do banco, não o do catálogo. */
    const caro = new Map([["objeto-luminaria", { preco: 999, semana: 0 }]]);
    expect(vendaNoQuarto("objeto-luminaria", caro, 5)).toMatchObject({ preco: 999, daFase: true });
    /* Depois do parto, tudo aberto. */
    for (const i of ITENS.filter((x) => x.lojinha))
      expect(situacaoDoItem(i, quarto([]), vitrine([], 99)).tipo).toBe("comprar");
    /* Todo item da lojinha no quarto existe na vitrine em alguma fase (ou não é Premium). */
    for (const i of ITENS.filter((x) => x.lojinha)) {
      const c = CANTINHO_BY_ID[i.lojinha!]!;
      expect({ i: i.id, vende: !c.premium || FASES.has(i.lojinha!) }).toEqual({
        i: i.id,
        vende: true,
      });
    }
  });

  test("o ar do quarto: livre se ela tem; à venda pela fase; o que nunca vende, não promete", () => {
    expect(situacaoDoAr("bolhas", vitrine(["clima-bolhas"]))).toEqual({ tipo: "livre" });
    expect(situacaoDoAr("peninhas", vitrine([], 24)).tipo).toBe("em-breve");
    expect(situacaoDoAr("peninhas", vitrine([], 99)).tipo).toBe("comprar");
    expect(vendeAlgumDia("clima-bolhas", FASES)).toBe(true);
    expect(vendeAlgumDia("clima-neve", FASES)).toBe(false);
    const q = alternarAr(quarto([]), "bolhas");
    expect(q.ar).toBe("bolhas");
    expect(alternarAr(alternarAr(q, "petalas"), "petalas").ar).toBeNull();
    expect(lerQuartinho({ postos: [], ar: "bolhas" }).ar).toBe("bolhas");
    expect(lerQuartinho({ postos: [], ar: "fumaça" }).ar).toBeUndefined();
  });

  test("a conta da compra e a fala do que ainda não abriu", () => {
    expect(contaDaCompra(80, 100)).toEqual({ pode: true, fica: 20 });
    expect(contaDaCompra(80, 80)).toEqual({ pode: true, fica: 0 });
    expect(contaDaCompra(80, 50)).toEqual({ pode: false, faltam: 30 });
    expect(contaDaCompra(80, null)).toEqual({ pode: true, fica: null });
    expect(falaDoEmBreve("No 3º trimestre")).toBe("Abre no 3º trimestre. Junte sementinhas!");
    expect(falaDoEmBreve("Em breve")).toBe("Esse chega em breve na lojinha.");
  });

  test("os presentes: os de saída livres; os da missão, só depois dela", () => {
    const q = quarto([]);
    for (const id of ["comoda", "prateleira", "ursinho"] as const)
      expect(situacaoDoItem(ITEM_POR_ID[id], q, vitrine(null)).tipo).toBe("livre");
    expect(situacaoDoItem(ITEM_POR_ID["quadro-lua"], q, vitrine(null)).tipo).toBe("missao");
    expect(
      situacaoDoItem(
        ITEM_POR_ID["quadro-lua"],
        quarto([], { ursinho: "2026-11-23" }),
        vitrine(null),
      ).tipo,
    ).toBe("livre");
    /* Toda missão que dá presente dá um item que não é da lojinha. */
    for (const m of MISSOES) {
      const p = presenteDaMissao(m);
      if (p) expect(p.lojinha).toBeUndefined();
    }
  });
});

describe("o quartinho: os modelos de uma vaga (27/11/2026)", () => {
  test("pôr o moisés tira o berço (e o móbile, que vai no berço)", () => {
    const q = alternar(quarto(["berco", "mobile", "comoda"]), "moises");
    expect(q.postos).toEqual(["comoda", "moises"]);
    /* E de volta: o berço tira o moisés. */
    expect(alternar(q, "berco").postos).toEqual(["comoda", "berco"]);
  });

  test("o elefante troca com o ursinho, e o abajur com o projetor, na cômoda", () => {
    expect(alternar(quarto(["ursinho"]), "elefante").postos).toEqual(["elefante"]);
    expect(alternar(quarto(["comoda", "projetor"]), "abajur-cogumelo").postos).toEqual([
      "comoda",
      "abajur-cogumelo",
    ]);
    /* Sem a cômoda, o abajur não entra. */
    expect(alternar(quarto([]), "abajur-cogumelo").postos).toEqual([]);
  });

  test("o primeiro lote da lojinha traz o segundo modelo da planta, da poltrona e da luminária (04/12/2026)", () => {
    expect(alternar(quarto(["planta"]), "cerejeira").postos).toEqual(["cerejeira"]);
    expect(alternar(quarto(["poltrona"]), "pufe").postos).toEqual(["pufe"]);
    expect(alternar(quarto(["luminaria"]), "lampiao").postos).toEqual(["lampiao"]);
    /* As velinhas são o terceiro modelo do alto da cômoda, e vão com ela. */
    expect(alternar(quarto(["comoda", "abajur-cogumelo"]), "velinhas").postos).toEqual([
      "comoda",
      "velinhas",
    ]);
    expect(alternar(quarto(["comoda", "velinhas"]), "comoda").postos).toEqual([]);
    /* Os dez se compram na lojinha, e todos abrem na primeira semana. */
    const lote = [
      "cerejeira",
      "pufe",
      "lampiao",
      "velinhas",
      "livrinhos",
      "joaninha",
      "tartaruga",
      "abelhinha",
      "passarinhos",
      "nuvem",
    ] as const;
    for (const id of lote)
      expect({
        id,
        semana1: situacaoDoItem(ITEM_POR_ID[id], quarto([]), vitrine([], 1)).tipo,
      }).toEqual({
        id,
        semana1: "comprar",
      });
  });

  test("o dado põe um modelo por vaga", () => {
    const livres = ITENS.filter((i) => i.comodo === "quarto").map((i) => i.id);
    for (let n = 0; n < 20; n++) {
      let s = n + 1;
      const sorteio = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const q = decorarAoAcaso(quarto([]), livres, sorteio);
      const vagas = q.postos.flatMap((id) => ITENS.find((i) => i.id === id)!.vaga ?? []);
      expect(new Set(vagas).size).toBe(vagas.length);
    }
  });

  test("o que acende tem a arte acesa, e a tela troca uma pela outra", () => {
    for (const i of ITENS.filter((x) => x.acende)) {
      expect(existsSync(join(RAIZ, "assets", "quartinho", `${i.id}-aceso.webp`))).toBe(true);
      expect(i.luz).not.toBeNull();
    }
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    expect(tela).toMatch(/const ARTE_ACESA: Partial<Record<IdDoItem, number>> = \{/);
    expect(tela).toMatch(/aoTocar=\{item\.acende \? aoTocarNaLuz : aoTocar\}/);
  });
});

describe("o quartinho: as missões", () => {
  test("uma por dia, na ordem; cumprida, a próxima espera amanhã", () => {
    const hoje = "2026-11-23";
    const q0 = quarto(["comoda"]);
    const d0 = missaoDoDia(q0, hoje);
    expect(d0).toMatchObject({ estado: "aberta", feitos: 0, total: 1 });
    expect(d0.estado === "aberta" && d0.missao.id).toBe("ursinho");

    const { quarto: q1, cumprida } = cumprirSePronta(alternar(q0, "ursinho"), hoje);
    expect(cumprida?.id).toBe("ursinho");
    expect(q1.missoes.ursinho).toBe(hoje);
    expect(missaoDoDia(q1, hoje)).toMatchObject({ estado: "cumprida-hoje" });

    /* No mesmo dia, mesmo com a parede pronta, a segunda não fecha. */
    const comQuadro = alternar(q1, "quadro-lua");
    expect(cumprirSePronta(comQuadro, hoje).cumprida).toBeNull();
    /* No dia seguinte, ela fecha. */
    expect(cumprirSePronta(comQuadro, "2026-11-24").cumprida?.id).toBe("parede");
  });

  test("a missão de dois itens conta cada um", () => {
    const q = quarto(["poltrona"], {
      ursinho: "2026-11-20",
      parede: "2026-11-21",
    });
    expect(missaoDoDia(q, "2026-11-23")).toMatchObject({ estado: "aberta", feitos: 1, total: 2 });
  });

  test("as memórias: uma por dia, a última do dia vale", () => {
    let q = quarto(["comoda"]);
    q = guardarMemoria(q, "2026-11-22");
    q = guardarMemoria(alternar(q, "ursinho"), "2026-11-23");
    q = guardarMemoria(alternar(q, "berco"), "2026-11-23");
    expect(q.memorias).toEqual([
      { dia: "2026-11-22", postos: ["comoda"] },
      { dia: "2026-11-23", postos: ["comoda", "ursinho", "berco"] },
    ]);
  });

  test("decorar ao acaso: só o que ela pode pôr, e o móbile só com o berço", () => {
    const livres = ["comoda", "prateleira", "ursinho", "mobile", "tapete"] as const;
    /* Sorteio que tira o berço (não está livre) e deixa o resto: o móbile sai. */
    const q = decorarAoAcaso(quarto(["berco"]), livres, () => 0.1);
    expect(q.postos).toEqual(["comoda", "prateleira", "ursinho", "tapete"]);
    /* Um sorteio que não põe quase nada ainda deixa o quarto mobiliado. */
    expect(decorarAoAcaso(quarto([]), livres, () => 0.99).postos.length).toBeGreaterThanOrEqual(3);
    /* Todo item tem onde se apoiar (é o que decide a sombra dele). */
    for (const i of ITENS) expect(APOIO[i.id]).toBeDefined();
  });

  test("a noite do quarto é a do céu do app", () => {
    expect([18, 19, 23, 0, 4, 5].map(ehNoiteNoQuarto)).toEqual([
      false,
      true,
      true,
      true,
      true,
      false,
    ]);
  });
});

describe("o quartinho: a tela (catraca do fonte)", () => {
  const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, "src", ...p), "utf8"));

  test("o quartinho é a aba da Casa: ninguém o empurra, e a Bolha do céu só dá um pulinho (09/12/2026)", () => {
    const barra = ler("app", "(abas)", "_layout.tsx");
    expect(barra).toMatch(/name="quartinho"\s+options=\{\{ title: "Casa"/);
    /* Empurrar uma aba de uma tela empilhada abre uma segunda barra. */
    const fontes = [
      ler("componentes", "jornada", "hoje.tsx"),
      ler("app", "(abas)", "jornada.tsx"),
      ler("app", "jornada", "recompensas.tsx"),
    ];
    for (const f of fontes)
      expect(f).not.toMatch(/router\.push\(\s*["'`]\/quartinho|\bir\(\s*["'`]\/quartinho/);
    expect(ler("app", "jornada", "recompensas.tsx")).toContain('irParaAba("/quartinho")');
    expect(ler("componentes", "jornada", "hoje.tsx")).not.toMatch(/aoTocarNaBolha=/);
    /* Como aba: sem voltar, e a bandeja e a compra acima da barra de vidro. */
    const tela = ler("app", "(abas)", "quartinho.tsx");
    expect(tela).not.toMatch(/rotulo="Voltar"/);
    expect(tela).toMatch(/paddingBottom: folga \+ espaco\.xs/);
    expect(tela).toMatch(/fundo=\{folga\}/);
    expect(tela).toMatch(/const alturaDaCena = H - Math\.max\(0, folga - area\.bottom\)/);
    /* A barra do relógio dela só manda enquanto a Casa está à vista. */
    expect(tela).toMatch(/\{aVista \? <StatusBar /);
  });

  test("a compra é ali mesmo, pela mesma compra da lojinha, sem mandar à lojinha", () => {
    const tela = ler("app", "(abas)", "quartinho.tsx");
    expect(tela).toMatch(/comprarItem\(s\.lojinha, s\.daFase\)/);
    expect(tela).toMatch(/lerALojaPorFase\(\)/);
    expect(tela).not.toMatch(/router\.push\("\/jornada\/recompensas"\)/);
    expect(tela).not.toMatch(/CANTINHO_BY_ID\[[^\]]+\]\??\.price/);
  });

  test("a cozinha à direita: as páginas, a pintura cobrindo a tela e o seletor (25/11/2026)", () => {
    const tela = ler("app", "(abas)", "quartinho.tsx");
    expect(tela).toMatch(/<PaginasDosComodos[\s\S]{0,80}horizontal\s+pagingEnabled/);
    /* A pintura cobre a tela acima da barra (o dono: "mais centralizada"), e
       não fica presa à largura. */
    expect(tela).toMatch(/Math\.max\(L, alturaDaCena \/ PROPORCAO_DO_QUARTO\)/);
    expect(tela).toMatch(/<SeletorDeComodo ativo=\{comodo\}/);
    /* O que se mexe só anda no cômodo da tela. */
    expect(tela).toMatch(/viva=\{acesa && c\.id === comodo\}/);
  });

  test("o olhinho esconde a bandeja e a traz de volta (o quarto limpo, 24/11/2026)", () => {
    const tela = ler("app", "(abas)", "quartinho.tsx");
    expect(tela).toMatch(/rotulo=\{limpo \? "Mostrar a bandeja" : "Esconder a bandeja/);
    /* Escondida, a bandeja não recebe toque nem aparece para o leitor de tela. */
    expect(tela).toMatch(/pointerEvents=\{limpo \? "none" : "auto"\}/);
    expect(tela).toMatch(/accessibilityElementsHidden=\{limpo\}/);
    /* O movimento é no fio nativo, e nenhum com "reduzir movimento". */
    expect(tela).toMatch(/duration: reduzido \? 0 : 280/);
  });

  test("Modo Cuidado não abre o quarto; sementinha não se compra; o quarto se grava", () => {
    const tela = ler("app", "(abas)", "quartinho.tsx");
    expect(tela).toMatch(/estadoDoPerfil === "pronto" && cuidado\) return <Redirect/);
    expect(tela).not.toMatch(/estrelinha|comprar sementinhas|pacote de sementinhas/i);
    expect(tela).toMatch(/gravarChave\(CHAVE_DO_QUARTINHO/);
    expect(CHAVE_DO_QUARTINHO.startsWith("dc-path-")).toBe(true);
  });
});

describe("a luz acesa clareia os itens em volta, à noite (07/12/2026)", () => {
  const no = (id: IdDoItem) => ITEM_POR_ID[id];
  const em = (id: IdDoItem, x: number, base: number) => ({
    ...no(id),
    lugar: { ...no(id).lugar, x, base },
  });

  test("o lampião aceso clareia o pufe ao lado, na cor dele, e não a abelhinha do outro canto", () => {
    const pufe = luzQueChega(no("pufe"), [no("lampiao")], 0);
    expect(pufe?.forca).toBeGreaterThan(0.15);
    expect(pufe?.tom).toBe(no("lampiao").luz!.tom);
    expect(luzQueChega(no("abelhinha"), [no("lampiao")], 0)).toBeNull();
  });

  test("as velinhas clareiam a cômoda em que estão", () => {
    expect(luzQueChega(no("comoda"), [no("velinhas")], 0)?.forca).toBeGreaterThan(0.15);
  });

  test("mais perto, mais luz; e o ponto da luz anda com o item", () => {
    const perto = luzQueChega(em("pufe", 0.2, 0.64), [no("lampiao")], 0)!.forca;
    const longe = luzQueChega(em("pufe", 0.4, 0.68), [no("lampiao")], 0)?.forca ?? 0;
    expect(perto).toBeGreaterThan(longe);
    const [x] = pontoDaLuz(em("lampiao", 0.5, 0.6))!;
    expect(x).toBeCloseTo(0.5, 2);
  });

  test("o que só brilha no escuro não ilumina nada (o móbile não clareia o berço)", () => {
    expect(luzQueChega(no("berco"), [no("mobile")], 0)).toBeNull();
  });

  test("a luz do próprio item não conta de novo, e a de outro cômodo não atravessa a parede", () => {
    expect(luzQueChega(no("lampiao"), [no("lampiao")], 0)).toBeNull();
    expect(luzQueChega(no("berco"), [no("pendentes")], 0)).toBeNull();
  });

  test("as luzes do teto clareiam o cômodo inteiro, e a soma para no 1", () => {
    expect(luzQueChega(no("abelhinha"), [], 1)?.forca).toBeCloseTo(LUZ_DO_TETO, 5);
    expect(luzQueChega(no("abelhinha"), [], 2)!.forca).toBeGreaterThan(LUZ_DO_TETO);
    expect(
      luzQueChega(no("abajur-cogumelo"), [no("luminaria"), no("lampiao")], 2)!.forca,
    ).toBeLessThanOrEqual(1);
    expect(luzQueChega(no("abelhinha"), [], 0)).toBeNull();
  });
});
