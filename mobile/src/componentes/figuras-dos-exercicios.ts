/**
 * AS FIGURAS DOS EXERCÍCIOS (17/12/2026): a aula, mexer, meditar, a carta, a
 * gratidão, "Para vocês dois", os sons e o álbum.
 *
 * O dono: "a imagem do rolinho de yoga, a imagem do respirar com o bebê, todos
 * esses ícones, eles ainda são antigos [...] deixar eles mais com a própria
 * cara dos itens da nossa decoração da casa". As artes do site (`src/assets/
 * grades`, `sons`, `bebe`) saíram destas telas: aqui está tudo no mesmo
 * desenho do quartinho (feltro, madeira clara e crochê), feito no Higgsfield
 * com os itens da Casa de referência e recortado por
 * `scripts/preparar-figuras.mjs`. `figuras-dos-exercicios.test.ts` cobra que
 * nenhuma tela volta às antigas e que nenhum tema, som ou carta ficou sem.
 */
import { CARINHA, BOLHA } from "~/componentes/artes";

/** A figura grande de cada atividade: a linha do cuidado de hoje, a capa e a festa do fim. */
export const FIGURA_DO_EXERCICIO = {
  aula: require("../../assets/exercicios/aula.webp"),
  mexer: require("../../assets/exercicios/mexer.webp"),
  meditar: require("../../assets/exercicios/meditar.webp"),
  carta: require("../../assets/exercicios/carta.webp"),
  gratidao: require("../../assets/exercicios/gratidao.webp"),
  casal: require("../../assets/exercicios/casal.webp"),
  sons: require("../../assets/exercicios/sons.webp"),
  album: require("../../assets/exercicios/album.webp"),
  apoio: require("../../assets/exercicios/apoio.webp"),
  linhaDoTempo: require("../../assets/exercicios/linha-do-tempo.webp"),
} as const satisfies Record<string, number>;

/** A arte das duas histórias de dormir. */
export const FIGURA_DA_HISTORIA: Readonly<Record<string, number>> = {
  "casa-do-mar": require("../../assets/exercicios/casa-do-mar.webp"),
  "trem-da-noite": require("../../assets/exercicios/trem-da-noite.webp"),
};

/** O que ela precisa agora, na Meditação (a chave é o `tema`). */
export const FIGURA_DO_TEMA: Readonly<Record<string, number>> = {
  "Só respirar": require("../../assets/exercicios/temas/respirar.webp"),
  Calma: require("../../assets/exercicios/temas/onda.webp"),
  "Conexão com o bebê": require("../../assets/trilha/fases/maos.webp"),
  Descanso: require("../../assets/trilha/fases/lua.webp"),
  Gratidão: require("../../assets/trilha/fases/tulipa.webp"),
  "Sono tranquilo": require("../../assets/exercicios/temas/dormir.webp"),
  "Coragem pro parto": require("../../assets/exercicios/temas/leao.webp"),
  "Aqui e agora": require("../../assets/trilha/desafios/nuvem.webp"),
};

/** "Como você está agora?": a Bolha com a cara da resposta, como no humor do dia. */
export const CARINHA_DO_FECHAMENTO: Readonly<Record<string, number>> = {
  "Mais calma": CARINHA.Bem!,
  "Com sono": CARINHA.Cansada!,
  Conectada: BOLHA.apaixonado,
  Igual: CARINHA.Normal!,
  "Ainda ansiosa": CARINHA.Triste!,
};

const CORACAO: number = require("../../assets/trilha/fases/coracao.webp");
const TULIPA: number = require("../../assets/trilha/fases/tulipa.webp");
const BROTO: number = require("../../assets/trilha/fases/broto.webp");
const LUA: number = require("../../assets/trilha/fases/lua.webp");

/**
 * A figura de cada carta, pelo emoji que o conteúdo guarda (o do site e o das
 * cartas reescritas no app). Uma carta nova, ainda sem desenho, vira o envelope.
 */
const FIGURA_DA_CARTA: Readonly<Record<string, number>> = {
  "💛": CORACAO,
  "💗": CORACAO,
  "🌱": BROTO,
  "🌿": BROTO,
  "🌍": require("../../assets/exercicios/temas/mundo.webp"),
  "🏠": require("../../assets/trilha/fases/casinha.webp"),
  "🎵": require("../../assets/trilha/fases/musica.webp"),
  "🦁": require("../../assets/exercicios/temas/leao.webp"),
  "🌳": require("../../assets/exercicios/temas/arvore.webp"),
  "🌷": TULIPA,
  "👃": TULIPA,
  "🌧️": require("../../assets/exercicios/sons/chuva-leve.webp"),
  "💌": require("../../assets/trilha/desafios/carta.webp"),
  "🤫": require("../../assets/exercicios/temas/segredo.webp"),
  "🍋": require("../../assets/frutas/limao-siciliano.webp"),
  "🦋": require("../../assets/trilha/fases/borboleta.webp"),
  "🧸": require("../../assets/trilha/fases/ursinho.webp"),
  "🌙": LUA,
  "⏳": require("../../assets/trilha/fases/ampulheta.webp"),
  "🎒": require("../../assets/exercicios/temas/mala.webp"),
  "🌊": require("../../assets/exercicios/temas/onda.webp"),
  "🤰": require("../../assets/trilha/fases/coracao-lilas.webp"),
  "🍼": require("../../assets/exercicios/temas/mamadeira.webp"),
  "🤏": require("../../assets/trilha/fases/maos.webp"),
  "🛁": require("../../assets/exercicios/temas/banho.webp"),
  "💤": require("../../assets/exercicios/temas/dormir.webp"),
  "😊": require("../../assets/trilha/fases/sol.webp"),
  "🕐": require("../../assets/exercicios/temas/relogio.webp"),
  "🫧": require("../../assets/trilha/fases/bolha.webp"),
  "👀": require("../../assets/trilha/desafios/espelho.webp"),
  "🚼": require("../../assets/exercicios/temas/carrinho.webp"),
  "💇": require("../../assets/exercicios/temas/escova.webp"),
  "📸": require("../../assets/trilha/desafios/camera.webp"),
};

export const figuraDaCarta = (emoji: string): number =>
  FIGURA_DA_CARTA[emoji] ?? FIGURA_DO_EXERCICIO.carta;

/** Os corações que sobem enquanto ela lê a carta em voz alta. */
export const CORACOES_DA_CARTA: readonly number[] = [
  require("../../assets/quartinho/ar/soltas/coracoes-1.webp"),
  require("../../assets/quartinho/ar/soltas/coracoes-2.webp"),
];

/** A figura do assunto do dia na aula (o ritmo da semana, `D % 7`). */
export const FIGURA_DO_ASSUNTO = {
  bebe: require("../../assets/aula/bebe.webp"),
  voce: require("../../assets/aula/voce.webp"),
  planos: require("../../assets/aula/planos.webp"),
  familia: require("../../assets/aula/familia.webp"),
  sentidos: require("../../assets/aula/sentidos.webp"),
  rotina: require("../../assets/aula/rotina.webp"),
  revisao: require("../../assets/aula/revisao.webp"),
} as const satisfies Record<string, number>;

/** A lâmpada do "Você sabia?", dentro da bolha que ela estoura. */
export const FIGURA_DO_SABIA: number = require("../../assets/aula/sabia.webp");
