import { babyForWeek, retaFinalMensagem } from "@/lib/gestacao";

/**
 * O BEBÊ DA SEMANA COMO O APP O DIZ — a tabela do site (`babyForWeek`,
 * congelada), com as frases, os pesos, duas medidas e algumas frutas trocados.
 *
 * ⚠️ 21/10/2026, decisão do dono: o app é rede social + gamificação, e não
 * conselho médico. Quatro descrições falavam como prontuário ("Risco de
 * aborto diminui muito", "Limite da viabilidade fetal", acompanhamento da
 * equipe) — e iam parar no cartão do bebê, na tela da semana, na festa do
 * marco e na notificação da semana nova. Viram um fato do bebê.
 *
 * A da semana 20 ("Você já pode sentir os movimentos!") saiu na revisão das
 * aulas do 2º trimestre: ela marca um prazo para as mexidinhas, e quem ainda
 * não sente nada na 20 lê ali um sinal. Movimento é encanto, nunca régua — o
 * que preocupa mora no SOS. Fica o fato que a tabela não explicava: o salto de
 * 15,3 para 25,6 cm é a medida passando a ser da cabeça aos pés.
 *
 * A da semana 28 ("Sonha em REM") afirma o que ninguém sabe — e a aula da
 * semana 25 ensina justamente isso: os olhinhos correm debaixo das pálpebras,
 * mas se o bebê sonha, ninguém pode dizer. Fica o fato da semana: os olhos,
 * que começaram a abrir na 26, já abrem e fecham.
 *
 * Da 34 à 40, preparando as aulas do 3º trimestre: a tabela falava a língua do
 * prontuário ("Pulmões quase prontos", "Posição cefálica se define", "termo
 * precoce", "Encaixe pélvico", "Termo completo!") e, na 40, chamava o bebê de
 * "dele". Viram um fato do bebê, como as quatro da fase 1. A da 32 ("Unhas dos
 * pés se formam") dava como estreia o que vem de semanas — o mesmo engano do
 * soluço apresentado como novidade da 23.
 *
 * A troca casa pelo TEXTO do site, e não pela semana: `babyForWeek` prende a
 * semana entre 4 e 42, então a 43 devolve o texto da 42 — e a troca vale para
 * ela também. A catraca do teste confere que o texto do site ainda é o trocado.
 */
export const DESCRICAO_NO_APP: Readonly<Record<number, { site: string; app: string }>> = {
  /* A auditoria da trilha (12/2026): adiantados (feto, reconhecer sons e voz)
     ou apresentados como estreia o que vem de semanas antes. */
  9: {
    site: "Já se chama feto. Movimentos pequenos.",
    app: "Está virando feto. Já faz movimentos bem pequenos.",
  },
  15: {
    site: "Pode sentir a luz através das pálpebras.",
    app: "Os olhinhos, ainda fechados, vão amadurecendo.",
  },
  17: {
    site: "Esqueleto começa a endurecer.",
    app: "O esqueleto segue ficando mais firme.",
  },
  22: {
    site: "Reconhece sons externos.",
    app: "Os sons de fora começam a chegar aí dentro.",
  },
  23: {
    site: "Pode soluçar dentro do útero.",
    app: "As linhas das mãozinhas e dos pezinhos vão se desenhando.",
  },
  27: {
    site: "Reconhece sua voz.",
    app: "A sua voz já chega aí dentro.",
  },
  31: {
    site: "Pode girar a cabeça.",
    app: "As pupilas começam a reagir à luz.",
  },
  10: {
    site: "Órgãos vitais começam a funcionar.",
    app: "Os principais órgãos, já formados, seguem amadurecendo.",
  },
  12: {
    site: "Reflexos surgem. Risco de aborto diminui muito.",
    app: "Os reflexos ganham força: os dedinhos já abrem e fecham.",
  },
  20: {
    site: "Você já pode sentir os movimentos!",
    app: "Metade do caminho, e agora medido da cabeça aos pés.",
  },
  24: {
    site: "Limite da viabilidade fetal.",
    app: "Está ganhando peso e ficando mais forte a cada dia.",
  },
  28: {
    site: "Sonha em REM. Início do 3º trimestre.",
    app: "Início do 3º trimestre: os olhinhos já abrem e fecham.",
  },
  32: {
    site: "Unhas dos pés se formam.",
    app: "As unhas dos pés já estão formadinhas.",
  },
  34: {
    site: "Pulmões quase prontos.",
    app: "Os rins vão completando seus filtrinhos.",
  },
  35: {
    site: "Posição cefálica se define.",
    app: "A pele fica mais madura e resistente.",
  },
  36: {
    site: "Considerado a termo precoce em breve.",
    app: "A cartilagem das orelhinhas fica mais firme.",
  },
  37: {
    site: "Termo precoce — pulmões prontos.",
    app: "A cabeça já é cerca de um quarto do corpinho.",
  },
  38: {
    site: "Encaixe pélvico em muitos casos.",
    app: "As bochechas ficam redondinhas.",
  },
  39: {
    site: "Termo completo!",
    app: "A penugem do corpinho quase toda já caiu.",
  },
  40: {
    site: "Pronto para chegar a qualquer momento — no tempo dele.",
    app: "No tempo do bebê, o encontro de vocês se aproxima.",
  },
  41: {
    site: "Termo tardio — acompanhamento mais de pertinho, tudo sob cuidado.",
    app: "Aproveitando os últimos dias de colinho aí dentro.",
  },
  42: {
    site: "Reta final — o bem-estar do bebê é acompanhado de perto pela sua equipe.",
    app: "Reta final: o encontro de vocês está pertinho.",
  },
};

