import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { letraPequena, type ProdutoDaLoja } from "~/lib/assinatura/precos";

/**
 * A CATRACA DA LOJA DA APPLE (diretrizes 3.1.1, 3.1.2, 2.3.1 e 5.6).
 *
 * Até 20/11/2026 o app não vendia nada, e esta catraca recusava toda palavra
 * de venda. Agora o Mãe Esperta Plus é vendido PELA APPLE (StoreKit, ver
 * `lib/assinatura/`), e a catraca mudou junto — sem se afrouxar:
 *
 * - as palavras de venda só moram na tela do plano (`app/assinatura.tsx`) e
 *   nos componentes dela (`componentes/assinatura/`);
 * - preço escrito à mão ("R$ 9…") continua proibido em TODAS as telas,
 *   inclusive na do plano: o preço vem só do StoreKit;
 * - Stripe, porta de compra no site e a "Loja de Sementinhas" dele continuam
 *   proibidos em toda parte;
 * - os PACOTES DE SEMENTINHAS (22/12/2026) também são vendidos pela Apple: só na
 *   página deles (`app/sementinhas.tsx`, `componentes/sementinhas/`), e toda
 *   porta que leva a ela passa pela chave (`portasAbertas`);
 * - a tela do plano tem "Restaurar compras", Termos, Privacidade e a letra
 *   pequena (renovação automática e como cancelar), e não tem número de
 *   usuárias, nota, avaliações nem contagem regressiva.
 */

const RAIZ = join(import.meta.dir, "..");
const PASTAS = ["app", "componentes"];

function arquivos(dir: string): string[] {
  const fora: string[] = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) fora.push(...arquivos(p));
    else if (/\.(tsx|ts)$/.test(nome) && !nome.endsWith(".test.ts")) fora.push(p);
  }
  return fora;
}

const ler = (f: string) => semComentarios(readFileSync(f, "utf8"));

/** A tela do plano: o único lugar onde se vende. */
function ehDaVenda(f: string): boolean {
  const r = relative(RAIZ, f);
  return (
    r === join("app", "assinatura.tsx") || r.startsWith(join("componentes", "assinatura") + sep)
  );
}

/** Proibidos em toda tela, inclusive na do plano. */
const PROIBIDOS_EM_TODA_PARTE: { re: RegExp; por: string }[] = [
  { re: /\bPremium\b/, por: "o plano se chama Mãe Esperta Plus, e não Premium" },
  { re: /R\$\s?\d/, por: "preço escrito à mão: o preço vem só do StoreKit" },
  { re: /\bStripe\b/i, por: "pagamento fora da Apple" },
  { re: /Loja de Sementinhas/, por: "a loja paga do site" },
  {
    re: /obstetrica\.com\.br\/(premium|assinar|assinatura|planos|loja|checkout)/i,
    por: "porta de compra no site",
  },
];

/** Proibidos fora da tela do plano. */
const PROIBIDOS_FORA_DA_VENDA: { re: RegExp; por: string }[] = [
  { re: /\bAssin(e|ar|atura)\b/, por: "a assinatura só é oferecida na tela do plano" },
  { re: /from "expo-iap"/, por: "o StoreKit só é chamado por lib/assinatura/loja.ts" },
];

describe("as telas do app não vendem nada fora da Apple (3.1.1)", () => {
  const todos = PASTAS.flatMap((p) => arquivos(join(RAIZ, p)));

  test("há telas para conferir, e a tela do plano está entre elas", () => {
    expect(todos.length).toBeGreaterThan(40);
    expect(todos.filter(ehDaVenda).length).toBeGreaterThanOrEqual(3);
  });

  for (const { re, por } of PROIBIDOS_EM_TODA_PARTE) {
    test(`nenhuma tela tem ${re} — ${por}`, () => {
      const achados = todos.filter((f) => re.test(ler(f)));
      expect(achados.map((f) => relative(RAIZ, f))).toEqual([]);
    });
  }

  for (const { re, por } of PROIBIDOS_FORA_DA_VENDA) {
    test(`fora da tela do plano, nenhuma tem ${re} — ${por}`, () => {
      const achados = todos.filter((f) => !ehDaVenda(f) && re.test(ler(f)));
      expect(achados.map((f) => relative(RAIZ, f))).toEqual([]);
    });
  }

  test("só o invólucro da loja importa o expo-iap", () => {
    const lib = arquivos(join(RAIZ, "lib")).filter((f) =>
      /from "expo-iap"|import\("expo-iap"\)/.test(ler(f)),
    );
    expect(lib.map((f) => relative(RAIZ, f))).toEqual([join("lib", "assinatura", "loja.ts")]);
  });
});

/** A página dos pacotes de sementinhas, a outra venda do app. */
function ehDosPacotes(f: string): boolean {
  const r = relative(RAIZ, f);
  return (
    r === join("app", "sementinhas.tsx") || r.startsWith(join("componentes", "sementinhas") + sep)
  );
}

/** O que nenhuma tela de venda diz: número inventado nem pressa. */
const MENTIRAS_DE_VENDA = [
  /\d[\d.]*\s*(mães|mamães|usuárias|gestantes|pessoas|avaliações|downloads)/i,
  /junte-se a/i,
  /★|⭐|estrelas na App Store|nota \d/i,
  /depoimento/i,
  /só hoje|somente hoje|acaba hoje|últimas horas|últimas vagas|oferta por tempo|contagem regressiva|expira em/i,
];

