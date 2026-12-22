/**
 * OS ITENS RAROS DA CASA — as regras, sem tela (testadas pelo bun).
 *
 * 22/12/2026, o dono: "Vamos trabalhar nessa economia no lançamento dos novos
 * itens [...] esses itens têm que ser muito bons, tem que ser especialmente
 * vale a pena na pessoa comprar e investir ali". O estudo inteiro (a conta de
 * quanto ela ganha, por que o catálogo acabava e as faixas de preço) está em
 * `docs/proposta-venda-de-sementinhas.md`.
 *
 * O que faz um item ser raro, e não só caro: ele FAZ alguma coisa. A roda gira,
 * o trem atravessa a vila, a vitrola toca. O movimento mora em
 * `componentes/quartinho/raros.tsx`; aqui, o preço, a raridade e as medidas.
 *
 * - A VENDA é a da loja por fase (`comprar_item_da_fase`, no banco): as linhas
 *   destes itens saem para a mesma tabela (`linhasDosRaros`), com o id
 *   `raro-<id>`. Sem as linhas no banco, nenhum raro aparece no app: nunca um
 *   botão que não funcionaria. Mudar um preço no banco muda a loja sem build.
 * - A RARIDADE diz o preço, e nada mais: não há sorteio, caixa surpresa,
 *   contagem regressiva nem item que some. Ela vê o que é, vê no quarto antes
 *   de comprar, e junta no ritmo dela.
 */

/** Um degrau de preço. Os comuns e os de fase não têm etiqueta. */
export type Raridade = "epico" | "lendario";

export const RARIDADES_DA_CASA: Readonly<
  Record<
    Raridade,
    {
      nome: string;
      /** A faixa de preço, em sementinhas (`raros.test.ts` cobra). */
      faixa: readonly [number, number];
      /** A cor da etiqueta: branco por cima dela passa de 4,5:1. */
      cor: string;
      /** O degradê claro do cartão na bandeja. */
      fundo: readonly [string, string];
      borda: string;
    }
  >
> = {
  epico: {
    nome: "Épico",
    faixa: [900, 1400],
    cor: "#6d3fd1",
    fundo: ["#ffffff", "#ebe0ff"],
    borda: "#b99cf2",
  },
  lendario: {
    nome: "Lendário",
    faixa: [2500, 3000],
    cor: "#955400",
    fundo: ["#fffdf4", "#ffe6ad"],
    borda: "#eab54b",
  },
};

export type IdDoRaro =
  | "carrinho-de-pipoca"
  | "aquario"
  | "vitrola"
  | "banheira-concha"
  | "balanco-da-lua"
  | "cabaninha"
  | "trenzinho"
  | "casa-de-bonecas"
  | "dossel-de-estrelas"
  | "roda-gigante"
  | "floresta-encantada";

export type Raro = {
  id: IdDoRaro;
  raridade: Raridade;
  preco: number;
  /** O que ele faz, na folha de compra: o motivo de ela querer. Só o que acontece na tela. */
  faz: string;
};

/** Do mais barato ao mais caro. */
export const RAROS: readonly Raro[] = [
  {
    id: "carrinho-de-pipoca",
    raridade: "epico",
    preco: 900,
    faz: "Acende e a pipoca pula lá dentro.",
  },
  {
    id: "aquario",
    raridade: "epico",
    preco: 900,
    faz: "Três peixinhos nadam de verdade.",
  },
  {
    id: "vitrola",
    raridade: "epico",
    preco: 1000,
    faz: "Toque nela: o disco gira e a música começa.",
  },
  {
    id: "banheira-concha",
    raridade: "epico",
    preco: 1000,
    faz: "Acende por dentro e solta bolhinhas.",
  },
  {
    id: "balanco-da-lua",
    raridade: "epico",
    preco: 1100,
    faz: "A lua acende e embala o ursinho.",
  },
  {
    id: "cabaninha",
    raridade: "epico",
    preco: 1200,
    faz: "As luzinhas acendem uma por uma.",
  },
  {
    id: "trenzinho",
    raridade: "epico",
    preco: 1300,
    faz: "O trem atravessa a vila, soltando fumacinha.",
  },
  {
    id: "casa-de-bonecas",
    raridade: "epico",
    preco: 1400,
    faz: "Seis quartinhos, que acendem um de cada vez.",
  },
  {
    id: "dossel-de-estrelas",
    raridade: "lendario",
    preco: 2500,
    faz: "Chovem estrelinhas em volta do berço.",
  },
  {
    id: "roda-gigante",
    raridade: "lendario",
    preco: 2800,
    faz: "Gira de verdade, com as cabines balançando.",
  },
  {
    id: "floresta-encantada",
    raridade: "lendario",
    preco: 3000,
    faz: "O quarto vira uma floresta. Toque nela: os vaga-lumes acordam.",
  },
];

