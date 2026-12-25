/**
 * COMO CADA MOVIMENTO SE MOSTRA (23/12/2026, o dono: "melhore a questão das
 * posições, deixe mais claro visualmente, e a arte também").
 *
 * Antes era uma figurinha de vetor num disco: o começo e o fim quase iguais, e
 * as deitadas todas parecidas. Agora são duas figuras grandes no desenho da
 * Casa, o COMEÇO e o FIM, e o caminho entre eles no ritmo de quem faz, com duas
 * instruções curtas acesas junto com a figura, uma seta para onde vai e um
 * brilho em quem trabalha por dentro.
 *
 * ⚠️ O CAMINHO É O DO CORPO (23/12/2026, à tarde, o dono: "cada vez mais fiéis
 * ao movimento do corpo humano"): cada posição foi conferida com quem ensina o
 * exercício, e a figura vai do começo ao fim junta por junta (os quadros do meio
 * são de `scripts/mover-poses.mjs`). Quem apoia não sai do lugar: os pés no
 * agachamento, as mãos no balanço, o pé da frente na panturrilha. O tempo de cada
 * passo é o de quem faz: o ar entra e sai no passo inteiro, um aperto é curto e
 * segura, um círculo não para no meio.
 *
 * ⚠️ NO PÓS-PARTO E NO MODO CUIDADO A PERSONAGEM NÃO ESTÁ GRÁVIDA (`corpo:
 * "pos"`): todo movimento que se oferece ali tem a figura sem barriga.
 *
 * As medidas (`setas`, `brilho`) são em % da caixa da figura, medidas na arte.
 * Sem react-native aqui: é testado pelo bun.
 */

export type Corpo = "gestante" | "pos";
type Ponto = readonly [x: number, y: number];

/** Uma seta curva (`por` é o ponto que a puxa), ou uma volta em torno de um ponto. */
export type Seta =
  | { de: Ponto; por?: Ponto; ate: Ponto }
  | { volta: Ponto; raios: readonly [rx: number, ry: number] };

/** O que ela precisa ter por perto. */
export type Precisa = "cadeira" | "parede" | "travesseiros" | "bola" | "tapete" | "banquinho";

export type FiguraDaPose =
  | "ombros"
  | "pescoco"
  | "gatocamelo"
  | "quadril"
  | "tornozelo"
  | "pelve"
  | "bracos"
  | "torcao"
  | "balanco"
  | "deitada"
  | "respirar"
  | "piriforme"
  | "joelho-ao-peito"
  | "travesseiro-entre-joelhos"
  | "panturrilha-parede"
  | "pernas-elevadas"
  | "punho-dedos"
  | "costelas-parede"
  | "agachamento-parede"
  | "circulos-bola";

export type Demonstracao = {
  figura: FiguraDaPose;
  /** Onde o corpo se apoia: a primeira coisa a saber. */
  onde: string;
  precisa: readonly Precisa[];
  /** As duas instruções, do começo e do fim (uma só, quando é só ficar). */
  passos: readonly [string] | readonly [string, string];
  /**
   * Quanto dura cada uma, em segundos. `"segura"`: vai até o fim e FICA, como os
   * passos pedem ("fique 15 segundos").
   */
  ritmo: readonly [number, number | "segura"];
  /** Metade do tempo de cada lado: na segunda, a figura espelhada. */
  lados?: true;
  setas?: readonly Seta[];
  /** Onde trabalha por dentro. `abre`: cresce no primeiro passo (o ar entrando). */
  brilho?: { em: Ponto; jeito: "abre" | "fecha" };
  /** Em quantos segundos chega (o resto do passo, segura). Sem isto, quase o passo todo. */
  vai?: number;
  /** O movimento é o ar: no primeiro passo as costelas enchem, no segundo esvaziam. */
  respira?: true;
  /** Só a figura do começo: o movimento é todo por dentro. */
  parada?: true;
};

