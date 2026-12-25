/**
 * AS FIGURAS DO "MONTAR O MEU PLANO" (23/12/2026): cada resposta é uma figura
 * que ela toca, no mesmo desenho da Casa e da trilha, e não mais uma linha com
 * um ícone de traço. O dono: "não tantas perguntas, algo mais dinâmico".
 *
 * Nenhuma arte nova: são as das atividades, das fases e da Casa. As chaves são
 * os `valor` das opções (`lib/plano/passos.ts`); `figuras-do-plano.test.ts`
 * cobra que nenhuma opção ficou sem.
 */
import { CARINHA } from "~/componentes/artes";
import { FIGURA_DO_EXERCICIO } from "~/componentes/figuras-dos-exercicios";
import type { Fase, Momento, Pilar, Preocupacao, Sentir } from "~/lib/plano/respostas";
import type { FiguraDaPeca } from "~/lib/plano/vitrine";

const BROTO: number = require("../../assets/trilha/fases/broto.webp");
const MAOS: number = require("../../assets/trilha/fases/maos.webp");
const LUA: number = require("../../assets/trilha/fases/lua.webp");
const RELOGIO: number = require("../../assets/exercicios/temas/relogio.webp");

/** Nenhum bebê desenhado: o broto, e os sapatinhos de quem já chegou. */
export const FIGURA_DA_FASE: Readonly<Record<Fase, number>> = {
  gravida: BROTO,
  nasceu: require("../../assets/trilha/desafios/sapatinhos.webp"),
};

/** Como ela está: a Bolha com a cara da resposta, como no humor do dia. */
export const FIGURA_DO_SENTIR: Readonly<Record<Sentir, number>> = {
  tranquila: CARINHA.Bem!,
  animada: CARINHA.Ótima!,
  cansada: CARINHA.Cansada!,
  ansiosa: CARINHA.Enjoada!,
  "de-tudo": require("../../assets/trilha/fases/arco-iris.webp"),
};

export const FIGURA_DA_PREOCUPACAO: Readonly<Record<Preocupacao, number>> = {
  semanas: require("../../assets/trilha/desafios/calendario.webp"),
  ansiedade: require("../../assets/exercicios/temas/respirar.webp"),
  tempo: RELOGIO,
  corpo: require("../../assets/trilha/fases/tulipa.webp"),
  parto: require("../../assets/exercicios/temas/mala.webp"),
  sozinha: MAOS,
  "mundo-do-bebe": require("../../assets/trilha/fases/ursinho.webp"),
  sono: require("../../assets/exercicios/temas/dormir.webp"),
  nenhuma: require("../../assets/trilha/fases/sol.webp"),
};

export const FIGURA_DO_PILAR: Readonly<Record<Pilar, number>> = {
  aprender: FIGURA_DO_EXERCICIO.aula,
  calma: FIGURA_DO_EXERCICIO.meditar,
  mexer: FIGURA_DO_EXERCICIO.mexer,
  vinculo: FIGURA_DO_EXERCICIO.carta,
  memorias: FIGURA_DO_EXERCICIO.gratidao,
};

export const FIGURA_DO_MOMENTO: Readonly<Record<Momento, number>> = {
  manha: require("../../assets/trilha/fases/sol.webp"),
  almoco: require("../../assets/trilha/desafios/panela.webp"),
  tarde: require("../../assets/trilha/desafios/cha.webp"),
  noite: LUA,
};

/** As peças do plano, na montagem e no plano pronto. */
export const FIGURA_DA_PECA: Readonly<Record<FiguraDaPeca, number>> = {
  aula: FIGURA_DO_EXERCICIO.aula,
  meditar: FIGURA_DO_EXERCICIO.meditar,
  sons: FIGURA_DO_EXERCICIO.sons,
  mexer: FIGURA_DO_EXERCICIO.mexer,
  carta: FIGURA_DO_EXERCICIO.carta,
  gratidao: FIGURA_DO_EXERCICIO.gratidao,
  trilha: BROTO,
};
