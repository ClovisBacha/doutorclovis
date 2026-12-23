import type { Corpo, FiguraDaPose } from "~/lib/jornada/poses-do-mexer";

/**
 * AS POSES DO MEXER E DO "PARA VOCÊS DOIS" (23/12/2026): a personagem de feltro,
 * no desenho da Casa. Saem das folhas do Higgsfield por
 * `scripts/preparar-poses.mjs` (nunca um arquivo à mão): as duas figuras de um
 * movimento têm a MESMA caixa, com o que não se mexe no mesmo lugar.
 */

export type ArteDaPose = {
  /** A caixa, em px da arte: só a proporção importa. */
  largura: number;
  altura: number;
  /** A do começo e, quando há, a do fim. */
  quadros: readonly number[];
};

const GESTANTE: Readonly<Record<FiguraDaPose, ArteDaPose>> = {
  "agachamento-parede": {
    largura: 316,
    altura: 663,
    quadros: [
      require("../../../assets/poses/agachamento-parede-1.webp"),
      require("../../../assets/poses/agachamento-parede-2.webp"),
    ],
  },
  balanco: {
    largura: 599,
    altura: 366,
    quadros: [
      require("../../../assets/poses/balanco-1.webp"),
      require("../../../assets/poses/balanco-2.webp"),
    ],
  },
  bracos: {
    largura: 298,
    altura: 647,
    quadros: [
      require("../../../assets/poses/bracos-1.webp"),
      require("../../../assets/poses/bracos-2.webp"),
    ],
  },
  "circulos-bola": {
    largura: 460,
    altura: 650,
    quadros: [require("../../../assets/poses/circulos-bola-1.webp")],
  },
  "costelas-parede": {
    largura: 427,
    altura: 601,
    quadros: [
      require("../../../assets/poses/costelas-parede-1.webp"),
      require("../../../assets/poses/costelas-parede-2.webp"),
    ],
  },
  deitada: {
    largura: 620,
    altura: 227,
    quadros: [require("../../../assets/poses/deitada-1.webp")],
  },
  gatocamelo: {
    largura: 595,
    altura: 366,
    quadros: [
      require("../../../assets/poses/gatocamelo-1.webp"),
      require("../../../assets/poses/gatocamelo-2.webp"),
    ],
  },
  "joelho-ao-peito": {
    largura: 635,
    altura: 277,
    quadros: [
      require("../../../assets/poses/joelho-ao-peito-1.webp"),
      require("../../../assets/poses/joelho-ao-peito-2.webp"),
    ],
  },
  ombros: {
    largura: 241,
    altura: 645,
    quadros: [
      require("../../../assets/poses/ombros-1.webp"),
      require("../../../assets/poses/ombros-2.webp"),
    ],
  },
  "panturrilha-parede": {
    largura: 486,
    altura: 626,
    quadros: [
      require("../../../assets/poses/panturrilha-parede-1.webp"),
      require("../../../assets/poses/panturrilha-parede-2.webp"),
    ],
  },
  pelve: {
    largura: 256,
    altura: 637,
    quadros: [
      require("../../../assets/poses/pelve-1.webp"),
      require("../../../assets/poses/pelve-2.webp"),
    ],
  },
  "pernas-elevadas": {
    largura: 626,
    altura: 273,
    quadros: [require("../../../assets/poses/pernas-elevadas-1.webp")],
  },
  pescoco: {
    largura: 321,
    altura: 666,
    quadros: [
      require("../../../assets/poses/pescoco-1.webp"),
      require("../../../assets/poses/pescoco-2.webp"),
    ],
  },
  piriforme: {
    largura: 372,
    altura: 675,
    quadros: [
      require("../../../assets/poses/piriforme-1.webp"),
      require("../../../assets/poses/piriforme-2.webp"),
    ],
  },
  "punho-dedos": {
    largura: 404,
    altura: 643,
    quadros: [
      require("../../../assets/poses/punho-dedos-1.webp"),
      require("../../../assets/poses/punho-dedos-2.webp"),
    ],
  },
  quadril: {
    largura: 575,
    altura: 534,
    quadros: [
      require("../../../assets/poses/quadril-1.webp"),
      require("../../../assets/poses/quadril-2.webp"),
    ],
  },
  respirar: {
    largura: 321,
    altura: 627,
    quadros: [require("../../../assets/poses/respirar-1.webp")],
  },
  torcao: {
    largura: 309,
    altura: 647,
    quadros: [
      require("../../../assets/poses/torcao-1.webp"),
      require("../../../assets/poses/torcao-2.webp"),
    ],
  },
  tornozelo: {
    largura: 451,
    altura: 632,
    quadros: [
      require("../../../assets/poses/tornozelo-1.webp"),
      require("../../../assets/poses/tornozelo-2.webp"),
    ],
  },
  "travesseiro-entre-joelhos": {
    largura: 621,
    altura: 222,
    quadros: [
      require("../../../assets/poses/travesseiro-entre-joelhos-1.webp"),
      require("../../../assets/poses/travesseiro-entre-joelhos-2.webp"),
    ],
  },
};

