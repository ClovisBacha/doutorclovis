/**
 * AS COISAS QUE SE TOCAM NO QUARTINHO — as regras, sem tela (testadas pelo bun).
 *
 * 25/11/2026, o dono: "onde tem luzes [...] quando a gente clicar em cima
 * deles, eles têm que acender [...] quando clica na geladeira, abre a
 * geladeira. Quando clica no forno, abre o forno. Quando clica na cortina,
 * fecha e abre a cortina. Então, todos esses detalhes que fazem o jogo ficar
 * mais interativo [...] sem gastar nenhum crédito".
 *
 * Por isso nada aqui é arte nova: cada coisa é um pedaço da PRÓPRIA pintura do
 * cômodo, medido nela (frações da arte, 1536 × 2752, como os lugares dos
 * itens), e a tela o anima por código (`componentes/quartinho/coisas.tsx`):
 * - a LUZ do teto acende (o ponto brilha, o cone desce e a poça cai no chão);
 * - a PORTA (a geladeira, o forno) gira na dobradiça e mostra o miolo, que é
 *   desenhado por código;
 * - a CORTINA é o tecido pintado, esticado sobre a janela.
 *
 * O estado é do aparelho (`dc-quartinho-coisas:<uid>`, apagado no sair): é
 * brincadeira, não posse — não vale sementinha nem vai para o servidor.
 */

import { ITENS, TOQUE_DA_LUZ, type Comodo, type IdDoItem, type ItemDoQuarto } from "./quarto";

export type TipoDaCoisa = "luz" | "porta" | "cortina";

/** Um retângulo na arte, em frações: [x0, y0, x1, y1]. */
export type Caixa = readonly [number, number, number, number];

export type Coisa = {
  id: string;
  comodo: Comodo;
  tipo: TipoDaCoisa;
  /** Para o leitor de tela e a fala da Bolha. */
  nome: string;
  /** Onde o dedo acerta (em frações da arte). */
  toque: Caixa;
} & (
  | {
      tipo: "luz";
      /**
       * Os pontos de luz que este toque acende (no quarto, o do fundo e o da
       * frente do mesmo lado: o da frente fica embaixo do alto da tela). O
       * primeiro é o que se toca.
       */
      pontos: readonly PontoDeLuz[];
      /** A cor do teto em volta, de dia (a lente apagada é desenhada nela). */
      teto: string;
    }
  | {
      tipo: "porta";
      /** As folhas da porta (a geladeira tem duas) e por onde cada uma gira. */
      folhas: readonly { caixa: Caixa; dobradica: "direita" | "baixo" }[];
      miolo: "geladeira" | "forno";
    }
  | {
      tipo: "cortina";
      /**
       * Os dois panos fechados, cada um um quadrilátero (o do quarto está na
       * parede do lado, em perspectiva): [x, y] do alto-fora, alto-dentro,
       * baixo-dentro, baixo-fora. O pano cresce a partir do lado de fora.
       */
      panos: readonly (readonly (readonly [number, number])[])[];
      /** O pedaço da pintura que é tecido liso, para esticar (o pano é ele). */
      tecido: Caixa;
      /**
       * A luz da janela PINTADA no chão (o sol de dia, o luar de noite): com a
       * cortina fechada ela some, coberta por um remendo do próprio chão,
       * tirado ao lado (`de`: o deslocamento até um chão sem luz, ao longo
       * das tábuas) e esfumado na borda.
       */
      remendos: { dia: readonly Remendo[]; noite: readonly Remendo[] };
    }
);

/**
 * Um ponto de luz do teto: o centro e o aro (raios, em frações da arte), e
 * onde a luz cai no chão (o cone e a poça), se cai à vista.
 *
 * ⚠️ De dia a pintura tem o ponto ACESO (a lente branca e o halo): apagado, a
 * tela desenha por cima a lente apagada, na cor do teto (25/11/2026, o dono:
 * "elas acabam parecendo estar acesas já antes de ligar"). De noite a pintura
 * já tem o ponto apagado.
 */
export type PontoDeLuz = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  chao?: readonly [number, number];
};

