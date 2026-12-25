import type { ProdutoDaLoja } from "~/lib/assinatura/precos";
import { formatarComoALoja, textoDaOferta } from "~/lib/assinatura/precos";
import type { CenaDaVitrine, IdDaCena } from "~/lib/assinatura/vitrine";
import type { Pilar } from "~/lib/plano/respostas";

/**
 * O PLUS CONTADO PARA ELA (23/12/2026) — funções puras, com teste.
 *
 * O dono: "de várias perguntas, várias questões personalizadas, deixar uma
 * página de checkout interativa". As perguntas existiam, e a tela de venda só
 * usava o nome: agora o carrossel abre no que ela ESCOLHEU cultivar, e a conta
 * do preço é a das semanas dela.
 *
 * ⚠️ Só entram as ESCOLHAS dela (o que quer cultivar). O que ela contou que
 * sente e o que a preocupa NÃO entra na venda, de propósito: foi dito à Bolha,
 * fica no aparelho, e "você anda ansiosa, então assine" é vender em cima da
 * fragilidade de quem está grávida. `para-ela.test.ts` cobra.
 */

/** O que cada escolha dela tem a ver com cada atividade do Plus. */
const PESO: Readonly<Record<Pilar, Partial<Record<IdDaCena, number>>>> = {
  /* A aula e a gratidão são grátis inteiras: nada a vender aqui. */
  aprender: {},
  memorias: {},
  calma: { meditar: 3, sons: 2 },
  mexer: { mexer: 3 },
  vinculo: { ler: 3, casal: 1 },
};

/** As cenas na ordem dela: primeiro o que ela escolheu; no empate, a ordem de sempre. */
export function cenasParaEla(
  cenas: readonly CenaDaVitrine[],
  pilares: readonly Pilar[],
): CenaDaVitrine[] {
  const peso = (id: IdDaCena) => pilares.reduce((s, p) => s + (PESO[p][id] ?? 0), 0);
  return cenas
    .map((c, i) => ({ c, i, p: peso(c.id) }))
    .sort((a, b) => b.p - a.p || a.i - b.i)
    .map(({ c }) => c);
}

const ESCOLHA: Readonly<Partial<Record<Pilar, string>>> = {
  calma: "Você escolheu momentos de calma",
  mexer: "Você escolheu mexer o corpo",
  vinculo: "Você escolheu criar vínculo",
};

/** "Você escolheu momentos de calma": por que esta cena está ali. `null`: ela não a escolheu. */
export function porQueEstaCena(id: IdDaCena, pilares: readonly Pilar[]): string | null {
  const dela = pilares.find((p) => (PESO[p][id] ?? 0) >= 2);
  return dela ? (ESCOLHA[dela] ?? null) : null;
}

/* ── O preço, já na primeira tela ─────────────────────────────────────── */

const de = (produtos: readonly ProdutoDaLoja[], plano: ProdutoDaLoja["plano"]) =>
  produtos.find((p) => p.plano === plano);

/** "R$ 99,90 por ano, ou R$ 34,90 por mês": embaixo do "Ver os planos". Só os preços da loja. */
export function linhaDoPreco(produtos: readonly ProdutoDaLoja[] | null): string | null {
  if (!produtos) return null;
  const anual = de(produtos, "anual");
  if (anual?.oferta) return textoDaOferta(anual);
  const partes = [
    anual ? `${anual.precoTexto} por ano` : null,
    de(produtos, "mensal") ? `${de(produtos, "mensal")!.precoTexto} por mês` : null,
  ].filter(Boolean);
  return partes.length ? partes.join(", ou ") : null;
}

/* ── "Vale a pena, se faltam 73 dias?" ────────────────────────────────── */

/** Quantas vezes o mensal é cobrado em `dias` (a primeira é hoje). */
export const cobrancasEm = (dias: number): number => Math.max(1, Math.ceil(dias / 30));

export type ContaDela = {
  titulo: string;
  linhas: { rotulo: string; valor: string }[];
  nota: string;
};

/**
 * A CONTA DAS SEMANAS DELA, com os preços que a Apple devolveu: quanto o mensal
 * soma até a data provável, ao lado do anual. Diz o que for: quem está perto do
 * parto lê que o mensal sai mais barato até lá.
 *
 * Fora da gestação (ou passada a data provável), sem um dos dois preços, em
 * moedas diferentes, ou com uma oferta no meio (a conta seria outra): nada.
 */
export function contaDela(
  produtos: readonly ProdutoDaLoja[] | null,
  diasAteADpp: number | null,
): ContaDela | null {
  if (!produtos || diasAteADpp == null || diasAteADpp < 1) return null;
  const anual = de(produtos, "anual");
  const mensal = de(produtos, "mensal");
  if (!anual?.preco || !mensal?.preco || anual.oferta || mensal.oferta) return null;
  if (anual.moeda && mensal.moeda && anual.moeda !== mensal.moeda) return null;
  const vezes = cobrancasEm(diasAteADpp);
  const soma = (Math.round(mensal.preco * 100) * vezes) / 100;
  const somaTexto = formatarComoALoja(mensal.precoTexto, soma);
  if (!somaTexto) return null;
  const dias = diasAteADpp === 1 ? "Falta 1 dia" : `Faltam ${diasAteADpp} dias`;
  return {
    titulo: `${dias} para a data provável`,
    linhas: [
      {
        rotulo: vezes === 1 ? "Mensal até lá, 1 cobrança" : `Mensal até lá, ${vezes} cobranças`,
        valor: somaTexto,
      },
      { rotulo: "Anual, os 12 meses", valor: anual.precoTexto },
    ],
    nota:
      soma > anual.preco
        ? "O anual custa menos que o mensal até lá, e continua com você depois do nascimento."
        : "Só até lá, o mensal custa menos. O anual continua com você depois do nascimento.",
  };
}
