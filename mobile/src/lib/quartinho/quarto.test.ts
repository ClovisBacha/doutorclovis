import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CANTINHO_BY_ID } from "@/lib/cantinho";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  acabamentoDe,
  ACABAMENTOS,
  ajustarItem,
  alcanceDaMissao,
  alternar,
  alternarAr,
  APOIO,
  BOAS_VINDAS,
  caixaNaPintura,
  CATEGORIAS,
  CHAVE_DO_QUARTINHO,
  COMODOS,
  contaDaCompra,
  comodoDaMissao,
  cumprirSePronta,
  decorarAoAcaso,
  ehDoTeto,
  ehRaro,
  ehNoiteNoQuarto,
  emOrdemDeDesenho,
  ESCALA,
  escalaNaProfundidade,
  escolherAcabamento,
  falaDoEmBreve,
  foiMexido,
  FRENTE_DO_CHAO,
  FRENTE_LIVRE,
  GEOMETRIA,
  gestoNoItem,
  guardarMemoria,
  ITEM_POR_ID,
  itemNoPonto,
  ITENS,
  itemSugerido,
  ladoDaBolha,
  itensDoComodo,
  lerQuartinho,
  lugarNoQuarto,
  LUZ_DO_TETO,
  luminariaDoTeto,
  luzQueChega,
  missaoDoDia,
  pecasDaMissao,
  MISSOES,
  moverItem,
  mudarOrdem,
  pisaNoChao,
  podeMover,
  pontoDaLuz,
  presenteDaMissao,
  progressoDaMissao,
  QUARTO_INICIAL,
  REGUA_DA_LUZ,
  situacaoDoAr,
  situacaoDoItem,
  tirarDoTeto,
  type Ajuste,
  type IdDoItem,
  type Lugar,
  type Quartinho,
  type VitrineDoQuarto,
  vendaNoQuarto,
  vendeAlgumDia,
  voltarAoOriginal,
} from "./quarto";
import { lerEstadoDasCoisas, luzesAcesas } from "./coisas";
import { linhasDaTabela, type ItemPorFase } from "~/lib/jornada/loja-por-fase";

