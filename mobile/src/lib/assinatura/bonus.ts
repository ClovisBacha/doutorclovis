import { CANTINHO_BY_ID } from "@/lib/cantinho";
import type { Plano } from "~/lib/assinatura/plano";
import type { ProdutoDaLoja } from "~/lib/assinatura/precos";
import { duracao } from "~/lib/assinatura/precos";
import { ITENS, type IdDoItem } from "~/lib/quartinho/quarto";
import { emMilhares, RAROS } from "~/lib/quartinho/raros";
import { oQueCabe } from "~/lib/sementinhas/pacotes";

/**
 * AS SEMENTINHAS DE PRESENTE DE QUEM ASSINA (23/12/2026) — funções puras.
 *
 * O dono: "das assinaturas que a pessoa fizer, ela ganha determinadas
 * sementinhas, mas antes você tem que explicar para que a sementinha serve [...]
 * dar muitas sementinhas no plano vitalício para incentivar".
 *
 * Os tamanhos saem da economia da Casa (quem cuida todo dia junta umas 39 por
 * dia), e cada um compra uma coisa INTEIRA:
 *
 *   mensal        300 🌱   um punhado de itens simples (uns 8 dias de cuidado)
 *   anual       1.500 🌱   qualquer épico              (uns 38 dias)
 *   vitalício  10.000 🌱   os três lendários e um épico (uns oito meses)
 *
 * ⚠️ UMA VEZ, no primeiro pagamento, e não a cada mês: sementinhas todo mês
 * fariam do mensal uma compra de moeda, e o jogo deixaria de ser do que ela FEZ.
 * Quem troca de plano recebe a diferença (`presenteAReceber`, a mesma conta do
 * banco em `bonus-sql.ts`). Não vence (Apple 3.1.1). Nos dias grátis não chega:
 * só quando a Apple cobra. Nada disto no Modo Cuidado (lá não há venda).
 */
export const PRESENTE_DO_PLANO: Readonly<Record<Plano, number>> = {
  mensal: 300,
  anual: 1500,
  vitalicio: 10_000,
};

/** A ordem dos três na tela do presente: do menor ao maior. */
export const PLANOS_DO_PRESENTE: readonly Plano[] = ["mensal", "anual", "vitalicio"];

/** O que falta receber no plano novo, com o que já recebeu nos outros. */
export const presenteAReceber = (plano: Plano, jaRecebidas: number): number =>
  Math.max(0, PRESENTE_DO_PLANO[plano] - Math.max(0, jaRecebidas));

/** Os itens da Casa que se compram com qualquer fase, do mais barato ao mais caro. */
export const ITENS_SIMPLES: readonly { id: IdDoItem; preco: number }[] = ITENS.flatMap((i) => {
  const c = i.lojinha ? CANTINHO_BY_ID[i.lojinha] : undefined;
  return c && !c.premium && !c.aposentado ? [{ id: i.id, preco: c.price }] : [];
}).sort((a, b) => a.preco - b.preco);

/** Quantos itens simples cabem num valor (dos mais baratos). */
export function simplesQueCabem(sementinhas: number): number {
  let resto = sementinhas;
  let n = 0;
  for (const i of ITENS_SIMPLES) {
    if (resto < i.preco) break;
    resto -= i.preco;
    n += 1;
  }
  return n;
}

/** O que aparece no palco com cada plano: itens que o presente dele compra JUNTOS. */
export const NO_PALCO: Readonly<Record<Plano, readonly IdDoItem[]>> = {
  mensal: ["nuvem", "livrinhos", "estrelas-de-parede"],
  anual: ["balanco-da-lua"],
  vitalicio: ["dossel-de-estrelas", "roda-gigante", "floresta-encantada"],
};

const MAIOR_EPICO = Math.max(...RAROS.filter((r) => r.raridade === "epico").map((r) => r.preco));

/** O que o presente compra, falando dos itens que estão no palco. Contado dos preços. */
export function oQueOPresenteCompra(plano: Plano): string {
  const n = PRESENTE_DO_PLANO[plano];
  const { lendarios, epicos } = oQueCabe(n);
  const total = RAROS.filter((r) => r.raridade === "lendario").length;
  if (lendarios >= total && epicos >= 1)
    return "Dá para estes três, os mais raros da Casa, e ainda um épico.";
  if (lendarios >= 1) return "Dá para um lendário da Casa.";
  if (n >= MAIOR_EPICO) return "Dá para qualquer item épico da Casa, como este.";
  return `Dá para ${simplesQueCabem(n)} itens simples da Casa, como estes.`;
}

/* ── O que a tela diz ─────────────────────────────────────────────────── */

export const TEXTO_DO_PRESENTE = {
  titulo: "E um presente para a Casa",
  /** Para que serve, antes de quanto: quem chega do funil nunca viu uma sementinha. */
  explica:
    "Sementinha é a moeda do app. Você ganha fazendo os seus cuidados do dia e troca por itens da Casa do bebê, que você decora do seu jeito.",
} as const;

/** "Chegam uma vez, no primeiro pagamento, e não vencem." Com dias grátis, diz quando. */
export function quandoOPresenteChega(produto: ProdutoDaLoja | null): string {
  if (produto?.plano === "vitalicio") return "Chegam uma vez, com a compra, e não vencem.";
  if (produto?.oferta?.modo === "gratis")
    return `Chegam uma vez, no primeiro pagamento (depois dos ${duracao(produto.oferta.periodo, produto.oferta.repeticoes)} grátis), e não vencem.`;
  return "Chegam uma vez, no primeiro pagamento, e não vencem.";
}

/** Ao lado do presente dos outros dois: o do vitalício, que é o maior. */
export const NO_VITALICIO = `No vitalício são ${emMilhares(PRESENTE_DO_PLANO.vitalicio)}, para os três itens mais raros da Casa.`;

/** "+10.000 sementinhas", no cartão do plano. */
export const etiquetaDoPresente = (plano: Plano): string =>
  `+${emMilhares(PRESENTE_DO_PLANO[plano])} sementinhas`;

/** Para quem já assina e olha o vitalício. */
export const FRASE_DA_DIFERENCA = `O vitalício vem com ${emMilhares(PRESENTE_DO_PLANO.vitalicio)} sementinhas para a Casa. Se você já ganhou as do seu plano, recebe a diferença.`;

/**
 * Na festa da compra: as sementinhas chegam pelo servidor, instantes depois. Nos
 * dias grátis ainda não chegam, e quem trocou de plano recebe a diferença.
 */
export function fraseDaFesta(o: { plano: Plano; gratis: boolean; trocou: boolean }): string {
  const n = emMilhares(PRESENTE_DO_PLANO[o.plano]);
  if (o.gratis) return `As suas ${n} sementinhas chegam à Casa no primeiro pagamento.`;
  if (o.trocou) return "A diferença em sementinhas chega à Casa em instantes.";
  return `As suas ${n} sementinhas chegam à Casa em instantes.`;
}