export type Remendo = {
  /** A mancha de luz, um quadrilátero em frações da arte. */
  mancha: readonly (readonly [number, number])[];
  /**
   * Onde está o chão igual sem luz: [dx, dy] em frações. Ou, quando o chão em
   * volta da mancha não se repete em lugar nenhum (o luar do quarto deixa um
   * brilho azulado em volta dela), `tinta`: a cor medida ali, esfumada.
   */
  de?: readonly [number, number];
  tinta?: string;
  /**
   * Até onde a borda esfuma (o remendo ampliado em volta do meio). O luar do
   * quarto tem um brilho azulado em volta: lá o remendo esfuma mais longe.
   */
  borda?: number;
};

/**
 * As coisas de cada cômodo, medidas na pintura de dia (a de noite é a mesma
 * câmera). ⚠️ Tudo dentro da faixa que a tela mostra (x de 0,085 a 0,915: a
 * pintura cobre a tela e corta as beiradas num iPhone comprido).
 */
export const COISAS: readonly Coisa[] = [
  /* ── O quarto ── */
  {
    id: "luz-esquerda",
    comodo: "quarto",
    tipo: "luz",
    nome: "as luzes do teto da esquerda",
    pontos: [
      { x: 0.305, y: 0.227, rx: 0.0234, ry: 0.0048, chao: [0.33, 0.6] },
      { x: 0.228, y: 0.098, rx: 0.0358, ry: 0.0099, chao: [0.25, 0.84] },
    ],
    teto: "#e4b8a7",
    toque: [0.25, 0.195, 0.36, 0.26],
  },
  {
    id: "luz-direita",
    comodo: "quarto",
    tipo: "luz",
    nome: "as luzes do teto da direita",
    pontos: [
      { x: 0.697, y: 0.227, rx: 0.0234, ry: 0.0048, chao: [0.67, 0.6] },
      { x: 0.773, y: 0.098, rx: 0.0358, ry: 0.0099, chao: [0.75, 0.84] },
    ],
    teto: "#e4b8a7",
    toque: [0.64, 0.195, 0.75, 0.26],
  },
  {
    id: "cortina",
    comodo: "quarto",
    tipo: "cortina",
    nome: "a cortina",
    /* A janela está na parede da esquerda: o varão desce para a direita, e a
       barra do pano sobe (as duas linhas vão para o fundo do quarto). */
    panos: [
      [
        [0.088, 0.262],
        [0.158, 0.282],
        [0.158, 0.486],
        [0.088, 0.491],
      ],
      [
        [0.236, 0.307],
        [0.152, 0.283],
        [0.152, 0.486],
        [0.236, 0.481],
      ],
    ],
    /* Acima da faixa que amarra (ela está em 0,40): esticada, virava uma listra. */
    tecido: [0.2, 0.312, 0.236, 0.39],
    /* As tábuas correm de lado: o chão igual está à direita, na mesma altura. */
    remendos: {
      dia: [
        {
          mancha: [
            [0.27, 0.596],
            [0.556, 0.61],
            [0.52, 0.693],
            [0.143, 0.64],
          ],
          de: [0.36, 0],
        },
        {
          mancha: [
            [0.37, 0.755],
            [0.53, 0.755],
            [0.57, 0.8],
            [0.4, 0.8],
          ],
          de: [0.33, 0],
        },
      ],
      noite: [
        {
          mancha: [
            [0.278, 0.603],
            [0.559, 0.615],
            [0.52, 0.7],
            [0.14, 0.645],
          ],
          /* Medida em volta da mancha, na pintura da noite: (92, 88, 106). */
          tinta: "#5c586a",
          borda: 1.5,
        },
      ],
    },
    toque: [0.088, 0.25, 0.25, 0.5],
  },
  /* ── O banho (27/11/2026): as duas luzes de cada lado, como no quarto. ── */
  {
    id: "luz-esquerda",
    comodo: "banho",
    tipo: "luz",
    nome: "as luzes do teto da esquerda",
    pontos: [
      { x: 0.301, y: 0.232, rx: 0.0244, ry: 0.0056, chao: [0.33, 0.66] },
      { x: 0.222, y: 0.1, rx: 0.0367, ry: 0.0087, chao: [0.25, 0.86] },
    ],
    teto: "#e7dbd9",
    toque: [0.245, 0.2, 0.36, 0.265],
  },
  {
    id: "luz-direita",
    comodo: "banho",
    tipo: "luz",
    nome: "as luzes do teto da direita",
    pontos: [
      { x: 0.703, y: 0.232, rx: 0.0244, ry: 0.0056, chao: [0.67, 0.66] },
      { x: 0.781, y: 0.1, rx: 0.0367, ry: 0.0087, chao: [0.75, 0.86] },
    ],
    teto: "#e7dbd9",
    toque: [0.645, 0.2, 0.76, 0.265],
  },
  /* ── A cozinha ── */
  {
    id: "luz-esquerda",
    comodo: "cozinha",
    tipo: "luz",
    nome: "a luz do teto da esquerda",
    pontos: [{ x: 0.285, y: 0.278, rx: 0.0202, ry: 0.004, chao: [0.3, 0.66] }],
    teto: "#f0c7ae",
    toque: [0.23, 0.25, 0.34, 0.31],
  },
  {
    id: "luz-direita",
    comodo: "cozinha",
    tipo: "luz",
    nome: "a luz do teto da direita",
    pontos: [{ x: 0.682, y: 0.278, rx: 0.0202, ry: 0.004, chao: [0.66, 0.66] }],
    teto: "#f0c7ae",
    toque: [0.63, 0.25, 0.74, 0.31],
  },
  {
    id: "cortina",
    comodo: "cozinha",
    tipo: "cortina",
    nome: "a cortina",
    panos: [
      [
        [0.334, 0.337],
        [0.503, 0.337],
        [0.503, 0.496],
        [0.334, 0.496],
      ],
      [
        [0.669, 0.337],
        [0.497, 0.337],
        [0.497, 0.496],
        [0.669, 0.496],
      ],
    ],
    tecido: [0.338, 0.338, 0.392, 0.405],
    /* Do lado está a geladeira: o chão igual está logo abaixo da mancha. */
    remendos: {
      dia: [
        {
          mancha: [
            [0.25, 0.617],
            [0.6, 0.617],
            [0.62, 0.656],
            [0.215, 0.656],
          ],
          de: [0, 0.08],
        },
      ],
      noite: [
        {
          mancha: [
            [0.27, 0.625],
            [0.725, 0.625],
            [0.81, 0.712],
            [0.18, 0.712],
          ],
          de: [0, 0.115],
        },
      ],
    },
    toque: [0.33, 0.33, 0.675, 0.5],
  },
  {
    id: "geladeira",
    comodo: "cozinha",
    tipo: "porta",
    nome: "a geladeira",
    folhas: [
      { caixa: [0.802, 0.393, 0.921, 0.501], dobradica: "direita" },
      { caixa: [0.802, 0.504, 0.921, 0.648], dobradica: "direita" },
    ],
    miolo: "geladeira",
    toque: [0.8, 0.39, 0.915, 0.65],
  },
  {
    id: "forno",
    comodo: "cozinha",
    tipo: "porta",
    nome: "o forno",
    folhas: [{ caixa: [0.703, 0.537, 0.788, 0.607], dobradica: "baixo" }],
    miolo: "forno",
    toque: [0.7, 0.52, 0.792, 0.612],
  },
];

