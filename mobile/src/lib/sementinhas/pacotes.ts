import { emMilhares, RAROS } from "~/lib/quartinho/raros";

/**
 * OS PACOTES DE SEMENTINHAS (22/12/2026) — funções puras, com teste.
 *
 * Três, e só três: quem escolhe entre três compara; entre seis, desiste. Os
 * tamanhos saíram da economia da Casa (`docs/proposta-venda-de-sementinhas.md`),
 * e cada um compra uma coisa INTEIRA (nunca um pacote que deixa ela devendo):
 *
 *   Saquinho          1.000 🌱   um épico
 *   Cesta             3.000 🌱   qualquer lendário
 *   Carroça florida   7.000 🌱   dois lendários e um épico
 *
 * ⚠️ HONESTIDADE (Apple 2.3.1 e 5.6; Código de Defesa do Consumidor, art. 37):
 * o preço vem só do StoreKit; o "+49%" é conta dos preços que a Apple devolveu,
 * arredondada para baixo; "Melhor preço" só aparece em quem o tem de verdade.
 * Nada de "mais escolhida", contagem regressiva, desconto sobre um preço que
 * nunca existiu, ou caixa surpresa.
 */

export type IdDoPacote = "saquinho" | "cesta" | "carroca";

export type Pacote = {
  id: IdDoPacote;
  nome: string;
  /** "o Saquinho", "a Cesta": para as frases. */
  artigo: "o" | "a";
  sementinhas: number;
  /** O id do produto na Apple (consumível). ⚠️ Um id usado nunca se reaproveita. */
  produto: string;
};

export const PACOTES: readonly Pacote[] = [
  {
    id: "saquinho",
    nome: "Saquinho",
    artigo: "o",
    sementinhas: 1000,
    produto: "br.com.obstetrica.app.sementinhas.1000",
  },
  {
    id: "cesta",
    nome: "Cesta",
    artigo: "a",
    sementinhas: 3000,
    produto: "br.com.obstetrica.app.sementinhas.3000",
  },
  {
    id: "carroca",
    nome: "Carroça florida",
    artigo: "a",
    sementinhas: 7000,
    produto: "br.com.obstetrica.app.sementinhas.7000",
  },
];

export const PACOTE_POR_ID = Object.fromEntries(PACOTES.map((p) => [p.id, p])) as Readonly<
  Record<IdDoPacote, Pacote>
>;

export const PRODUTOS_DOS_PACOTES: readonly string[] = PACOTES.map((p) => p.produto);

export const pacoteDoProduto = (produto: string): Pacote | null =>
  PACOTES.find((p) => p.produto === produto) ?? null;

/** Um pacote com o preço que a App Store devolveu. */
export type PacoteDaLoja = {
  id: IdDoPacote;
  /** O preço como a loja o escreve. */
  precoTexto: string;
  preco: number | null;
  moeda: string | null;
};

/** Os que a loja devolveu, do menor ao maior. */
export const pacotesEmOrdem = (loja: readonly PacoteDaLoja[]): PacoteDaLoja[] =>
  PACOTES.map((p) => loja.find((l) => l.id === p.id)).filter((l): l is PacoteDaLoja => !!l);

/* ── As contas do preço ───────────────────────────────────────────────── */

/** Quantas sementinhas cada unidade da moeda compra. */
function porMoeda(p: PacoteDaLoja): number | null {
  return p.preco != null && p.preco > 0 ? PACOTE_POR_ID[p.id].sementinhas / p.preco : null;
}

/** Menos que isto não vale um selo. */
const MENOR_VANTAGEM = 5;

/**
 * QUANTAS SEMENTINHAS A MAIS cada pacote dá, em %, em relação ao menor deles
 * pelo mesmo dinheiro. ARREDONDADO PARA BAIXO. Sem os preços, ou em moedas
 * diferentes, não há selo.
 */
export function aMaisQueOMenor(loja: readonly PacoteDaLoja[]): Partial<Record<IdDoPacote, number>> {
  const ordem = pacotesEmOrdem(loja);
  const menor = ordem[0];
  const base = menor ? porMoeda(menor) : null;
  if (!menor || base == null) return {};
  const fora: Partial<Record<IdDoPacote, number>> = {};
  for (const p of ordem.slice(1)) {
    const v = porMoeda(p);
    if (v == null || p.moeda !== menor.moeda) continue;
    /* A folga é só do ponto flutuante: 1,4999999 nunca vira 50. */
    const pct = Math.floor((v / base - 1) * 100 + 1e-9);
    if (pct >= MENOR_VANTAGEM) fora[p.id] = pct;
  }
  return fora;
}

/** O pacote em que cada sementinha sai mais barata, se um deles ganha de verdade. */
export function melhorPreco(loja: readonly PacoteDaLoja[]): IdDoPacote | null {
  const a = aMaisQueOMenor(loja);
  const ordem = (Object.entries(a) as [IdDoPacote, number][]).sort((x, y) => y[1] - x[1]);
  if (!ordem[0]) return null;
  return ordem[1] && ordem[1][1] === ordem[0][1] ? null : ordem[0][0];
}

