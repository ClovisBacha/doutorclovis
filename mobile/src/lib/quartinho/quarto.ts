/**
 * O QUARTINHO DO BEBÊ — as regras, sem tela (testadas pelo bun).
 *
 * 23/11/2026, o dono, com dois mockups e as ideias que pediu ao ChatGPT:
 * "quando clica no bebê bolha abre um quartinho que ela consegue decorar com
 * os itens [...] vamos fazer ficar o mais próximo dessas imagens". A proposta
 * inteira está em `docs/proposta-quartinho-e-itens.md`.
 *
 * - O QUARTO é uma arte vazia de dia (`assets/quartinho/quarto-dia.webp`) e
 *   a mesma, pintada de noite (`quarto-noite.webp`: o luar, a lua na janela
 *   e as estrelinhas da parede acesas); a COZINHA também (`cozinha-dia.webp`,
 *   `cozinha-noite.webp`: o luar na pia e a luzinha da coifa). Cada ITEM
 *   é uma arte à parte, com um lugar FIXO no quarto: decorar é escolher o
 *   que fica, e o quarto sai sempre
 *   bonito — sem arrastar, girar nem zoom ("eu não deixaria a experiência
 *   cheia de botões", a sugestão que veio junto).
 * - A POSSE: os itens com `lojinha` SÃO itens da lojinha (nove no quarto, sete
 *   na cozinha): ela os tem se os comprou, e o preço é o da lojinha. Desde
 *   24/11/2026 ela compra ali mesmo, pela mesma regra da vitrine (a loja por
 *   fase). Os outros são presentes da Bolha: os de saída (livres desde o
 *   começo) e os que as missões liberam. Nada aqui inventa preço nem moeda.
 * - AS MISSÕES: uma por dia (primeiro as que ela cumpre com o que já tem);
 *   cumprida, a Bolha comemora e dá o prêmio dela (um item do mesmo cômodo).
 *   Elas não pagam sementinhas: quem paga é o servidor do site, que não muda.
 * - OS CÔMODOS (25/11/2026, o dono: "quando a pessoa arrastar pro lado direito
 *   ele deve ir para a cozinha [...] a imagem está melhor no sentido de dar mais
 *   profundidade e estar centralizado"): o quarto e, à direita dele, a
 *   cozinha. As duas pinturas são da MESMA câmera, de frente (a parede do fundo
 *   no centro, as paredes do lado, o teto e o chão), e cada item mora num
 *   cômodo só. A posse e o guardado são um só (`postos`): o cômodo é do item.
 */

import { CANTINHO_BY_ID } from "@/lib/cantinho";
import { quandoAbre, type ItemPorFase } from "~/lib/jornada/loja-por-fase";
import { AR_DO_QUARTO, type IdDoAr } from "./migracao";
import { idDoRaroNaLoja, raroDaLoja, type IdDoRaro } from "./raros";

export type Comodo = "quarto" | "banho" | "cozinha";

/** Os cômodos, na ordem em que se arrastam: o quarto primeiro, a cozinha à direita. */
export const COMODOS: readonly { id: Comodo; nome: string }[] = [
  { id: "quarto", nome: "Quarto" },
  { id: "banho", nome: "Banho" },
  { id: "cozinha", nome: "Cozinha" },
];

export type Categoria =
  /* AS LUMINÁRIAS DE TETO (17/12/2026): no lugar das luzes embutidas da pintura. */
  | "teto"
  | "moveis"
  | "decoracao"
  | "brinquedos"
  | "tapetes"
  | "plantas"
  | "utensilios"
  | "luzes"
  | "banho"
  /* OS RAROS (22/12/2026): os que se mexem, em todos os cômodos (`raros.ts`). */
  | "raros";

export type IdDoItem =
  /* OS RAROS (22/12/2026): a arte, o preço e o que cada um faz em `raros.ts`. */
  | IdDoRaro
  /* O QUARTO LOTE (17/12/2026, o dono: "eu queria iluminações até mais no teto
     [...] luzes, a gente poderia acrescentar mais"): as luminárias de teto, mais
     luzes, mais móveis e mais tapetes. */
  | "teto-nuvem"
  | "teto-lanternas"
  | "teto-palha"
  | "teto-lustre"
  | "teto-bolhas"
  | "teto-agua-viva"
  | "teto-sino"
  | "teto-xicaras"
  | "casinha-de-luz"
  | "girafa-de-luz"
  | "velas-do-banho"
  | "abajur-morango"
  | "bau"
  | "cabideiro"
  | "mesa-do-cha"
  | "tapete-lua"
  | "armario-do-banho"
  | "banquinho"
  | "cristaleira"
  | "carrinho-de-cha"
  | "tapete-margarida"
  /* O TERCEIRO LOTE (15/12/2026): o resto da lojinha que esperava a arte, e
     oito prêmios de missão. */
  | "cesta-de-trico"
  | "matrioskas"
  | "corujinha"
  | "cogumelos"
  | "lua-de-parede"
  | "quadro-sol"
  | "pipa"
  | "balaozinho"
  | "estrela-cadente"
  | "estrelas-de-parede"
  | "arco-iris"
  | "caracol"
  | "lagartinha"
  | "esquilinho"
  | "ourico"
  | "ovelhinha"
  | "caixinha-de-musica"
  | "vaga-lumes"
  | "radinho"
  | "cuco"
  | "bonsai"
  | "palmeirinha"
  | "caranguejinho"
  | "sapinho"
  | "cisne"
  | "golfinho"
  | "peixinho"
  | "foquinha"
  | "roseira"
  | "flores-da-janela"
  | "galochas"
  | "cordao-de-luzes"
  /* O SEGUNDO LOTE (15/12/2026, o dono: "a gente poderia expandir para mais
     itens"): dois da lojinha e dez presentes da Bolha. */
  | "guarda-roupa"
  | "estante"
  | "tapete-arco-iris"
  | "gatinho"
  | "raposinha"
  | "carrossel"
  | "cadeirao"
  | "mesinha"
  | "fruteira"
  | "cesto-de-roupas"
  | "roupao"
  | "samambaia"
  /* O PRIMEIRO LOTE DA LOJINHA (04/12/2026): itens que ela já comprava na
     lojinha e esperavam a arte, à venda desde a primeira semana. */
  | "cerejeira"
  | "pufe"
  | "lampiao"
  | "velinhas"
  | "livrinhos"
  | "joaninha"
  | "tartaruga"
  | "abelhinha"
  | "passarinhos"
  | "nuvem"
  /* O BANHO DO BEBÊ (27/11/2026). */
  | "banheira-classica"
  | "banheirinha"
  | "trocador"
  | "toalheiro"
  | "espelho"
  | "tapete-nuvem"
  | "tapete-listrado"
  | "patinho"
  | "polvinho"
  | "arandela"
  /* O lote piloto da arte de qualidade (27/11/2026): um modelo de berço, de
     pelúcia e uma luminária que acende. */
  | "moises"
  | "elefante"
  | "abajur-cogumelo"
  /* As LUZES desenhadas por código (26/11/2026). */
  | "varal"
  | "neon-lua"
  | "projetor"
  | "pisca-pisca"
  | "fita-led"
  | "pendentes"
  /* A cozinha (25/11/2026). */
  | "potes"
  | "planta-pendurada"
  | "relogio"
  | "hortela"
  | "suculenta"
  | "cactinho"
  | "trevo"
  | "tapete-xadrez"
  | "cafeteira"
  | "tulipas"
  | "margaridas"
  | "girassol"
  | "colheres"
  | "panela"
  | "bule"
  | "planta-grande"
  /* O quarto. */
  | "berco"
  | "poltrona"
  | "comoda"
  | "luminaria"
  | "prateleira"
  | "quadro-urso"
  | "quadro-lua"
  | "mobile"
  | "ursinho"
  | "coelhinho"
  | "cavalinho"
  | "argolas"
  | "cubos"
  | "cesto"
  | "tapete"
  | "planta";

export type IdDaMissao =
  | "ursinho"
  | "parede"
  | "leitura"
  | "tapete"
  | "mobile"
  | "bancada"
  | "verde"
  | "banho"
  /* As de 15/12/2026: quinze, cada uma com um prêmio. */
  | "soninho"
  | "cafe"
  | "troca"
  | "luzinhas"
  | "cores"
  | "toalhas"
  | "comoda"
  | "acender"
  | "luz-do-banho"
  | "historia"
  | "lugar-na-mesa"
  | "folhas"
  | "roda"
  | "jardim"
  | "chegada"
  /* As de 17/12/2026: oito, com as luminárias de teto e os móveis novos. */
  | "teto-do-quarto"
  | "guardar"
  | "cha"
  | "noite-de-lua"
  | "teto-do-banho"
  | "meia-luz"
  | "teto-da-cozinha"
  | "lanche";

/**
 * Onde o item fica, em FRAÇÕES da arte do cômodo dele (1536 × 2752): `x` é o
 * centro, `base` é a linha onde o pé dele encosta, `largura` é a largura dele
 * e `camada` é a ordem de desenho (a parede atrás, os brinquedos na frente).
 * `achatar` encolhe a altura (o tapete, visto mais de lado).
 *
 * ⚠️ A tela mostra a pintura COBRINDO a tela (corta as laterais num iPhone
 * comprido: 8,8% de cada lado num 16 Pro). Item novo fica entre `x` 0,1 e 0,9,
 * e com a `base` até 0,70: a linha dos botões soltos começa em 0,665 (medida
 * no simulador), e a bandeja logo abaixo.
 */
export type Lugar = {
  x: number;
  base: number;
  largura: number;
  camada: number;
  achatar?: number;
  /** Em graus, em volta do meio dele: só o que ela girou (`Ajuste`). */
  giro?: number;
  /** Virado de lado, como num espelho (`Ajuste`). */
  espelho?: true;
};

/**
 * A RÉGUA DA LUZ (23/11/2026, o dono: "cada um deve ter seu brilho
 * proporcional à realidade, e deixe isso claro para depois, quando formos
 * criar mais itens, eles já virem com essa configuração").
 *
 * A potência vai de 0 a 1, e a lâmpada do abajur é o 1. TODO item novo
 * escolhe um degrau daqui (ou `luz: null`, se não emite luz nenhuma): não
 * invente um número solto, para o quarto continuar coerente.
 *
 *   lampada         1     abajur, luminária de chão: ilumina o quarto e o chão
 *   luzNoturna      0,5   estrela-abajur, luz de tomada, lua de mesa
 *   luzinhas        0,35  varal de luzinhas, pisca-pisca, vela de LED
 *   brilhaNoEscuro  0,2   plástico que brilha no escuro (móbile, adesivos)
 *   tintaQueBrilha  0,1   detalhe pintado com tinta fosforescente
 *
 * O que NÃO emite luz fica em `null`, por mais claro que seja: almofada,
 * pelúcia, móvel branco, espelho (reflete, não acende).
 */
export const REGUA_DA_LUZ = {
  lampada: 1,
  luzNoturna: 0.5,
  luzinhas: 0.35,
  brilhaNoEscuro: 0.2,
  tintaQueBrilha: 0.1,
} as const;

/**
 * A FICHA DE LUZ de um item. A tela (`app/(abas)/quartinho.tsx`, `LuzDoItem`) tira
 * tudo daqui: o tamanho e a força do clarão saem da `potencia`; à noite o
 * item escurece menos quanto mais luz ele tem.
 */
export type Luz = {
  /** Um degrau de `REGUA_DA_LUZ`. */
  potencia: number;
  /** A cor da luz (quente para lâmpada, esverdeada ou azulada para o que brilha no escuro). */
  tom: string;
  /** De onde a luz sai, em frações da arte do item: [0, 0] é o canto de cima à esquerda. */
  de: readonly [number, number];
  /** Lança uma poça de luz no chão. Só para quem ilumina de verdade (`luzNoturna` para cima). */
  chao?: boolean;
};

export type ItemDoQuarto = {
  id: IdDoItem;
  nome: string;
  /** O cômodo onde ele mora (a pintura de que o `lugar` é fração). */
  comodo: Comodo;
  categoria: Categoria;
  /** A proporção da arte (altura / largura), para o lugar saber a altura. */
  proporcao: number;
  lugar: Lugar;
  /** O item da lojinha que ele É: a posse e o preço são os dela. */
  lojinha?: string;
  /** A missão que dá este item de prêmio. */
  missao?: IdDaMissao;
  /** A luz que ele emite à noite, pela `REGUA_DA_LUZ`. OBRIGATÓRIO: `null` é "não emite". */
  luz: Luz | null;
  /**
   * DESENHADO POR CÓDIGO (as luzes de 26/11/2026, o dono: "vamos adicionar
   * outros tipos de luzes para cada ambiente", sem crédito): no cômodo ele é
   * desenhado ao vivo (`componentes/quartinho/luzes.tsx`) e acende e apaga
   * com um toque; a arte em `assets/quartinho/` é só a miniatura da bandeja
   * (`scripts/gerar-luzes.mjs`). O `lugar` dele é a caixa do desenho.
   */
  desenhado?: true;
  /**
   * A VAGA (27/11/2026, o dono: "vários tipos de berço [...] os tipos de
   * ursinho [...] um ursinho, um elefante"): itens com a mesma vaga são
   * MODELOS do mesmo lugar — o berço e o moisés, o ursinho e o elefante.
   * Pôr um tira o outro (`alternar`).
   */
  vaga?: string;
  /**
   * Acende e apaga com um toque, com a arte ACESA pintada à parte
   * (`<id>-aceso.webp`, a mesma imagem editada: sai alinhada). A luz que ela
   * joga no cômodo continua sendo a ficha `luz`.
   */
  acende?: true;
  /**
   * A PAREDE INTEIRA (22/12/2026, a floresta encantada): não é uma coisa no
   * cômodo, é outra pintura dele. Não entra na cena, não se move nem se
   * escolhe com o dedo; põe-se e tira-se pela bandeja. O `lugar` é a parede do
   * fundo, onde o dedo a acorda.
   */
  mural?: true;
};

/*
 * O QUARTO, de frente (25/11/2026): a parede do fundo vai de x 0,244 a 0,804 e
 * de y 0,27 a 0,54 (o rodapé); a janela fica na parede da esquerda. Os lugares
 * foram compostos numa prévia da tela com a bandeja por cima, e não de cabeça.
 */
const Q = "quarto" as const;
/*
 * A COZINHA, a mesma câmera: a parede do fundo de x 0,148 a 0,829; a bancada
 * em y 0,508 (o tampo); o peitoril da janela em 0,4725; o fogão de x 0,703 a
 * 0,80; a geladeira na direita, de pé no chão.
 */
const C = "cozinha" as const;
/*
 * O BANHO, a câmera do quarto, com o fundo mais raso (27/11/2026): a parede do
 * fundo de x 0,19 a 0,81 e de y 0,27 ao chão em 0,632; o friso dos azulejos em
 * 0,49; a janela no meio (a de varão de 0,30 a 0,70, a em arco de 0,31 a
 * 0,69, de 0,29 a 0,55). Os lugares foram compostos com as duas janelas.
 */
const B = "banho" as const;