/** A chave de uma coisa no estado: o cômodo e o id (as luzes se repetem). */
export const chaveDaCoisa = (c: Pick<Coisa, "comodo" | "id">) => `${c.comodo}:${c.id}`;

export const coisasDoComodo = (comodo: Comodo) => COISAS.filter((c) => c.comodo === comodo);

/**
 * O estado: o que está LIGADO (a luz acesa, a porta aberta, a cortina
 * FECHADA). O que não está aqui está no repouso: luz apagada, porta fechada,
 * cortina aberta — o cômodo como foi pintado.
 */
export type EstadoDasCoisas = readonly string[];

/**
 * AS LUZES DA BANDEJA (os itens desenhados, 26/11/2026): postas no cômodo,
 * nascem ACESAS. O estado guarda as que ela APAGOU (`apagada:<id>`), na mesma
 * lista das coisas.
 */
export const chaveDaLuzApagada = (id: IdDoItem) => `apagada:${id}`;
export const LUZES_DA_BANDEJA: readonly ItemDoQuarto[] = ITENS.filter(
  (i) => i.desenhado || i.acende,
);

const CHAVES = new Set([
  ...COISAS.map(chaveDaCoisa),
  ...LUZES_DA_BANDEJA.map((i) => chaveDaLuzApagada(i.id)),
]);