describe("a página dos pacotes de sementinhas é honesta", () => {
  const todos = PASTAS.flatMap((p) => arquivos(join(RAIZ, p)));
  const pagina = todos.filter(ehDosPacotes).map(ler).join("\n");

  test("diz que é compra única, da Apple, e que dá para juntar sem pagar", () => {
    expect(pagina).toContain("Compra única, cobrada pela Apple");
    expect(pagina).toContain("Dá para juntar sem pagar");
    expect(pagina).toContain("Minha compra não chegou");
    expect(pagina).toContain("<LinksDosDocumentos");
  });

  test("sem número inventado, pressa, sorteio nem “o mais vendido”", () => {
    const DE_JOGO = [
      /mais (vendid|escolhid|popular|comprad|amad)[oa]/i,
      /surpresa|sorte(io)?\b|raspadinha|roleta/i,
      /promoção|desconto|line-through|de R\$/i,
    ];
    for (const re of [...MENTIRAS_DE_VENDA, ...DE_JOGO])
      expect({ re: String(re), achou: re.test(pagina) }).toEqual({ re: String(re), achou: false });
  });

  test("uma rota só leva lá, e só as portas conhecidas a usam", () => {
    /* A rota mora em `mais.tsx`: nenhuma tela a escreve à mão. */
    const aMao = todos.filter((f) => !ehDosPacotes(f) && /["'`]\/sementinhas/.test(ler(f)));
    expect(aMao).toEqual([]);
    const portas = todos.filter(
      (f) => !ehDosPacotes(f) && /<MaisSementinhas\b|irAsSementinhas\(/.test(ler(f)),
    );
    expect(portas.map((f) => relative(RAIZ, f)).sort()).toEqual([
      join("app", "(abas)", "quartinho.tsx"),
      join("app", "jornada", "recompensas.tsx"),
      join("componentes", "caminho", "caminho.tsx"),
      join("componentes", "recompensas", "ganhe-mais.tsx"),
    ]);
    /* Quem chama a rota direto pergunta antes se há venda; o "+" pergunta sozinho. */
    for (const f of portas)
      if (ler(f).includes("irAsSementinhas(")) expect(ler(f)).toContain("useVendaDeSementinhas()");
    const mais = ler(join(RAIZ, "componentes", "sementinhas", "mais.tsx"));
    expect(mais).toContain("portasAbertas() && !cuidado");
    expect(mais).toContain("if (!aVenda) return null");
    expect(mais).toContain('accessibilityLabel="Comprar sementinhas"');
    expect(mais).toContain("minHeight: ALVO_MINIMO");
  });

  test("o “+” está ao lado do saldo na Casa, na trilha e nas Recompensas", () => {
    const casa = ler(join(RAIZ, "app", "(abas)", "quartinho.tsx"));
    const saldo = casa.slice(
      casa.indexOf("function Saldo("),
      casa.indexOf("function ParedeDaFloresta"),
    );
    /* Com a meta escolhida também: antes o anel dela tomava o lugar do "+". */
    expect(saldo).toContain("<MaisSementinhas item={meta?.item.id} />");
    const trilha = ler(join(RAIZ, "componentes", "caminho", "caminho.tsx"));
    expect(trilha.slice(trilha.indexOf("const FaixaDoTopo"))).toContain("<MaisSementinhas");
    expect(ler(join(RAIZ, "app", "jornada", "recompensas.tsx"))).toContain("<MaisSementinhas");
  });

  test("com a chave desligada, ou no Modo Cuidado, a página não abre", () => {
    const rota = ler(join(RAIZ, "app", "sementinhas.tsx"));
    expect(rota).toContain("!paginaAberta() || perfil?.care_mode === true");
    const bancada = ler(join(RAIZ, "lib", "sementinhas", "bancada.ts"));
    expect(bancada).toContain("SEMENTINHAS_A_VENDA || ehBancada()");
    expect(bancada).toContain('SEMENTINHAS_A_VENDA || parametroDaBancada("pacotes") === "1"');
  });
});

describe("a tela do plano é honesta (3.1.2, 2.3.1, 5.6 e o CDC)", () => {
  const venda = PASTAS.flatMap((p) => arquivos(join(RAIZ, p))).filter(ehDaVenda);
  const tudo = venda.map(ler).join("\n");

  test("tem Restaurar compras, Gerenciar assinatura, Termos e Privacidade", () => {
    expect(tudo).toContain("Restaurar compras");
    expect(tudo).toContain("Gerenciar assinatura");
    expect(tudo).toContain('"/termos"');
    expect(tudo).toContain('"/privacidade"');
  });

  test("a letra pequena do plano escolhido aparece antes do botão", () => {
    const tela = ler(join(RAIZ, "componentes", "assinatura", "tela.tsx"));
    const letra = tela.indexOf("{letraPequena(produto)}");
    const botao = tela.indexOf("textoDoBotao(produto.plano)");
    expect(letra).toBeGreaterThan(-1);
    expect(botao).toBeGreaterThan(letra);
  });

  test("a letra pequena diz o preço, a renovação automática e como cancelar", () => {
    const base = { id: "x", preco: 1, moeda: "BRL", oferta: null };
    const anual: ProdutoDaLoja = { ...base, plano: "anual", precoTexto: "<preço>" };
    const mensal: ProdutoDaLoja = { ...base, plano: "mensal", precoTexto: "<preço>" };
    const vitalicio: ProdutoDaLoja = { ...base, plano: "vitalicio", precoTexto: "<preço>" };
    for (const p of [anual, mensal]) {
      const t = letraPequena(p);
      expect(t).toContain("<preço>");
      expect(t).toMatch(/Renovação (anual|mensal) automática/);
      expect(t).toContain("Cancele quando quiser");
    }
    expect(letraPequena(vitalicio)).toContain("Pagamento único, sem renovação");
  });

  test("sem prova social inventada nem pressa falsa", () => {
    for (const re of MENTIRAS_DE_VENDA)
      expect({ re: String(re), achou: re.test(tudo) }).toEqual({ re: String(re), achou: false });
  });
});
