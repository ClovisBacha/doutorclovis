/**
 * AS FIGURAS DO APP (16/12/2026): a fruta de cada semana, as fichas das fases
 * e as figurinhas do 4º trimestre, no lugar dos emojis do sistema.
 *
 * Os emojis eram do iPhone, e não do app: cada um com um traço, e 19 das 39
 * semanas não tinham fruta nenhuma (o emoji mentia, e a tela mostrava uma
 * régua). Agora as 39 têm a sua, do mesmo desenho da Bolha. Arte do
 * Higgsfield, em folhas, recortada por `scripts/preparar-figuras.mjs`.
 *
 * O TEXTO que sai do app (a legenda de um cartão, um aviso) continua com o
 * emoji: é letra, e a figura não vai junto. `figuras.test.ts` cobra que toda
 * semana tem a sua fruta.
 */
import type { ImageSource } from "expo-image";
import { bebeDaSemana } from "~/lib/bebe-da-semana";

type Figura = ImageSource | number;

const FRUTAS: Readonly<Record<string, Figura>> = {
  "Semente de papoula": require("../../assets/frutas/semente-de-papoula.webp"),
  "Semente de gergelim": require("../../assets/frutas/semente-de-gergelim.webp"),
  Lentilha: require("../../assets/frutas/lentilha.webp"),
  Mirtilo: require("../../assets/frutas/mirtilo.webp"),
  Framboesa: require("../../assets/frutas/framboesa.webp"),
  Uva: require("../../assets/frutas/uva.webp"),
  Morango: require("../../assets/frutas/morango.webp"),
  Figo: require("../../assets/frutas/figo.webp"),
  Limão: require("../../assets/frutas/limao.webp"),
  Vagem: require("../../assets/frutas/vagem.webp"),
  "Limão siciliano": require("../../assets/frutas/limao-siciliano.webp"),
  Maçã: require("../../assets/frutas/maca.webp"),
  Abacate: require("../../assets/frutas/abacate.webp"),
  Cebola: require("../../assets/frutas/cebola.webp"),
  Pimentão: require("../../assets/frutas/pimentao.webp"),
  Tomate: require("../../assets/frutas/tomate.webp"),
  Banana: require("../../assets/frutas/banana.webp"),
  Cenoura: require("../../assets/frutas/cenoura.webp"),
  "Espiga de milho": require("../../assets/frutas/espiga-de-milho.webp"),
  "Manga grande": require("../../assets/frutas/manga-grande.webp"),
  Abobrinha: require("../../assets/frutas/abobrinha.webp"),
  "Couve-flor": require("../../assets/frutas/couve-flor.webp"),
  Alface: require("../../assets/frutas/alface.webp"),
  Berinjela: require("../../assets/frutas/berinjela.webp"),
  Abóbora: require("../../assets/frutas/abobora.webp"),
  Repolho: require("../../assets/frutas/repolho.webp"),
  Mandioca: require("../../assets/frutas/mandioca.webp"),
  Coco: require("../../assets/frutas/coco.webp"),
  Aipo: require("../../assets/frutas/aipo.webp"),
  Abacaxi: require("../../assets/frutas/abacaxi.webp"),
  Melão: require("../../assets/frutas/melao.webp"),
  Graviola: require("../../assets/frutas/graviola.webp"),
  Mamão: require("../../assets/frutas/mamao.webp"),
  Acelga: require("../../assets/frutas/acelga.webp"),
  "Alho-poró": require("../../assets/frutas/alho-poro.webp"),
  "Melancia pequena": require("../../assets/frutas/melancia-pequena.webp"),
  "Cacho de bananas": require("../../assets/frutas/cacho-de-bananas.webp"),
  "Jaca pequena": require("../../assets/frutas/jaca-pequena.webp"),
  "Cesta de frutas": require("../../assets/frutas/cesta-de-frutas.webp"),
};

/** A fruta da semana; nas três primeiras, que não têm tamanho, o broto. */
export function frutaDaSemana(semana: number): Figura {
  return FRUTAS[bebeDaSemana(semana).fruit] ?? FASE.broto;
}

const FASE = {
  broto: require("../../assets/trilha/fases/broto.webp") as Figura,
  coracao: require("../../assets/trilha/fases/coracao.webp") as Figura,
  borboleta: require("../../assets/trilha/fases/borboleta.webp") as Figura,
  arcoIris: require("../../assets/trilha/fases/arco-iris.webp") as Figura,
  lua: require("../../assets/trilha/fases/lua.webp") as Figura,
  baloes: require("../../assets/trilha/fases/baloes.webp") as Figura,
  ampulheta: require("../../assets/trilha/fases/ampulheta.webp") as Figura,
  casinha: require("../../assets/trilha/fases/casinha.webp") as Figura,
  ursinho: require("../../assets/trilha/fases/ursinho.webp") as Figura,
} as const;

/** A ficha de cada fase da trilha, pelo emoji que a regra guarda (gestação e 4º trimestre). */
const FICHA_DA_FASE: Readonly<Record<string, Figura>> = {
  "🌱": FASE.broto,
  "💗": FASE.coracao,
  "🦋": FASE.borboleta,
  "🌈": FASE.arcoIris,
  "🌙": FASE.lua,
  "🎉": FASE.baloes,
  "⏳": FASE.ampulheta,
  "🍼": FASE.casinha,
  "🧸": FASE.ursinho,
};

export const figuraDaFase = (emoji: string): Figura | null => FICHA_DA_FASE[emoji] ?? null;