/** Lê o que veio do aparelho, jogando fora o que não existe (ou não é texto). */
export function lerEstadoDasCoisas(bruto: unknown): EstadoDasCoisas {
  if (!Array.isArray(bruto)) return [];
  return [...new Set(bruto.filter((k): k is string => typeof k === "string" && CHAVES.has(k)))];
}

export const ligada = (estado: EstadoDasCoisas, chave: string) => estado.includes(chave);

export function alternarCoisa(estado: EstadoDasCoisas, chave: string): EstadoDasCoisas {
  if (!CHAVES.has(chave)) return estado;
  return ligada(estado, chave) ? estado.filter((k) => k !== chave) : [...estado, chave];
}

/**
 * Quantas luzes do teto estão acesas no cômodo (a noite clareia com elas): as
 * embutidas da pintura ou, com uma LUMINÁRIA DE TETO posta (17/12/2026), ela
 * sozinha, que vale pelas duas.
 */
export function luzesAcesas(
  estado: EstadoDasCoisas,
  comodo: Comodo,
  luminaria: IdDoItem | null = null,
): number {
  if (luminaria) return luzDaBandejaAcesa(estado, luminaria) ? 2 : 0;
  return coisasDoComodo(comodo).filter((c) => c.tipo === "luz" && ligada(estado, chaveDaCoisa(c)))
    .length;
}

export { TOQUE_DA_LUZ };

export const luzDaBandejaAcesa = (estado: EstadoDasCoisas, id: IdDoItem) =>
  !ligada(estado, chaveDaLuzApagada(id));

/** O que a Bolha diz ao acender ou apagar uma luz da bandeja. */
const ACESA: Partial<Record<IdDoItem, readonly [string, string]>> = {
  varal: ["Luzinhas acesas!", "Luzinhas apagadas."],
  "neon-lua": ["A lua acendeu!", "Neon apagado."],
  projetor: ["Olha o céu no teto!", "Projetor desligado."],
  "pisca-pisca": ["Pisca-pisca aceso!", "Pisca-pisca apagado."],
  "fita-led": ["Bancada iluminada!", "Fita apagada."],
  pendentes: ["Pendentes acesos!", "Pendentes apagados."],
  "abajur-cogumelo": ["Abajur aceso!", "Abajur apagado."],
  arandela: ["Arandela acesa!", "Arandela apagada."],
  lampiao: ["Lampião aceso!", "Lampião apagado."],
  velinhas: ["Velinhas acesas!", "Velinhas apagadas."],
  cogumelos: ["Cogumelos acesos!", "Cogumelos apagados."],
  "lua-de-parede": ["A lua acendeu!", "A lua apagou."],
  "vaga-lumes": ["Olha os vaga-lumes!", "Vaga-lumes dormindo."],
  "cordao-de-luzes": ["Bolinhas acesas!", "Bolinhas apagadas."],
  "casinha-de-luz": ["Tem gente na casinha!", "A casinha foi descansar."],
  "girafa-de-luz": ["A girafa acendeu!", "A girafa apagou."],
  "velas-do-banho": ["Clima de spa!", "Velinhas apagadas."],
  "abajur-morango": ["Moranguinho aceso!", "Moranguinho apagado."],
  "teto-nuvem": ["A nuvem acendeu!", "Nuvem apagada."],
  "teto-lanternas": ["Lanternas acesas!", "Lanternas apagadas."],
  "teto-palha": ["Que luz quentinha!", "Pendente apagado."],
  "teto-lustre": ["Que luxo de lustre!", "Lustre apagado."],
  "teto-bolhas": ["Minhas irmãs acenderam!", "Minhas irmãs apagaram."],
  "teto-agua-viva": ["A água-viva brilhou!", "A água-viva foi descansar."],
  "teto-sino": ["Cozinha iluminada!", "Pendente apagado."],
  "teto-xicaras": ["Xícaras de luz!", "Xícaras apagadas."],
  /* Os raros (22/12/2026): cada um faz uma coisa. */
  cabaninha: ["Luzinhas acesas. Cabe mais uma aí?", "Luzinhas apagadas."],
  trenzinho: ["Piuí! Lá vai o trem.", "O trem parou na estação."],
  "casa-de-bonecas": ["Olha, chegou gente em casa!", "Todo mundo foi dormir."],
  "balanco-da-lua": ["A lua acendeu!", "A lua foi descansar."],
  "dossel-de-estrelas": ["Chuva de estrelinhas!", "As estrelas foram dormir."],
  "roda-gigante": ["Lá vai a roda-gigante!", "A roda parou para descansar."],
  aquario: ["Bom dia, peixinhos!", "Luz apagada no aquário."],
  "banheira-concha": ["Bolhinhas! Minhas primas.", "A concha apagou."],
  vitrola: ["Vamos ouvir um piano?", "Silêncio de novo."],
  "carrinho-de-pipoca": ["Ploc, ploc! Pipoca quentinha.", "Acabou a pipoca por hoje."],
};
/** O que ela diz quando a mãe toca na parede da floresta. */
const NA_FLORESTA = [
  "Os vaga-lumes acordaram!",
  "Olha quanta luzinha na mata.",
  "Que floresta mais calma.",
  "Aqui dentro cabe um passeio.",
] as const;
export const falaDaFloresta = (vez: number): string => NA_FLORESTA[vez % NA_FLORESTA.length]!;