export const RARO_POR_ID: Readonly<Partial<Record<string, Raro>>> = Object.fromEntries(
  RAROS.map((r) => [r.id, r]),
);

/** O id dele no banco (`cantinho_por_fase` e `cantinho_items`): nunca o de um item do site. */
export const idDoRaroNaLoja = (id: IdDoRaro): string => `raro-${id}`;

/** O raro de um id do banco, ou `undefined` se o id é do catálogo do site. */
export const raroDaLoja = (lojinha: string): Raro | undefined =>
  lojinha.startsWith("raro-") ? RARO_POR_ID[lojinha.slice(5)] : undefined;

/**
 * As linhas dos raros em `cantinho_por_fase`: abertos desde o começo. O que
 * abre o raro é o preço, e não a semana: quem o quer desde a 8ª tem a gestação
 * inteira para juntar.
 */
export const linhasDosRaros = (): { item_id: string; preco: number; semana_minima: number }[] =>
  RAROS.map((r) => ({ item_id: idDoRaroNaLoja(r.id), preco: r.preco, semana_minima: 0 }));

/* ── O ritmo dela ─────────────────────────────────────────────────────── */

/**
 * O que o banco conta das sementinhas dela (`minhas_sementinhas()`): o saldo de
 * verdade e o que ela ganhou nos últimos dias.
 */
export type SementinhasDela = {
  saldo: number;
  /** O que ganhou cuidando de si nos últimos `dias` (sem os presentes e bônus grandes). */
  ganhou: number;
  /** Quantos dias essa conta cobre (até 14; menos para quem chegou agora). */
  dias: number;
};

/** Com menos dias que isto, a conta seria um palpite. */
export const DIAS_PARA_O_RITMO = 3;
/** Mais longe que isto, dizer os dias desanima em vez de ajudar. */
export const MAIOR_ESPERA = 150;

/**
 * Em quantos dias ela junta o que falta, no ritmo dela de agora. `null` quando
 * não dá para dizer com honestidade: poucos dias de conta, nenhum ganho, ou
 * longe demais.
 */
export function diasParaJuntar(faltam: number, dela: SementinhasDela | null): number | null {
  if (!dela || faltam <= 0 || dela.dias < DIAS_PARA_O_RITMO || dela.ganhou <= 0) return null;
  const dias = Math.ceil(faltam / (dela.ganhou / dela.dias));
  return dias <= MAIOR_ESPERA ? dias : null;
}

/** A frase da espera ("No seu ritmo, uns 12 dias."), ou `null`. */
export function fraseDoRitmo(faltam: number, dela: SementinhasDela | null): string | null {
  const dias = diasParaJuntar(faltam, dela);
  if (dias == null) return null;
  return dias === 1 ? "No seu ritmo, mais um dia." : `No seu ritmo, uns ${dias} dias.`;
}

/** 1200 → "1.200": o saldo e os preços dos raros passam do mil. */
export const emMilhares = (n: number): string =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/* ── A meta ───────────────────────────────────────────────────────────── */

/** Quanto do caminho até a meta já foi (0 a 1), e o que falta. */
export function andamentoDaMeta(
  preco: number,
  saldo: number,
): { falta: number; parte: number; jaDa: boolean } {
  const falta = Math.max(0, preco - saldo);
  return {
    falta,
    parte: Math.max(0, Math.min(1, saldo / Math.max(1, preco))),
    jaDa: falta === 0,
  };
}

/** A linha da meta no fim de um exercício e na Casa. */
export const fraseDaMeta = (preco: number, saldo: number): string => {
  const { falta, jaDa } = andamentoDaMeta(preco, saldo);
  if (jaDa) return "Já dá para levar!";
  return falta === 1 ? "Falta 1 sementinha" : `Faltam ${emMilhares(falta)} sementinhas`;
};