/**
 * AS FIGURAS DOS DESAFIOS do 4º trimestre (a trilha e o painel do dia): os 84
 * desafios guardam 83 emojis diferentes, e cada família deles tem um desenho
 * do app. A chave é o emoji que o conteúdo guarda; `figuras.test.ts` cobra que
 * nenhum desafio ficou sem.
 */
const DESAFIO = {
  camera: require("../../assets/trilha/desafios/camera.webp") as Figura,
  carta: require("../../assets/trilha/desafios/carta.webp") as Figura,
  celular: require("../../assets/trilha/desafios/celular.webp") as Figura,
  cha: require("../../assets/trilha/desafios/cha.webp") as Figura,
  caderno: require("../../assets/trilha/desafios/caderno.webp") as Figura,
  livro: require("../../assets/trilha/desafios/livro.webp") as Figura,
  conversa: require("../../assets/trilha/desafios/conversa.webp") as Figura,
  sapatinhos: require("../../assets/trilha/desafios/sapatinhos.webp") as Figura,
  trofeu: require("../../assets/trilha/desafios/trofeu.webp") as Figura,
  bolo: require("../../assets/trilha/desafios/bolo.webp") as Figura,
  panela: require("../../assets/trilha/desafios/panela.webp") as Figura,
  nuvem: require("../../assets/trilha/desafios/nuvem.webp") as Figura,
  cesto: require("../../assets/trilha/desafios/cesto.webp") as Figura,
  calendario: require("../../assets/trilha/desafios/calendario.webp") as Figura,
  estrela: require("../../assets/trilha/desafios/estrela.webp") as Figura,
  televisao: require("../../assets/trilha/desafios/televisao.webp") as Figura,
  fones: require("../../assets/trilha/desafios/fones.webp") as Figura,
  espelho: require("../../assets/trilha/desafios/espelho.webp") as Figura,
  musica: require("../../assets/trilha/fases/musica.webp") as Figura,
  maos: require("../../assets/trilha/fases/maos.webp") as Figura,
  tulipa: require("../../assets/trilha/fases/tulipa.webp") as Figura,
  sol: require("../../assets/trilha/fases/sol.webp") as Figura,
  coracaoLilas: require("../../assets/trilha/fases/coracao-lilas.webp") as Figura,
  capelo: require("../../assets/trilha/fases/capelo.webp") as Figura,
} as const;

const FIGURA_DO_DESAFIO: readonly (readonly [Figura, string])[] = [
  [DESAFIO.conversa, "👶 💬 🗣️ 🤫 🏷️ 🪟 🗺️ 🤰 💕 👭"],
  [DESAFIO.carta, "💌 ✉️ 📨 🌻"],
  [DESAFIO.camera, "📸 📷 🤳 🖼️ 🗂️ 🎥"],
  [DESAFIO.celular, "📱 🎙️ ☎️ 🔕 💭 📣 🛤️"],
  [DESAFIO.cha, "☕ 🥤"],
  [DESAFIO.caderno, "📝 🗒️ 💛 💐"],
  [DESAFIO.livro, "📚 📖"],
  [DESAFIO.sapatinhos, "✍️ 👣 👕"],
  [DESAFIO.trofeu, "🏅 🏆"],
  [DESAFIO.bolo, "🎂"],
  [DESAFIO.panela, "🍲 🍝"],
  [DESAFIO.nuvem, "🍃 ☁️"],
  [DESAFIO.cesto, "🧺 🧹"],
  [DESAFIO.calendario, "🗓️ 🙅"],
  [DESAFIO.estrela, "🌟 🌠 💫"],
  [DESAFIO.televisao, "📺"],
  [DESAFIO.fones, "🎧 🎼"],
  [DESAFIO.espelho, "🙃 ✨ 🗳️"],
  [DESAFIO.musica, "🎵 🎶 💃"],
  [DESAFIO.maos, "🤝 🫂 🤲 🫶 🙏"],
  [DESAFIO.tulipa, "🌷 🌸 🧴"],
  [DESAFIO.sol, "🌅 😂"],
  [DESAFIO.coracaoLilas, "🤍 🥰 🥱 😌 👀 😊"],
  [DESAFIO.capelo, "🎓"],
  [FASE.coracao, "💗"],
  [FASE.casinha, "🏡"],
  [FASE.broto, "🌱"],
  [FASE.ursinho, "🧸"],
  [FASE.baloes, "🎈"],
];

const DO_EMOJI: ReadonlyMap<string, Figura> = new Map(
  FIGURA_DO_DESAFIO.flatMap(([figura, emojis]) => emojis.split(" ").map((e) => [e, figura])),
);

/** A figura do desafio do dia; um emoji novo, ainda sem desenho, vira a estrela. */
export const figuraDoDesafio = (emoji: string): Figura => DO_EMOJI.get(emoji) ?? DESAFIO.estrela;

/** As figurinhas das doze semanas de vida (o álbum do 4º trimestre). */
const DO_POS: readonly Figura[] = [
  FASE.casinha,
  require("../../assets/trilha/fases/bolha.webp"),
  require("../../assets/trilha/fases/maos.webp"),
  require("../../assets/trilha/fases/coracao-lilas.webp"),
  FASE.lua,
  require("../../assets/trilha/fases/sol.webp"),
  require("../../assets/trilha/fases/balao.webp"),
  FASE.ursinho,
  require("../../assets/trilha/fases/pipa.webp"),
  require("../../assets/trilha/fases/tulipa.webp"),
  require("../../assets/trilha/fases/musica.webp"),
  require("../../assets/trilha/fases/capelo.webp"),
];

export function figuraDoPos(semana: number): Figura {
  return DO_POS[Math.min(DO_POS.length, Math.max(1, semana)) - 1]!;
}