/**
 * MEDIDA, PESO E FRUTA QUE O APP TROCA (10/12/2026, a auditoria da trilha).
 *
 * Pesos: o meio da curva de crescimento fetal da OMS (Kiserud et al., PLOS
 * Medicine 2017, tabela 11, os dois sexos juntos), arredondado. A tabela do
 * site ficava de 15% a 30% abaixo em várias semanas, e quem compara com o
 * laudo lia um bebê "grande". A curva começa na 14: antes dela não há número
 * de referência, e o app não mostra peso. Depois da 40 ela acaba, e ficam os
 * números do site.
 *
 * Medida: a 24 e a 25 vinham de duas contas diferentes (30 cm e 34,6 cm); viram
 * o caminho entre a 23 e a 26.
 *
 * Fruta: milho, melão e abóbora se repetiam, "honeydew" é inglês, e o pepino
 * não chega a 40 cm.
 */
export const TABELA_NO_APP: Readonly<
  Record<number, { size?: string; weight?: string; fruit?: string }>
> = {
  8: { weight: "—" },
  9: { weight: "—" },
  10: { weight: "—" },
  11: { weight: "—" },
  12: { weight: "—" },
  13: { weight: "—" },
  14: { weight: "90 g" },
  15: { weight: "115 g" },
  16: { weight: "145 g" },
  17: { weight: "180 g" },
  18: { weight: "220 g" },
  19: { weight: "270 g" },
  20: { weight: "330 g" },
  21: { weight: "400 g" },
  22: { weight: "475 g" },
  23: { weight: "565 g" },
  24: { weight: "665 g", size: "31 cm", fruit: "Abobrinha" },
  25: { weight: "780 g", size: "33 cm" },
  26: { weight: "900 g" },
  27: { weight: "1 kg" },
  28: { weight: "1,2 kg" },
  29: { weight: "1,35 kg" },
  30: { weight: "1,5 kg", fruit: "Mandioca" },
  31: { weight: "1,7 kg" },
  32: { weight: "1,9 kg" },
  33: { weight: "2,1 kg" },
  34: { weight: "2,3 kg" },
  35: { weight: "2,5 kg", fruit: "Graviola" },
  36: { weight: "2,7 kg" },
  37: { weight: "3 kg" },
  38: { weight: "3,2 kg" },
  39: { weight: "3,4 kg" },
  40: { weight: "3,6 kg", fruit: "Cacho de bananas" },
  42: { fruit: "Cesta de frutas" },
};

/**
 * A FRUTA DA SEMANA EM EMOJI, como o app a desenha (18/11/2026, a vistoria).
 * O emoji do site (`fruitEmojiForWeek`) usa "o parente mais próximo" quando a
 * fruta não existe no Unicode, e a tela mostrava uma cebola ao lado de
 * "Alho-poró", um melão ao lado de "Mamão", brócolis ao lado de "Couve-flor".
 * Uma imagem que contradiz o texto ao lado é erro à vista.
 *
 * Aqui só entram os pares FIÉIS, pelo nome da fruta (o emoji desenha
 * exatamente aquilo). Sem par, a tela desenha uma régua, e não um parente.
 * `fruta-da-semana.test.ts` cobra cada par. Ficam de fora, de propósito: o
 * limão (no Brasil é o verde, e 🍋 é o siciliano), a vagem (🫛 é ervilha), a
 * alface, o repolho, a acelga e o aipo (🥬 é uma folha só para todos) e a
 * abóbora (🎃 é a lanterna de Halloween, com cara).
 */
export const EMOJI_DA_FRUTA_NO_APP: Readonly<Record<string, string>> = {
  Mirtilo: "🫐",
  Uva: "🍇",
  Morango: "🍓",
  "Limão siciliano": "🍋",
  Maçã: "🍎",
  Abacate: "🥑",
  Cebola: "🧅",
  Pimentão: "🫑",
  Tomate: "🍅",
  Banana: "🍌",
  Cenoura: "🥕",
  "Espiga de milho": "🌽",
  "Manga grande": "🥭",
  Berinjela: "🍆",
  Coco: "🥥",
  Abacaxi: "🍍",
  Melão: "🍈",
  "Melancia pequena": "🍉",
};