/** De onde sai o "+49%", à vista na tela. */
export function notaDoAMais(loja: readonly PacoteDaLoja[]): string | null {
  const a = aMaisQueOMenor(loja);
  const menor = pacotesEmOrdem(loja)[0];
  const pcts = pacotesEmOrdem(loja)
    .map((p) => a[p.id])
    .filter((p): p is number => p != null)
    .map((p) => `+${p}%`);
  if (!menor || !pcts.length) return null;
  const { nome, artigo } = PACOTE_POR_ID[menor.id];
  return `${pcts.join(" e ")}: quantas sementinhas a mais você leva pelo mesmo valor, em comparação com ${artigo} ${nome}.`;
}

/* ── Qual pacote para ela ─────────────────────────────────────────────── */

/**
 * O PACOTE QUE NASCE ESCOLHIDO. Com um item em vista, o MENOR que o completa (o
 * menor, e não o maior: ela paga só o que falta). Sem item, o do meio.
 */
export function pacoteSugerido(
  loja: readonly PacoteDaLoja[],
  falta: number | null,
): IdDoPacote | null {
  const ordem = pacotesEmOrdem(loja);
  if (!ordem.length) return null;
  if (falta != null && falta > 0) {
    const basta = ordem.find((p) => PACOTE_POR_ID[p.id].sementinhas >= falta);
    return (basta ?? ordem[ordem.length - 1]!).id;
  }
  return ordem[Math.floor((ordem.length - 1) / 2)]!.id;
}

/** O que fica no saldo depois do pacote, diante do preço do item em vista. */
export function depoisDoPacote(saldo: number, pacote: IdDoPacote, preco: number) {
  const novo = saldo + PACOTE_POR_ID[pacote].sementinhas;
  return {
    novo,
    completa: novo >= preco,
    sobra: Math.max(0, novo - preco),
    falta: Math.max(0, preco - novo),
  };
}

/** "Com a Cesta, dá para levar, e sobram 1.440." / "Com o Saquinho, faltam 560." */
export function fraseDoPacote(saldo: number, pacote: IdDoPacote, preco: number): string {
  const { nome, artigo } = PACOTE_POR_ID[pacote];
  const d = depoisDoPacote(saldo, pacote, preco);
  const com = `Com ${artigo} ${nome}`;
  if (!d.completa) return `${com}, ${d.falta === 1 ? "falta 1" : `faltam ${emMilhares(d.falta)}`}.`;
  if (d.sobra === 0) return `${com}, dá para levar.`;
  return `${com}, dá para levar, e ${d.sobra === 1 ? "sobra 1" : `sobram ${emMilhares(d.sobra)}`}.`;
}

const LENDARIOS = RAROS.filter((r) => r.raridade === "lendario").map((r) => r.preco);
const EPICOS = RAROS.filter((r) => r.raridade === "epico").map((r) => r.preco);

/**
 * O que um pacote compra SOZINHO, contado dos preços dos raros: primeiro os
 * lendários (QUALQUER um deles: conta pelos mais caros), e o que sobra em épicos
 * (dos mais baratos, e a frase diz "um épico", nunca "qualquer").
 */
export function oQueCabe(sementinhas: number): { lendarios: number; epicos: number } {
  let resto = sementinhas;
  let lendarios = 0;
  for (const p of [...LENDARIOS].sort((a, b) => b - a)) {
    if (resto < p) break;
    resto -= p;
    lendarios += 1;
  }
  let epicos = 0;
  for (const p of [...EPICOS].sort((a, b) => a - b)) {
    if (resto < p) break;
    resto -= p;
    epicos += 1;
  }
  return { lendarios, epicos };
}

const quantos = (n: number, um: string, muitos: string) =>
  n === 1 ? `um ${um}` : `${["", "", "dois", "três", "quatro", "cinco"][n] ?? n} ${muitos}`;

/** "A Cesta vale um lendário." */
export function fraseDoQueCabe(pacote: IdDoPacote): string {
  const { nome, artigo, sementinhas } = PACOTE_POR_ID[pacote];
  const { lendarios, epicos } = oQueCabe(sementinhas);
  const partes = [
    lendarios ? quantos(lendarios, "lendário", "lendários") : null,
    epicos ? quantos(epicos, "épico", "épicos") : null,
  ].filter(Boolean);
  return `${artigo.toUpperCase()} ${nome} vale ${partes.join(" e ")} da Casa.`;
}

/** O botão grande: "Levar 3.000 por R$ 29,90". O preço é o texto da loja. */
export const textoDoBotaoDoPacote = (p: PacoteDaLoja): string =>
  `Levar ${emMilhares(PACOTE_POR_ID[p.id].sementinhas)} por ${p.precoTexto}`;

/** O que o leitor de tela diz de cada cartão. */
export function leituraDoPacote(p: PacoteDaLoja, aMais: number | undefined, selo: string | null) {
  const { nome, sementinhas } = PACOTE_POR_ID[p.id];
  return [
    `${nome}, ${emMilhares(sementinhas)} sementinhas, ${p.precoTexto}`,
    aMais ? `${aMais}% a mais pelo mesmo valor` : null,
    selo,
  ]
    .filter(Boolean)
    .join(". ");
}
