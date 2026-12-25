/**
 * AS FIGURAS DAS CONQUISTAS (23/12/2026): cada medalha com um desenho da Casa.
 *
 * Eram os emojis do sistema, e apagados a 30% nas bloqueadas: a sala de troféus
 * parecia de outro app, e cinza (o dono: "algumas páginas estão com esse visual
 * um pouco muito apagado [...] desse uma repaginada visual em alguns elementos").
 * As artes já moram no app (a trilha, os exercícios, a aula e o quartinho): nada
 * aqui foi gerado, só escolhido, uma figura para cada conquista.
 *
 * O `emoji` do catálogo continua sendo a legenda de quem compartilha, que é
 * texto. `figuras-das-conquistas.test.ts` cobra uma figura para cada conquista,
 * seção e marco, e que duas conquistas não dividam a mesma.
 */
const ESTRELA: number = require("../../assets/trilha/desafios/estrela.webp");

export const FIGURA_DA_CONQUISTA: Readonly<Record<string, number>> = {
  first_login: ESTRELA,
  profile_complete: require("../../assets/trilha/desafios/espelho.webp"),
  first_health_log: require("../../assets/trilha/desafios/caderno.webp"),
  health_7_days: require("../../assets/trilha/desafios/calendario.webp"),
  first_journal: require("../../assets/exercicios/album.webp"),
  journal_10: require("../../assets/aula/planos.webp"),
  first_kicks: require("../../assets/trilha/fases/borboleta.webp"),
  kicks_10: require("../../assets/trilha/desafios/sapatinhos.webp"),
  first_course: require("../../assets/trilha/fases/capelo.webp"),
  course_5: require("../../assets/aula/sabia.webp"),
  course_complete: require("../../assets/exercicios/temas/mala.webp"),
  companion_invited: require("../../assets/aula/familia.webp"),
  album_post: require("../../assets/trilha/desafios/camera.webp"),
  prenatal_done: require("../../assets/aula/rotina.webp"),
  aula_10: require("../../assets/aula/sentidos.webp"),
  aula_50: require("../../assets/aula/revisao.webp"),
  medita_1: require("../../assets/exercicios/temas/respirar.webp"),
  medita_10: require("../../assets/quartinho/velinhas-aceso.webp"),
  medita_30: require("../../assets/exercicios/meditar.webp"),
  gratidao_1: require("../../assets/trilha/fases/sol.webp"),
  gratidao_10: require("../../assets/quartinho/girassol.webp"),
  gratidao_50: require("../../assets/exercicios/gratidao.webp"),
  carta_1: require("../../assets/exercicios/carta.webp"),
  carta_10: require("../../assets/trilha/fases/musica.webp"),
  carta_30: require("../../assets/exercicios/apoio.webp"),
  exercicio_1: require("../../assets/exercicios/mexer.webp"),
  exercicio_10: require("../../assets/trilha/fases/pipa.webp"),
  exercicio_30: require("../../assets/exercicios/temas/relogio.webp"),
  trofeu_1: require("../../assets/trilha/fases/tulipa.webp"),
  trofeu_10: require("../../assets/trilha/desafios/trofeu.webp"),
  trofeu_30: require("../../assets/trilha/fases/arco-iris.webp"),
  sequencia_7: require("../../assets/trilha/fases/baloes.webp"),
  sequencia_30: require("../../assets/quartinho/estrela-cadente.webp"),
  cantinho_1: require("../../assets/trilha/fases/casinha.webp"),
  cantinho_10: require("../../assets/quartinho/roseira.webp"),
  first_breastfeeding: require("../../assets/trilha/fases/maos.webp"),
  first_baby_weight: require("../../assets/trilha/fases/broto.webp"),
  first_vaccine: require("../../assets/trilha/fases/ursinho.webp"),
  first_baby_milestone: require("../../assets/quartinho/cubos.webp"),
};

/** Uma conquista que o servidor criar antes do desenho dela nasce com a estrela. */
export const figuraDaConquista = (chave: string): number => FIGURA_DA_CONQUISTA[chave] ?? ESTRELA;

/** A figura ao lado do título de cada seção (`SECOES`, em `lib/jornada/conquistas.ts`). */
export const FIGURA_DA_SECAO: Readonly<Record<string, number>> = {
  bebe: require("../../assets/aula/bebe.webp"),
  saude: require("../../assets/aula/voce.webp"),
  diario: require("../../assets/trilha/desafios/livro.webp"),
  educacao: require("../../assets/exercicios/aula.webp"),
  familia: require("../../assets/exercicios/casal.webp"),
};

/** Os marcos da rede (`MARCOS_DA_REDE`, em `lib/jornada/marcos-da-rede.ts`). */
export const FIGURA_DO_MARCO_DA_REDE: Readonly<Record<string, number>> = {
  "primeira-amiga": require("../../assets/trilha/fases/coracao.webp"),
  "roda-de-amigas": require("../../assets/trilha/desafios/cha.webp"),
  "convite-aceito": require("../../assets/trilha/desafios/carta.webp"),
  "dupla-acesa": require("../../assets/trilha/fases/coracao-lilas.webp"),
  "uma-semana-juntas": require("../../assets/trilha/fases/baloes.webp"),
  "primeira-publicacao": require("../../assets/trilha/desafios/conversa.webp"),
};

/** O marco da semana na gestação (`MARCOS`, em `lib/jornada/caminho.ts`). */
export const FIGURA_DO_MARCO_DA_SEMANA: Readonly<Record<number, number>> = {
  4: require("../../assets/trilha/fases/broto.webp"),
  8: require("../../assets/trilha/fases/coracao.webp"),
  16: require("../../assets/aula/sentidos.webp"),
  28: require("../../assets/trilha/fases/coracao-lilas.webp"),
  36: require("../../assets/trilha/fases/casinha.webp"),
  40: require("../../assets/trilha/fases/baloes.webp"),
};