export const DEMONSTRACOES: Readonly<Record<string, Demonstracao>> = {
  ombros: {
    figura: "ombros",
    onde: "Em pé",
    precisa: [],
    passos: ["Solte os ombros para baixo", "Suba os ombros e leve para trás"],
    ritmo: [2, 2],
    setas: [
      { de: [-12, 40], ate: [-12, 22] },
      { de: [112, 40], ate: [112, 22] },
    ],
  },
  pescoco: {
    figura: "pescoco",
    onde: "Sentada na cadeira",
    precisa: ["cadeira"],
    passos: ["Olhe para a frente", "Orelha no ombro, e fique"],
    ritmo: [3.5, "segura"],
    lados: true,
    setas: [{ de: [26, 4], por: [52, -9], ate: [82, 6] }],
  },
  gatocamelo: {
    figura: "gatocamelo",
    onde: "De quatro apoios",
    precisa: ["tapete"],
    passos: ["Puxe o ar: costas retas", "Solte o ar: arredonde as costas"],
    ritmo: [4, 4],
    setas: [{ de: [52, 30], ate: [52, 6] }],
  },
  quadril: {
    figura: "quadril",
    onde: "Sentada no chão ou na cama",
    precisa: ["tapete"],
    passos: ["Solas dos pés juntas", "Deixe os joelhos caírem, e fique"],
    ritmo: [4, "segura"],
    setas: [
      { de: [12, 57], por: [2, 63], ate: [3, 77] },
      { de: [86, 57], por: [96, 63], ate: [95, 77] },
    ],
  },
  tornozelo: {
    figura: "tornozelo",
    onde: "Sentada, calcanhar no banquinho",
    precisa: ["cadeira", "banquinho"],
    passos: ["Leve a ponta do pé para a frente", "E volte, desenhando um círculo"],
    ritmo: [2, 2],
    lados: true,
    setas: [{ volta: [89, 70], raios: [17, 13] }],
  },
  pelve: {
    figura: "pelve",
    onde: "Em pé, costas na parede",
    precisa: ["parede"],
    passos: ["Puxe o ar e relaxe", "Solte o ar e cole a lombar na parede"],
    ritmo: [3.5, 4],
    setas: [{ de: [98, 70], por: [110, 62], ate: [104, 46] }],
  },
  bracos: {
    figura: "bracos",
    onde: "Em pé ou sentada",
    precisa: [],
    passos: ["Dedos entrelaçados", "Suba os braços, palmas para o alto"],
    ritmo: [3, 4],
    setas: [
      { de: [0, 38], por: [-6, 14], ate: [18, 2] },
      { de: [100, 38], por: [106, 14], ate: [82, 2] },
    ],
  },
  torcao: {
    figura: "torcao",
    onde: "Na beira da cadeira",
    precisa: ["cadeira"],
    passos: ["Pés no chão, costas retas", "Gire, mão no encosto, e fique"],
    ritmo: [3.5, "segura"],
    lados: true,
    setas: [{ de: [84, 5], por: [48, -10], ate: [14, 8] }],
  },
  balanco: {
    figura: "balanco",
    onde: "De quatro apoios",
    precisa: ["tapete"],
    passos: ["Mãos abaixo dos ombros", "Quadril para trás, até onde der"],
    ritmo: [3.5, 4],
    setas: [{ de: [32, 28], por: [15, 28], ate: [11, 52] }],
  },
  "assoalho-lento": {
    figura: "deitada",
    onde: "Deitada de lado",
    precisa: ["tapete", "travesseiros"],
    passos: ["Feche por dentro e segure", "Solte tudo e descanse"],
    ritmo: [5, 5],
    parada: true,
    brilho: { em: [37, 62], jeito: "fecha" },
  },
  "assoalho-rapido": {
    figura: "pescoco",
    onde: "Sentada na cadeira",
    precisa: ["cadeira"],
    passos: ["Feche por dentro", "Solte na hora"],
    ritmo: [1, 1],
    parada: true,
    brilho: { em: [50, 66], jeito: "fecha" },
  },
  "assoalho-soltar": {
    figura: "deitada",
    onde: "Deitada de lado",
    precisa: ["tapete", "travesseiros"],
    passos: ["Puxe o ar pelo nariz", "Solte pela boca e amoleça"],
    ritmo: [4, 6],
    respira: true,
    brilho: { em: [37, 62], jeito: "abre" },
  },
  piriforme: {
    figura: "piriforme",
    onde: "Sentada na cadeira",
    precisa: ["cadeira"],
    passos: ["Tornozelo sobre o joelho", "Peito para a frente, e fique"],
    ritmo: [4, "segura"],
    lados: true,
    setas: [{ de: [62, 3], por: [88, 5], ate: [97, 24] }],
  },
  "joelho-ao-peito": {
    figura: "joelho-ao-peito",
    onde: "Deitada de lado",
    precisa: ["tapete", "travesseiros"],
    passos: ["Pernas soltas", "Traga o joelho de cima, e fique"],
    ritmo: [4, "segura"],
    lados: true,
    setas: [{ de: [16, 54], por: [16, 6], ate: [44, 0] }],
  },
  "travesseiro-entre-joelhos": {
    figura: "travesseiro-entre-joelhos",
    onde: "Deitada de lado",
    precisa: ["tapete", "travesseiros"],
    passos: ["Travesseiro entre os joelhos", "Aperte de leve e segure"],
    ritmo: [3, 5],
    vai: 1.2,
    setas: [{ de: [30, -26], ate: [30, 6] }],
  },
  "panturrilha-parede": {
    figura: "panturrilha-parede",
    onde: "Em pé, mãos na parede",
    precisa: ["parede"],
    passos: ["Mãos na altura dos ombros", "Uma perna atrás, calcanhar no chão"],
    ritmo: [4, "segura"],
    lados: true,
    setas: [{ de: [41, 90], por: [25, 78], ate: [10, 90] }],
  },
  "pernas-elevadas": {
    figura: "pernas-elevadas",
    onde: "Deitada de lado",
    precisa: ["tapete", "travesseiros"],
    passos: ["Pés mais altos que o quadril. Fique aí, respirando devagar"],
    ritmo: [60, "segura"],
    setas: [{ de: [-4, 80], ate: [-4, 26] }],
  },
  "punho-dedos": {
    figura: "punho-dedos",
    onde: "Sentada, braços à frente",
    precisa: ["cadeira"],
    passos: ["Abra bem os dedos", "Feche a mão, sem apertar"],
    ritmo: [3, 3],
    vai: 1.2,
    brilho: { em: [89, 34], jeito: "abre" },
  },
  "costelas-parede": {
    figura: "costelas-parede",
    onde: "De frente para a parede",
    precisa: ["parede"],
    passos: ["Braços na parede, um passo atrás", "Quadril para trás, e o peito desce"],
    ritmo: [4, "segura"],
    setas: [
      { de: [15, 42], por: [1, 43], ate: [-4, 58] },
      { de: [63, 50], ate: [63, 66] },
    ],
  },
  "agachamento-parede": {
    figura: "agachamento-parede",
    onde: "Em pé, costas na parede",
    precisa: ["parede"],
    passos: ["Pés um passo à frente da parede", "Deslize até onde for confortável"],
    ritmo: [3, 5],
    setas: [{ de: [94, 27], ate: [94, 49] }],
  },
  "circulos-bola": {
    figura: "circulos-bola",
    onde: "Sentada na bola, pés no chão",
    precisa: ["bola"],
    passos: ["Leve o quadril para um lado", "E volte pelo outro, em círculo"],
    ritmo: [3, 3],
    setas: [{ volta: [50, 63], raios: [58, 8] }],
  },
  "respirar-para-baixo": {
    figura: "respirar",
    onde: "Sentada, corpo pesado",
    precisa: ["cadeira"],
    passos: ["Puxe o ar contando até 4", "Solte pela boca contando até 8"],
    ritmo: [4, 8],
    respira: true,
    brilho: { em: [52, 46], jeito: "abre" },
  },
  "respiracao-diafragma": {
    figura: "respirar",
    onde: "Sentada, mãos no corpo",
    precisa: ["cadeira"],
    passos: ["Puxe o ar: as costelas abrem", "Solte devagar: elas fecham"],
    ritmo: [4, 6],
    respira: true,
    brilho: { em: [54, 40], jeito: "abre" },
  },
  "ativar-transverso": {
    figura: "deitada",
    onde: "Deitada de lado",
    precisa: ["tapete", "travesseiros"],
    passos: ["Puxe o ar e relaxe", "Solte o ar e traga o umbigo"],
    ritmo: [4, 5],
    respira: true,
    brilho: { em: [51, 56], jeito: "abre" },
  },
};

