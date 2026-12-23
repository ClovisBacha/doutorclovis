import type { Corpo, FiguraDaPose } from "~/lib/jornada/poses-do-mexer";

/**
 * AS POSES DO MEXER E DO "PARA VOCÊS DOIS" (23/12/2026): a personagem de feltro,
 * no desenho da Casa. Nunca um arquivo à mão: as figuras saem das folhas do
 * Higgsfield por `scripts/preparar-poses.mjs` (guardadas em `arte/poses`), e o
 * MOVIMENTO, com a posição corrigida, por `scripts/mover-poses.mjs`, que anda
 * junta por junta (a receita é `scripts/juntas-das-poses.mjs`). Todos os quadros
 * de um movimento têm a MESMA caixa.
 */

export type ArteDaPose = {
  /** A caixa, em px da arte: só a proporção importa. */
  largura: number;
  altura: number;
  /** A do começo e, quando há movimento, a do fim (num círculo, a do lado oposto). */
  quadros: readonly number[];
  /** Os quadros entre o começo e o fim, em fila (as deitadas, um embaixo do outro). */
  faixa?: { fonte: number; meios: number };
  /** O movimento é um círculo: depois do último quadro vem o do começo. */
  ciclo?: true;
  /** O fim com o peito cheio: quem fica na posição continua respirando. */
  cheio?: number;
};

/** O espaço vazio em volta de cada quadro da faixa, em px da arte. */
export const FRESTA = 2;