export const ITENS: readonly ItemDoQuarto[] = [
  /* ── O quarto ── A parede do fundo. */
  {
    id: "prateleira",
    nome: "Prateleira",
    comodo: Q,
    categoria: "moveis",
    proporcao: 682 / 1024,
    lugar: { x: 0.66, base: 0.37, largura: 0.17, camada: 1 },
    luz: null,
  },
  {
    id: "quadro-urso",
    nome: "Quadro do ursinho",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 351 / 353,
    lugar: { x: 0.34, base: 0.395, largura: 0.075, camada: 1 },
    luz: null,
    lojinha: "objeto-quadrinho",
    vaga: "quadro-esquerda",
  },
  {
    id: "quadro-lua",
    nome: "Quadro da lua",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 351 / 351,
    lugar: { x: 0.45, base: 0.395, largura: 0.075, camada: 1 },
    /* A lua do quadro é pintada com tinta que brilha: quase nada. */
    luz: { potencia: REGUA_DA_LUZ.tintaQueBrilha, tom: "#c3ccff", de: [0.48, 0.5] },
    missao: "ursinho",
    vaga: "quadro-direita",
  },
  /* O chão, do fundo para a frente. */
  {
    id: "tapete",
    nome: "Tapete de estrelas",
    comodo: Q,
    categoria: "tapetes",
    proporcao: 576 / 1024,
    lugar: { x: 0.53, base: 0.69, largura: 0.5, camada: 2, achatar: 0.6 },
    luz: null,
    lojinha: "objeto-tapete",
    vaga: "tapete-quarto",
  },
  {
    id: "berco",
    nome: "Berço",
    comodo: Q,
    categoria: "moveis",
    proporcao: 941 / 1024,
    lugar: { x: 0.4, base: 0.565, largura: 0.25, camada: 3 },
    luz: null,
    lojinha: "objeto-berco",
    vaga: "berco",
  },
  {
    id: "comoda",
    nome: "Cômoda",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 941,
    lugar: { x: 0.695, base: 0.56, largura: 0.15, camada: 3 },
    luz: null,
  },
  {
    id: "mobile",
    nome: "Móbile",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 393 / 460,
    lugar: { x: 0.409, base: 0.461, largura: 0.121, camada: 4 },
    /* A estrela e a lua do móbile são do plástico que brilha no escuro. */
    luz: { potencia: REGUA_DA_LUZ.brilhaNoEscuro, tom: "#ffe58f", de: [0.6, 0.62] },
    lojinha: "objeto-mobile",
  },
  {
    id: "coelhinho",
    nome: "Coelhinho",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 448 / 293,
    /* Sentado em cima da cômoda. */
    lugar: { x: 0.721, base: 0.477, largura: 0.049, camada: 4 },
    luz: null,
    lojinha: "bicho-coelho",
    vaga: "comoda-direita",
  },
  {
    id: "luminaria",
    nome: "Luminária",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 456,
    /* Entre o berço e a cômoda. */
    lugar: { x: 0.15, base: 0.59, largura: 0.065, camada: 4 },
    /* A lâmpada: o 1 da régua. Ilumina a parede, o chão e o que está perto. */
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffb45e", de: [0.5, 0.14], chao: true },
    lojinha: "objeto-luminaria",
    vaga: "luminaria",
  },
  {
    id: "planta",
    nome: "Planta",
    comodo: Q,
    categoria: "plantas",
    proporcao: 1024 / 882,
    lugar: { x: 0.86, base: 0.655, largura: 0.1, camada: 5 },
    luz: null,
    lojinha: "planta-vaso",
    vaga: "planta",
  },
  {
    id: "poltrona",
    nome: "Poltrona",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 962,
    lugar: { x: 0.23, base: 0.65, largura: 0.18, camada: 5 },
    luz: null,
    lojinha: "objeto-poltrona",
    vaga: "assento",
  },
  {
    id: "cesto",
    nome: "Cesto de brinquedos",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 806,
    lugar: { x: 0.845, base: 0.585, largura: 0.095, camada: 5 },
    luz: null,
    lojinha: "objeto-cestinho",
    vaga: "canto",
  },
  /* Os brinquedos, em cima do tapete. */
  {
    id: "ursinho",
    nome: "Ursinho",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 825,
    lugar: { x: 0.4, base: 0.66, largura: 0.075, camada: 6 },
    luz: null,
    vaga: "pelucia",
  },
  {
    id: "cavalinho",
    nome: "Cavalinho",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 436 / 484,
    lugar: { x: 0.61, base: 0.66, largura: 0.095, camada: 6 },
    luz: null,
    missao: "parede",
  },
  {
    id: "argolas",
    nome: "Argolas",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 444 / 346,
    lugar: { x: 0.72, base: 0.652, largura: 0.045, camada: 6 },
    luz: null,
    missao: "leitura",
  },
  {
    id: "cubos",
    nome: "Cubinhos",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 387 / 370,
    lugar: { x: 0.5, base: 0.645, largura: 0.055, camada: 6 },
    luz: null,
    missao: "tapete",
  },

  /* ── A cozinha ── A parede do fundo. */
  {
    id: "potes",
    nome: "Prateleira de potes",
    comodo: C,
    categoria: "decoracao",
    proporcao: 543 / 1024,
    lugar: { x: 0.235, base: 0.39, largura: 0.17, camada: 1 },
    luz: null,
  },
  {
    id: "planta-pendurada",
    nome: "Planta pendurada",
    comodo: C,
    categoria: "plantas",
    proporcao: 564 / 438,
    lugar: { x: 0.235, base: 0.488, largura: 0.11, camada: 1 },
    luz: null,
  },
  {
    id: "relogio",
    nome: "Relógio",
    comodo: C,
    categoria: "decoracao",
    proporcao: 399 / 393,
    /* Entre a cortina e a coifa. */
    lugar: { x: 0.695, base: 0.398, largura: 0.065, camada: 1 },
    luz: null,
    missao: "bancada",
    vaga: "relogio",
  },
  /* O peitoril da janela (a torneira fica no meio, livre). */
  {
    id: "hortela",
    nome: "Hortelã",
    comodo: C,
    categoria: "plantas",
    proporcao: 363 / 385,
    lugar: { x: 0.4, base: 0.484, largura: 0.042, camada: 2 },
    luz: null,
    lojinha: "planta-hortela",
  },
  {
    id: "suculenta",
    nome: "Suculenta",
    comodo: C,
    categoria: "plantas",
    proporcao: 343 / 335,
    lugar: { x: 0.445, base: 0.484, largura: 0.04, camada: 2 },
    luz: null,
    lojinha: "planta-suculenta",
  },
  {
    id: "cactinho",
    nome: "Cactinho",
    comodo: C,
    categoria: "plantas",
    proporcao: 429 / 267,
    lugar: { x: 0.555, base: 0.484, largura: 0.034, camada: 2 },
    luz: null,
    lojinha: "planta-cacto",
  },
  {
    id: "trevo",
    nome: "Trevo",
    comodo: C,
    categoria: "plantas",
    proporcao: 468 / 366,
    lugar: { x: 0.6, base: 0.484, largura: 0.04, camada: 2 },
    luz: null,
    lojinha: "planta-trevo",
  },
  /* O chão. */
  {
    id: "tapete-xadrez",
    nome: "Tapete xadrez",
    comodo: C,
    categoria: "tapetes",
    proporcao: 451 / 1024,
    lugar: { x: 0.47, base: 0.685, largura: 0.5, camada: 2, achatar: 0.55 },
    luz: null,
    missao: "verde",
    vaga: "tapete-cozinha",
  },
  /* A bancada, da esquerda para a direita, e o fogão. */
  {
    id: "cafeteira",
    nome: "Cafeteira",
    comodo: C,
    categoria: "utensilios",
    proporcao: 428 / 348,
    lugar: { x: 0.17, base: 0.508, largura: 0.08, camada: 3 },
    luz: null,
  },
  {
    id: "tulipas",
    nome: "Tulipas",
    comodo: C,
    categoria: "plantas",
    proporcao: 523 / 372,
    lugar: { x: 0.27, base: 0.508, largura: 0.055, camada: 3 },
    luz: null,
    lojinha: "planta-tulipa",
  },
  {
    id: "margaridas",
    nome: "Vaso de margaridas",
    comodo: C,
    categoria: "decoracao",
    proporcao: 480 / 403,
    lugar: { x: 0.355, base: 0.508, largura: 0.07, camada: 3 },
    luz: null,
    vaga: "bancada",
  },
  {
    id: "girassol",
    nome: "Girassol",
    comodo: C,
    categoria: "plantas",
    proporcao: 546 / 385,
    vaga: "bancada-direita",
    lugar: { x: 0.625, base: 0.508, largura: 0.06, camada: 3 },
    luz: null,
    lojinha: "planta-girassol",
  },
  {
    id: "colheres",
    nome: "Pote de colheres",
    comodo: C,
    categoria: "utensilios",
    proporcao: 466 / 327,
    lugar: { x: 0.68, base: 0.508, largura: 0.05, camada: 3 },
    luz: null,
  },
  {
    id: "panela",
    nome: "Panela",
    comodo: C,
    categoria: "utensilios",
    proporcao: 350 / 467,
    lugar: { x: 0.728, base: 0.513, largura: 0.055, camada: 3 },
    luz: null,
  },
  {
    id: "bule",
    nome: "Bule de chá",
    comodo: C,
    categoria: "utensilios",
    proporcao: 336 / 440,
    lugar: { x: 0.778, base: 0.513, largura: 0.05, camada: 3 },
    luz: null,
    lojinha: "objeto-chaleira",
  },
  {
    id: "planta-grande",
    nome: "Planta grande",
    comodo: C,
    categoria: "plantas",
    proporcao: 1024 / 839,
    lugar: { x: 0.18, base: 0.665, largura: 0.15, camada: 5 },
    luz: null,
    vaga: "planta-cozinha",
  },
  /* ── O BANHO DO BEBÊ (27/11/2026): arte do Higgsfield, item a item, com o
     banho e um item do quarto como referência. ── */
  {
    id: "banheira-classica",
    nome: "Banheira clássica",
    comodo: B,
    categoria: "banho",
    proporcao: 560 / 1024,
    /* Encostada na parede do fundo, debaixo da janela. */
    lugar: { x: 0.5, base: 0.645, largura: 0.36, camada: 2 },
    luz: null,
    vaga: "banheira",
  },
  {
    id: "banheirinha",
    nome: "Banheirinha",
    comodo: B,
    categoria: "banho",
    proporcao: 981 / 1024,
    lugar: { x: 0.5, base: 0.65, largura: 0.24, camada: 2 },
    luz: null,
    vaga: "banheira",
    missao: "banho",
  },

  {
    id: "trocador",
    nome: "Trocador",
    comodo: B,
    categoria: "banho",
    proporcao: 1024 / 953,
    /* No canto do fundo, à direita, encostado na parede (embaixo do espelho). */
    lugar: { x: 0.735, base: 0.638, largura: 0.15, camada: 2 },
    luz: null,
  },
  {
    id: "toalheiro",
    nome: "Toalheiro",
    comodo: B,
    categoria: "banho",
    proporcao: 640 / 315,
    /* No canto do fundo, à esquerda, encostado na parede. */
    lugar: { x: 0.255, base: 0.638, largura: 0.075, camada: 2 },
    luz: null,
  },
  {
    id: "espelho",
    nome: "Espelho",
    comodo: B,
    categoria: "decoracao",
    proporcao: 640 / 507,
    /* Na parede do fundo, à direita da janela, acima dos azulejos. */
    lugar: { x: 0.755, base: 0.462, largura: 0.085, camada: 1 },
    luz: null,
    lojinha: "objeto-espelho",
  },
  {
    id: "arandela",
    nome: "Arandela",
    comodo: B,
    categoria: "luzes",
    proporcao: 640 / 361,
    /* Acima do espelho. */
    lugar: { x: 0.755, base: 0.385, largura: 0.042, camada: 1 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffc48a", de: [0.5, 0.3] },
    acende: true,
  },
  {
    id: "tapete-nuvem",
    nome: "Tapete de nuvem",
    comodo: B,
    categoria: "tapetes",
    proporcao: 433 / 1024,
    lugar: { x: 0.5, base: 0.678, largura: 0.34, camada: 3, achatar: 0.7 },
    luz: null,
    vaga: "tapete-banho",
  },
  {
    id: "tapete-listrado",
    nome: "Tapete listrado",
    comodo: B,
    categoria: "tapetes",
    proporcao: 320 / 1024,
    lugar: { x: 0.5, base: 0.678, largura: 0.34, camada: 3, achatar: 0.8 },
    luz: null,
    vaga: "tapete-banho",
  },
  {
    id: "patinho",
    nome: "Patinho",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 640 / 518,
    lugar: { x: 0.335, base: 0.668, largura: 0.06, camada: 6 },
    luz: null,
    lojinha: "agua-patinho",
  },
  {
    id: "polvinho",
    nome: "Polvinho",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 590 / 640,
    lugar: { x: 0.672, base: 0.67, largura: 0.07, camada: 6 },
    luz: null,
    lojinha: "agua-polvo",
  },
  /* ── O LOTE PILOTO (27/11/2026): arte do Higgsfield gerada item a item, em
     2K, com o quarto e um item atual como referência de estilo, e preparada
     por `scripts/preparar-item.mjs`. Cada um é um MODELO de uma vaga. */
  {
    id: "moises",
    nome: "Moisés",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 966,
    /* No lugar do berço, menor (é a cesta do recém-nascido). */
    lugar: { x: 0.4, base: 0.565, largura: 0.175, camada: 3 },
    luz: null,
    vaga: "berco",
  },
  {
    id: "elefante",
    nome: "Elefante",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 607 / 640,
    /* No lugar do ursinho, um pouco maior (é a pelúcia grande). */
    lugar: { x: 0.4, base: 0.662, largura: 0.095, camada: 6 },
    luz: null,
    vaga: "pelucia",
  },
  {
    id: "abajur-cogumelo",
    nome: "Abajur de cogumelo",
    comodo: Q,
    categoria: "luzes",
    proporcao: 640 / 536,
    /* Em cima da cômoda, no lugar do projetor (sem a cômoda, não entra). */
    lugar: { x: 0.654, base: 0.478, largura: 0.049, camada: 4 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffb48a", de: [0.5, 0.4] },
    vaga: "comoda-topo",
    acende: true,
  },
  /* ── O PRIMEIRO LOTE DA LOJINHA (04/12/2026): dez itens que ela já
     comprava na lojinha e esperavam a arte (`migracao.ts`), todos à venda
     desde a primeira semana. Arte do Higgsfield pela receita do piloto, e
     quatro deles são o segundo (ou terceiro) modelo de uma vaga, como o dono
     pediu: "pelo menos uns 2 itens de cada elemento". */
  {
    id: "cerejeira",
    nome: "Cerejeira",
    comodo: Q,
    categoria: "plantas",
    proporcao: 1024 / 745,
    /* No lugar da planta, no canto da frente à direita. */
    lugar: { x: 0.845, base: 0.66, largura: 0.12, camada: 5 },
    luz: null,
    lojinha: "planta-cerejeira",
    vaga: "planta",
  },
  {
    id: "pufe",
    nome: "Pufe",
    comodo: Q,
    categoria: "moveis",
    proporcao: 751 / 1024,
    /* No lugar da poltrona, no canto de leitura. */
    lugar: { x: 0.23, base: 0.65, largura: 0.15, camada: 5 },
    luz: null,
    lojinha: "objeto-almofada",
    vaga: "assento",
  },
  {
    id: "lampiao",
    nome: "Lampião",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1024 / 352,
    /* No lugar da luminária, no canto do fundo, sob a janela. */
    lugar: { x: 0.15, base: 0.59, largura: 0.05, camada: 4 },
    /* A vela de LED dentro do vidro: uma luz de noite, que chega ao chão. */
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffc27a", de: [0.5, 0.62], chao: true },
    lojinha: "luz-lampiao",
    vaga: "luminaria",
    acende: true,
  },
  {
    id: "velinhas",
    nome: "Velinhas de LED",
    comodo: Q,
    categoria: "luzes",
    proporcao: 640 / 496,
    /* Em cima da cômoda, no lugar do abajur e do projetor. */
    lugar: { x: 0.654, base: 0.478, largura: 0.05, camada: 4 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffcf8a", de: [0.5, 0.25] },
    lojinha: "luz-vela",
    vaga: "comoda-topo",
    acende: true,
  },
  {
    id: "livrinhos",
    nome: "Livrinhos",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 625 / 640,
    /* No chão, no vão entre o berço e a cômoda. */
    lugar: { x: 0.575, base: 0.59, largura: 0.055, camada: 5 },
    luz: null,
    lojinha: "objeto-livrinho",
  },
  {
    id: "joaninha",
    nome: "Joaninha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 640 / 537,
    lugar: { x: 0.555, base: 0.622, largura: 0.042, camada: 6 },
    luz: null,
    lojinha: "bicho-joaninha",
  },
  {
    id: "tartaruga",
    nome: "Tartaruguinha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 541 / 640,
    lugar: { x: 0.33, base: 0.662, largura: 0.06, camada: 6 },
    luz: null,
    lojinha: "bicho-tartaruga",
  },
  {
    id: "abelhinha",
    nome: "Abelhinha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 640 / 581,
    lugar: { x: 0.775, base: 0.64, largura: 0.05, camada: 6 },
    luz: null,
    lojinha: "bicho-abelha",
  },
  {
    id: "passarinhos",
    nome: "Passarinhos na parede",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 387 / 640,
    /* Subindo pela parede, entre a prateleira e a cômoda. (As borboletas
       eram este item: a lojinha só as vende com 10 troféus, e o quarto não
       mostra troféu. `trofeus.test.ts` cobra.) */
    lugar: { x: 0.7, base: 0.43, largura: 0.13, camada: 1 },
    luz: null,
    lojinha: "ceu-passarinhos",
  },
  {
    id: "nuvem",
    nome: "Nuvem na parede",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 640 / 530,
    /* Na parede, ao lado do quadro da lua, acima do berço. */
    lugar: { x: 0.53, base: 0.4, largura: 0.07, camada: 1 },
    luz: null,
    lojinha: "ceu-nuvem",
    vaga: "parede-meio",
  },
  /* ── As LUZES, desenhadas por código (26/11/2026). Presentes da Bolha:
     a lojinha mora no servidor do site, que não muda, e não tem estes
     itens. Cada uma acende e apaga com um toque. */
  {
    id: "varal",
    nome: "Varal de luzinhas",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1,
    /* No alto da parede do fundo, de canto a canto, atrás da prateleira. */
    lugar: { x: 0.525, base: 0.302, largura: 0.53, camada: 0 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffd27a", de: [0.5, 0.5] },
    desenhado: true,
  },
  {
    id: "neon-lua",
    nome: "Neon de lua",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1,
    /* Na parede da direita, em perspectiva, acima do cesto. */
    lugar: { x: 0.862, base: 0.395, largura: 0.07, camada: 1 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ff9fd6", de: [0.5, 0.5] },
    desenhado: true,
  },
  {
    id: "projetor",
    nome: "Projetor de estrelas",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1,
    /* Em cima da cômoda, ao lado do coelhinho (sem a cômoda, não entra). */
    lugar: { x: 0.655, base: 0.479, largura: 0.037, camada: 4 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#b9a8ff", de: [0.5, 0.3] },
    desenhado: true,
    vaga: "comoda-topo",
  },
  {
    id: "pisca-pisca",
    nome: "Pisca-pisca na janela",
    comodo: C,
    categoria: "luzes",
    proporcao: 1,
    /* Pendurado no varão da cortina, em dois arcos. */
    lugar: { x: 0.5, base: 0.362, largura: 0.34, camada: 2 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffd166", de: [0.5, 0.5] },
    desenhado: true,
  },
  {
    id: "fita-led",
    nome: "Fita de LED na bancada",
    comodo: C,
    categoria: "luzes",
    proporcao: 1,
    /* Embaixo da borda do tampo, da ponta esquerda até o fogão. */
    lugar: { x: 0.408, base: 0.52, largura: 0.58, camada: 2 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffcf8a", de: [0.5, 0.5] },
    desenhado: true,
  },
  {
    id: "pendentes",
    nome: "Pendentes de vidro",
    comodo: C,
    categoria: "teto",
    proporcao: 1,
    /* Dois globos pendurados do teto, na frente da janela. */
    lugar: { x: 0.5, base: 0.262, largura: 0.25, camada: 0 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffc27a", de: [0.5, 0.9], chao: true },
    desenhado: true,
    vaga: "teto-cozinha",
  },
  /* ── O SEGUNDO LOTE (15/12/2026): doze itens, arte do Higgsfield pela mesma
     receita, agora em 1024 px (ela amplia). O gatinho e a raposinha são
     da lojinha (a reta final, na loja por fase); os outros dez, presentes. ── */
  {
    id: "guarda-roupa",
    nome: "Guarda-roupa",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 553,
    /* No canto do fundo, à direita, no lugar do cesto. */
    lugar: { x: 0.831, base: 0.594, largura: 0.165, camada: 5 },
    luz: null,
    vaga: "canto",
    missao: "chegada",
  },
  {
    id: "estante",
    nome: "Estante de livros",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 922,
    /* No mesmo canto: o terceiro modelo. */
    lugar: { x: 0.831, base: 0.594, largura: 0.165, camada: 5 },
    luz: null,
    vaga: "canto",
    missao: "historia",
  },
  {
    id: "tapete-arco-iris",
    nome: "Tapete arco-íris",
    comodo: Q,
    categoria: "tapetes",
    proporcao: 565 / 1024,
    /* No lugar do tapete de estrelas. */
    lugar: { x: 0.53, base: 0.69, largura: 0.5, camada: 2, achatar: 0.6 },
    luz: null,
    vaga: "tapete-quarto",
  },
  {
    id: "gatinho",
    nome: "Gatinho",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 807,
    /* Na frente do berço, na beirada do tapete. */
    lugar: { x: 0.455, base: 0.605, largura: 0.06, camada: 6 },
    luz: null,
    lojinha: "bicho-gato",
  },
  {
    id: "raposinha",
    nome: "Raposinha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 812,
    /* Na frente da cômoda. */
    lugar: { x: 0.71, base: 0.605, largura: 0.062, camada: 6 },
    luz: null,
    lojinha: "bicho-raposa",
  },
  {
    id: "carrossel",
    nome: "Carrossel",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 658,
    /* Em cima da cômoda, como o abajur e o projetor. É presente, e não o
       "especial" da lojinha: aquele não se vende no app (nem na loja por fase). */
    lugar: { x: 0.654, base: 0.478, largura: 0.046, camada: 4 },
    luz: null,
    vaga: "comoda-topo",
    missao: "roda",
  },
  {
    id: "cadeirao",
    nome: "Cadeirão",
    comodo: C,
    categoria: "moveis",
    proporcao: 1024 / 628,
    /* Na frente, à direita, perto da geladeira. */
    lugar: { x: 0.815, base: 0.67, largura: 0.122, camada: 6 },
    luz: null,
    missao: "lugar-na-mesa",
  },
  {
    id: "mesinha",
    nome: "Mesinha",
    comodo: C,
    categoria: "moveis",
    proporcao: 618 / 1024,
    /* No meio, em cima do tapete. */
    lugar: { x: 0.47, base: 0.672, largura: 0.32, camada: 5 },
    luz: null,
    missao: "cafe",
  },
  {
    id: "fruteira",
    nome: "Fruteira",
    comodo: C,
    categoria: "decoracao",
    proporcao: 1007 / 1024,
    /* Na bancada, no lugar das margaridas. */
    lugar: { x: 0.355, base: 0.508, largura: 0.072, camada: 3 },
    luz: null,
    vaga: "bancada",
    missao: "cores",
  },
  {
    id: "cesto-de-roupas",
    nome: "Cesto de roupas",
    comodo: B,
    categoria: "banho",
    proporcao: 1024 / 821,
    /* À esquerda, perto do toalheiro. */
    lugar: { x: 0.15, base: 0.665, largura: 0.09, camada: 4 },
    luz: null,
    vaga: "canto-banho",
    missao: "troca",
  },
  {
    id: "roupao",
    nome: "Roupãozinho",
    comodo: B,
    categoria: "decoracao",
    proporcao: 1024 / 696,
    /* Na parede do fundo, à esquerda da janela, acima dos azulejos. */
    lugar: { x: 0.245, base: 0.468, largura: 0.078, camada: 1 },
    luz: null,
    missao: "toalhas",
  },
  {
    id: "samambaia",
    nome: "Samambaia",
    comodo: B,
    categoria: "decoracao",
    proporcao: 1024 / 716,
    /* À direita, perto do trocador. */
    lugar: { x: 0.86, base: 0.668, largura: 0.095, camada: 4 },
    luz: null,
    vaga: "planta-banho",
  },
  /* ── O TERCEIRO LOTE (15/12/2026, o dono: "pode programar para fazer todos
     esses"): trinta e dois itens. Os da lojinha, que esperavam a arte, se
     vendem pela loja por fase; os oito que ela nunca vendeu viraram PRÊMIO de
     missão. Os brinquedos menores ficam na frente, cada um no seu canto. ── */
  {
    id: "cesta-de-trico",
    nome: "Cesta de tricô",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 1024 / 1004,
    /* Ao lado da poltrona. */
    lugar: { x: 0.128, base: 0.672, largura: 0.075, camada: 6 },
    luz: null,
    lojinha: "objeto-novelo",
  },
  {
    id: "matrioskas",
    nome: "Matrioskas",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 780 / 1024,
    /* Em cima da cômoda, no lugar do coelhinho. */
    lugar: { x: 0.72, base: 0.478, largura: 0.062, camada: 4 },
    luz: null,
    lojinha: "objeto-matrioska",
    vaga: "comoda-direita",
  },
  {
    id: "corujinha",
    nome: "Corujinha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 888,
    /* Em cima da cômoda, no lugar do coelhinho. */
    lugar: { x: 0.72, base: 0.478, largura: 0.05, camada: 4 },
    luz: null,
    lojinha: "bicho-coruja",
    vaga: "comoda-direita",
  },
  {
    id: "cogumelos",
    nome: "Luminária de cogumelos",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1024 / 592,
    /* No chão do fundo, entre o berço e a cômoda. */
    lugar: { x: 0.59, base: 0.568, largura: 0.048, camada: 4 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffc08a", de: [0.45, 0.3], chao: true },
    lojinha: "planta-cogumelo",
    acende: true,
  },
  {
    id: "lua-de-parede",
    nome: "Luminária de lua",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1024 / 696,
    /* Na parede, no lugar do quadro da lua. */
    lugar: { x: 0.445, base: 0.395, largura: 0.062, camada: 1 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffdf9a", de: [0.4, 0.4] },
    lojinha: "ceu-lua",
    vaga: "quadro-direita",
    acende: true,
  },
  {
    id: "quadro-sol",
    nome: "Quadro do sol",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 1024 / 995,
    /* Na parede, no lugar do quadro do ursinho. */
    lugar: { x: 0.34, base: 0.395, largura: 0.075, camada: 1 },
    luz: null,
    lojinha: "ceu-sol",
    vaga: "quadro-esquerda",
  },
  {
    id: "pipa",
    nome: "Pipa",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 1024 / 524,
    /* Na parede, entre a nuvem e os passarinhos. */
    lugar: { x: 0.598, base: 0.456, largura: 0.046, camada: 1 },
    luz: null,
    lojinha: "ceu-pipa",
  },
  {
    id: "balaozinho",
    nome: "Balãozinho",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 1024 / 524,
    /* Pendurado no alto, no canto da prateleira. */
    lugar: { x: 0.775, base: 0.442, largura: 0.062, camada: 1 },
    luz: null,
    lojinha: "ceu-balao-ar",
  },
  {
    id: "estrela-cadente",
    nome: "Estrela cadente",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 748 / 1024,
    /* Na parede, no lugar da nuvem; a estrela é pintada com tinta que brilha. */
    lugar: { x: 0.54, base: 0.39, largura: 0.085, camada: 1 },
    luz: { potencia: REGUA_DA_LUZ.tintaQueBrilha, tom: "#ffe58f", de: [0.7, 0.55] },
    lojinha: "ceu-cometa",
    vaga: "parede-meio",
  },
  {
    id: "estrelas-de-parede",
    nome: "Estrelinhas na parede",
    comodo: Q,
    categoria: "decoracao",
    proporcao: 332 / 1024,
    /* Coladas no alto da parede, acima dos quadros: brilham no escuro. */
    lugar: { x: 0.37, base: 0.345, largura: 0.2, camada: 1 },
    luz: { potencia: REGUA_DA_LUZ.brilhaNoEscuro, tom: "#e6ff9c", de: [0.5, 0.5] },
    lojinha: "ceu-estrelinhas",
  },
  {
    id: "arco-iris",
    nome: "Arco-íris de madeira",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 727 / 1024,
    /* Na frente do berço. */
    lugar: { x: 0.345, base: 0.612, largura: 0.07, camada: 6 },
    luz: null,
    lojinha: "ceu-arcoiris",
  },
  {
    id: "caracol",
    nome: "Caracol",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 874 / 1024,
    lugar: { x: 0.485, base: 0.664, largura: 0.05, camada: 6 },
    luz: null,
    lojinha: "bicho-caracol",
  },
  {
    id: "lagartinha",
    nome: "Lagartinha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 565 / 1024,
    lugar: { x: 0.665, base: 0.65, largura: 0.07, camada: 6 },
    luz: null,
    lojinha: "bicho-lagarta",
  },
  {
    id: "esquilinho",
    nome: "Esquilinho",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 835,
    lugar: { x: 0.79, base: 0.67, largura: 0.056, camada: 6 },
    luz: null,
    lojinha: "bicho-esquilo",
  },
  {
    id: "ourico",
    nome: "Ouriço",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 884,
    lugar: { x: 0.285, base: 0.67, largura: 0.05, camada: 6 },
    luz: null,
    lojinha: "bicho-ourico",
  },
  {
    id: "ovelhinha",
    nome: "Ovelhinha",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 887,
    /* No lugar do ursinho. */
    lugar: { x: 0.4, base: 0.662, largura: 0.085, camada: 6 },
    luz: null,
    missao: "soninho",
    vaga: "pelucia",
  },
  {
    id: "caixinha-de-musica",
    nome: "Caixinha de música",
    comodo: Q,
    categoria: "brinquedos",
    proporcao: 1024 / 801,
    /* Em cima da cômoda. */
    lugar: { x: 0.654, base: 0.478, largura: 0.05, camada: 4 },
    luz: null,
    missao: "comoda",
    vaga: "comoda-topo",
  },
  {
    id: "vaga-lumes",
    nome: "Pote de vaga-lumes",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1024 / 857,
    /* Em cima da cômoda. */
    lugar: { x: 0.654, base: 0.478, largura: 0.046, camada: 4 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#e9ee86", de: [0.5, 0.55] },
    missao: "luzinhas",
    vaga: "comoda-topo",
    acende: true,
  },
  {
    id: "radinho",
    nome: "Radinho",
    comodo: C,
    categoria: "decoracao",
    proporcao: 910 / 1024,
    /* Na bancada, à direita da pia, no lugar do girassol. */
    vaga: "bancada-direita",
    lugar: { x: 0.618, base: 0.508, largura: 0.058, camada: 3 },
    luz: null,
    lojinha: "objeto-fones",
  },
  {
    id: "cuco",
    nome: "Relógio cuco",
    comodo: C,
    categoria: "decoracao",
    proporcao: 1024 / 740,
    /* No lugar do relógio. */
    lugar: { x: 0.695, base: 0.41, largura: 0.066, camada: 1 },
    luz: null,
    lojinha: "bicho-passaro",
    vaga: "relogio",
  },
  {
    id: "bonsai",
    nome: "Bonsai",
    comodo: C,
    categoria: "plantas",
    proporcao: 1024 / 885,
    /* Na bancada, no lugar das margaridas. */
    lugar: { x: 0.355, base: 0.508, largura: 0.072, camada: 3 },
    luz: null,
    missao: "acender",
    vaga: "bancada",
  },
  {
    id: "palmeirinha",
    nome: "Palmeirinha",
    comodo: C,
    categoria: "plantas",
    proporcao: 1024 / 659,
    /* No lugar da planta grande. */
    lugar: { x: 0.18, base: 0.665, largura: 0.13, camada: 5 },
    luz: null,
    missao: "jardim",
    vaga: "planta-cozinha",
  },
  {
    id: "caranguejinho",
    nome: "Caranguejinho",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 806 / 1024,
    lugar: { x: 0.222, base: 0.672, largura: 0.058, camada: 6 },
    luz: null,
    lojinha: "agua-caranguejo",
  },
  {
    id: "sapinho",
    nome: "Sapinho",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 1024 / 819,
    lugar: { x: 0.765, base: 0.672, largura: 0.055, camada: 6 },
    luz: null,
    lojinha: "agua-sapinho",
  },
  {
    id: "cisne",
    nome: "Cisne",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 1024 / 752,
    lugar: { x: 0.41, base: 0.672, largura: 0.055, camada: 6 },
    luz: null,
    lojinha: "agua-cisne",
  },
  {
    id: "golfinho",
    nome: "Golfinho",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 883 / 1024,
    lugar: { x: 0.59, base: 0.672, largura: 0.07, camada: 6 },
    luz: null,
    lojinha: "agua-golfinho",
  },
  {
    id: "peixinho",
    nome: "Peixinho",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 809 / 1024,
    lugar: { x: 0.5, base: 0.672, largura: 0.055, camada: 6 },
    luz: null,
    lojinha: "agua-peixinho",
  },
  {
    id: "foquinha",
    nome: "Foquinha",
    comodo: B,
    categoria: "brinquedos",
    proporcao: 755 / 1024,
    lugar: { x: 0.266, base: 0.65, largura: 0.07, camada: 6 },
    luz: null,
    missao: "luz-do-banho",
  },
  {
    id: "roseira",
    nome: "Roseira",
    comodo: B,
    categoria: "decoracao",
    proporcao: 1024 / 871,
    /* No lugar da samambaia. */
    lugar: { x: 0.858, base: 0.668, largura: 0.105, camada: 4 },
    luz: null,
    missao: "folhas",
    vaga: "planta-banho",
  },
  {
    id: "flores-da-janela",
    nome: "Flores na janela",
    comodo: B,
    categoria: "decoracao",
    proporcao: 376 / 1024,
    /* No peitoril da janela, atrás da banheira. */
    lugar: { x: 0.5, base: 0.552, largura: 0.3, camada: 1 },
    luz: null,
    lojinha: "especial-primavera",
  },
  {
    id: "galochas",
    nome: "Galochas e guarda-chuva",
    comodo: B,
    categoria: "decoracao",
    proporcao: 1024 / 732,
    /* No lugar do cesto de roupas. */
    lugar: { x: 0.15, base: 0.665, largura: 0.1, camada: 4 },
    luz: null,
    lojinha: "especial-chuva",
    vaga: "canto-banho",
  },
  {
    id: "cordao-de-luzes",
    nome: "Cordão de bolinhas",
    comodo: B,
    categoria: "luzes",
    proporcao: 197 / 1024,
    /* Acima da janela, de ponta a ponta. */
    lugar: { x: 0.5, base: 0.318, largura: 0.42, camada: 1 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffd39a", de: [0.5, 0.6] },
    lojinha: "luz-pisca",
    acende: true,
  },
  /* ── O QUARTO LOTE (17/12/2026) ── As luminárias de teto: pendem do teto, no
     meio do cômodo. Postas, as luzes embutidas da pintura somem, e a do teto é
     ela (`luminariaDoTeto`). Uma por cômodo: são modelos da mesma vaga. */
  {
    id: "teto-nuvem",
    nome: "Nuvem de luz",
    comodo: Q,
    categoria: "teto",
    proporcao: 1024 / 599,
    lugar: { x: 0.5, base: 0.325, largura: 0.195, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffdf9e", de: [0.5, 0.52], chao: true },
    vaga: "teto-quarto",
    acende: true,
  },
  {
    id: "teto-palha",
    nome: "Pendente de palha",
    comodo: Q,
    categoria: "teto",
    proporcao: 1024 / 735,
    lugar: { x: 0.5, base: 0.322, largura: 0.2, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffd08a", de: [0.5, 0.82], chao: true },
    vaga: "teto-quarto",
    acende: true,
  },
  {
    id: "teto-lanternas",
    nome: "Lanternas de papel",
    comodo: Q,
    categoria: "teto",
    proporcao: 1024 / 434,
    lugar: { x: 0.5, base: 0.335, largura: 0.135, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffd9a8", de: [0.5, 0.75], chao: true },
    missao: "teto-do-quarto",
    vaga: "teto-quarto",
    acende: true,
  },
  {
    id: "teto-lustre",
    nome: "Lustre de princesa",
    comodo: Q,
    categoria: "teto",
    proporcao: 1024 / 997,
    lugar: { x: 0.5, base: 0.322, largura: 0.27, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffd6b0", de: [0.5, 0.45], chao: true },
    missao: "noite-de-lua",
    vaga: "teto-quarto",
    acende: true,
  },
  {
    id: "teto-bolhas",
    nome: "Lustre de bolhas",
    comodo: B,
    categoria: "teto",
    proporcao: 1024 / 533,
    lugar: { x: 0.5, base: 0.33, largura: 0.145, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#f4e2ff", de: [0.5, 0.6], chao: true },
    vaga: "teto-banho",
    acende: true,
  },
  {
    id: "teto-agua-viva",
    nome: "Água-viva de luz",
    comodo: B,
    categoria: "teto",
    proporcao: 1024 / 563,
    lugar: { x: 0.5, base: 0.325, largura: 0.16, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#d9fff0", de: [0.5, 0.48], chao: true },
    missao: "meia-luz",
    vaga: "teto-banho",
    acende: true,
  },
  {
    id: "teto-sino",
    nome: "Pendente de sino",
    comodo: C,
    categoria: "teto",
    proporcao: 1024 / 636,
    lugar: { x: 0.5, base: 0.32, largura: 0.17, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffe0a3", de: [0.5, 0.88], chao: true },
    vaga: "teto-cozinha",
    acende: true,
  },
  {
    id: "teto-xicaras",
    nome: "Pendente de xícaras",
    comodo: C,
    categoria: "teto",
    proporcao: 928 / 1024,
    lugar: { x: 0.5, base: 0.318, largura: 0.25, camada: 9 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffdba0", de: [0.5, 0.85], chao: true },
    missao: "teto-da-cozinha",
    vaga: "teto-cozinha",
    acende: true,
  },
  /* Mais luzes em cada cômodo. */
  {
    id: "casinha-de-luz",
    nome: "Casinha de luz",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1024 / 1021,
    lugar: { x: 0.64, base: 0.612, largura: 0.088, camada: 5 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffd27a", de: [0.5, 0.7], chao: true },
    acende: true,
  },
  {
    id: "girafa-de-luz",
    nome: "Girafa de luz",
    comodo: Q,
    categoria: "luzes",
    proporcao: 1024 / 346,
    lugar: { x: 0.15, base: 0.59, largura: 0.085, camada: 4 },
    luz: { potencia: REGUA_DA_LUZ.lampada, tom: "#ffd69a", de: [0.2, 0.42], chao: true },
    missao: "cha",
    vaga: "luminaria",
    acende: true,
  },
  {
    id: "velas-do-banho",
    nome: "Velinhas de LED do banho",
    comodo: B,
    categoria: "luzes",
    proporcao: 1009 / 1024,
    lugar: { x: 0.375, base: 0.672, largura: 0.105, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffcf95", de: [0.5, 0.3] },
    acende: true,
  },
  {
    id: "abajur-morango",
    nome: "Abajur de morango",
    comodo: C,
    categoria: "luzes",
    proporcao: 1024 / 730,
    lugar: { x: 0.557, base: 0.51, largura: 0.06, camada: 3 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffd0a0", de: [0.5, 0.3] },
    acende: true,
  },
  /* Mais móveis e mais tapetes. */
  {
    id: "bau",
    nome: "Baú de brinquedos",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 1015,
    lugar: { x: 0.68, base: 0.67, largura: 0.15, camada: 6 },
    luz: null,
  },
  {
    id: "cabideiro",
    nome: "Cabideiro de árvore",
    comodo: Q,
    categoria: "moveis",
    proporcao: 1024 / 501,
    lugar: { x: 0.565, base: 0.565, largura: 0.092, camada: 3 },
    luz: null,
  },
  {
    id: "mesa-do-cha",
    nome: "Mesinha do chá",
    comodo: Q,
    categoria: "moveis",
    proporcao: 659 / 1024,
    lugar: { x: 0.32, base: 0.672, largura: 0.23, camada: 6 },
    luz: null,
    missao: "guardar",
  },
  {
    id: "tapete-lua",
    nome: "Tapete da lua",
    comodo: Q,
    categoria: "tapetes",
    proporcao: 402 / 1024,
    lugar: { x: 0.53, base: 0.69, largura: 0.5, camada: 2 },
    luz: null,
    vaga: "tapete-quarto",
  },
  {
    id: "armario-do-banho",
    nome: "Armário de toalhas",
    comodo: B,
    categoria: "moveis",
    proporcao: 1024 / 443,
    lugar: { x: 0.152, base: 0.65, largura: 0.12, camada: 3 },
    luz: null,
    missao: "teto-do-banho",
  },
  {
    id: "banquinho",
    nome: "Banquinho de degrau",
    comodo: B,
    categoria: "moveis",
    proporcao: 1024 / 893,
    lugar: { x: 0.625, base: 0.672, largura: 0.12, camada: 6 },
    luz: null,
  },
  {
    id: "cristaleira",
    nome: "Cristaleira",
    comodo: C,
    categoria: "moveis",
    proporcao: 1024 / 606,
    lugar: { x: 0.18, base: 0.655, largura: 0.17, camada: 4 },
    luz: null,
    missao: "lanche",
  },
  {
    id: "carrinho-de-cha",
    nome: "Carrinho de chá",
    comodo: C,
    categoria: "moveis",
    proporcao: 1024 / 812,
    lugar: { x: 0.34, base: 0.672, largura: 0.15, camada: 6 },
    luz: null,
  },
  {
    id: "tapete-margarida",
    nome: "Tapete de margarida",
    comodo: C,
    categoria: "tapetes",
    proporcao: 458 / 1024,
    lugar: { x: 0.47, base: 0.69, largura: 0.46, camada: 2 },
    luz: null,
    vaga: "tapete-cozinha",
  },
  /* ── OS RAROS (22/12/2026, o dono: "esses itens têm que ser muito bons"):
     arte do Higgsfield com as peças que se mexem recortadas à parte
     (`scripts/preparar-raros.mjs`), e o movimento em
     `componentes/quartinho/raros.tsx`. ── */
  {
    id: "cabaninha",
    nome: "Cabaninha",
    comodo: Q,
    categoria: "raros",
    proporcao: 1024 / 843,
    lugar: { x: 0.255, base: 0.668, largura: 0.31, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffcf86", de: [0.49, 0.6], chao: true },
    lojinha: idDoRaroNaLoja("cabaninha"),
    acende: true,
  },
  {
    id: "trenzinho",
    nome: "Trenzinho da vila",
    comodo: Q,
    categoria: "raros",
    proporcao: 645 / 1024,
    lugar: { x: 0.5, base: 0.672, largura: 0.36, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffd27a", de: [0.5, 0.42] },
    lojinha: idDoRaroNaLoja("trenzinho"),
    acende: true,
  },
  {
    id: "casa-de-bonecas",
    nome: "Casa de bonecas",
    comodo: Q,
    categoria: "raros",
    proporcao: 1024 / 755,
    lugar: { x: 0.775, base: 0.668, largura: 0.27, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffd79a", de: [0.5, 0.56], chao: true },
    lojinha: idDoRaroNaLoja("casa-de-bonecas"),
    acende: true,
  },
  {
    id: "balanco-da-lua",
    nome: "Balanço da lua",
    comodo: Q,
    categoria: "raros",
    proporcao: 1024 / 612,
    /* Pende do teto: anda só de lado, como as luminárias. */
    lugar: { x: 0.762, base: 0.395, largura: 0.22, camada: 8 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffe9b0", de: [0.45, 0.55] },
    lojinha: idDoRaroNaLoja("balanco-da-lua"),
    acende: true,
  },
  {
    id: "dossel-de-estrelas",
    nome: "Dossel de estrelas",
    comodo: Q,
    categoria: "raros",
    proporcao: 1024 / 839,
    /* Atrás do berço, que fica dentro dele (o pé um fio mais ao fundo). */
    lugar: { x: 0.4, base: 0.563, largura: 0.4, camada: 2 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#fff0c4", de: [0.5, 0.3] },
    lojinha: idDoRaroNaLoja("dossel-de-estrelas"),
    acende: true,
  },
  {
    id: "roda-gigante",
    nome: "Roda-gigante",
    comodo: Q,
    categoria: "raros",
    proporcao: 1024 / 873,
    lugar: { x: 0.655, base: 0.668, largura: 0.37, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffd884", de: [0.5, 0.37], chao: true },
    lojinha: idDoRaroNaLoja("roda-gigante"),
    acende: true,
  },
  {
    id: "floresta-encantada",
    nome: "Floresta encantada",
    comodo: Q,
    categoria: "raros",
    proporcao: 544 / 640,
    lugar: { x: 0.524, base: 0.54, largura: 0.56, camada: 0 },
    luz: null,
    lojinha: idDoRaroNaLoja("floresta-encantada"),
    mural: true,
  },
  {
    id: "aquario",
    nome: "Aquário",
    comodo: B,
    categoria: "raros",
    proporcao: 1024 / 784,
    lugar: { x: 0.205, base: 0.668, largura: 0.22, camada: 5 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#9fe6f7", de: [0.5, 0.36], chao: true },
    lojinha: idDoRaroNaLoja("aquario"),
    acende: true,
  },
  {
    id: "banheira-concha",
    nome: "Banheira de concha",
    comodo: B,
    categoria: "raros",
    proporcao: 1024 / 988,
    lugar: { x: 0.5, base: 0.655, largura: 0.33, camada: 2 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffd0de", de: [0.5, 0.4], chao: true },
    lojinha: idDoRaroNaLoja("banheira-concha"),
    vaga: "banheira",
    acende: true,
  },
  {
    id: "vitrola",
    nome: "Vitrola",
    comodo: C,
    categoria: "raros",
    proporcao: 1024 / 495,
    lugar: { x: 0.33, base: 0.668, largura: 0.15, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzinhas, tom: "#ffcf8f", de: [0.5, 0.2] },
    lojinha: idDoRaroNaLoja("vitrola"),
    acende: true,
  },
  {
    id: "carrinho-de-pipoca",
    nome: "Carrinho de pipoca",
    comodo: C,
    categoria: "raros",
    proporcao: 1024 / 628,
    lugar: { x: 0.6, base: 0.67, largura: 0.2, camada: 6 },
    luz: { potencia: REGUA_DA_LUZ.luzNoturna, tom: "#ffd07a", de: [0.44, 0.43], chao: true },
    lojinha: idDoRaroNaLoja("carrinho-de-pipoca"),
    acende: true,
  },
];

/** Pende do teto: só anda de lado, e cresce para baixo (o teto é o lugar dele). */
export const ehDoTeto = (item: ItemDoQuarto): boolean => item.categoria === "teto";
/** O mesmo, contando o balanço da lua: pende do teto sem ser a luz do cômodo. */
export const pendeDoTeto = (item: ItemDoQuarto): boolean =>
  ehDoTeto(item) || item.id === "balanco-da-lua";

/**
 * A LUMINÁRIA DE TETO posta num cômodo (17/12/2026, o dono: "hoje tem as luzes
 * no teto, que são luzes fixas [...] se a gente poderia mudar"), ou `null`: as
 * luzes embutidas da pintura. Com ela posta, as embutidas somem (o teto liso de
 * `scripts/preparar-teto.mjs`), e a luz do teto é a dela.
 */
export const luminariaDoTeto = (
  postos: readonly IdDoItem[] | undefined,
  comodo: Comodo,
): IdDoItem | null =>
  postos?.find((id) => ITEM_POR_ID[id].comodo === comodo && ehDoTeto(ITEM_POR_ID[id])) ?? null;

/** Volta às luzes embutidas: tira a luminária de teto do cômodo. */
export const tirarDoTeto = (q: Quartinho, comodo: Comodo): Quartinho => {
  const id = luminariaDoTeto(q.postos, comodo);
  return id ? { ...q, postos: q.postos.filter((p) => p !== id) } : q;
};

/** É um dos raros (`raros.ts`)? A posse dele é do banco, e não do catálogo do site. */
export const ehRaro = (item: ItemDoQuarto): boolean => item.categoria === "raros";

/** Os itens da lojinha que o quartinho vende (os ids do catálogo do site). */
export const ITENS_A_VENDA_NO_QUARTO: ReadonlySet<string> = new Set(
  ITENS.flatMap((i) => (i.lojinha && !ehRaro(i) ? [i.lojinha] : [])),
);

export const ITEM_POR_ID: Readonly<Record<IdDoItem, ItemDoQuarto>> = Object.fromEntries(
  ITENS.map((i) => [i.id, i]),
) as Record<IdDoItem, ItemDoQuarto>;

/** As abas da bandeja de cada cômodo (o ícone é um item dele). */
export const CATEGORIAS: Readonly<
  Record<Comodo, readonly { id: Categoria; nome: string; icone: IdDoItem }[]>
> = {
  quarto: [
    { id: "moveis", nome: "Móveis", icone: "poltrona" },
    { id: "raros", nome: "Raros", icone: "cabaninha" },
    { id: "decoracao", nome: "Decoração", icone: "quadro-urso" },
    { id: "brinquedos", nome: "Brinquedos", icone: "ursinho" },
    { id: "tapetes", nome: "Tapetes", icone: "tapete" },
    { id: "plantas", nome: "Plantas", icone: "planta" },
    { id: "luzes", nome: "Luzes", icone: "varal" },
    { id: "teto", nome: "Teto", icone: "teto-nuvem" },
  ],
  cozinha: [
    /* Os utensílios abrem a bandeja: os móveis daqui são prêmios de missão. */
    { id: "utensilios", nome: "Utensílios", icone: "cafeteira" },
    { id: "raros", nome: "Raros", icone: "carrinho-de-pipoca" },
    { id: "moveis", nome: "Móveis", icone: "mesinha" },
    { id: "decoracao", nome: "Decoração", icone: "margaridas" },
    { id: "plantas", nome: "Plantas", icone: "hortela" },
    { id: "tapetes", nome: "Tapetes", icone: "tapete-xadrez" },
    { id: "luzes", nome: "Luzes", icone: "pisca-pisca" },
    { id: "teto", nome: "Teto", icone: "teto-sino" },
  ],
  banho: [
    { id: "banho", nome: "Banho", icone: "banheira-classica" },
    { id: "raros", nome: "Raros", icone: "banheira-concha" },
    { id: "moveis", nome: "Móveis", icone: "banquinho" },
    { id: "decoracao", nome: "Decoração", icone: "espelho" },
    { id: "brinquedos", nome: "Brinquedos", icone: "patinho" },
    { id: "tapetes", nome: "Tapetes", icone: "tapete-nuvem" },
    { id: "luzes", nome: "Luzes", icone: "arandela" },
    { id: "teto", nome: "Teto", icone: "teto-bolhas" },
  ],
};

/** Os itens de um cômodo, na ordem do catálogo. */
export const itensDoComodo = (c: Comodo): readonly ItemDoQuarto[] =>
  ITENS.filter((i) => i.comodo === c);

/**
 * As missões, uma por dia (a ideia que o dono trouxe: "escolha o
 * primeiro ursinho, decore a parede do berço, escolha o tapete, monte o
 * cantinho de leitura"). `precisa`: cada grupo é "um destes".
 */
export type Missao = {
  id: IdDaMissao;
  texto: string;
  precisa: readonly (readonly IdDoItem[])[];
};

export const MISSOES: readonly Missao[] = [
  { id: "ursinho", texto: "Escolha o primeiro ursinho", precisa: [["ursinho"]] },
  { id: "parede", texto: "Decore a parede do berço", precisa: [["quadro-urso", "quadro-lua"]] },
  {
    id: "leitura",
    texto: "Monte o cantinho de leitura",
    precisa: [
      ["poltrona", "pufe"],
      ["luminaria", "lampiao", "cogumelos"],
    ],
  },
  { id: "tapete", texto: "Escolha o tapete", precisa: [["tapete", "tapete-arco-iris"]] },
  { id: "mobile", texto: "Pendure o móbile no berço", precisa: [["berco"], ["mobile"]] },
  /* As da cozinha vêm depois das do quarto (25/11/2026). */
  { id: "bancada", texto: "Arrume a bancada da cozinha", precisa: [["margaridas"], ["colheres"]] },
  {
    id: "verde",
    texto: "Ponha uma planta na cozinha",
    precisa: [["planta-grande", "planta-pendurada"]],
  },
  /* A do banho (27/11/2026): a banheira e o toalheiro dão a banheirinha. */
  {
    id: "banho",
    texto: "Prepare o banho do bebê",
    precisa: [["banheira-classica"], ["toalheiro"]],
  },
  /* As quinze de 15/12/2026, uma de cada cômodo por vez. Nenhuma pede só item
     da lojinha: com os presentes e os prêmios das outras, todas se cumprem. */
  {
    id: "soninho",
    texto: "Prepare o cantinho do soninho",
    precisa: [
      ["moises", "berco"],
      ["abajur-cogumelo", "luminaria", "lampiao", "cogumelos", "lua-de-parede"],
    ],
  },
  {
    id: "cafe",
    texto: "Monte o cantinho do café",
    precisa: [["cafeteira"], ["margaridas", "tulipas", "girassol", "fruteira", "bonsai"]],
  },
  {
    id: "troca",
    texto: "Monte o cantinho da troca",
    precisa: [["trocador"], ["tapete-nuvem", "tapete-listrado"]],
  },
  { id: "luzinhas", texto: "Encha o quarto de luzinhas", precisa: [["varal"], ["neon-lua"]] },
  { id: "cores", texto: "Arrume os potes e a panela", precisa: [["potes"], ["panela"]] },
  {
    id: "toalhas",
    texto: "Deixe as toalhas à mão",
    precisa: [["toalheiro"], ["cesto-de-roupas"]],
  },
  {
    id: "comoda",
    texto: "Enfeite a cômoda",
    precisa: [["comoda"], ["projetor", "abajur-cogumelo", "velinhas", "vaga-lumes", "carrossel"]],
  },
  {
    id: "acender",
    texto: "Acenda a cozinha",
    precisa: [["pendentes", "fita-led"], ["pisca-pisca"]],
  },
  {
    id: "luz-do-banho",
    texto: "Deixe o banho à meia-luz",
    precisa: [
      ["arandela", "cordao-de-luzes"],
      ["banheira-classica", "banheirinha"],
    ],
  },
  {
    id: "historia",
    texto: "Prepare a hora da história",
    precisa: [
      ["prateleira", "livrinhos"],
      ["ursinho", "elefante", "ovelhinha"],
    ],
  },
  {
    id: "lugar-na-mesa",
    texto: "Faça um lugar na mesa da cozinha",
    precisa: [["mesinha"], ["tapete-xadrez"]],
  },
  { id: "folhas", texto: "Leve uma planta para o banho", precisa: [["samambaia"]] },
  {
    id: "roda",
    texto: "Faça uma roda de brinquedos",
    precisa: [["cavalinho"], ["ursinho", "elefante", "ovelhinha"], ["tapete-arco-iris", "tapete"]],
  },
  {
    id: "jardim",
    texto: "Faça um jardim na cozinha",
    precisa: [["planta-grande"], ["planta-pendurada"]],
  },
  {
    id: "chegada",
    texto: "Deixe o quarto pronto para a chegada",
    precisa: [
      ["moises", "berco"],
      ["comoda"],
      ["tapete-arco-iris", "tapete"],
      ["prateleira", "estante"],
    ],
  },
  /* As oito de 17/12/2026: as luminárias de teto e os móveis novos. */
  {
    id: "teto-do-quarto",
    texto: "Escolha uma luz para o teto do quarto",
    precisa: [["teto-nuvem", "teto-palha", "teto-lustre"]],
  },
  {
    id: "teto-do-banho",
    texto: "Escolha uma luz para o teto do banho",
    precisa: [["teto-bolhas", "teto-agua-viva"]],
  },
  {
    id: "teto-da-cozinha",
    texto: "Escolha uma luz para o teto da cozinha",
    precisa: [["teto-sino", "pendentes"]],
  },
  {
    id: "guardar",
    texto: "Arrume um lugar para os brinquedos",
    precisa: [
      ["bau", "cesto"],
      ["ursinho", "elefante", "ovelhinha"],
    ],
  },
  {
    id: "meia-luz",
    texto: "Acenda as velinhas do banho",
    precisa: [["velas-do-banho"], ["banheira-classica", "banheirinha"]],
  },
  {
    id: "lanche",
    texto: "Prepare a hora do lanche",
    precisa: [["carrinho-de-cha"], ["tapete-margarida", "tapete-xadrez"]],
  },
  {
    id: "cha",
    texto: "Sirva um chá de mentirinha",
    precisa: [["mesa-do-cha"], ["ursinho", "elefante", "ovelhinha"]],
  },
  {
    id: "noite-de-lua",
    texto: "Faça uma noite de lua no quarto",
    precisa: [["tapete-lua"], ["casinha-de-luz", "girafa-de-luz"]],
  },
];

/** O cômodo de uma missão (o que ela pede e o que ela dá moram nele). */
export const comodoDaMissao = (m: Missao): Comodo => ITEM_POR_ID[m.precisa[0]![0]!].comodo;

/** Os presentes de saída: o quarto já abre com eles à mão. */
export const PRESENTES_DE_SAIDA: readonly IdDoItem[] = ["comoda", "prateleira", "ursinho"];

export const CHAVE_DO_QUARTINHO = "dc-path-quartinho";

/**
 * Uma MEMÓRIA do quarto: como ele estava no fim de cada dia em que ela mexeu
 * nele (desde 24/11/2026 o quarto se guarda sozinho; antes, no "Salvar meu
 * quarto"). É o começo da retrospectiva do nascimento (a ideia 5: "como o
 * quarto foi montado, desde o primeiro objeto até a decoração completa"). Uma
 * por dia, a última do dia vale.
 */
export type Memoria = { dia: string; postos: IdDoItem[] };
export const MAXIMO_DE_MEMORIAS = 60;

export type Quartinho = {
  v: 1;
  /** O que está no quarto. */
  postos: IdDoItem[];
  /** Missão cumprida → o dia (aaaa-mm-dd) em que ela cumpriu. */
  missoes: Partial<Record<IdDaMissao, string>>;
  memorias: Memoria[];
  /** O AR do quarto (as pétalas, as bolhinhas caindo): um de cada vez, ou nenhum. */
  ar?: IdDoAr | null;
  /** O chão, a parede e a janela do banho (o que não está aqui é o "a"). */
  acabamentos?: Acabamentos;
  /** Onde ela pôs cada item que MOVEU (o que não está aqui fica no lugar dele). */
  lugares?: Lugares;
  /** O tamanho, o giro, o lado e a ordem que ela deu a cada item (`Ajuste`). */
  ajustes?: Ajustes;
  /** Os itens de boas-vindas do banho e da cozinha já foram postos: não voltam. */
  boasVindas?: true;
  /**
   * A META (22/12/2026): o item que ela está juntando para ter. Uma de cada vez,
   * escolhida por ela na folha de compra ("Quero este"); aparece no saldo da
   * Casa e no fim de cada exercício. Comprado, ela some.
   */
  meta?: IdDoItem;
};

export type Posicao = { x: number; base: number };
export type Lugares = Partial<Record<IdDoItem, Posicao>>;

/**
 * O AJUSTE de um item (15/12/2026, o dono: "aumentar o tamanho do item [...]
 * colocar atrás [...] como se a gente estivesse realmente colando os itens").
 * Só o que ela mudou; o que falta é o de sempre. Mora à parte do lugar: quem
 * só cresceu em cima da cômoda continua andando com ela.
 */
export type Ajuste = {
  /** Quantas vezes o tamanho de sempre (`ESCALA`), por cima da profundidade. */
  escala?: number;
  /** Em graus, de -180 a 180. */
  giro?: number;
  espelho?: true;
  /** O lugar dele na fila de desenho (a mesma régua de `chaveDeDesenho`). */
  ordem?: number;
};
export type Ajustes = Partial<Record<IdDoItem, Ajuste>>;

/**
 * OS ACABAMENTOS DO BANHO (27/11/2026, o dono: "a pessoa vai poder mudar o
 * chão, vai poder mudar a cor da parede [...] mudar a janela"). Dois de cada,
 * de graça: é ela arrumando o banho, não uma compra. As pinturas saem de
 * `scripts/preparar-banho.mjs` (a parede e a janela são combinações pintadas
 * inteiras; o chão b é uma camada por cima).
 */
export type Acabamento = "chao" | "parede" | "janela";
export type OpcaoDeAcabamento = "a" | "b";
export type Acabamentos = Partial<Record<Acabamento, OpcaoDeAcabamento>>;
export const ACABAMENTOS: readonly {
  id: Acabamento;
  nome: string;
  opcoes: Readonly<Record<OpcaoDeAcabamento, string>>;
}[] = [
  { id: "parede", nome: "Parede", opcoes: { a: "Menta", b: "Rosa" } },
  { id: "chao", nome: "Chão", opcoes: { a: "Xadrez", b: "Hexágonos" } },
  { id: "janela", nome: "Janela", opcoes: { a: "Cortinas", b: "Em arco" } },
];
export const acabamentoDe = (q: Quartinho | null, a: Acabamento): OpcaoDeAcabamento =>
  q?.acabamentos?.[a] === "b" ? "b" : "a";
export function escolherAcabamento(
  q: Quartinho,
  a: Acabamento,
  opcao: OpcaoDeAcabamento,
): Quartinho {
  const acabamentos: Acabamentos = { ...q.acabamentos };
  if (opcao === "a") delete acabamentos[a];
  else acabamentos[a] = opcao;
  return { ...q, acabamentos };
}

/**
 * O que já está posto na primeira vez, para nenhum cômodo abrir vazio: a cômoda,
 * a prateleira e o moisés no quarto; a banheira e o tapete no banho, os potes e as
 * margaridas na cozinha (16/12/2026). São itens que já são dela, e nenhum cumpre
 * uma missão sozinho (`quarto.test.ts`).
 */
export const BOAS_VINDAS: Readonly<Record<Comodo, readonly IdDoItem[]>> = {
  quarto: ["comoda", "prateleira", "moises"],
  banho: ["banheira-classica", "tapete-nuvem"],
  cozinha: ["potes", "margaridas"],
};

export const QUARTO_INICIAL: Quartinho = {
  v: 1,
  postos: COMODOS.flatMap((c) => BOAS_VINDAS[c.id]),
  missoes: {},
  memorias: [],
  boasVindas: true,
};

/**
 * Quem já tinha a casa antes das boas-vindas: o banho e a cozinha que ela NUNCA
 * arrumou (nada lá hoje, nem nas lembranças) ganham os itens, uma vez só. No que
 * ela já mexeu, ninguém mexe.
 */
function darBoasVindas(postos: readonly IdDoItem[], memorias: readonly Memoria[]): IdDoItem[] {
  const arrumou = (c: Comodo) =>
    [postos, ...memorias.map((m) => m.postos)].some((l) =>
      l.some((id) => ITEM_POR_ID[id].comodo === c),
    );
  return [
    ...postos,
    ...(["banho", "cozinha"] as const).flatMap((c) => (arrumou(c) ? [] : BOAS_VINDAS[c])),
  ];
}

const ehItem = (x: unknown): x is IdDoItem => typeof x === "string" && x in ITEM_POR_ID;

/** Lê o que está guardado; o que não for do formato vira o quarto inicial. */
const ehDia = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);

export function lerQuartinho(v: unknown): Quartinho {
  if (!v || typeof v !== "object")
    return { ...QUARTO_INICIAL, postos: [...QUARTO_INICIAL.postos], memorias: [] };
  const o = v as {
    postos?: unknown;
    missoes?: unknown;
    memorias?: unknown;
    ar?: unknown;
    acabamentos?: unknown;
    lugares?: unknown;
    ajustes?: unknown;
    boasVindas?: unknown;
    meta?: unknown;
  };
  const postos = Array.isArray(o.postos) ? [...new Set(o.postos.filter(ehItem))] : [];
  const missoes: Quartinho["missoes"] = {};
  if (o.missoes && typeof o.missoes === "object")
    for (const m of MISSOES) {
      const d = (o.missoes as Record<string, unknown>)[m.id];
      if (ehDia(d)) missoes[m.id] = d;
    }
  const memorias: Memoria[] = [];
  if (Array.isArray(o.memorias))
    for (const m of o.memorias) {
      const x = m as { dia?: unknown; postos?: unknown };
      if (ehDia(x?.dia) && Array.isArray(x.postos))
        memorias.push({ dia: x.dia, postos: [...new Set(x.postos.filter(ehItem))] });
    }
  const ar = typeof o.ar === "string" && o.ar in AR_DO_QUARTO ? (o.ar as IdDoAr) : null;
  const ajustes: Ajustes = {};
  if (o.ajustes && typeof o.ajustes === "object")
    for (const [id, a] of Object.entries(o.ajustes as Record<string, unknown>)) {
      const certo = ehItem(id) ? lerAjuste(ITEM_POR_ID[id], a) : null;
      if (certo) ajustes[id as IdDoItem] = certo;
    }
  const lugares: Lugares = {};
  if (o.lugares && typeof o.lugares === "object")
    for (const [id, p] of Object.entries(o.lugares as Record<string, unknown>)) {
      const pos = p as { x?: unknown; base?: unknown };
      if (
        ehItem(id) &&
        typeof pos?.x === "number" &&
        typeof pos.base === "number" &&
        Number.isFinite(pos.x) &&
        Number.isFinite(pos.base)
      ) {
        const certo = limitarLugar(ITEM_POR_ID[id], pos.x, pos.base, undefined, ajustes[id]);
        if (certo) lugares[id] = certo;
      }
    }
  const acabamentos: Acabamentos = {};
  if (o.acabamentos && typeof o.acabamentos === "object")
    for (const a of ACABAMENTOS)
      if ((o.acabamentos as Record<string, unknown>)[a.id] === "b") acabamentos[a.id] = "b";
  return {
    v: 1,
    postos: o.boasVindas === true ? postos : darBoasVindas(postos, memorias),
    missoes,
    memorias: memorias.slice(-MAXIMO_DE_MEMORIAS),
    boasVindas: true,
    ...(ar ? { ar } : {}),
    ...(Object.keys(acabamentos).length ? { acabamentos } : {}),
    ...(Object.keys(lugares).length ? { lugares } : {}),
    ...(Object.keys(ajustes).length ? { ajustes } : {}),
    /* Só o que se compra pode ser meta. */
    ...(ehItem(o.meta) && ITEM_POR_ID[o.meta].lojinha ? { meta: o.meta } : {}),
  };
}

/**
 * Os raros que a bandeja mostra neste cômodo: os que ela tem e os que o banco
 * vende hoje. Sem as linhas no banco, nenhum (e a aba não aparece).
 */
export const rarosAVista = (comodo: Comodo, vitrine: VitrineDoQuarto): ItemDoQuarto[] =>
  itensDoComodo(comodo).filter(
    (i) =>
      ehRaro(i) &&
      !!i.lojinha &&
      (vitrine.posse?.has(i.lojinha) || !!vitrine.porFase?.has(i.lojinha)),
  );

/** Escolhe a meta (ou desiste dela, com `null`). */
export function comMeta(q: Quartinho, id: IdDoItem | null): Quartinho {
  const { meta: _, ...resto } = q;
  return id && ITEM_POR_ID[id].lojinha ? { ...resto, meta: id } : resto;
}

/**
 * A meta dela para mostrar: o item e o preço de hoje. `null` sem meta, se ela
 * já o tem, ou se ele não está à venda agora (nunca uma meta sem saída).
 */
export function metaDela(
  q: Pick<Quartinho, "meta">,
  vitrine: VitrineDoQuarto,
): { item: ItemDoQuarto; preco: number } | null {
  const item = q.meta ? ITEM_POR_ID[q.meta] : null;
  if (!item?.lojinha || vitrine.posse?.has(item.lojinha)) return null;
  const v = vendaNoQuarto(item.lojinha, vitrine.porFase, vitrine.semana);
  return v.tipo === "comprar" ? { item, preco: v.preco } : null;
}

/** Guarda o quarto de hoje nas memórias (uma por dia: a de hoje é trocada). */
export function guardarMemoria(q: Quartinho, hoje: string): Quartinho {
  const outras = q.memorias.filter((m) => m.dia !== hoje);
  const memorias = [...outras, { dia: hoje, postos: [...q.postos] }].slice(-MAXIMO_DE_MEMORIAS);
  return { ...q, memorias };
}

export type Situacao =
  | { tipo: "livre" }
  /** À venda AGORA: o preço que vale (o do banco, se é da loja por fase). */
  | { tipo: "comprar"; preco: number; lojinha: string; daFase: boolean }
  /** Ainda não abriu na lojinha: a fase dela não chegou (ou o banco não diz). */
  | { tipo: "em-breve"; lojinha: string; quando: string }
  | { tipo: "missao"; missao: Missao };

/**
 * A LOJINHA COMO ELA É PARA ELA: a posse (os ids que o servidor devolve), a
 * loja por fase lida do banco (`~/lib/jornada/loja-por-fase`) e a semana dela
 * na régua da loja (`semanaDaLoja`). `porFase: null` = o banco ainda sem a
 * tabela, ou a leitura falhou.
 */
export type VitrineDoQuarto = {
  posse: ReadonlySet<string> | null;
  porFase: ReadonlyMap<string, ItemPorFase> | null;
  semana: number;
};

/**
 * Como o item da lojinha se vende no quarto: pela MESMA regra da vitrine
 * (`situacaoNaLoja`, em `~/lib/jornada/enfeites`). O que não é Premium está à
 * venda pelo preço do catálogo; o Premium só pela loja por fase, quando a fase
 * dela chega, e pelo preço do banco. Sem a tabela, o Premium não se vende (o
 * servidor do site recusa todo Premium).
 *
 * ⚠️ 24/11/2026: a primeira versão mostrava o preço do catálogo em todo item e
 * mandava ela à lojinha, onde o berço (3º trimestre) nem aparecia.
 */
export function vendaNoQuarto(
  lojinha: string,
  porFase: ReadonlyMap<string, ItemPorFase> | null,
  semana: number,
): Extract<Situacao, { tipo: "comprar" | "em-breve" }> {
  const i = CANTINHO_BY_ID[lojinha];
  const raro = raroDaLoja(lojinha);
  if (!raro && (!i || i.aposentado)) return { tipo: "em-breve", lojinha, quando: "Em breve" };
  if (i && !i.premium) return { tipo: "comprar", preco: i.price, lojinha, daFase: false };
  /* O raro e o Premium se vendem só pela tabela do banco, pelo preço dela. */
  const f = porFase?.get(lojinha);
  if (!f) return { tipo: "em-breve", lojinha, quando: "Em breve" };
  if (f.semana <= semana) return { tipo: "comprar", preco: f.preco, lojinha, daFase: true };
  return { tipo: "em-breve", lojinha, quando: quandoAbre(f.semana) };
}

/**
 * Se ela pode pôr o item: os presentes de saída sempre; o da missão depois de
 * cumpri-la; o da lojinha se ela o tem. O que ela não tem se compra ali mesmo,
 * no quarto, quando já está à venda (`vendaNoQuarto`).
 */
export function situacaoDoItem(
  item: ItemDoQuarto,
  q: Quartinho,
  vitrine: VitrineDoQuarto,
): Situacao {
  if (item.lojinha) {
    if (vitrine.posse?.has(item.lojinha)) return { tipo: "livre" };
    return vendaNoQuarto(item.lojinha, vitrine.porFase, vitrine.semana);
  }
  if (item.missao && !q.missoes[item.missao]) {
    return { tipo: "missao", missao: MISSOES.find((m) => m.id === item.missao)! };
  }
  return { tipo: "livre" };
}

/**
 * Se o item da lojinha se vende no app ALGUM dia (agora ou numa fase que vem).
 * O Premium que não está na loja por fase nunca se vende: mostrá-lo como "Em
 * breve" seria prometer o que não vem.
 */
export function vendeAlgumDia(
  lojinha: string,
  porFase: ReadonlyMap<string, ItemPorFase> | null,
): boolean {
  if (raroDaLoja(lojinha)) return !!porFase?.has(lojinha);
  const i = CANTINHO_BY_ID[lojinha];
  if (!i || i.aposentado) return false;
  return !i.premium || !!porFase?.has(lojinha);
}

/** O ar do quarto se vende como o item: o da lojinha, pela mesma regra da vitrine. */
export function situacaoDoAr(a: IdDoAr, vitrine: VitrineDoQuarto): Situacao {
  const lojinha = AR_DO_QUARTO[a].lojinha;
  /* Os de 17/12/2026 são presentes da Bolha: a lojinha não os tem. */
  if (!lojinha || vitrine.posse?.has(lojinha)) return { tipo: "livre" };
  return vendaNoQuarto(lojinha, vitrine.porFase, vitrine.semana);
}

/** Liga um ar (desligando o outro), ou desliga o que está ligado. */
export function alternarAr(q: Quartinho, a: IdDoAr): Quartinho {
  return { ...q, ar: q.ar === a ? null : a };
}

/** O que a Bolha diz do item que ainda não abriu (cabe nas duas linhas do balão). */
export function falaDoEmBreve(quando: string): string {
  return quando === "Em breve"
    ? "Esse chega em breve na lojinha."
    : `Abre ${quando.charAt(0).toLowerCase()}${quando.slice(1)}. Junte sementinhas!`;
}

/**
 * A conta da compra, antes de ela confirmar: quanto fica, ou quanto falta.
 * Saldo desconhecido (`null`) não tranca: quem decide é o servidor.
 */
export function contaDaCompra(
  preco: number,
  saldo: number | null,
): { pode: true; fica: number | null } | { pode: false; faltam: number } {
  if (saldo == null) return { pode: true, fica: null };
  return saldo >= preco
    ? { pode: true, fica: saldo - preco }
    : { pode: false, faltam: preco - saldo };
}

/** Põe ou tira um item (tirar é sempre possível; pôr só o que está livre). */
/**
 * O que só fica em cima de outro item: o móbile no berço, o projetor de
 * estrelas na cômoda. Sem o apoio, ele não entra; tirado o apoio, sai junto.
 */
export const PRECISA_DE: Readonly<Partial<Record<IdDoItem, IdDoItem>>> = {
  mobile: "berco",
  projetor: "comoda",
  "abajur-cogumelo": "comoda",
  velinhas: "comoda",
  carrossel: "comoda",
  matrioskas: "comoda",
  corujinha: "comoda",
  "caixinha-de-musica": "comoda",
  "vaga-lumes": "comoda",
};

/**
 * Se o item saiu da vaga dele (ela o levou para longe): a vaga fica livre, e o
 * outro modelo entra SEM tirá-lo — o ursinho na poltrona e o elefante no
 * tapete (15/12/2026).
 */
export function desocupouAVaga(id: IdDoItem, lugares: Lugares | undefined): boolean {
  const p = lugares?.[id];
  const l = ITEM_POR_ID[id].lugar;
  return !!p && (Math.abs(p.x - l.x) > 0.07 || Math.abs(p.base - l.base) > 0.035);
}

export function alternar(q: Quartinho, id: IdDoItem): Quartinho {
  const tem = q.postos.includes(id);
  let postos = tem ? q.postos.filter((p) => p !== id) : [...q.postos, id];
  /* Pôr um modelo tira o outro da mesma vaga (e o que dependia dele). */
  if (!tem) {
    const vaga = ITEM_POR_ID[id].vaga;
    const saem = vaga
      ? postos.filter(
          (p) => p !== id && ITEM_POR_ID[p].vaga === vaga && !desocupouAVaga(p, q.lugares),
        )
      : [];
    if (saem.length && faltaOApoio({ ...q, postos: postos.filter((p) => !saem.includes(p)) }, id))
      return q;
    postos = postos.filter(
      (p) => !saem.includes(p) && (!!q.lugares?.[p] || !saem.includes(PRECISA_DE[p]!)),
    );
  }
  /* Sem o apoio, o que fica em cima dele não tem onde ficar: sai junto. O que
     ela já tirou de cima (tem lugar próprio) fica onde ela pôs. */
  if (tem) postos = postos.filter((p) => PRECISA_DE[p] !== id || !!q.lugares?.[p]);
  if (!tem && faltaOApoio(q, id)) return q;
  return { ...q, postos };
}

/** O apoio que falta para o item entrar (o berço do móbile, a cômoda do projetor). */
export function faltaOApoio(q: Quartinho, id: IdDoItem): IdDoItem | null {
  const apoio = PRECISA_DE[id];
  return apoio && !q.postos.includes(apoio) ? apoio : null;
}

export const faltaOBerco = (q: Quartinho, id: IdDoItem) => faltaOApoio(q, id) === "berco";

/** Quantos grupos da missão já estão no quarto, de quantos. */
export function progressoDaMissao(m: Missao, q: Quartinho): { feitos: number; total: number } {
  const feitos = m.precisa.filter((grupo) => grupo.some((i) => q.postos.includes(i))).length;
  return { feitos, total: m.precisa.length };
}

export type MissaoDoDia =
  | { estado: "aberta"; missao: Missao; feitos: number; total: number }
  | { estado: "cumprida-hoje"; missao: Missao }
  /** Todas cumpridas, ou as que faltam pedem o que ainda não abriu na lojinha. */
  | { estado: "nenhuma" };

/**
 * O que falta para ela cumprir a missão: `tem`, com o que já é dela; `compra`,
 * com algo à venda hoje; `nao-da`, porque um item ainda não abriu.
 */
export function alcanceDaMissao(
  m: Missao,
  q: Quartinho,
  vitrine: VitrineDoQuarto,
): "tem" | "compra" | "nao-da" {
  let compra = false;
  for (const grupo of m.precisa) {
    const s = grupo.map((id) =>
      q.postos.includes(id) ? "livre" : situacaoDoItem(ITEM_POR_ID[id], q, vitrine).tipo,
    );
    if (s.includes("livre")) continue;
    if (!s.includes("comprar")) return "nao-da";
    compra = true;
  }
  return compra ? "compra" : "tem";
}

/**
 * O que a missão pede, um item por grupo, para o cartão mostrar (15/12/2026:
 * "1 de 2" não dizia o que faltava): o que já está posto; senão, o primeiro do
 * grupo que ela pode pôr; senão, o que pode comprar.
 */
export function pecasDaMissao(
  m: Missao,
  q: Quartinho,
  vitrine: VitrineDoQuarto,
): readonly { id: IdDoItem; posto: boolean }[] {
  return m.precisa.map((grupo) => {
    const posto = grupo.find((id) => q.postos.includes(id));
    if (posto) return { id: posto, posto: true };
    const de = (tipo: string) =>
      grupo.find((id) => situacaoDoItem(ITEM_POR_ID[id], q, vitrine).tipo === tipo);
    return { id: de("livre") ?? de("comprar") ?? grupo[0]!, posto: false };
  });
}

/**
 * A missão de hoje. Uma por dia — cumprida a de hoje, a próxima espera amanhã.
 *
 * Vem primeiro a que ela cumpre com o que já tem, na ordem; depois, a que
 * pede uma compra. 15/12/2026: era sempre a primeira que faltava, e as missões
 * PARAVAM na quinta (o berço só abre na 28ª semana): quem estava na 12ª
 * ficava dezesseis semanas com a mesma missão na tela. Sem a `vitrine`
 * (a lojinha ainda não chegou), vale a primeira que falta.
 */
export function missaoDoDia(
  q: Quartinho,
  hoje: string,
  vitrine?: VitrineDoQuarto | null,
): MissaoDoDia {
  const deHoje = MISSOES.find((m) => q.missoes[m.id] === hoje);
  if (deHoje) return { estado: "cumprida-hoje", missao: deHoje };
  const faltam = MISSOES.filter((m) => !q.missoes[m.id]);
  const alcance = (a: "tem" | "compra") =>
    vitrine ? faltam.find((m) => alcanceDaMissao(m, q, vitrine) === a) : faltam[0];
  const proxima = alcance("tem") ?? alcance("compra");
  if (!proxima) return { estado: "nenhuma" };
  return { estado: "aberta", missao: proxima, ...progressoDaMissao(proxima, q) };
}

/** Com menos itens que isto, o cômodo ainda parece vazio, e a Bolha sugere um. */
export const COMODO_VAZIO_ATE = 5;

/**
 * O PRÓXIMO ITEM (16/12/2026): com o cômodo ainda vazio, a Bolha sugere uma
 * coisa que JÁ É DELA (nunca uma compra): primeiro o que a missão de hoje pede
 * naquele cômodo; senão, o primeiro do catálogo. Não sugere o que tiraria um
 * modelo já posto, nem o que precisa de um móvel que não está lá.
 */
export function itemSugerido(
  q: Quartinho,
  comodo: Comodo,
  hoje: string,
  vitrine: VitrineDoQuarto,
): ItemDoQuarto | null {
  const postos = q.postos.map((id) => ITEM_POR_ID[id]);
  if (postos.filter((i) => i.comodo === comodo).length >= COMODO_VAZIO_ATE) return null;
  const vagas = new Set(postos.map((i) => i.vaga).filter(Boolean));
  const serve = (i: ItemDoQuarto) =>
    i.comodo === comodo &&
    !q.postos.includes(i.id) &&
    !(i.vaga && vagas.has(i.vaga)) &&
    !faltaOApoio(q, i.id) &&
    situacaoDoItem(i, q, vitrine).tipo === "livre";
  const d = missaoDoDia(q, hoje, vitrine);
  const daMissao =
    d.estado === "aberta" ? pecasDaMissao(d.missao, q, vitrine).map((p) => ITEM_POR_ID[p.id]) : [];
  return daMissao.find(serve) ?? itensDoComodo(comodo).find(serve) ?? null;
}

/**
 * Depois de uma mudança: se a missão aberta ficou completa, ela é cumprida
 * hoje. Devolve o quarto novo e a missão cumprida (para a festa), ou nada.
 */
export function cumprirSePronta(
  q: Quartinho,
  hoje: string,
  vitrine?: VitrineDoQuarto | null,
): { quarto: Quartinho; cumprida: Missao | null } {
  const d = missaoDoDia(q, hoje, vitrine);
  if (d.estado !== "aberta" || d.feitos < d.total) return { quarto: q, cumprida: null };
  return { quarto: { ...q, missoes: { ...q.missoes, [d.missao.id]: hoje } }, cumprida: d.missao };
}

/** O presente que uma missão libera (o item que tem `missao` igual a ela). */
export const presenteDaMissao = (m: Missao): ItemDoQuarto | undefined =>
  ITENS.find((i) => i.missao === m.id);

/**
 * Onde o item se apoia: decide a SOMBRA dele (a profundidade do quarto). No
 * chão, a sombra de contato embaixo; na parede, a sombra projetada atrás; o
 * tapete é o próprio chão, e o que fica sobre um móvel não projeta no chão.
 */
export type Apoio = "chao" | "parede" | "tapete" | "movel" | "teto";
export const APOIO: Readonly<Record<IdDoItem, Apoio>> = {
  berco: "chao",
  poltrona: "chao",
  comoda: "chao",
  luminaria: "chao",
  planta: "chao",
  cesto: "chao",
  ursinho: "chao",
  cavalinho: "chao",
  argolas: "chao",
  cubos: "chao",
  prateleira: "parede",
  "quadro-urso": "parede",
  "quadro-lua": "parede",
  tapete: "tapete",
  mobile: "movel",
  coelhinho: "movel",
  /* A cozinha: o que fica na bancada, no peitoril e no fogão está "no móvel". */
  "planta-grande": "chao",
  potes: "parede",
  "planta-pendurada": "parede",
  relogio: "parede",
  "tapete-xadrez": "tapete",
  hortela: "movel",
  suculenta: "movel",
  cactinho: "movel",
  trevo: "movel",
  cafeteira: "movel",
  tulipas: "movel",
  margaridas: "movel",
  girassol: "movel",
  colheres: "movel",
  panela: "movel",
  bule: "movel",
  /* As luzes: o varal, o neon e o pisca-pisca na parede; o projetor na
     cômoda, a fita embaixo do tampo; os pendentes no teto (sem sombra). */
  moises: "chao",
  elefante: "chao",
  "banheira-classica": "chao",
  banheirinha: "chao",
  trocador: "chao",
  toalheiro: "chao",
  espelho: "parede",
  arandela: "parede",
  "tapete-nuvem": "tapete",
  "tapete-listrado": "tapete",
  patinho: "chao",
  polvinho: "chao",
  "abajur-cogumelo": "movel",
  /* O primeiro lote da lojinha (04/12/2026). */
  cerejeira: "chao",
  pufe: "chao",
  lampiao: "chao",
  velinhas: "movel",
  livrinhos: "chao",
  joaninha: "chao",
  tartaruga: "chao",
  abelhinha: "chao",
  passarinhos: "parede",
  nuvem: "parede",
  varal: "parede",
  "neon-lua": "parede",
  projetor: "movel",
  "pisca-pisca": "parede",
  "fita-led": "movel",
  pendentes: "teto",
  /* O segundo lote (15/12/2026). */
  "guarda-roupa": "chao",
  estante: "chao",
  "tapete-arco-iris": "tapete",
  gatinho: "chao",
  raposinha: "chao",
  carrossel: "movel",
  cadeirao: "chao",
  mesinha: "chao",
  fruteira: "movel",
  "cesto-de-roupas": "chao",
  roupao: "parede",
  samambaia: "chao",
  /* O terceiro lote (15/12/2026). */
  "cesta-de-trico": "chao",
  matrioskas: "movel",
  corujinha: "movel",
  cogumelos: "chao",
  "lua-de-parede": "parede",
  "quadro-sol": "parede",
  pipa: "parede",
  balaozinho: "parede",
  "estrela-cadente": "parede",
  "estrelas-de-parede": "parede",
  "arco-iris": "chao",
  caracol: "chao",
  lagartinha: "chao",
  esquilinho: "chao",
  ourico: "chao",
  ovelhinha: "chao",
  "caixinha-de-musica": "movel",
  "vaga-lumes": "movel",
  radinho: "movel",
  cuco: "parede",
  bonsai: "movel",
  palmeirinha: "chao",
  caranguejinho: "chao",
  sapinho: "chao",
  cisne: "chao",
  golfinho: "chao",
  peixinho: "chao",
  foquinha: "chao",
  roseira: "chao",
  "flores-da-janela": "parede",
  galochas: "chao",
  "cordao-de-luzes": "parede",
  /* O quarto lote (17/12/2026). */
  "teto-nuvem": "teto",
  "teto-lanternas": "teto",
  "teto-palha": "teto",
  "teto-lustre": "teto",
  "teto-bolhas": "teto",
  "teto-agua-viva": "teto",
  "teto-sino": "teto",
  "teto-xicaras": "teto",
  "casinha-de-luz": "chao",
  "girafa-de-luz": "chao",
  "velas-do-banho": "chao",
  bau: "chao",
  cabideiro: "chao",
  "mesa-do-cha": "chao",
  "armario-do-banho": "chao",
  banquinho: "chao",
  cristaleira: "chao",
  "carrinho-de-cha": "chao",
  "abajur-morango": "movel",
  "tapete-lua": "tapete",
  "tapete-margarida": "tapete",
  cabaninha: "chao",
  trenzinho: "chao",
  "casa-de-bonecas": "chao",
  "balanco-da-lua": "teto",
  "dossel-de-estrelas": "chao",
  "roda-gigante": "chao",
  "floresta-encantada": "parede",
  aquario: "chao",
  "banheira-concha": "chao",
  vitrola: "chao",
  "carrinho-de-pipoca": "chao",
};

/** Quantos raros o dado põe de uma vez (o mural não conta). */
export const RAROS_AO_ACASO = 2;

/**
 * "Decorar aleatoriamente" (o botão do dado, dos mockups): sorteia entre o
 * que ela PODE pôr (`livres`), sempre com pelo menos três itens, e o móbile
 * só entra com o berço. `sorteio` devolve um número em [0, 1). Só mexe no
 * cômodo que está na tela: o outro fica como ela deixou.
 */
export function decorarAoAcaso(
  q: Quartinho,
  livres: readonly IdDoItem[],
  sorteio: () => number,
  comodo: Comodo = "quarto",
): Quartinho {
  const daqui = livres.filter((id) => ITEM_POR_ID[id].comodo === comodo);
  let escolhidos = daqui.filter(() => sorteio() < 0.7);
  if (escolhidos.length < Math.min(3, daqui.length)) escolhidos = [...daqui];
  /* Um modelo por vaga (o primeiro sorteado fica). */
  const vagas = new Set<string>();
  escolhidos = escolhidos.filter((p) => {
    const vaga = ITEM_POR_ID[p].vaga;
    if (!vaga) return true;
    if (vagas.has(vaga)) return false;
    vagas.add(vaga);
    return true;
  });
  escolhidos = escolhidos.filter((p) => {
    const apoio = PRECISA_DE[p];
    return !apoio || escolhidos.includes(apoio);
  });
  /* Os raros são grandes, e quase todos do chão: juntos, um cobriria o outro. */
  let raros = 0;
  escolhidos = escolhidos.filter((p) => {
    const i = ITEM_POR_ID[p];
    return !ehRaro(i) || i.mural || ++raros <= RAROS_AO_ACASO;
  });
  const doOutro = q.postos.filter((id) => ITEM_POR_ID[id].comodo !== comodo);
  return { ...q, postos: [...doOutro, ...escolhidos] };
}

/**
 * COLAR OS ITENS (15/12/2026, o dono: "ter mais essa mobilidade e aumentar o
 * tamanho do item [...] colocar atrás, enfim [...] como se a gente estivesse
 * realmente colando os itens"). Desde 27/11 ela movia, mas preso às regras do
 * cômodo: o do chão só no chão, o da parede só na parede do fundo, o da
 * cômoda nem se mexia. Agora todo item vai aonde ela quiser, inteiro dentro
 * da tela, e ela muda o tamanho, gira, vira e põe na frente ou atrás
 * (`Ajuste`). O que continua sozinho, porque ajuda:
 * - o que não é de parede cresce ao vir para a frente do chão (a perspectiva,
 *   amaciada: `escalaNaProfundidade`); do rodapé para cima, não encolhe mais;
 * - o que está EM CIMA de um móvel (o móbile, o abajur) vai junto com ele até
 *   ela o tirar dali;
 * - quem está mais à frente no chão é desenhado na frente, até ela escolher a
 *   ordem.
 * Ficam no lugar só as luzes que são do cômodo: a fita embaixo do tampo
 * (parada) e o que pende do teto (só de lado; aumentando, cresce para baixo).
 */
type Geometria = {
  /** Onde o chão encontra a parede do fundo. */
  fundo: number;
  /** Onde as linhas do chão se encontram (a perspectiva). */
  horizonte: number;
};
export const GEOMETRIA: Readonly<Record<Comodo, Geometria>> = {
  quarto: {
    fundo: 0.545,
    horizonte: 0.475,
  },
  banho: {
    fundo: 0.632,
    horizonte: 0.464,
  },
  cozinha: {
    fundo: 0.6,
    horizonte: 0.42,
  },
};

/** O que fica em cima de outro item: vai junto com ele. */
export const EM_CIMA_DE: Readonly<Partial<Record<IdDoItem, IdDoItem>>> = {
  mobile: "berco",
  coelhinho: "comoda",
  projetor: "comoda",
  "abajur-cogumelo": "comoda",
  velinhas: "comoda",
  carrossel: "comoda",
  matrioskas: "comoda",
  corujinha: "comoda",
  "caixinha-de-musica": "comoda",
  "vaga-lumes": "comoda",
};

/** A altura de um item, em frações da pintura (que tem 1536 × 2752). */
const LARGURA_POR_ALTURA = 1536 / 2752;
const alturaDe = (item: ItemDoQuarto, largura = item.lugar.largura) =>
  largura * item.proporcao * (item.lugar.achatar ?? 1) * LARGURA_POR_ALTURA;

/** O móvel em que o item está AGORA: só enquanto ela não o tirou de cima dele. */
export const emCimaDe = (id: IdDoItem, lugares: Lugares | undefined): IdDoItem | null =>
  lugares?.[id] ? null : (EM_CIMA_DE[id] ?? null);

/**
 * Quanto um item do chão cresce (ou encolhe) indo de `de` para `para`: a
 * perspectiva da pintura, amaciada (a 60%) e entre 0,65 e 1,5 — os itens
 * foram desenhados a olho, e a perspectiva inteira os deixaria minúsculos ao
 * fundo.
 */
export function escalaNaProfundidade(comodo: Comodo, de: number, para: number): number {
  const h = GEOMETRIA[comodo].horizonte;
  const r = (para - h) / Math.max(0.01, de - h);
  return Math.max(0.65, Math.min(1.5, 1 + 0.6 * (r - 1)));
}

/** A fita de LED é da bancada pintada, e o mural é a própria parede: não saem dali. */
export const podeMover = (item: ItemDoQuarto): boolean => item.id !== "fita-led" && !item.mural;
/** O que pende do teto e o projetor (a luz dele é o céu inteiro) não giram nem viram. */
export const podeGirar = (item: ItemDoQuarto): boolean =>
  podeMover(item) && !pendeDoTeto(item) && item.id !== "projetor";

/**
 * Onde cada luz desenhada por código aparece (frações da pintura, no lugar de
 * sempre): o desenho, e não a caixa quadrada da miniatura. É onde o dedo a
 * acerta e a moldura de quem está sendo arrumado.
 */
export const TOQUE_DA_LUZ: Partial<Record<IdDoItem, readonly [number, number, number, number]>> = {
  varal: [0.26, 0.265, 0.79, 0.33],
  "neon-lua": [0.825, 0.305, 0.9, 0.405],
  projetor: [0.633, 0.443, 0.677, 0.484],
  "pisca-pisca": [0.33, 0.328, 0.67, 0.372],
  "fita-led": [0.12, 0.505, 0.7, 0.53],
  pendentes: [0.385, 0.17, 0.615, 0.27],
};

/** Um retângulo na pintura: [esquerda, alto, direita, pé], em frações. */
export type CaixaNaPintura = readonly [number, number, number, number];
/** A caixa do item NO LUGAR em que ele está (sem o giro). */
export function caixaNaPintura(item: ItemDoQuarto): CaixaNaPintura {
  const { x, base, largura } = item.lugar;
  const t = item.desenhado ? TOQUE_DA_LUZ[item.id] : undefined;
  if (t) {
    const f = ITEM_POR_ID[item.id].lugar;
    const s = largura / f.largura;
    return [
      x + (t[0] - f.x) * s,
      base + (t[1] - f.base) * s,
      x + (t[2] - f.x) * s,
      base + (t[3] - f.base) * s,
    ];
  }
  return [x - largura / 2, base - alturaDe(item, largura), x + largura / 2, base];
}

const entre = (v: number, a: number, b: number) =>
  a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
const arredondar = (v: number) => Math.round(v * 10000) / 10000;

/**
 * A BOLHA MORA NA CASA (16/12/2026): em que lado da frente do cômodo ela se
 * senta. Ela vai para o mais vazio, e, se os dois estão tomados, não fica na
 * frente do que a mãe arrumou: volta a falar do alto da tela. Pisar num tapete
 * não conta. `lados` são as duas caixas, em frações da pintura.
 */
export type LadoDaBolha = "esquerda" | "direita";
/** Quanto da Bolha pode ficar na frente de um item (a fração da caixa dela). */
export const COBERTO_PELA_BOLHA = 0.4;

export function ladoDaBolha(
  q: Quartinho,
  comodo: Comodo,
  lados: Readonly<Record<LadoDaBolha, CaixaNaPintura>>,
): LadoDaBolha | null {
  const caixas = q.postos
    .map((id) => ITEM_POR_ID[id])
    .filter((i) => i.comodo === comodo && APOIO[i.id] !== "tapete" && !i.mural)
    .map((i) => caixaNaPintura({ ...i, lugar: lugarNoQuarto(i, q.lugares, q.ajustes) }));
  const coberto = ([x0, y0, x1, y1]: CaixaNaPintura) =>
    caixas.reduce((soma, c) => {
      const l = Math.max(0, Math.min(x1, c[2]) - Math.max(x0, c[0]));
      const a = Math.max(0, Math.min(y1, c[3]) - Math.max(y0, c[1]));
      return soma + (l * a) / ((x1 - x0) * (y1 - y0));
    }, 0);
  const [esquerda, direita] = [coberto(lados.esquerda), coberto(lados.direita)];
  if (Math.min(esquerda, direita) > COBERTO_PELA_BOLHA) return null;
  /* Empate (o cômodo vazio): a esquerda, e a fala se abre para a direita. */
  return direita < esquerda - 0.02 ? "direita" : "esquerda";
}

/** O chão que aparece acima dos botões, com a bandeja aberta. */
export const FRENTE_DO_CHAO = 0.7;
/** O mais à frente que um item chega: a tela limpa, até a barra de abas. */
export const FRENTE_LIVRE = 0.88;
/** O alto da tela em que um item ainda se vê (acima, a fala da Bolha o cobre). */
const ALTO_LIVRE = 0.04;

/** Quanto ela pode encolher e ampliar (o tamanho de sempre é 1). */
export const ESCALA = { min: 0.4, max: 2.5, passo: 1.15 } as const;
/** Quantos graus o botão de girar anda. */
export const PASSO_DO_GIRO = 15;

/** O tamanho que cabe: nada passa da largura da tela (o tapete já é metade dela). */
export const limitarEscala = (item: ItemDoQuarto, escala: number): number =>
  arredondar(entre(escala, ESCALA.min, Math.min(ESCALA.max, 0.83 / item.lugar.largura)));

/** O giro em graus inteiros, de -180 a 180; perto do reto, endireita. */
export function limitarGiro(giro: number): number {
  const g = ((((Math.round(giro) + 180) % 360) + 360) % 360) - 180;
  return Math.abs(g) <= 3 ? 0 : g;
}

function lerAjuste(item: ItemDoQuarto, v: unknown): Ajuste | null {
  if (!v || typeof v !== "object" || !podeMover(item)) return null;
  const o = v as Record<string, unknown>;
  const n = (k: string) =>
    typeof o[k] === "number" && Number.isFinite(o[k]) ? (o[k] as number) : undefined;
  return limparAjuste(item, {
    escala: n("escala"),
    giro: n("giro"),
    espelho: o.espelho === true ? true : undefined,
    ordem: n("ordem"),
  });
}

/** Guarda só o que difere do de sempre (`null`: não sobrou nada). */
function limparAjuste(item: ItemDoQuarto, a: Ajuste): Ajuste | null {
  const r: Ajuste = {};
  const escala = limitarEscala(item, a.escala ?? 1);
  if (Math.abs(escala - 1) > 0.01) r.escala = escala;
  if (podeGirar(item)) {
    const giro = limitarGiro(a.giro ?? 0);
    if (giro) r.giro = giro;
    if (a.espelho) r.espelho = true;
  }
  if (a.ordem != null) r.ordem = a.ordem;
  return Object.keys(r).length ? r : null;
}

/** A largura do item com o pé em `base`: a profundidade vezes o tamanho que ela deu. */
export function larguraEm(item: ItemDoQuarto, base: number, escala = 1): number {
  const g = GEOMETRIA[item.comodo];
  const s =
    APOIO[item.id] === "parede" || APOIO[item.id] === "teto" || item.desenhado
      ? 1
      : escalaNaProfundidade(
          item.comodo,
          Math.max(g.fundo, item.lugar.base),
          Math.max(g.fundo, base),
        );
  return item.lugar.largura * s * escala;
}

/** O pé do que pende do teto: o alto dele não sai do teto, e ele cresce para baixo. */
const baseDoTeto = (item: ItemDoQuarto, escala = 1): number =>
  item.desenhado
    ? item.lugar.base
    : item.lugar.base + alturaDe(item, item.lugar.largura * escala) - alturaDe(item);

/**
 * O lugar que cabe, mais perto de onde ela soltou (ou `null`, se o item não se
 * move): inteiro dentro da parte da pintura que a tela mostra (02/12/2026, "eles
 * fogem um pouco da imagem"). `frente` é até onde o pé pode vir sem sumir
 * atrás dos botões (a tela mede); o tapete, que é chato, vai sempre até
 * `FRENTE_DO_CHAO`.
 */
export function limitarLugar(
  item: ItemDoQuarto,
  x: number,
  base: number,
  frente: number = FRENTE_LIVRE,
  ajuste?: Ajuste,
): Posicao | null {
  if (!podeMover(item)) return null;
  const caixa = (b: number) =>
    caixaNaPintura({
      ...item,
      lugar: { ...item.lugar, x, base: b, largura: larguraEm(item, b, ajuste?.escala) },
    });
  const ate = Math.min(
    FRENTE_LIVRE,
    APOIO[item.id] === "tapete" ? Math.max(FRENTE_DO_CHAO, frente) : frente,
  );
  let b = baseDoTeto(item, ajuste?.escala);
  /* O que pende do teto só anda de lado. */
  if (!pendeDoTeto(item)) {
    const [, alto, , pe] = caixa(base);
    b = entre(base, ALTO_LIVRE + (base - alto), ate - (pe - base));
  }
  const [esq, , dir] = caixa(b);
  return {
    x: arredondar(entre(x, 0.085 + (x - esq), 0.915 - (dir - x))),
    base: arredondar(b),
  };
}

/** O lugar em que o item está AGORA: o dele, o que ela escolheu, ou o do móvel embaixo dele. */
export function lugarNoQuarto(
  item: ItemDoQuarto,
  lugares: Lugares | undefined,
  ajustes?: Ajustes,
): Lugar {
  const a = ajustes?.[item.id];
  const p = lugares?.[item.id];
  const host = emCimaDe(item.id, lugares);
  let l = item.lugar;
  if (host) {
    const H = ITEM_POR_ID[host];
    const h = lugarNoQuarto(H, lugares, ajustes);
    if (h !== H.lugar) {
      const s = h.largura / H.lugar.largura;
      const lado = h.espelho ? -1 : 1;
      l = {
        ...l,
        x: h.x + (l.x - H.lugar.x) * s * lado,
        base: h.base - (H.lugar.base - l.base) * s,
        largura: l.largura * s,
        ...(h.espelho ? { espelho: true as const } : {}),
      };
      /* O móvel girado leva o que está em cima junto, em volta do MEIO dele. */
      if (h.giro) {
        const t = (h.giro * Math.PI) / 180;
        const P = 1 / LARGURA_POR_ALTURA;
        const meio = (i: ItemDoQuarto, q: Lugar) => q.base - alturaDe(i, q.largura) / 2;
        const dx = l.x - h.x;
        const dy = (meio(item, l) - meio(H, h)) * P;
        const y = meio(H, h) + (dx * Math.sin(t) + dy * Math.cos(t)) / P;
        l = {
          ...l,
          x: h.x + dx * Math.cos(t) - dy * Math.sin(t),
          base: y + alturaDe(item, l.largura) / 2,
          giro: h.giro,
        };
      }
    }
    if (!a) return l;
    l = { ...l, largura: l.largura * (a.escala ?? 1) };
  } else {
    if (!p && !a) return l;
    const base = pendeDoTeto(item) ? baseDoTeto(item, a?.escala) : (p?.base ?? l.base);
    l = { ...l, x: p?.x ?? l.x, base, largura: larguraEm(item, base, a?.escala) };
  }
  if (a?.giro) l = { ...l, giro: limitarGiro((l.giro ?? 0) + a.giro) };
  if (a?.espelho) {
    const { espelho, ...resto } = l;
    l = espelho ? resto : { ...l, espelho: true };
  }
  return l;
}

/** Move um item para perto de (x, base), no que couber (o que não se move fica igual). */
export function moverItem(
  q: Quartinho,
  id: IdDoItem,
  x: number,
  base: number,
  frente?: number,
): Quartinho {
  const p = limitarLugar(ITEM_POR_ID[id], x, base, frente, q.ajustes?.[id]);
  if (!p) return q;
  return { ...q, lugares: { ...q.lugares, [id]: p } };
}

const semChave = <T extends object>(o: T | undefined, k: keyof T): T | undefined => {
  if (!o || !(k in o)) return o;
  const { [k]: _, ...resto } = o;
  return Object.keys(resto).length ? (resto as T) : undefined;
};
/** Troca os mapas, tirando do quarto o que ficou vazio. */
function comMapas(q: Quartinho, lugares?: Lugares, ajustes?: Ajustes): Quartinho {
  const { lugares: _l, ajustes: _a, ...resto } = q;
  return { ...resto, ...(lugares ? { lugares } : {}), ...(ajustes ? { ajustes } : {}) };
}

/**
 * Muda o tamanho, o giro, o lado ou a ordem. O que cresceu e passou da tela
 * volta para dentro (a menos que esteja em cima de um móvel: aí o lugar é o
 * do móvel).
 */
export function ajustarItem(
  q: Quartinho,
  id: IdDoItem,
  muda: Ajuste | ((a: Ajuste) => Ajuste),
  frente?: number,
): Quartinho {
  const item = ITEM_POR_ID[id];
  if (!podeMover(item)) return q;
  const antes = q.ajustes?.[id] ?? {};
  const a = limparAjuste(item, { ...antes, ...(typeof muda === "function" ? muda(antes) : muda) });
  const ajustes = a ? { ...q.ajustes, [id]: a } : semChave(q.ajustes, id);
  const novo = comMapas(q, q.lugares, ajustes);
  if (emCimaDe(id, q.lugares)) return novo;
  let l = lugarNoQuarto(item, novo.lugares, novo.ajustes);
  /* O que está na parede cresce do MEIO (um quadro); o do chão, do pé. */
  if (APOIO[id] === "parede" && !item.desenhado) {
    const era = lugarNoQuarto(item, q.lugares, q.ajustes);
    l = { ...l, base: l.base + (alturaDe(item, l.largura) - alturaDe(item, era.largura)) / 2 };
  }
  const cabe = limitarLugar(item, l.x, l.base, frente, a ?? undefined)!;
  const onde = novo.lugares?.[id] ?? item.lugar;
  const saiu = Math.abs(cabe.x - onde.x) > 0.0002 || Math.abs(cabe.base - onde.base) > 0.0002;
  return saiu ? { ...novo, lugares: { ...novo.lugares, [id]: cabe } } : novo;
}

/** O que o dedo fez com um item, do começo do gesto até agora. */
export type Gesto = { dx: number; dy: number; fator: number; giro: number };

/**
 * UM GESTO no item: andou `dx`, `dy` (frações da pintura), cresceu `fator`
 * vezes e girou `giro` graus. A tela usa a MESMA conta enquanto o dedo anda e
 * quando ele solta: o que ela vê no arrasto é onde o item fica.
 */
export function gestoNoItem(q: Quartinho, id: IdDoItem, g: Gesto, frente?: number): Quartinho {
  let r = q;
  if (Math.abs(g.fator - 1) > 0.001 || Math.abs(g.giro) > 0.1)
    r = ajustarItem(
      r,
      id,
      (a) => ({ ...a, escala: (a.escala ?? 1) * g.fator, giro: (a.giro ?? 0) + g.giro }),
      frente,
    );
  if (g.dx || g.dy) {
    const l = lugarNoQuarto(ITEM_POR_ID[id], r.lugares, r.ajustes);
    r = moverItem(r, id, l.x + g.dx, l.base + g.dy, frente);
  }
  return r;
}

/** Se ela mexeu neste item (o "Original" tem o que desfazer). */
export const foiMexido = (q: Quartinho, id: IdDoItem) => !!q.lugares?.[id] || !!q.ajustes?.[id];

/** Volta o item ao lugar, ao tamanho e à ordem de sempre. */
export function voltarAoOriginal(q: Quartinho, id: IdDoItem): Quartinho {
  /* Sem o móvel embaixo, o lugar de sempre é no ar: fica onde ela pôs. */
  const solto = !!PRECISA_DE[id] && !q.postos.includes(PRECISA_DE[id]!);
  return comMapas(q, solto ? q.lugares : semChave(q.lugares, id), semChave(q.ajustes, id));
}

/**
 * A FILA DE DESENHO: quem tem o número menor fica atrás. Sozinha, é a parede
 * (0), os tapetes (1) e o que está de pé (2), do fundo para a frente; o que
 * está em cima de um móvel vem logo depois dele; e vale a ordem que ela deu.
 */
function chaveDeDesenho(
  id: IdDoItem,
  postos: readonly IdDoItem[],
  lugares?: Lugares,
  ajustes?: Ajustes,
): number {
  const dela = ajustes?.[id]?.ordem;
  if (dela != null) return dela;
  const host = emCimaDe(id, lugares);
  if (host && postos.includes(host)) return chaveDeDesenho(host, postos, lugares, ajustes) + 0.0001;
  const item = ITEM_POR_ID[id];
  if (APOIO[id] === "parede") return item.lugar.camada / 100;
  /* Pende na frente da parede e atrás do que está no chão. */
  if (APOIO[id] === "teto") return 0.5 + item.lugar.camada / 100;
  if (APOIO[id] === "tapete") return 1 + item.lugar.camada / 100;
  return 2 + lugarNoQuarto(item, lugares, ajustes).base;
}

/** O mural posto neste cômodo (a floresta), ou `null`: a pintura de sempre. */
export const muralDe = (postos: readonly IdDoItem[] | undefined, comodo: Comodo): IdDoItem | null =>
  postos?.find((id) => ITEM_POR_ID[id].mural && ITEM_POR_ID[id].comodo === comodo) ?? null;

/**
 * Os itens na ordem de desenho, de trás para a frente, cada um no lugar em que
 * está. O mural não entra: ele é a pintura, e não uma coisa por cima dela.
 */
export function emOrdemDeDesenho(
  postos: readonly IdDoItem[],
  lugares?: Lugares,
  ajustes?: Ajustes,
): ItemDoQuarto[] {
  return postos
    .filter((id) => !ITEM_POR_ID[id].mural)
    .map((id) => {
      const i = ITEM_POR_ID[id];
      const l = lugarNoQuarto(i, lugares, ajustes);
      return {
        item: l === i.lugar ? i : { ...i, lugar: l },
        chave: chaveDeDesenho(id, postos, lugares, ajustes),
      };
    })
    .sort(
      (a, b) =>
        a.chave - b.chave ||
        a.item.lugar.camada - b.item.lugar.camada ||
        a.item.lugar.base - b.item.lugar.base,
    )
    .map((x) => x.item);
}

/**
 * PARA TRÁS e PARA A FRENTE: passa pelo PRÓXIMO item em que ele encosta, e não
 * pelo próximo da fila — cada toque muda alguma coisa que ela vê. Devolve
 * `null` quando não há mais ninguém para passar (o botão apaga).
 */
export function mudarOrdem(q: Quartinho, id: IdDoItem, para: "frente" | "tras"): Quartinho | null {
  const item = ITEM_POR_ID[id];
  if (!podeMover(item) || !q.postos.includes(id)) return null;
  const doComodo = q.postos.filter((p) => ITEM_POR_ID[p].comodo === item.comodo);
  const fila = emOrdemDeDesenho(doComodo, q.lugares, q.ajustes);
  /* O que está em cima dele vai junto: não é quem passar. */
  const outros = fila.filter(
    (i) => i.id !== id && (emCimaDe(i.id, q.lugares) !== id || q.ajustes?.[i.id]?.ordem != null),
  );
  const chave = (i: IdDoItem) => chaveDeDesenho(i, doComodo, q.lugares, q.ajustes);
  const eu = fila.findIndex((i) => i.id === id);
  const [x0, y0, x1, y1] = caixaNaPintura(fila[eu]!);
  const encosta = (i: ItemDoQuarto) => {
    const [a0, b0, a1, b1] = caixaNaPintura(i);
    return a0 < x1 && a1 > x0 && b0 < y1 && b1 > y0;
  };
  const posicao = new Map(fila.map((i, n) => [i.id, n]));
  const alvos = outros.filter((i) =>
    para === "frente" ? posicao.get(i.id)! > eu : posicao.get(i.id)! < eu,
  );
  const alvo = (para === "frente" ? alvos : [...alvos].reverse()).find(encosta);
  if (!alvo) return null;
  /* O número entre o dele e o do seguinte (ou um passo além, na ponta). */
  const n = outros.findIndex((i) => i.id === alvo.id);
  const vizinho = outros[para === "frente" ? n + 1 : n - 1];
  const a = chave(alvo.id);
  const passo = para === "frente" ? 0.5 : -0.5;
  const b = vizinho ? chave(vizinho.id) : a + passo * 2;
  return ajustarItem(q, id, { ordem: a === b ? a + passo * 1e-6 : (a + b) / 2 });
}

/** O item de cima num ponto da pintura (para tocar no que está na frente do escolhido). */
export function itemNoPonto(
  fila: readonly ItemDoQuarto[],
  x: number,
  y: number,
  menos?: IdDoItem,
): IdDoItem | null {
  for (let i = fila.length - 1; i >= 0; i--) {
    const item = fila[i]!;
    if (item.id === menos) continue;
    const [x0, y0, x1, y1] = caixaNaPintura(item);
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return item.id;
  }
  return null;
}

/** Se o item está de pé NO CHÃO agora (a sombra de contato): nem na parede, nem deitado. */
export const pisaNoChao = (item: ItemDoQuarto): boolean =>
  APOIO[item.id] === "chao" &&
  item.lugar.base > GEOMETRIA[item.comodo].fundo - 0.003 &&
  Math.abs(item.lugar.giro ?? 0) <= 20;

/** É noite no quarto (as mesmas horas do céu da noite do app). */
export const ehNoiteNoQuarto = (hora: number) => hora >= 19 || hora < 5;

/** A pintura de cada cômodo, altura ÷ largura (1536 × 2752): a régua das distâncias da luz. */
export const PROPORCAO_DA_PINTURA = 2752 / 1536;

/** A altura do item na pintura, em fração da ALTURA dela (o `lugar` mede a largura). */
const altoNaPintura = (item: ItemDoQuarto) =>
  (item.lugar.largura * item.proporcao * (item.lugar.achatar ?? 1)) / PROPORCAO_DA_PINTURA;

/**
 * De onde sai a luz de um item, em frações da pintura (x da largura, y da
 * altura): o ponto `de` da ficha, dentro da caixa do item NO LUGAR em que ele
 * está (o que ela moveu leva a luz junto).
 */
export function pontoDaLuz(item: ItemDoQuarto): readonly [number, number] | null {
  if (!item.luz) return null;
  const { x, base, largura } = item.lugar;
  const alto = altoNaPintura(item);
  const [fx, fy] = item.luz.de;
  const dx = largura * (item.lugar.espelho ? 0.5 - fx : fx - 0.5);
  const dy = alto * (fy - 0.5);
  const t = ((item.lugar.giro ?? 0) * Math.PI) / 180;
  const P = PROPORCAO_DA_PINTURA;
  return [
    x + dx * Math.cos(t) - dy * P * Math.sin(t),
    base - alto / 2 + (dx * Math.sin(t)) / P + dy * Math.cos(t),
  ];
}

/** Quanto cada luz acesa do teto clareia TODO o cômodo (as duas juntas: o dobro). */
export const LUZ_DO_TETO = 0.32;

/** A cor da luz do teto nos itens: branca, um pouco quente. */
export const TOM_DO_TETO = "#ffe6c4";

/** Até onde uma luz chega (em larguras da pintura): cresce com a potência. */
export const alcanceDaLuz = (potencia: number) => 0.15 + 0.6 * potencia;

export type LuzQueChega = {
  /** De 0 a 1: quanto ele clareia (1 é o que está colado numa lâmpada). */
  forca: number;
  /** A cor da luz que mais chega nele. */
  tom: string;
};

/**
 * A LUZ QUE CHEGA EM CADA ITEM À NOITE (07/12/2026, o dono: "a iluminação de
 * noite ainda não ficou claro e ela não ilumina os objetos em si, eles
 * permanecem escuros"). Antes cada item só escurecia menos pela PRÓPRIA luz:
 * o pufe ao lado do lampião aceso ficava tão escuro quanto o do outro canto.
 *
 * Toda luz acesa do cômodo que ilumina de verdade (das `luzinhas` para cima:
 * o móbile que brilha no escuro não clareia o berço) chega aos itens em
 * volta, mais fraca quanto mais longe — `potencia × (1 − d ÷ alcance)²`, com
 * `d` entre a luz e o item (a meia distância entre a beirada mais perto e o
 * meio dele: o berço encostado no abajur clareia, mas não por inteiro). Cada
 * luz do teto acesa clareia o cômodo inteiro por igual (`LUZ_DO_TETO`). A
 * soma para no 1. A luz do próprio item não entra aqui: ela já está na arte
 * acesa e na ficha dele.
 */
export function luzQueChega(
  item: ItemDoQuarto,
  acesas: readonly ItemDoQuarto[],
  luzesDoTeto: number,
): LuzQueChega | null {
  const P = PROPORCAO_DA_PINTURA;
  const { x, base, largura } = item.lugar;
  const alto = altoNaPintura(item);
  /* A caixa do item, em larguras da pintura (o y vezes a proporção). */
  const [esq, dir, topo, pe] = [x - largura / 2, x + largura / 2, (base - alto) * P, base * P];
  const [meioX, meioY] = [x, (base - alto / 2) * P];
  let forca = Math.max(0, luzesDoTeto) * LUZ_DO_TETO;
  let tom = TOM_DO_TETO;
  let maior = forca;
  for (const fonte of acesas) {
    if (fonte.id === item.id || fonte.comodo !== item.comodo) continue;
    const luz = fonte.luz;
    const ponto = pontoDaLuz(fonte);
    if (!luz || !ponto || luz.potencia < REGUA_DA_LUZ.luzinhas) continue;
    const [lx, ly] = [ponto[0], ponto[1] * P];
    const perto = Math.hypot(Math.max(esq - lx, 0, lx - dir), Math.max(topo - ly, 0, ly - pe));
    const d = (perto + Math.hypot(meioX - lx, meioY - ly)) / 2;
    const alcance = alcanceDaLuz(luz.potencia);
    if (d >= alcance) continue;
    const parte = luz.potencia * (1 - d / alcance) ** 2;
    forca += parte;
    if (parte > maior) {
      maior = parte;
      tom = luz.tom;
    }
  }
  if (forca < 0.05) return null;
  return { forca: Math.min(1, forca), tom };
}