/** Sem barriga: o pós-parto e o Modo Cuidado (só o que se oferece ali). */
const POS: Readonly<Partial<Record<FiguraDaPose, ArteDaPose>>> = {
  bracos: {
    largura: 300,
    altura: 644,
    quadros: [
      require("../../../assets/poses/pos/bracos-1.webp"),
      require("../../../assets/poses/pos/bracos-2.webp"),
    ],
  },
  deitada: {
    largura: 620,
    altura: 225,
    quadros: [require("../../../assets/poses/pos/deitada-1.webp")],
  },
  "joelho-ao-peito": {
    largura: 638,
    altura: 277,
    quadros: [
      require("../../../assets/poses/pos/joelho-ao-peito-1.webp"),
      require("../../../assets/poses/pos/joelho-ao-peito-2.webp"),
    ],
  },
  ombros: {
    largura: 242,
    altura: 642,
    quadros: [
      require("../../../assets/poses/pos/ombros-1.webp"),
      require("../../../assets/poses/pos/ombros-2.webp"),
    ],
  },
  "panturrilha-parede": {
    largura: 487,
    altura: 630,
    quadros: [
      require("../../../assets/poses/pos/panturrilha-parede-1.webp"),
      require("../../../assets/poses/pos/panturrilha-parede-2.webp"),
    ],
  },
  pelve: {
    largura: 231,
    altura: 634,
    quadros: [
      require("../../../assets/poses/pos/pelve-1.webp"),
      require("../../../assets/poses/pos/pelve-2.webp"),
    ],
  },
  "pernas-elevadas": {
    largura: 629,
    altura: 276,
    quadros: [require("../../../assets/poses/pos/pernas-elevadas-1.webp")],
  },
  pescoco: {
    largura: 319,
    altura: 656,
    quadros: [
      require("../../../assets/poses/pos/pescoco-1.webp"),
      require("../../../assets/poses/pos/pescoco-2.webp"),
    ],
  },
  piriforme: {
    largura: 374,
    altura: 666,
    quadros: [
      require("../../../assets/poses/pos/piriforme-1.webp"),
      require("../../../assets/poses/pos/piriforme-2.webp"),
    ],
  },
  "punho-dedos": {
    largura: 410,
    altura: 645,
    quadros: [
      require("../../../assets/poses/pos/punho-dedos-1.webp"),
      require("../../../assets/poses/pos/punho-dedos-2.webp"),
    ],
  },
  respirar: {
    largura: 319,
    altura: 619,
    quadros: [require("../../../assets/poses/pos/respirar-1.webp")],
  },
  torcao: {
    largura: 312,
    altura: 646,
    quadros: [
      require("../../../assets/poses/pos/torcao-1.webp"),
      require("../../../assets/poses/pos/torcao-2.webp"),
    ],
  },
  tornozelo: {
    largura: 453,
    altura: 635,
    quadros: [
      require("../../../assets/poses/pos/tornozelo-1.webp"),
      require("../../../assets/poses/pos/tornozelo-2.webp"),
    ],
  },
  "travesseiro-entre-joelhos": {
    largura: 624,
    altura: 225,
    quadros: [
      require("../../../assets/poses/pos/travesseiro-entre-joelhos-1.webp"),
      require("../../../assets/poses/pos/travesseiro-entre-joelhos-2.webp"),
    ],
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