const GESTANTE: Readonly<Record<FiguraDaPose, ArteDaPose>> = {
  "agachamento-parede": {
    largura: 316,
    altura: 693,
    quadros: [
      require("../../../assets/poses/agachamento-parede-1.webp"),
      require("../../../assets/poses/agachamento-parede-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/agachamento-parede.webp"), meios: 12 },
  },
  balanco: {
    largura: 599,
    altura: 366,
    quadros: [
      require("../../../assets/poses/balanco-1.webp"),
      require("../../../assets/poses/balanco-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/balanco.webp"), meios: 15 },
  },
  bracos: {
    largura: 298,
    altura: 687,
    quadros: [
      require("../../../assets/poses/bracos-1.webp"),
      require("../../../assets/poses/bracos-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/bracos.webp"), meios: 16 },
  },
  "circulos-bola": {
    largura: 460,
    altura: 650,
    quadros: [
      require("../../../assets/poses/circulos-bola-1.webp"),
      require("../../../assets/poses/circulos-bola-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/circulos-bola.webp"), meios: 17 },
    ciclo: true,
  },
  "costelas-parede": {
    largura: 427,
    altura: 601,
    quadros: [
      require("../../../assets/poses/costelas-parede-1.webp"),
      require("../../../assets/poses/costelas-parede-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/costelas-parede.webp"), meios: 11 },
    cheio: require("../../../assets/poses/costelas-parede-r.webp"),
  },
  deitada: {
    largura: 620,
    altura: 227,
    quadros: [
      require("../../../assets/poses/deitada-1.webp"),
      require("../../../assets/poses/deitada-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/deitada.webp"), meios: 5 },
  },
  gatocamelo: {
    largura: 595,
    altura: 366,
    quadros: [
      require("../../../assets/poses/gatocamelo-1.webp"),
      require("../../../assets/poses/gatocamelo-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/gatocamelo.webp"), meios: 11 },
  },
  "joelho-ao-peito": {
    largura: 635,
    altura: 291,
    quadros: [
      require("../../../assets/poses/joelho-ao-peito-1.webp"),
      require("../../../assets/poses/joelho-ao-peito-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/joelho-ao-peito.webp"), meios: 17 },
    cheio: require("../../../assets/poses/joelho-ao-peito-r.webp"),
  },
  ombros: {
    largura: 241,
    altura: 645,
    quadros: [
      require("../../../assets/poses/ombros-1.webp"),
      require("../../../assets/poses/ombros-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/ombros.webp"), meios: 8 },
  },
  "panturrilha-parede": {
    largura: 486,
    altura: 638,
    quadros: [
      require("../../../assets/poses/panturrilha-parede-1.webp"),
      require("../../../assets/poses/panturrilha-parede-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/panturrilha-parede.webp"), meios: 15 },
    cheio: require("../../../assets/poses/panturrilha-parede-r.webp"),
  },
  pelve: {
    largura: 256,
    altura: 637,
    quadros: [
      require("../../../assets/poses/pelve-1.webp"),
      require("../../../assets/poses/pelve-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/pelve.webp"), meios: 7 },
  },
  "pernas-elevadas": {
    largura: 626,
    altura: 273,
    quadros: [require("../../../assets/poses/pernas-elevadas-1.webp")],
    cheio: require("../../../assets/poses/pernas-elevadas-r.webp"),
  },
  pescoco: {
    largura: 321,
    altura: 666,
    quadros: [
      require("../../../assets/poses/pescoco-1.webp"),
      require("../../../assets/poses/pescoco-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/pescoco.webp"), meios: 10 },
    cheio: require("../../../assets/poses/pescoco-r.webp"),
  },
  piriforme: {
    largura: 372,
    altura: 675,
    quadros: [
      require("../../../assets/poses/piriforme-1.webp"),
      require("../../../assets/poses/piriforme-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/piriforme.webp"), meios: 11 },
    cheio: require("../../../assets/poses/piriforme-r.webp"),
  },
  "punho-dedos": {
    largura: 404,
    altura: 643,
    quadros: [
      require("../../../assets/poses/punho-dedos-1.webp"),
      require("../../../assets/poses/punho-dedos-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/punho-dedos.webp"), meios: 6 },
  },
  quadril: {
    largura: 575,
    altura: 534,
    quadros: [
      require("../../../assets/poses/quadril-1.webp"),
      require("../../../assets/poses/quadril-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/quadril.webp"), meios: 10 },
    cheio: require("../../../assets/poses/quadril-r.webp"),
  },
  respirar: {
    largura: 321,
    altura: 627,
    quadros: [
      require("../../../assets/poses/respirar-1.webp"),
      require("../../../assets/poses/respirar-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/respirar.webp"), meios: 6 },
  },
  torcao: {
    largura: 309,
    altura: 647,
    quadros: [
      require("../../../assets/poses/torcao-1.webp"),
      require("../../../assets/poses/torcao-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/torcao.webp"), meios: 13 },
    cheio: require("../../../assets/poses/torcao-r.webp"),
  },
  tornozelo: {
    largura: 451,
    altura: 632,
    quadros: [
      require("../../../assets/poses/tornozelo-1.webp"),
      require("../../../assets/poses/tornozelo-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/tornozelo.webp"), meios: 17 },
    ciclo: true,
  },
  "travesseiro-entre-joelhos": {
    largura: 621,
    altura: 222,
    quadros: [
      require("../../../assets/poses/travesseiro-entre-joelhos-1.webp"),
      require("../../../assets/poses/travesseiro-entre-joelhos-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/mov/travesseiro-entre-joelhos.webp"), meios: 5 },
  },
};