/** O emoji fiel da fruta da semana, ou `null` (a tela desenha a régua). */
export function emojiDaFrutaNoApp(semana: number): string | null {
  return EMOJI_DA_FRUTA_NO_APP[bebeDaSemana(semana).fruit] ?? null;
}

/**
 * A FIGURINHA da semana (o álbum, a tela da semana, a abertura da aula, o
 * cartão do marco): a fruta fiel, ou um brilho quando não há emoji fiel — e
 * nunca a fruta errada do site (18/11/2026).
 */
export function figurinhaDaSemana(semana: number): string {
  return emojiDaFrutaNoApp(semana) ?? "✨";
}

/** A tabela começa na 4ª semana; antes dela não há tamanho nem fruta para dizer. */
export const PRIMEIRA_SEMANA_COM_TAMANHO = 4;

const ANTES_DA_TABELA: Readonly<Record<number, string>> = {
  1: "A contagem começa no primeiro dia da última menstruação: o bebê ainda está por vir.",
  2: "A contagem já corre, e o bebê ainda está por vir.",
  3: "É por volta daqui que tudo costuma começar.",
};

/**
 * O tamanho tem duas réguas: da cabeça ao bumbum até a 19ª, e da cabeça aos
 * pés dali em diante. Sem dizer qual é, o número parece saltar na 20ª.
 */
export function rotuloDoTamanho(semana: number): string {
  return semana < 20 ? "Cabeça-bumbum" : "Cabeça-pés";
}

/** Frutas de nome masculino; as outras são "uma". */
const FRUTAS_NO_MASCULINO = new Set([
  "Mirtilo",
  "Morango",
  "Figo",
  "Limão",
  "Limão siciliano",
  "Abacate",
  "Pimentão",
  "Tomate",
  "Repolho",
  "Coco",
  "Aipo",
  "Abacaxi",
  "Melão",
  "Mamão",
  "Alho-poró",
  "Cacho de bananas",
]);

/** "uma lentilha", "um abacaxi": a frase "do tamanho de …" pede o artigo. */
export function frutaComArtigo(fruta: string): string {
  return `${FRUTAS_NO_MASCULINO.has(fruta) ? "um" : "uma"} ${fruta.toLowerCase()}`;
}

export function bebeDaSemana(semana: number) {
  if (semana < PRIMEIRA_SEMANA_COM_TAMANHO)
    return { size: "—", weight: "—", fruit: "", desc: ANTES_DA_TABELA[Math.max(1, semana)]! };
  const b = babyForWeek(semana);
  const troca = Object.values(DESCRICAO_NO_APP).find((t) => t.site === b.desc);
  /* Como o site, a 43 em diante é a 42. */
  const outra = TABELA_NO_APP[Math.min(semana, 42)];
  return troca || outra ? { ...b, ...outra, ...(troca ? { desc: troca.app } : {}) } : b;
}

/**
 * O cartão da reta final (40 a 42+ semanas) como o app o diz. O do site citava
 * cardiotocografia, avaliação do líquido e a indução — isso saiu na fase 1 —,
 * mas ficaram o título da 41 ("Passou da DPP?") e corpos que tranquilizam
 * sobre o corpo ("uma janela normal e segura", "nada de errado com você",
 * "não é sinal de problema"): régua clínica, que o app não dá. Fica o carinho,
 * sem prazo. A tela mostra o título e o corpo; o resto também é trocado, para
 * nenhuma tela futura trazer de volta o "Termo tardio" ou a dica do site.
 *
 * 19/11/2026 (bem-estar sem conduta): o corpo da 41 dizia "vale guardar estes
 * dias com calma: descanso, colo e gente querida" — um conselho, numa trinca.
 * Virou um desejo, como os outros dois.
 */
const RETA_FINAL_NO_APP = {
  40: {
    titulo: "Você chegou às 40 semanas",
    corpo:
      "A data provável é só uma estimativa: poucos bebês chegam exatamente nela. Que a espera seja leve, do seu jeito.",
  },
  41: {
    titulo: "Cada bebê tem o seu tempo",
    corpo:
      "Enquanto o encontro não chega, que estes dias sejam de calma e de gente querida por perto.",
  },
  42: {
    titulo: "Pertinho do encontro",
    corpo: "Que estes dias sejam de descanso e de gente querida por perto, no tempo do bebê.",
  },
} as const;

export function retaFinalNoApp(semanas: number) {
  const r = retaFinalMensagem(semanas);
  if (!r) return r;
  const faixa = semanas < 41 ? 40 : semanas < 42 ? 41 : 42;
  return { ...r, eyebrow: "Reta final", dica: "", ...RETA_FINAL_NO_APP[faixa] };
}
