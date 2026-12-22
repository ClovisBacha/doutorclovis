import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CANTINHO_BY_ID } from "@/lib/cantinho";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  alternarCoisa,
  chaveDaCoisa,
  chaveDaLuzApagada,
  COISAS,
  coisasDoComodo,
  falaDaCoisa,
  falaDaLuzDaBandeja,
  lerEstadoDasCoisas,
  LUZES_DA_BANDEJA,
  luzDaBandejaAcesa,
  luzesAcesas,
  TOQUE_DA_LUZ,
} from "./coisas";
import { ehRaro } from "./quarto";

/**
 * AS COISAS QUE SE TOCAM NO QUARTINHO (25/11/2026, o dono: "onde tem luzes
 * [...] quando a gente clicar em cima deles, eles têm que acender [...] quando
 * clica na geladeira, abre a geladeira [...] no forno, abre o forno [...] na
 * cortina, fecha e abre a cortina [...] sem gastar nenhum crédito").
 */

const RAIZ = join(import.meta.dir, "..", "..");
const codigo = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

describe("as coisas do quartinho", () => {
  test("as duas luzes do teto e a cortina em cada cômodo; a geladeira e o forno na cozinha", () => {
    const tipos = (c: "quarto" | "banho" | "cozinha") =>
      coisasDoComodo(c)
        .map((x) => `${x.tipo}:${x.id}`)
        .sort();
    expect(tipos("quarto")).toEqual(["cortina:cortina", "luz:luz-direita", "luz:luz-esquerda"]);
    /* O banho (27/11/2026): só as luzes (a janela muda, e a cortina não é a mesma). */
    expect(tipos("banho")).toEqual(["luz:luz-direita", "luz:luz-esquerda"]);
    expect(tipos("cozinha")).toEqual([
      "cortina:cortina",
      "luz:luz-direita",
      "luz:luz-esquerda",
      "porta:forno",
      "porta:geladeira",
    ]);
    const chaves = COISAS.map(chaveDaCoisa);
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  test("tudo o que se toca está na faixa que a tela mostra (a pintura cobre e corta as beiradas)", () => {
    for (const c of COISAS) {
      const [x0, y0, x1, y1] = c.toque;
      expect({
        c: chaveDaCoisa(c),
        dentro: x0 >= 0.085 && x1 <= 0.915 && y0 > 0.15 && y1 <= 0.7,
      }).toEqual({
        c: chaveDaCoisa(c),
        dentro: true,
      });
      expect(x1 > x0 && y1 > y0).toBe(true);
      if (c.tipo === "luz") {
        /* O primeiro ponto é o que se toca; a luz de cada um cai para baixo dele. */
        const p = c.pontos[0]!;
        expect(p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1).toBe(true);
        for (const q of c.pontos) {
          if (q.chao) expect(q.chao[1]).toBeGreaterThan(q.y);
          expect(q.rx > 0 && q.ry > 0 && q.rx < 0.05 && q.ry < 0.02).toBe(true);
        }
        expect(c.teto).toMatch(/^#[0-9a-f]{6}$/);
      }
      if (c.tipo === "porta")
        for (const f of c.folhas) {
          const [a, b, cc, d] = f.caixa;
          expect(a >= x0 - 0.01 && cc <= x1 + 0.01 && b >= y0 - 0.01 && d <= y1 + 0.01).toBe(true);
        }
      if (c.tipo === "cortina") {
        expect(c.panos).toHaveLength(2);
        for (const p of c.panos) expect(p).toHaveLength(4);
        /* Cada pano cobre a metade dele: os dois se encontram no meio. */
        const dentro = c.panos.map((p) => p[1]![0]);
        expect(Math.abs(dentro[0]! - dentro[1]!)).toBeLessThan(0.01);
        /* O remendo da luz pintada no chão: de onde vem a cópia, ou a cor. */
        for (const r of [...c.remendos.dia, ...c.remendos.noite]) {
          expect(r.mancha).toHaveLength(4);
          expect(!!r.de !== !!r.tinta).toBe(true);
        }
      }
    }
  });

  test("as luzes da bandeja: desenhadas, uma de cada tipo por cômodo, tocáveis à vista", () => {
    /* Os raros também acendem, e moram na aba deles (`raros.test.ts`). */
    const porComodo = (c: string) =>
      LUZES_DA_BANDEJA.filter((i) => i.comodo === c && !ehRaro(i))
        .map((i) => i.id)
        .sort();
    expect(porComodo("quarto")).toEqual([
      "abajur-cogumelo",
      "casinha-de-luz",
      "cogumelos",
      "girafa-de-luz",
      "lampiao",
      "lua-de-parede",
      "neon-lua",
      "projetor",
      "teto-lanternas",
      "teto-lustre",
      "teto-nuvem",
      "teto-palha",
      "vaga-lumes",
      "varal",
      "velinhas",
    ]);
    expect(porComodo("banho")).toEqual([
      "arandela",
      "cordao-de-luzes",
      "teto-agua-viva",
      "teto-bolhas",
      "velas-do-banho",
    ]);
    expect(porComodo("cozinha")).toEqual([
      "abajur-morango",
      "fita-led",
      "pendentes",
      "pisca-pisca",
      "teto-sino",
      "teto-xicaras",
    ]);
    for (const i of LUZES_DA_BANDEJA) {
      /* As luminárias de teto têm a aba delas (17/12/2026). */
      expect(i.categoria === "luzes" || i.categoria === "teto" || ehRaro(i)).toBe(true);
      /* A desenhada é presente da Bolha: a lojinha mora no servidor do site,
         que não muda, e não a tem. A pintada que acende pode ser da lojinha
         (o lampião e as velinhas, 04/12/2026), e aí é um item que existe lá. */
      if (i.desenhado) expect(i.lojinha).toBeUndefined();
      else if (i.lojinha && !ehRaro(i)) expect(CANTINHO_BY_ID[i.lojinha]).toBeDefined();
      /* A ficha de luz vem da régua, como a de todo item. */
      expect(i.luz).not.toBeNull();
      /* O desenhado tem o toque medido; o pintado é tocado na própria arte. */
      if (!i.desenhado) continue;
      const t = TOQUE_DA_LUZ[i.id]!;
      expect(t).toBeDefined();
      expect(t[0] >= 0.085 && t[2] <= 0.915 && t[0] < t[2] && t[1] < t[3]).toBe(true);
    }
    /* Postas, nascem acesas; o estado guarda as apagadas. */
    expect(luzDaBandejaAcesa([], "varal")).toBe(true);
    expect(luzDaBandejaAcesa(alternarCoisa([], chaveDaLuzApagada("varal")), "varal")).toBe(false);
    expect(lerEstadoDasCoisas(["apagada:varal", "apagada:berco"])).toEqual(["apagada:varal"]);
    expect(falaDaLuzDaBandeja("projetor", true)).toBe("Olha o céu no teto!");
    /* Cada luz tem a fala dela (nenhuma cai no "Luz acesa!" do teto). */
    for (const i of LUZES_DA_BANDEJA)
      expect({ i: i.id, fala: falaDaLuzDaBandeja(i.id, true) !== "Luz acesa!" }).toEqual({
        i: i.id,
        fala: true,
      });
  });

  test("tocar liga e desliga; o que vem do aparelho é filtrado", () => {
    const k = "cozinha:geladeira";
    const aberto = alternarCoisa([], k);
    expect(aberto).toEqual([k]);
    expect(alternarCoisa(aberto, k)).toEqual([]);
    /* Chave que não existe não entra. */
    expect(alternarCoisa([], "sala:tv")).toEqual([]);
    expect(lerEstadoDasCoisas(null)).toEqual([]);
    expect(lerEstadoDasCoisas(["quarto:luz-esquerda", 3, "x", "quarto:luz-esquerda"])).toEqual([
      "quarto:luz-esquerda",
    ]);
    expect(luzesAcesas(["quarto:luz-esquerda", "cozinha:luz-direita"], "quarto")).toBe(1);
  });

  test("a Bolha só conta o que aconteceu: curto, sem conduta", () => {
    for (const c of COISAS)
      for (const agora of [true, false]) {
        const f = falaDaCoisa(c, agora);
        expect(f.length).toBeLessThan(36);
        expect(f).not.toMatch(/deve|precisa|faz bem|saud|dieta|ajuda a/i);
      }
  });

  test("a tela: a porta, a cortina e a luz que cai na pintura por baixo dos itens, o resto da luz por cima, e o estado no aparelho", () => {
    const tela = codigo("app", "(abas)", "quartinho.tsx");
    /* 07/12/2026: a luz do teto que cai na parede e no chão vem ANTES dos
       itens (por cima, era névoa que desbotava os itens); o cone e o ponto
       aceso, depois. */
    const emOrdem = (trecho: string, pecas: string[]) => {
      const onde = pecas.map((t) => trecho.indexOf(t));
      expect(onde.every((i) => i > 0)).toBe(true);
      expect([...onde].sort((a, b) => a - b)).toEqual(onde);
    };
    /* O cômodo pintado é um só, para a tela e o cartão (15/12/2026); os itens
       são os filhos dele, no meio das duas camadas de luz. */
    emOrdem(tela.slice(tela.indexOf("function ComodoPintado(")), [
      "<PortasECortinas",
      'camada="pintura"',
      "{children}",
      'camada="ar"',
    ]);
    emOrdem(tela.slice(tela.indexOf("<PaginasDosComodos")), [
      "<ComodoPintado",
      "<ToquesDasCoisas",
      "<Cena",
      "</ComodoPintado>",
    ]);
    /* Brincadeira, não posse: no aparelho, por conta, e apagado no sair (`dc-`). */
    expect(tela).toMatch(/`dc-quartinho-coisas:\$\{uid\}`/);
    /* A cortina fechada tira o sol e o luar da janela. */
    expect(tela).toMatch(/semJanela=\{cortinaFechada\(coisas, c\.id\)\}/);
    const coisas = codigo("componentes", "quartinho", "coisas.tsx");
    /* Nada anda em laço (o que travava o app): só a transição de abrir e fechar. */
    expect(coisas).not.toMatch(/Animated\.loop|shadowColor/);
    expect(coisas).toMatch(/useNativeDriver: true/);
    /* A porta é a própria pintura girando na dobradiça. */
    expect(coisas).toMatch(/transformOrigin: f\.dobradica === "direita" \? "right" : "bottom"/);
  });
});