/** Um momento da demonstração: qual figura, de que lado, por quanto tempo. */
export type Momento = {
  quadro: 0 | 1;
  espelhada: boolean;
  ms: number;
  /** O primeiro do outro lado: a hora de dizer (e de vibrar) que é para trocar. */
  troca?: true;
};

/**
 * A demonstração inteira de um movimento de `secs` segundos, no ritmo de quem
 * faz: o vaivém se repete; o que se segura vai e fica; o que tem dois lados
 * troca na metade. Acabou, recomeça (a vitrine e a amostra não têm fim).
 */
export function demonstracaoNoTempo(d: Demonstracao, secs: number): Momento[] {
  const umLado = (espelhada: boolean, total: number): Momento[] => {
    const [a, b] = d.ritmo;
    if (d.passos.length === 1) return [{ quadro: 0, espelhada, ms: total * 1000 }];
    if (b === "segura")
      return [
        { quadro: 0, espelhada, ms: a * 1000 },
        { quadro: 1, espelhada, ms: Math.max(4, total - a) * 1000 },
      ];
    const voltas = Math.max(1, Math.round(total / (a + b)));
    return Array.from({ length: voltas }, () => [
      { quadro: 0 as const, espelhada, ms: a * 1000 },
      { quadro: 1 as const, espelhada, ms: b * 1000 },
    ]).flat();
  };
  if (!d.lados) return umLado(false, secs);
  const [primeiro, ...resto] = umLado(true, secs / 2);
  return [...umLado(false, secs / 2), { ...primeiro!, troca: true }, ...resto];
}

