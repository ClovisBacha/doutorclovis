/**
 * As artes da Bolha. Quase todas são as do site, reaproveitadas (caminho
 * relativo a mobile/src/componentes); o site não muda mais, então a que
 * precisa de conserto ganha uma cópia consertada no app, em
 * `mobile/assets/bolha/`.
 *
 * 23/11/2026, o dono: "a imagem dele de coração está ficando cortada em
 * cima" e "as imagens originais têm no Drive". Duas artes vinham CORTADAS na
 * borda de cima: o encaixe do script do site deixava os enfeites soltos fora
 * da conta. As duas foram refeitas das ORIGINAIS do Drive, inteiras, por
 * `mobile/scripts/bolha-do-drive.mjs`, com a bolha do mesmo tamanho: a
 * apaixonada desceu 62 px na tela de 960 (a bolhinha do alto cabe), a
 * estudiosa 22 px (a ponta do capelo). `artes-da-bolha.test.ts` cobra.
 *
 * As cinco artes do bebê (`BEBE`, 6 a 40 semanas) saíram em 19/11/2026: o app
 * não desenha mais o bebê, e a Bolha é a personagem (`sem-bebe-ilustrado.test.ts`).
 */
export const BOLHA = {
  feliz: require("../../../src/assets/bolha/feliz.webp"),
  comemorando: require("../../../src/assets/bolha/comemorando.webp"),
  dormindo: require("../../../src/assets/bolha/dormindo.webp"),
  surpresa: require("../../../src/assets/bolha/surpresa.webp"),
  orgulhosa: require("../../../src/assets/bolha/orgulhosa.webp"),
  apaixonado: require("../../assets/bolha/apaixonado.webp"),
  estudiosa: require("../../assets/bolha/estudiosa.webp"),
  exercicio: require("../../../src/assets/bolha/exercicio.webp"),
  carinho: require("../../assets/bolha/carinho.webp"),
} as const;

/**
 * A BOLHA DO CÉU da tela do bebê (24/11/2026), já no tamanho EXATO em que ela
 * aparece (212 pt: 212, 424 e 636 px, o `@2x` e o `@3x` que o iOS escolhe),
 * reduzida da arte de 960 com o filtro de alta qualidade
 * (`mobile/assets/bolha/ceu/`). A de 960 na vista de 636 deixava o iOS
 * reduzir na placa de vídeo, com o filtro trilinear, que mistura a arte com
 * uma cópia pela metade: a Bolha saía desfocada (o dono, de novo, no build 56).
 *
 * Desde 16/12/2026 ela tem todas as poses: quem fala é ela, e o balão sai dela
 * (`bolha/palco.ts`). Pose nova sai de `scripts/bolha-do-ceu.mjs`; a gerada
 * passa antes por `scripts/pose-da-bolha.mjs` (a mesma moldura, sem brilho). A
 * `carinho` é só do dia em que ela diz que está triste.
 */
export const BOLHA_DO_CEU = {
  feliz: require("../../assets/bolha/ceu/feliz.webp"),
  surpresa: require("../../assets/bolha/ceu/surpresa.webp"),
  comemorando: require("../../assets/bolha/ceu/comemorando.webp"),
  dormindo: require("../../assets/bolha/ceu/dormindo.webp"),
  apaixonado: require("../../assets/bolha/ceu/apaixonado.webp"),
  orgulhosa: require("../../assets/bolha/ceu/orgulhosa.webp"),
  estudiosa: require("../../assets/bolha/ceu/estudiosa.webp"),
  exercicio: require("../../assets/bolha/ceu/exercicio.webp"),
  carinho: require("../../assets/bolha/ceu/carinho.webp"),
} as const;

/**
 * AS CARINHAS DO HUMOR (16/12/2026): a Bolha com cada cara, no lugar dos
 * emojis do sistema. Quem responde "Cansada" toca na Bolha cansada. A chave é o
 * rótulo do humor (`HUMORES` e `HUMORES_DO_POS`); `artes-da-bolha.test.ts`
 * cobra que nenhum ficou sem.
 */
export const CARINHA: Readonly<Record<string, number>> = {
  Ótima: require("../../assets/bolha/humor/otima.webp"),
  Bem: require("../../assets/bolha/humor/bem.webp"),
  Normal: require("../../assets/bolha/humor/normal.webp"),
  Cansada: require("../../assets/bolha/humor/cansada.webp"),
  Enjoada: require("../../assets/bolha/humor/enjoada.webp"),
  Triste: require("../../assets/bolha/humor/triste.webp"),
};

/**
 * A BOLHA QUE MORA NA CASA (16/12/2026): uma em cada cômodo, acordada e
 * dormindo (as duas na MESMA caixa: trocam no lugar). `altura` é a da arte em
 * relação à largura.
 */
export const BOLHA_DA_CASA = {
  quarto: {
    acordada: require("../../assets/bolha/casa/quarto.webp"),
    dormindo: require("../../assets/bolha/casa/quarto-dormindo.webp"),
    altura: 1.064,
  },
  banho: {
    acordada: require("../../assets/bolha/casa/banho.webp"),
    dormindo: require("../../assets/bolha/casa/banho-dormindo.webp"),
    altura: 1.141,
  },
  cozinha: {
    acordada: require("../../assets/bolha/casa/cozinha.webp"),
    dormindo: require("../../assets/bolha/casa/cozinha-dormindo.webp"),
    altura: 1.283,
  },
} as const;

/** A BOLHA PELO CAMINHO (16/12/2026): a cena de cada semana da trilha (`cenaDaSemana`). */
export const CENA_DA_TRILHA = {
  balanco: require("../../assets/trilha/cenas/balanco.webp"),
  balao: require("../../assets/trilha/cenas/balao.webp"),
  barquinho: require("../../assets/trilha/cenas/barquinho.webp"),
  broto: require("../../assets/trilha/cenas/broto.webp"),
  carta: require("../../assets/trilha/cenas/carta.webp"),
  cha: require("../../assets/trilha/cenas/cha.webp"),
  festa: require("../../assets/trilha/cenas/festa.webp"),
  jardim: require("../../assets/trilha/cenas/jardim.webp"),
  livros: require("../../assets/trilha/cenas/livros.webp"),
  lotus: require("../../assets/trilha/cenas/lotus.webp"),
  lua: require("../../assets/trilha/cenas/lua.webp"),
  mexer: require("../../assets/trilha/cenas/mexer.webp"),
  musica: require("../../assets/trilha/cenas/musica.webp"),
  pintura: require("../../assets/trilha/cenas/pintura.webp"),
  telescopio: require("../../assets/trilha/cenas/telescopio.webp"),
  trico: require("../../assets/trilha/cenas/trico.webp"),
} as const;