const RAIZ = join(import.meta.dir, "..", "..", "..");
const preco = (id: string) => CANTINHO_BY_ID[id]?.price;
/** Os da lojinha do site. Os raros (22/12/2026) têm as regras deles, em `raros.test.ts`. */
const DO_CATALOGO = ITENS.filter((i) => i.lojinha && !ehRaro(i));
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
    for (const i of DO_CATALOGO) {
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
    const daCozinha = itensDoComodo("cozinha").flatMap((i) =>
      i.lojinha && !ehRaro(i) ? [i.lojinha] : [],
    );
    expect(daCozinha.sort()).toEqual(
      [
        "bicho-passaro",
        "objeto-chaleira",
        "objeto-fones",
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

  test("cada missão é de um cômodo só, e o prêmio dela é um item desse cômodo (15/12/2026)", () => {
    for (const m of MISSOES) {
      const c = comodoDaMissao(m);
      for (const grupo of m.precisa)
        for (const i of grupo)
          expect({ m: m.id, i, c: ITEM_POR_ID[i].comodo }).toEqual({ m: m.id, i, c });
      const premio = presenteDaMissao(m);
      if (premio) expect({ m: m.id, c: premio.comodo }).toEqual({ m: m.id, c });
      /* O prêmio não é o que a própria missão pede. */
      if (premio) expect(m.precisa.flat()).not.toContain(premio.id);
    }
    /* Nenhum item é prêmio de missão que não existe, e só a do móbile não dá prêmio. */
    const ids = new Set(MISSOES.map((m) => m.id));
    for (const i of ITENS) if (i.missao) expect(ids.has(i.missao)).toBe(true);
    expect(MISSOES.filter((m) => !presenteDaMissao(m)).map((m) => m.id)).toEqual(["mobile"]);
    for (const c of COMODOS) expect(MISSOES.some((m) => comodoDaMissao(m) === c.id)).toBe(true);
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

describe("o quartinho: colar os itens (27/11 e 15/12/2026)", () => {
  const I = (id: IdDoItem) => ITEM_POR_ID[id];
  const onde = (q: Quartinho, id: IdDoItem) => lugarNoQuarto(I(id), q.lugares, q.ajustes);
  const nada = { dx: 0, dy: 0, fator: 1, giro: 0 };
  const ordem = (q: Quartinho) => emOrdemDeDesenho(q.postos, q.lugares, q.ajustes).map((i) => i.id);

  test("todo item vai aonde ela quiser, inteiro dentro da tela", () => {
    for (const i of ITENS.filter(podeMover))
      for (const [x, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const) {
        const q = moverItem(quarto([i.id]), i.id, x, b);
        const [x0, y0, x1, y1] = caixaNaPintura({ ...i, lugar: onde(q, i.id) });
        const cabe = x0 >= 0.0845 && x1 <= 0.9155 && y0 >= 0.035 && y1 <= FRENTE_LIVRE + 0.001;
        expect({ id: i.id, x, b, cabe }).toEqual({
          id: i.id,
          x,
          b,
          cabe: i.id !== "pendentes" || x0 >= 0.0845,
        });
      }
    /* O urso sobe na parede, e o quadro desce ao chão. */
    expect(onde(moverItem(quarto([]), "ursinho", 0.5, 0.4), "ursinho").base).toBe(0.4);
    expect(onde(moverItem(quarto([]), "quadro-urso", 0.5, 0.65), "quadro-urso").base).toBe(0.65);
  });

  test("no chão cresce vindo para a frente; do rodapé para cima, não encolhe mais", () => {
    const largura = (b: number) =>
      onde(moverItem(quarto([]), "poltrona", 0.5, b), "poltrona").largura;
    expect(largura(0.8)).toBeGreaterThan(largura(0.65));
    expect(largura(0.65)).toBeCloseTo(I("poltrona").lugar.largura, 4);
    expect(largura(0.56)).toBeLessThan(largura(0.65));
    expect(largura(0.3)).toBe(largura(GEOMETRIA.quarto.fundo));
    expect(escalaNaProfundidade("quarto", 0.545, 0.7)).toBeLessThanOrEqual(1.5);
    /* O da parede não muda. */
    expect(onde(moverItem(quarto([]), "quadro-urso", 0.5, 0.8), "quadro-urso").largura).toBe(
      I("quadro-urso").lugar.largura,
    );
  });

  test("com a bandeja aberta, nada para atrás dos botões; o tapete vai até a beirada", () => {
    expect(moverItem(quarto([]), "poltrona", 0.5, 0.99, 0.64).lugares?.poltrona?.base).toBe(0.64);
    expect(moverItem(quarto([]), "tapete", 0.5, 0.99, 0.64).lugares?.tapete?.base).toBe(
      FRENTE_DO_CHAO,
    );
    /* E ninguém NASCE atrás dos botões (no iPhone 17 Pro, eles começam em 0,668). */
    for (const i of ITENS) {
      const a = APOIO[i.id];
      if (a === "tapete" || a === "parede") continue;
      expect({ id: i.id, base: i.lugar.base <= 0.672 }).toEqual({ id: i.id, base: true });
    }
  });

  test("o que está em cima de um móvel vai junto, até ela o tirar dali", () => {
    const q = moverItem(quarto(["comoda", "coelhinho"]), "comoda", 0.4, 0.6);
    const s = onde(q, "comoda").largura / I("comoda").lugar.largura;
    expect(onde(q, "coelhinho").x).toBeCloseTo(
      onde(q, "comoda").x + (I("coelhinho").lugar.x - I("comoda").lugar.x) * s,
      6,
    );
    expect(ordem(q)).toEqual(["comoda", "coelhinho"]);
    /* Maior, ele continua em cima dela; levado, fica onde ela pôs. */
    const maior = ajustarItem(q, "coelhinho", { escala: 2 });
    expect(maior.lugares?.coelhinho).toBeUndefined();
    expect(onde(maior, "coelhinho").largura).toBeCloseTo(I("coelhinho").lugar.largura * s * 2, 6);
    const solto = moverItem(maior, "coelhinho", 0.6, 0.65);
    const depois = moverItem(solto, "comoda", 0.2, 0.6);
    expect(onde(depois, "coelhinho").x).toBe(onde(solto, "coelhinho").x);
    /* E a cômoda sai sem levá-lo; o abajur, que ela não mexeu, sai junto. */
    const semComoda = alternar(
      { ...solto, postos: ["comoda", "abajur-cogumelo", "coelhinho"] },
      "comoda",
    );
    expect(semComoda.postos).toEqual(["coelhinho"]);
    const abajur = moverItem(quarto(["comoda", "abajur-cogumelo"]), "abajur-cogumelo", 0.3, 0.6);
    expect(alternar(abajur, "comoda").postos).toEqual(["abajur-cogumelo"]);
  });

  test("girar e virar a cômoda leva o que está em cima", () => {
    const virada = ajustarItem(quarto(["comoda", "coelhinho"]), "comoda", { espelho: true });
    const antes = I("coelhinho").lugar.x - I("comoda").lugar.x;
    expect(onde(virada, "coelhinho").x - onde(virada, "comoda").x).toBeCloseTo(-antes, 6);
    expect(onde(virada, "coelhinho").espelho).toBe(true);
    const deitada = ajustarItem(quarto(["comoda", "coelhinho"]), "comoda", { giro: 90 });
    /* De pé em cima; girada 90 graus, ele fica à direita, na altura do meio. */
    expect(onde(deitada, "coelhinho").x).toBeGreaterThan(onde(deitada, "comoda").x + 0.08);
    expect(onde(deitada, "coelhinho").giro).toBe(90);
  });

  test("o tamanho: dentro da régua, do pé no chão e do meio na parede", () => {
    const q = ajustarItem(quarto([]), "ursinho", { escala: 99 });
    expect(q.ajustes?.ursinho?.escala).toBe(ESCALA.max);
    expect(ajustarItem(q, "ursinho", { escala: 0.01 }).ajustes?.ursinho?.escala).toBe(ESCALA.min);
    expect(onde(q, "ursinho").base).toBe(I("ursinho").lugar.base);
    /* O tapete já é metade da tela: cresce até a largura dela. */
    const t = ajustarItem(quarto([]), "tapete", { escala: 99 });
    expect(onde(t, "tapete").largura).toBeLessThanOrEqual(0.831);
    /* O quadro cresce para os quatro lados. */
    const meio = (l: Lugar) => {
      const [, y0, , y1] = caixaNaPintura({ ...I("quadro-urso"), lugar: l });
      return (y0 + y1) / 2;
    };
    const g = ajustarItem(quarto([]), "quadro-urso", { escala: 2 });
    expect(meio(onde(g, "quadro-urso"))).toBeCloseTo(meio(I("quadro-urso").lugar), 3);
    /* De volta ao tamanho de sempre, não sobra nada guardado do ajuste. */
    expect(ajustarItem(g, "quadro-urso", { escala: 1 }).ajustes).toBeUndefined();
  });

  test("o giro endireita perto do reto; o que pende do teto e o projetor não giram", () => {
    expect(ajustarItem(quarto([]), "ursinho", { giro: 2 }).ajustes).toBeUndefined();
    expect(ajustarItem(quarto([]), "ursinho", { giro: 195 }).ajustes?.ursinho?.giro).toBe(-165);
    expect(ajustarItem(quarto([]), "pendentes", { giro: 40 }).ajustes).toBeUndefined();
    expect(ajustarItem(quarto([]), "projetor", { espelho: true }).ajustes).toBeUndefined();
    /* A fita é da bancada; os pendentes só andam de lado. */
    expect(podeMover(I("fita-led"))).toBe(false);
    expect(moverItem(quarto([]), "pendentes", 0.3, 0.6).lugares?.pendentes?.base).toBe(
      I("pendentes").lugar.base,
    );
  });

  test("para trás e para a frente: cada toque passa por quem ele encosta", () => {
    const q0 = moverItem(quarto(["berco", "ursinho", "quadro-lua"]), "ursinho", 0.4, 0.6);
    expect(ordem(q0)).toEqual(["quadro-lua", "berco", "ursinho"]);
    const atras = mudarOrdem(q0, "ursinho", "tras")!;
    expect(ordem(atras)).toEqual(["quadro-lua", "ursinho", "berco"]);
    /* Não há mais ninguém atrás em que ele encoste: o botão apaga. */
    expect(mudarOrdem(atras, "ursinho", "tras")).toBeNull();
    expect(ordem(mudarOrdem(atras, "ursinho", "frente")!)).toEqual(ordem(q0));
    expect(mudarOrdem(q0, "ursinho", "frente")).toBeNull();
    /* A ordem que ela deu fica, mesmo se ela o puxa para a frente. */
    expect(ordem(moverItem(atras, "ursinho", 0.42, 0.66))).toEqual(ordem(atras));
    /* O que ela nunca ordenou segue a profundidade. */
    expect(ordem(moverItem(quarto(["berco", "ursinho"]), "berco", 0.44, 0.69))).toEqual([
      "ursinho",
      "berco",
    ]);
  });

  test("a cômoda passa à frente levando o coelhinho, e ele pode ir para trás dela", () => {
    const q = moverItem(quarto(["comoda", "coelhinho", "cesto"]), "cesto", 0.7, 0.57);
    expect(ordem(q)).toEqual(["comoda", "coelhinho", "cesto"]);
    expect(ordem(mudarOrdem(q, "comoda", "frente")!)).toEqual(["cesto", "comoda", "coelhinho"]);
    expect(ordem(mudarOrdem(q, "coelhinho", "tras")!)[0]).toBe("coelhinho");
  });

  test("o gesto: a mesma conta no arrasto e ao soltar", () => {
    const q = gestoNoItem(quarto([]), "ursinho", { dx: 0.1, dy: -0.05, fator: 1.5, giro: 20 });
    expect(onde(q, "ursinho")).toMatchObject({ giro: 20 });
    expect(q.ajustes?.ursinho?.escala).toBe(1.5);
    expect(onde(q, "ursinho").x).toBeCloseTo(I("ursinho").lugar.x + 0.1, 3);
    expect(gestoNoItem(q, "ursinho", nada)).toBe(q);
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    expect(tela.match(/gestoNoItem\(/g)!.length).toBeGreaterThanOrEqual(3);
    expect(tela).toMatch(/emOrdemDeDesenho\(postos, lugares, ajustes\)/);
    expect(tela).toMatch(/label: "Mover para a esquerda"/);
  });

  test("a vaga fica livre quando ela leva o modelo para longe", () => {
    const perto = ajustarItem(quarto(["ursinho"]), "ursinho", { escala: 1.4 });
    expect(alternar(perto, "elefante").postos).toEqual(["elefante"]);
    const longe = moverItem(quarto(["ursinho"]), "ursinho", 0.7, 0.8);
    expect(alternar(longe, "elefante").postos).toEqual(["ursinho", "elefante"]);
  });

  test("guardado e lido de volta; o lixo sai, e o quarto de antes continua valendo", () => {
    const q = mudarOrdem(
      gestoNoItem(quarto(["berco", "ursinho"]), "ursinho", {
        dx: 0,
        dy: -0.06,
        fator: 2,
        giro: 30,
      }),
      "ursinho",
      "tras",
    )!;
    const lido = lerQuartinho(JSON.parse(JSON.stringify(q)));
    expect(lido.ajustes).toEqual(q.ajustes!);
    expect(lido.lugares).toEqual(q.lugares!);
    const sujo = lerQuartinho({
      postos: ["poltrona"],
      lugares: { poltrona: { x: 0.4, base: 2 }, sumido: { x: 0.5, base: 0.6 }, berco: "x" },
      ajustes: {
        poltrona: { escala: 50, giro: "a", ordem: null },
        sumido: { escala: 2 },
        berco: 3,
      },
    });
    expect(sujo.lugares).toMatchObject({ poltrona: { base: FRENTE_LIVRE } });
    expect(sujo.ajustes).toEqual({ poltrona: { escala: ESCALA.max } });
    expect(lerQuartinho({ postos: [] }).lugares).toBeUndefined();
    expect(lerQuartinho({ postos: [] }).ajustes).toBeUndefined();
  });

  test("voltar ao original desfaz tudo; sem o móvel embaixo, fica onde ela pôs", () => {
    const q = gestoNoItem(quarto(["ursinho"]), "ursinho", { dx: 0.1, dy: 0, fator: 2, giro: 30 });
    expect(foiMexido(q, "ursinho")).toBe(true);
    expect(voltarAoOriginal(q, "ursinho")).toEqual(quarto(["ursinho"]));
    const solto = moverItem(quarto(["abajur-cogumelo"]), "abajur-cogumelo", 0.3, 0.6);
    expect(voltarAoOriginal(solto, "abajur-cogumelo").lugares).toEqual(solto.lugares!);
  });

  test("o toque acerta quem está na frente; a sombra de contato só de pé no chão", () => {
    const q = moverItem(quarto(["berco", "ursinho"]), "ursinho", 0.4, 0.6);
    const fila = emOrdemDeDesenho(q.postos, q.lugares, q.ajustes);
    expect(itemNoPonto(fila, 0.4, 0.585)).toBe("ursinho");
    expect(itemNoPonto(fila, 0.4, 0.46, "ursinho")).toBe("berco");
    expect(itemNoPonto(fila, 0.9, 0.2)).toBeNull();
    const de = (m: Quartinho) => pisaNoChao({ ...I("ursinho"), lugar: onde(m, "ursinho") });
    expect(de(q)).toBe(true);
    expect(de(moverItem(q, "ursinho", 0.4, 0.4))).toBe(false);
    expect(de(ajustarItem(q, "ursinho", { giro: 60 }))).toBe(false);
  });

  test("a luz anda, gira e vira com o item", () => {
    const item = (a: Ajuste) => {
      const q = ajustarItem(quarto([]), "arandela", a);
      return pontoDaLuz({ ...I("arandela"), lugar: onde(q, "arandela") })!;
    };
    const [x, y] = item({});
    expect(item({ giro: 180 })[1]).toBeGreaterThan(y);
    expect(item({ espelho: true })[0]).toBeCloseTo(2 * I("arandela").lugar.x - x, 6);
  });

  test("a tela: a moldura, o painel no lugar da bandeja, e as páginas paradas", () => {
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    const arrumar = semComentarios(
      readFileSync(join(RAIZ, "src", "componentes", "quartinho", "arrumar.tsx"), "utf8"),
    );
    expect(tela).toMatch(/<Moldura/);
    expect(tela).toMatch(/<PainelDoItem/);
    expect(tela).toMatch(/if \(!arrumando\) return;\s+controleDasPaginas\.travar\(true\)/);
    expect(tela).toMatch(/postos: de\.postos, lugares: de\.lugares, ajustes: de\.ajustes/);
    for (const r of ["Diminuir", "Aumentar", "Pôr para trás", "Trazer para a frente"])
      expect(arrumar).toContain(r);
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
      lerQuartinho({
        postos: ["berco", "nada", "berco"],
        missoes: { ursinho: "ontem" },
        boasVindas: true,
      }),
    ).toEqual({ ...quarto(["berco"]), boasVindas: true });
  });

  test("nenhum cômodo abre vazio: as boas-vindas são dela, e não cumprem missão sozinhas", () => {
    for (const { id: c } of COMODOS) {
      expect(BOAS_VINDAS[c].length).toBeGreaterThanOrEqual(2);
      for (const id of BOAS_VINDAS[c]) {
        expect(ITEM_POR_ID[id].comodo).toBe(c);
        expect(QUARTO_INICIAL.postos).toContain(id);
        /* Não depende da lojinha, nem de missão, nem da semana dela. */
        expect(ITEM_POR_ID[id].lojinha).toBeUndefined();
        expect(ITEM_POR_ID[id].missao).toBeUndefined();
      }
    }
    for (const m of MISSOES) {
      const p = progressoDaMissao(m, QUARTO_INICIAL);
      expect({ m: m.id, pronta: p.feitos === p.total }).toEqual({ m: m.id, pronta: false });
    }
  });

  test("quem já tinha a casa ganha as boas-vindas onde nunca mexeu, e uma vez só", () => {
    const antigo = lerQuartinho({ postos: ["berco"] });
    expect(antigo.postos).toEqual(["berco", ...BOAS_VINDAS.banho, ...BOAS_VINDAS.cozinha]);
    /* O banho que ela arrumou e esvaziou continua vazio: está nas lembranças. */
    const mexeu = lerQuartinho({
      postos: ["berco", "cafeteira"],
      memorias: [{ dia: "2026-12-01", postos: ["toalheiro"] }],
    });
    expect(mexeu.postos).toEqual(["berco", "cafeteira"]);
    /* Tirou o que veio de boas-vindas: não volta. */
    const tirou = { ...antigo, postos: ["berco"] };
    expect(lerQuartinho(JSON.parse(JSON.stringify(tirou))).postos).toEqual(["berco"]);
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
    for (const i of DO_CATALOGO)
      expect(situacaoDoItem(i, quarto([]), vitrine([], 99)).tipo).toBe("comprar");
    /* Todo item da lojinha no quarto existe na vitrine em alguma fase (ou não é Premium). */
    for (const i of DO_CATALOGO) {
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
    const artes = readFileSync(join(RAIZ, "src", "componentes", "quartinho", "artes.ts"), "utf8");
    expect(artes).toMatch(/const ARTE_ACESA: Partial<Record<IdDoItem, number>> = \{/);
    for (const i of ITENS.filter((x) => x.acende))
      expect(artes).toContain(`assets/quartinho/${i.id}-aceso.webp`);
    expect(tela).toMatch(
      /acesa=\{item\.acende \? luzDaBandejaAcesa\(coisas, item\.id\) : undefined\}/,
    );
  });
});

describe("o quartinho: o terceiro lote (15/12/2026)", () => {
  test("o item da lojinha do quarto se vende algum dia; o que nunca se vende é prêmio", () => {
    for (const i of DO_CATALOGO)
      expect({ i: i.id, vende: vendeAlgumDia(i.lojinha!, FASES) }).toEqual({
        i: i.id,
        vende: true,
      });
    for (const id of [
      "ovelhinha",
      "caixinha-de-musica",
      "vaga-lumes",
      "bonsai",
      "palmeirinha",
      "roseira",
      "foquinha",
    ] as const) {
      expect(ITEM_POR_ID[id].lojinha).toBeUndefined();
      expect(situacaoDoItem(ITEM_POR_ID[id], quarto([]), vitrine(null)).tipo).toBe("missao");
    }
  });

  test("a cômoda tem dois lugares em cima: a caixinha de música e o coelhinho ficam juntos", () => {
    const q = alternar(quarto(["comoda", "coelhinho"]), "caixinha-de-musica");
    expect(q.postos).toEqual(["comoda", "coelhinho", "caixinha-de-musica"]);
    expect(alternar(q, "matrioskas").postos).toEqual([
      "comoda",
      "caixinha-de-musica",
      "matrioskas",
    ]);
  });

  test("a tela compartilha o cômodo com a mesma cena, sem desenho à parte", () => {
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    expect(tela.match(/<ComodoPintado/g)?.length).toBe(2);
    expect(tela.match(/<Cena$/gm)?.length ?? tela.match(/<Cena\s/g)?.length).toBe(2);
    expect(tela).toMatch(/<FolhaDeCompartilhar/);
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

  test("o cartão mostra o que a missão pede: o posto, o que ela tem, o que se compra", () => {
    const leitura = MISSOES.find((m) => m.id === "leitura")!;
    const v = vitrine(["pelucia-nenhuma"], 12);
    expect(pecasDaMissao(leitura, quarto(["pufe"]), v)[0]).toEqual({ id: "pufe", posto: true });
    for (const p of pecasDaMissao(leitura, quarto([]), v)) {
      expect(p.posto).toBe(false);
      expect(situacaoDoItem(ITEM_POR_ID[p.id], quarto([]), v).tipo).toBe("comprar");
    }
    const soninho = MISSOES.find((m) => m.id === "soninho")!;
    expect(pecasDaMissao(soninho, quarto([]), v).map((p) => p.id)).toEqual([
      "moises",
      "abajur-cogumelo",
    ]);
  });

  test("a missão de dois itens conta cada um", () => {
    const q = quarto(["poltrona"], {
      ursinho: "2026-11-20",
      parede: "2026-11-21",
    });
    expect(missaoDoDia(q, "2026-11-23")).toMatchObject({ estado: "aberta", feitos: 1, total: 2 });
  });

  test("as missões não param: sem comprar nada, na 12ª semana, sai uma por dia (15/12/2026)", () => {
    let q = quarto(["comoda", "prateleira"]);
    const v = vitrine([], 12);
    const cumpridas: string[] = [];
    for (let n = 1; n <= MISSOES.length; n++) {
      const hoje = `2026-12-${String(n).padStart(2, "0")}`;
      const d = missaoDoDia(q, hoje, v);
      if (d.estado !== "aberta" || alcanceDaMissao(d.missao, q, v) !== "tem") break;
      for (const grupo of d.missao.precisa) {
        if (grupo.some((i) => q.postos.includes(i))) continue;
        const livre = grupo.find((i) => situacaoDoItem(ITEM_POR_ID[i], q, v).tipo === "livre")!;
        q = alternar(q, livre);
      }
      const r = cumprirSePronta(q, hoje, v);
      expect(r.cumprida?.id).toBe(d.missao.id);
      cumpridas.push(r.cumprida!.id);
      q = r.quarto;
    }
    /* Só o cantinho de leitura (a poltrona) e o móbile (o berço) são de comprar. */
    const faltam = MISSOES.map((m) => m.id).filter((id) => !cumpridas.includes(id));
    expect(faltam).toEqual(["leitura", "mobile"]);
    /* O cantinho vem depois, com o que se compra; o móbile espera o berço abrir. */
    expect(missaoDoDia(q, "2027-01-30", v)).toMatchObject({ missao: { id: "leitura" } });
    const semLeitura = { ...q, missoes: { ...q.missoes, leitura: "2027-01-30" } };
    expect(missaoDoDia(semLeitura, "2027-01-31", v)).toEqual({ estado: "nenhuma" });
    expect(missaoDoDia(semLeitura, "2027-01-31", vitrine([], 30))).toMatchObject({
      missao: { id: "mobile" },
    });
    /* E o que já era dela conta, mesmo sem a posse ter chegado. */
    const comBerco = { ...semLeitura, postos: ["berco", "mobile"] as IdDoItem[] };
    expect(missaoDoDia(comBerco, "2027-01-31", vitrine(null, 12))).toMatchObject({
      missao: { id: "mobile" },
      feitos: 2,
    });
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
    /* A Bolha do céu muda de assunto (16/12/2026); nunca leva à Casa. */
    expect(ler("componentes", "jornada", "hoje.tsx")).toMatch(/aoTocarNela=\{tocar\}/);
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

  test("o quarto aparece primeiro: a bandeja nasce fechada, e o Decorar a abre (16/12/2026)", () => {
    const tela = ler("app", "(abas)", "quartinho.tsx");
    /* Fora da bancada, nada a abre sozinho. */
    expect(tela).toMatch(
      /useState\(\s*\(\) => parametroDaBancada\("decorar"\) === "1" \|\| !!parametroDaBancada\("aba"\),?\s*\)/,
    );
    expect(tela).toMatch(/nome="Decorar"/);
    expect(tela).toMatch(/nome="Pronto"/);
    expect(tela).not.toMatch(/EyeOff|limpo/);
    /* Fechada, a bandeja não recebe toque nem aparece para o leitor de tela. */
    expect(tela).toMatch(/pointerEvents=\{decorando \? "auto" : "none"\}/);
    expect(tela).toMatch(/accessibilityElementsHidden=\{!decorando\}/);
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

describe("o próximo item, que a Bolha sugere (16/12/2026)", () => {
  const vitrine = { posse: null, porFase: null, semana: 24 };
  const com = (postos: readonly IdDoItem[]) => ({ ...lerQuartinho(null), postos: [...postos] });

  test("é sempre uma coisa que já é dela, do cômodo, e que cabe", () => {
    for (const { id: comodo } of COMODOS) {
      let q = com([]);
      for (let i = 0; i < 8; i++) {
        const s = itemSugerido(q, comodo, "2026-12-16", vitrine);
        if (!s) break;
        expect(s.comodo).toBe(comodo);
        expect(situacaoDoItem(s, q, vitrine).tipo).toBe("livre");
        const depois = alternar(q, s.id);
        /* Pôr o sugerido não tira nada do que ela já pôs. */
        expect(depois.postos).toEqual([...q.postos, s.id]);
        q = depois;
      }
      expect(q.postos.length).toBeGreaterThan(0);
      expect(q.postos.length).toBeLessThanOrEqual(5);
    }
  });

  test("a tela: o alto das outras abas, a fala que põe o item, a mãozinha uma vez só", () => {
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    expect(tela).toContain("Sua casa");
    expect(tela).toContain("<BotaoDoPerfil />");
    expect(tela).toMatch(/fala === FALA_DA_SUGESTAO \? sugestao : null/);
    expect(tela).toMatch(/if \(!dicaPorVer \|\| reduzido/);
    const mao = semComentarios(
      readFileSync(join(RAIZ, "src", "componentes", "quartinho", "dica-de-arrastar.tsx"), "utf8"),
    );
    expect(mao).not.toMatch(/Animated\.loop/);
    expect(mao).not.toMatch(/useNativeDriver: false/);
  });
});

describe("a Bolha mora na casa", () => {
  /* As duas caixas de um iPhone de 390 × 844, em frações da pintura. */
  const lados = {
    esquerda: [0.07, 0.78, 0.33, 0.93],
    direita: [0.67, 0.78, 0.93, 0.93],
  } as const;

  test("num cômodo vazio ou arrumado pelo catálogo, ela tem lugar em todos", () => {
    for (const c of COMODOS) {
      expect(ladoDaBolha(quarto([]), c.id, lados)).toBe("esquerda");
      const cheio = quarto(itensDoComodo(c.id).map((i) => i.id));
      expect(ladoDaBolha(cheio, c.id, lados)).not.toBeNull();
    }
  });

  test("ela cede o lado ao item que a mãe pôs ali, e sai se os dois estão tomados", () => {
    const naEsquerda = { ...quarto(["berco"]), lugares: { berco: { x: 0.2, base: 0.92 } } };
    expect(ladoDaBolha(naEsquerda, "quarto", lados)).toBe("direita");
    const nosDois = {
      ...quarto(["berco", "poltrona"]),
      lugares: { berco: { x: 0.2, base: 0.92 }, poltrona: { x: 0.8, base: 0.92 } },
    };
    expect(ladoDaBolha(nosDois, "quarto", lados)).toBeNull();
    /* O tapete é chão: ela se senta em cima. */
    const tapete = { ...quarto(["tapete"]), lugares: { tapete: { x: 0.3, base: 0.92 } } };
    expect(ladoDaBolha(tapete, "quarto", lados)).toBe("esquerda");
  });

  test("decorando, a Bolha sai da frente, e a fala volta para o alto", () => {
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    expect(tela).toMatch(
      /aVista=\{c\.id === comodo && !decorando && !escolhido && voz\.presente\}/,
    );
    expect(tela).toMatch(
      /\{noChao \|\| dormindo \|\| !fala \? null : \(\s*<SurgeESome visivel=\{voz\.presente\}>\s*<FalaDaBolha/,
    );
    /* Dormindo, ela não fala nem sugere: quem a acorda é o toque. */
    expect(tela).toMatch(/fala=\{c\.id === comodo && !dormindo \? fala : null\}/);
    expect(tela).toMatch(
      /if \(dormindo && sugestao\) return setFala\(FALA_DA_SUGESTAO, TEMPO_DO_CONVITE\)/,
    );
    /* Os olhos fechados são arte, e nunca a Bolha acordada escurecida. */
    expect(tela).toMatch(/dormindo \? arte\.dormindo : arte\.acordada/);
  });
});

describe("a Bolha chega, fala e sai (17/12/2026)", () => {
  const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, "src", ...p), "utf8"));
  const voz = ler("componentes", "quartinho", "voz-da-bolha.ts");
  const tela = ler("app", "(abas)", "quartinho.tsx");

  test("sai sozinha depois de falar, e só volta sozinha algumas vezes, com a casa à vista", () => {
    expect(voz).toMatch(/if \(!presente \|\| !aVista \|\| fica\) return;/);
    expect(voz).toMatch(/\(\) => setPresente\(false\),\s*dormindo \? TEMPO_DO_SONO/);
    expect(voz).toMatch(
      /if \(presente \|\| !jaFalou \|\| !aVista \|\| quieta \|\| dormindo\) return;/,
    );
    expect(voz).toMatch(/if \(voltas\.current >= VOLTAS_SOZINHA\) return;/);
  });

  test("cada chegada e cada toque nela pedem uma frase nova; nenhum cômodo tem fala fixa", () => {
    expect(tela).toMatch(/voz\.nova\(ATRASO_DA_BOLHA\)/);
    expect(tela).toMatch(/const aoTocarNela = useCallback\(\(\) => \{[\s\S]{0,320}voz\.nova\(\);/);
    expect(tela).not.toMatch(/Bem-vinda à cozinha|De volta ao quarto/);
    for (const jeito of ["por", "tirar", "mover"]) expect(tela).toContain(`"${jeito}"`);
  });

  test("as frases ditas ficam no aparelho, só os ids, e saem com a conta", () => {
    expect(voz).toContain("`dc-quartinho-falas:${uid}`");
    expect(voz).toMatch(/gravarJson\(chaveDasFalas\(uid\), r\.ditas\)/);
    expect(voz).not.toMatch(/supabase|gravarChave/);
  });

  test("fora de cena, dá para chamá-la", () => {
    expect(tela).toContain('accessibilityLabel="Chamar a Bolha"');
  });
});

describe("as luminárias de teto (17/12/2026)", () => {
  const I = (id: IdDoItem) => ITEM_POR_ID[id];

  test("cada cômodo tem pelo menos três, uma de cada vez, e a primeira é de graça", () => {
    for (const c of COMODOS) {
      const teto = itensDoComodo(c.id).filter(ehDoTeto);
      expect(teto.length).toBeGreaterThanOrEqual(c.id === "banho" ? 2 : 3);
      expect(new Set(teto.map((i) => i.vaga))).toEqual(new Set([`teto-${c.id}`]));
      expect(teto.some((i) => !i.missao && !i.lojinha)).toBe(true);
      for (const i of teto) {
        expect(APOIO[i.id]).toBe("teto");
        expect(i.luz?.potencia).toBe(REGUA_DA_LUZ.lampada);
        expect(CATEGORIAS[c.id].some((k) => k.id === "teto")).toBe(true);
      }
    }
  });

  test("pôr uma tira a outra; voltar às embutidas tira a que está", () => {
    let q = alternar(quarto(["berco"]), "teto-nuvem");
    expect(luminariaDoTeto(q.postos, "quarto")).toBe("teto-nuvem");
    q = alternar(q, "teto-palha");
    expect(q.postos).not.toContain("teto-nuvem");
    expect(luminariaDoTeto(q.postos, "quarto")).toBe("teto-palha");
    expect(luminariaDoTeto(q.postos, "cozinha")).toBeNull();
    expect(tirarDoTeto(q, "quarto").postos).toEqual(["berco"]);
    expect(luminariaDoTeto(undefined, "quarto")).toBeNull();
  });

  test("pende do teto: só anda de lado, cresce para baixo e não gira", () => {
    const item = I("teto-nuvem");
    const alto = (q: Quartinho) => {
      const l = lugarNoQuarto(item, q.lugares, q.ajustes);
      return caixaNaPintura({ ...item, lugar: l })[1];
    };
    const antes = quarto(["teto-nuvem"]);
    const movida = moverItem(antes, "teto-nuvem", 0.3, 0.7);
    expect(movida.lugares?.["teto-nuvem"]?.x).toBeCloseTo(0.3);
    expect(alto(movida)).toBeCloseTo(alto(antes));
    const maior = ajustarItem(antes, "teto-nuvem", { escala: 1.5, giro: 40 });
    expect(maior.ajustes?.["teto-nuvem"]?.giro).toBeUndefined();
    expect(alto(maior)).toBeCloseTo(alto(antes));
    expect(lugarNoQuarto(item, maior.lugares, maior.ajustes).base).toBeGreaterThan(item.lugar.base);
  });

  test("com ela posta, as embutidas somem da pintura, e a luz do teto é a dela", () => {
    expect(luzesAcesas([], "quarto")).toBe(0);
    expect(luzesAcesas(["quarto:luz-esquerda"], "quarto")).toBe(1);
    expect(luzesAcesas([], "quarto", "teto-nuvem")).toBe(2);
    expect(luzesAcesas(lerEstadoDasCoisas(["apagada:teto-nuvem"]), "quarto", "teto-nuvem")).toBe(0);
    for (const c of ["quarto", "cozinha", "banho-a-a", "banho-b-a", "banho-a-b", "banho-b-b"])
      for (const h of ["dia", "noite"])
        expect(existsSync(join(RAIZ, "assets", "quartinho", `teto-liso-${c}-${h}.webp`))).toBe(
          true,
        );
    const tela = semComentarios(
      readFileSync(join(RAIZ, "src", "app", "(abas)", "quartinho.tsx"), "utf8"),
    );
    expect(tela).toMatch(/\{luminaria \? \(\s*<Image\s*source=\{tetoLisoDe/);
  });
});