/** Sem barriga: o pós-parto e o Modo Cuidado (só o que se oferece ali). */
const POS: Readonly<Partial<Record<FiguraDaPose, ArteDaPose>>> = {
  bracos: {
    largura: 300,
    altura: 684,
    quadros: [
      require("../../../assets/poses/pos/bracos-1.webp"),
      require("../../../assets/poses/pos/bracos-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/bracos.webp"), meios: 16 },
  },
  deitada: {
    largura: 620,
    altura: 225,
    quadros: [
      require("../../../assets/poses/pos/deitada-1.webp"),
      require("../../../assets/poses/pos/deitada-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/deitada.webp"), meios: 5 },
  },
  "joelho-ao-peito": {
    largura: 638,
    altura: 291,
    quadros: [
      require("../../../assets/poses/pos/joelho-ao-peito-1.webp"),
      require("../../../assets/poses/pos/joelho-ao-peito-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/joelho-ao-peito.webp"), meios: 17 },
    cheio: require("../../../assets/poses/pos/joelho-ao-peito-r.webp"),
  },
  ombros: {
    largura: 242,
    altura: 642,
    quadros: [
      require("../../../assets/poses/pos/ombros-1.webp"),
      require("../../../assets/poses/pos/ombros-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/ombros.webp"), meios: 8 },
  },
  "panturrilha-parede": {
    largura: 487,
    altura: 642,
    quadros: [
      require("../../../assets/poses/pos/panturrilha-parede-1.webp"),
      require("../../../assets/poses/pos/panturrilha-parede-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/panturrilha-parede.webp"), meios: 15 },
    cheio: require("../../../assets/poses/pos/panturrilha-parede-r.webp"),
  },
  pelve: {
    largura: 231,
    altura: 634,
    quadros: [
      require("../../../assets/poses/pos/pelve-1.webp"),
      require("../../../assets/poses/pos/pelve-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/pelve.webp"), meios: 7 },
  },
  "pernas-elevadas": {
    largura: 629,
    altura: 276,
    quadros: [require("../../../assets/poses/pos/pernas-elevadas-1.webp")],
    cheio: require("../../../assets/poses/pos/pernas-elevadas-r.webp"),
  },
  pescoco: {
    largura: 321,
    altura: 656,
    quadros: [
      require("../../../assets/poses/pos/pescoco-1.webp"),
      require("../../../assets/poses/pos/pescoco-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/pescoco.webp"), meios: 10 },
    cheio: require("../../../assets/poses/pos/pescoco-r.webp"),
  },
  piriforme: {
    largura: 374,
    altura: 666,
    quadros: [
      require("../../../assets/poses/pos/piriforme-1.webp"),
      require("../../../assets/poses/pos/piriforme-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/piriforme.webp"), meios: 11 },
    cheio: require("../../../assets/poses/pos/piriforme-r.webp"),
  },
  "punho-dedos": {
    largura: 410,
    altura: 645,
    quadros: [
      require("../../../assets/poses/pos/punho-dedos-1.webp"),
      require("../../../assets/poses/pos/punho-dedos-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/punho-dedos.webp"), meios: 6 },
  },
  respirar: {
    largura: 319,
    altura: 619,
    quadros: [
      require("../../../assets/poses/pos/respirar-1.webp"),
      require("../../../assets/poses/pos/respirar-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/respirar.webp"), meios: 6 },
  },
  torcao: {
    largura: 312,
    altura: 646,
    quadros: [
      require("../../../assets/poses/pos/torcao-1.webp"),
      require("../../../assets/poses/pos/torcao-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/torcao.webp"), meios: 13 },
    cheio: require("../../../assets/poses/pos/torcao-r.webp"),
  },
  tornozelo: {
    largura: 453,
    altura: 635,
    quadros: [
      require("../../../assets/poses/pos/tornozelo-1.webp"),
      require("../../../assets/poses/pos/tornozelo-2.webp"),
    ],
    faixa: { fonte: require("../../../assets/poses/pos/mov/tornozelo.webp"), meios: 17 },
    ciclo: true,
  },
  "travesseiro-entre-joelhos": {
    largura: 624,
    altura: 225,
    quadros: [
      require("../../../assets/poses/pos/travesseiro-entre-joelhos-1.webp"),
      require("../../../assets/poses/pos/travesseiro-entre-joelhos-2.webp"),
    ],
    faixa: {
      fonte: require("../../../assets/poses/pos/mov/travesseiro-entre-joelhos.webp"),
      meios: 5,
    },
  },
};

export function arteDaPose(figura: FiguraDaPose, corpo: Corpo): ArteDaPose {
  return (corpo === "pos" ? POS[figura] : undefined) ?? GESTANTE[figura];
}

export const CASAL = {
  respirar: require("../../../assets/poses/casal-respirar-1.webp"),
  "mao-no-sacro": require("../../../assets/poses/casal-mao-no-sacro-1.webp"),
  "mao-na-barriga": require("../../../assets/poses/casal-mao-na-barriga-1.webp"),
  palavra: require("../../../assets/poses/casal-palavra-1.webp"),
} as const satisfies Record<string, number>;