/** O ar de quem fica na posição: puxa em 2 segundos e solta em 3. */
export const FOLEGO_MS = [2000, 3000] as const;

/**
 * Em quanto tempo a figura chega ao passo `quadro`, em ms. O ar leva o passo
 * inteiro; o que tem `vai` é curto e segura; o resto chega com folga, e nunca
 * passa de 3,4 s (quem segura 30 segundos não leva 30 para chegar).
 */
export function tempoDeChegar(d: Demonstracao, quadro: 0 | 1): number {
  const passo = d.ritmo[quadro];
  const s = passo === "segura" ? Infinity : passo;
  if (d.respira) return Math.round(s * 950);
  return Math.round(Math.min(d.vai ?? 3.4, s * 0.85) * 1000);
}

/** O que a primeira instrução diz quando a figura vira. */
export const TROQUE_DE_LADO = "Agora, do outro lado";

const NOME_DO_QUE_PRECISA: Readonly<Record<Precisa, string>> = {
  cadeira: "uma cadeira firme",
  parede: "uma parede livre",
  travesseiros: "travesseiros",
  bola: "a bola",
  tapete: "um tapete ou a cama",
  banquinho: "um banquinho",
};

/** "Separe uma cadeira firme e um tapete ou a cama." `null`: nada além do corpo. */
export function fraseDoQuePrecisa(ids: readonly string[]): string | null {
  const ordem: readonly Precisa[] = [
    "cadeira",
    "banquinho",
    "parede",
    "bola",
    "tapete",
    "travesseiros",
  ];
  const tem = new Set(ids.flatMap((id) => DEMONSTRACOES[id]?.precisa ?? []));
  const nomes = ordem.filter((p) => tem.has(p)).map((p) => NOME_DO_QUE_PRECISA[p]);
  if (!nomes.length) return null;
  const ultimo = nomes.pop()!;
  return `Deixe por perto: ${nomes.length ? `${nomes.join(", ")} e ${ultimo}` : ultimo}.`;
}