/* Depois da frase da própria luz, uma destas: tocar de novo não repete. */
const ACESA_DE_NOVO = [
  ["Que brilho bonito!", "Pisquei junto.", "Ficou aconchegante.", "Acendeu bonito!"],
  [
    "Descansou a luzinha.",
    "Boa noite, luzinha.",
    "Apagou. Eu continuo acesa.",
    "Ficou só a penumbra.",
  ],
] as const;
export function falaDaLuzDaBandeja(id: IdDoItem, acesa: boolean, vez = 0): string {
  const i = acesa ? 0 : 1;
  const dela = ACESA[id];
  const falas = [dela ? dela[i] : acesa ? "Luz acesa!" : "Luz apagada.", ...ACESA_DE_NOVO[i]];
  return falas[vez % falas.length]!;
}

/* Ligada e desligada (17/12/2026, o dono: "quando você clica, ele fica falando a
   mesma frase"): várias de cada, e a tela anda por elas. */
const AO_TOCAR = {
  luz: [
    ["Luz acesa!", "Fez-se a luz!", "Agora eu brilho também.", "Que claridade gostosa."],
    ["Luz apagada.", "Escurinho bom.", "Psiu, apagou.", "Fiquei no meu brilho."],
  ],
  cortina: [
    ["Cortina fechada.", "Penumbra de cinema.", "Fechei os olhos da casa."],
    ["Cortina aberta!", "Oi, janela!", "Deixei o céu entrar."],
  ],
  geladeira: [
    [
      "Olha quanta coisa gostosa!",
      "Brr, que fresquinho!",
      "Tem sorvete lá em cima.",
      "Achei os morangos.",
    ],
    ["Geladeira fechada.", "A luzinha lá dentro apagou?", "Fechei. Até logo, morangos."],
  ],
  forno: [
    ["Hmm, cheirinho de biscoito!", "Que quentinho bom.", "Tem biscoito de coração!"],
    ["Forno fechado.", "Mais um pouquinho e fica pronto.", "Deixa dourar."],
  ],
} as const;

/**
 * A fala da Bolha ao tocar (o que ela vê acontecer; nada de conduta). Curta, e
 * uma diferente a cada `vez`.
 */
export function falaDaCoisa(c: Coisa, agora: boolean, vez = 0): string {
  const falas = AO_TOCAR[c.tipo === "porta" ? c.miolo : c.tipo][agora ? 0 : 1];
  return falas[vez % falas.length]!;
}
