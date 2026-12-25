/**
 * AS FALAS DA BOLHA NA CASA (17/12/2026) — sem tela, testadas pelo bun.
 *
 * O dono: "ele deveria falar e depois de uns 5 segundos ali sair [...] e aí
 * sempre quando ele voltasse com uma frase nova [...] uma frase personalizada
 * [...] tem muitas poucas frases [...] quando você clica, ele fica falando a
 * mesma frase [...] pelo menos umas 30 frases em cada um desses ambientes".
 *
 * Cada cômodo tem um poço com mais de 30 frases que valem para qualquer mãe, a
 * qualquer hora, e mais as que só cabem agora: com o nome dela ou o do bebê, a
 * hora, a semana, a luz acesa e o que ela pôs ali. `proximaFala` escolhe a que
 * ela nunca ouviu; ouvidas todas, a que está descansando há mais tempo. A
 * ordem em que foram ditas mora no aparelho (`dc-quartinho-falas:<uid>`, só os
 * ids; apagada no sair).
 *
 * A régua é a da conversa (`falas-da-casa.test.ts` lê todas): nunca conduta nem
 * promessa de efeito, o bebê sem gênero, sem cobrança, sem travessão nem emoji,
 * e no máximo três linhas do balão.
 *
 * ⚠️ O id é o poço e a posição: frase nova entra no FIM.
 */

import { preencher } from "~/lib/bolha/escolher";
import { ITEM_POR_ID, type Comodo, type IdDoItem } from "./quarto";

export type MomentoDaCasa = {
  comodo: Comodo;
  /** 0 a 23. */
  hora: number;
  nome: string | null;
  bebe: string | null;
  /** A semana da gestação, ou `null` (no pós-parto e sem data). */
  semana: number | null;
  /** O que está posto neste cômodo. */
  postos: readonly IdDoItem[];
  /** Há uma luz acesa no cômodo. */
  comLuz: boolean;
  /** O ar está ligado (as pétalas, as bolhinhas). */
  comAr: boolean;
};

export type FalaDaCasa = {
  id: string;
  texto: string;
  /** Só cabe quando isto é verdade; sem ele, cabe sempre. */
  quando?: (m: MomentoDaCasa) => boolean;
};

const poco = (nome: string, frases: readonly string[], quando?: FalaDaCasa["quando"]) =>
  frases.map(
    (texto, i): FalaDaCasa => ({ id: `${nome}:${i}`, texto, ...(quando ? { quando } : {}) }),
  );

/* ── As de sempre, uma lista por cômodo (30 ou mais em cada um) ────────── */

export const DE_SEMPRE: Readonly<Record<Comodo, readonly string[]>> = {
  quarto: [
    "Este é o meu cantinho preferido da casa.",
    "Já dei três voltas no quarto. Aprovei todas.",
    "Tem cheirinho de novidade por aqui.",
    "Eu ajudo a arrumar, mas só flutuando.",
    "Encostei na parede e deixei um brilhinho.",
    "Se eu fosse um móvel, seria o mais redondo.",
    "Vim conferir se está tudo fofo. Está.",
    "Cada cantinho daqui conta um pouco de você.",
    "Ensaiei uma canção de uma nota só. Plim.",
    "Este quarto tem a sua cara.",
    "Dá vontade de ficar olhando, não dá?",
    "Passei o dedo na poeira. Esqueci que não tenho dedo.",
    "Um dia vamos contar as histórias deste quarto.",
    "Muda uma coisinha de lugar e já parece outro.",
    "Estou treinando para não estourar de alegria.",
    "A janela daqui é a minha televisão.",
    "Quando você entra, o quarto acende um pouquinho.",
    "Fiz amizade com a cortina. Somos leves as duas.",
    "O silêncio daqui é macio.",
    "Guardei um lugar para você do meu lado.",
    "Eu moro perto do teto. Dá para ver tudo de lá.",
    "Qual é o seu pedaço favorito? O meu é o meio.",
    "Arrumar um quarto assim é desenhar com coisas.",
    "Se a gente falar baixinho, o quarto responde.",
    "Aqui cabe muita risada. Eu medi.",
    "Sou péssima em dobrar roupinha e ótima em elogiar.",
    "Ninguém tem um quarto igual a este. Nem perto.",
    "Contei as estrelinhas da parede. Me perdi no sete.",
    "Eu deixaria assim. Ou mudaria tudo. As duas coisas.",
    "Gosto do jeito que você escolhe as cores.",
    "Hoje eu sou o enfeite do teto.",
    "Toque nas coisas. Algumas têm surpresa.",
    "Vim de fininho ver como ficou.",
    "Este quarto já sabe o seu nome.",
    "Pode bagunçar. A gente arruma de novo juntas.",
    "Imaginar também é arrumar.",
  ],
  banho: [
    "Aqui eu me sinto em casa. Nasci da espuma.",
    "Não me aperte na toalha. Eu estouro.",
    "Este é o cômodo das minhas primas.",
    "Tem espuma? Então tem festa.",
    "O azulejo daqui brilha quase tanto quanto eu.",
    "Fiz um bigode de espuma. Você perdeu.",
    "O eco daqui deixa a minha voz importante.",
    "Eu flutuo, a espuma sobe. Somos uma dupla.",
    "Ploc. Calma, não fui eu.",
    "Cheirinho de sabonete é o meu perfume.",
    "Passei no azulejo e mandei um beijo para mim.",
    "Toalha quentinha é um abraço que seca.",
    "Contei as bolhas da pia. Todas parentes.",
    "Aqui até o silêncio faz glub.",
    "Se eu sumir, olhe na espuma.",
    "Este banheiro virou um spa de bolha.",
    "A torneira e eu temos muito assunto.",
    "Deslizei no azulejo e gostei.",
    "Eu canto melhor aqui. O banheiro ajuda.",
    "A janela daqui é o meu cinema.",
    "Água e eu: uma história de família.",
    "Que cantinho fresquinho ficou este.",
    "Arrumar o banheiro também é carinho.",
    "A parede e o chão daqui se trocam, sabia?",
    "Cada coisa no lugar, e eu no ar.",
    "Vim ver se sobrou um sabonetinho.",
    "Aqui a hora passa em bolhinhas.",
    "Se o mar fosse pequeno, moraria aqui.",
    "Meu esporte é atravessar o banheiro sem estourar.",
    "Este chão brilha. Eu me vi três vezes.",
    "Banheiro com risada dentro é outra coisa.",
    "Fiz um coque de espuma. Ficou elegante.",
    "Eu seco no vento. É rápido.",
    "Olha que capricho ficou este canto.",
    "Trouxe um pouco de vapor para dar um clima.",
    "Gosto daqui porque tudo termina cheiroso.",
  ],
  cozinha: [
    "Cheirinho de coisa boa. Adoro esta cozinha.",
    "Eu não como, mas dou palpite.",
    "Abra a geladeira. Adoro ver a luz acender.",
    "Todo mundo acaba na cozinha. Até eu.",
    "Estou esperando o biscoito esfriar. Sou paciente.",
    "Conversa boa mora perto do fogão.",
    "Quase entrei na xícara. Ia virar espuma.",
    "Já provei o ar daqui. Tem gosto de casa.",
    "Mexi a panela só com o olhar.",
    "A bancada está brilhando. Ou sou eu.",
    "Cozinha arrumada, bolha feliz.",
    "Eu lavo a louça. É o meu talento natural.",
    "O detergente é da família. Mais respeito.",
    "Tem lugar para mais uma nesta cozinha?",
    "O forno me deu um oi quentinho.",
    "Sabe o que combina com esta cozinha? Você.",
    "Uma janela, uma conversa e nenhuma pressa.",
    "Anotei a receita do dia: rir um pouco.",
    "Aqui as histórias vêm com farelo.",
    "Ouvi a geladeira cantar. Era um dó.",
    "A cortina daqui abre e fecha. Já brinquei muito.",
    "Se eu tivesse mãos, faria pão de queijo.",
    "Esta janela dá vontade de demorar.",
    "Cada gaveta guarda um pedacinho de história.",
    "Fiquei de olho no bolo. Não tem bolo. Ainda.",
    "Casa de verdade tem cozinha com conversa.",
    "Passei pelo vapor e saí penteada.",
    "Aqui eu sou o enfeite mais leve.",
    "Pus a mesa com o pensamento. Ficou linda.",
    "Um chá de mentirinha? Eu sirvo o ar.",
    "O meu prato preferido é luz do sol.",
    "Dá vontade de morar nesta bancada.",
    "Sou ótima companhia para descascar assunto.",
    "Hoje o cardápio é ficar aqui com você.",
    "Colher de pau é o meu microfone favorito.",
    "Vim de penetra no lanche.",
  ],
};

/* ── As que só cabem agora ─────────────────────────────────────────────── */

const manha = (m: MomentoDaCasa) => m.hora >= 5 && m.hora < 12;
const tarde = (m: MomentoDaCasa) => m.hora >= 12 && m.hora < 19;
const noite = (m: MomentoDaCasa) => m.hora >= 19 || m.hora < 5;

const DE_AGORA: Readonly<Record<Comodo, readonly FalaDaCasa[]>> = {
  quarto: [
    ...poco("quarto-nome", [
      "{nome}, este quarto ficou com o seu jeito.",
      "Oi, {nome}. Eu estava aqui espiando.",
      "{nome}, o que vem depois? Estou curiosa.",
    ]),
    ...poco("quarto-bebe", [
      "Um quarto inteiro pensado para {bebe}. Que sorte.",
      "Já contei para {bebe} como ficou o quarto.",
      "{Bebe} vai ter muita coisa para olhar aqui.",
      "Vocês dois vão ter muitas conversas aqui.",
    ]),
    ...poco("quarto-semana", ["Semana {semana}, e o quarto cada vez mais bonito."]),
    ...poco(
      "quarto-manha",
      ["Bom dia! O sol entrou sem bater.", "O quarto acordou antes de mim hoje."],
      manha,
    ),
    ...poco(
      "quarto-tarde",
      ["A luz da tarde fica linda nesta parede.", "Tarde boa para mudar um quadro de lugar."],
      tarde,
    ),
    ...poco(
      "quarto-noite",
      [
        "De noite o quarto parece um segredo.",
        "Boa noite. A lua passou aqui e deixou um oi.",
        "Vim apagar as estrelas, mas deixei todas.",
      ],
      noite,
    ),
    ...poco(
      "quarto-escuro",
      ["Acenda uma luz para ver o que acontece."],
      (m) => noite(m) && !m.comLuz,
    ),
    ...poco("quarto-aceso", ["Com essa luz acesa, eu fico dourada."], (m) => noite(m) && m.comLuz),
    ...poco("quarto-ar", ["Olha o que está caindo do ar. Que delícia."], (m) => m.comAr),
    ...poco(
      "quarto-cheio",
      ["Quanta coisa linda num quarto só.", "Este quarto já tem muita história."],
      (m) => m.postos.length >= 10,
    ),
  ],
  banho: [
    ...poco("banho-nome", [
      "{nome}, este banheiro ficou um charme.",
      "{nome}, se ouvir um ploc, foi de alegria.",
      "Oi, {nome}. Eu estava aqui fazendo espuma.",
    ]),
    ...poco("banho-bebe", [
      "{Bebe} vai conhecer a família das bolhas aqui.",
      "Estou guardando a melhor espuma para {bebe}.",
    ]),
    ...poco("banho-semana", ["Semana {semana}. Comemorei com espuma."]),
    ...poco(
      "banho-manha",
      ["Bom dia! Já lavei o rosto. Eu sou só rosto.", "O sol da manhã faz arco-íris em mim."],
      manha,
    ),
    ...poco(
      "banho-tarde",
      ["De tarde a luz da janela dança no azulejo.", "Tarde boa para um pouquinho de espuma."],
      tarde,
    ),
    ...poco(
      "banho-noite",
      [
        "De noite o banheiro vira um aquário quieto.",
        "Boa noite. O último brilho da torneira é meu.",
        "Meia-luz e espuma. Combina comigo.",
      ],
      noite,
    ),
    ...poco("banho-ar", ["Olha o ar daqui. Parece que estou em festa."], (m) => m.comAr),
    ...poco(
      "banho-cheio",
      ["Nunca vi um banheiro com tanto capricho."],
      (m) => m.postos.length >= 8,
    ),
  ],
  cozinha: [
    ...poco("cozinha-nome", [
      "{nome}, esta cozinha tem o seu tempero.",
      "Oi, {nome}. Vim ver o que sai do forno.",
      "{nome}, senta um pouquinho. Eu puxo assunto.",
    ]),
    ...poco("cozinha-bebe", [
      "{Bebe} vai ouvir muita risada nesta cozinha.",
      "Um dia {bebe} vai batucar numa panela aqui.",
    ]),
    ...poco("cozinha-semana", ["Semana {semana}. Isso pede um biscoito de mentirinha."]),
    ...poco(
      "cozinha-manha",
      ["Bom dia! A cozinha acordou com vontade de conversa.", "Cozinha de manhã tem barulho bom."],
      manha,
    ),
    ...poco(
      "cozinha-tarde",
      ["Hora do lanche de mentirinha. Eu trouxe o ar.", "A luz da tarde pousa bem na bancada."],
      tarde,
    ),
    ...poco(
      "cozinha-noite",
      [
        "Cozinha de noite tem luz de segredo.",
        "Boa noite. Vim ver se sobrou biscoito.",
        "A geladeira é o abajur da madrugada.",
      ],
      noite,
    ),
    ...poco("cozinha-ar", ["Está caindo enfeite no almoço. Adorei."], (m) => m.comAr),
    ...poco("cozinha-cheia", ["Esta cozinha já tem cara de domingo."], (m) => m.postos.length >= 8),
  ],
};

/** O que ela comenta de cada coisa que está posta (uma de cada). */
const DE_CADA_ITEM: Readonly<Partial<Record<IdDoItem, string>>> = {
  /* O quarto. */
  berco: "Esse berço parece uma nuvem com pés.",
  moises: "O moisés é do tamanho de um suspiro.",
  poltrona: "Sentei na poltrona. Quer dizer, encostei.",
  comoda: "A cômoda guarda segredos e meias minúsculas.",
  prateleira: "A prateleira me contou uma história inteira.",
  estante: "Li a estante toda. Só as capas.",
  "guarda-roupa": "Entrei no guarda-roupa. Tudo é tão pequenininho.",
  pufe: "Quiquei no pufe. Ninguém viu. Só você.",
  ursinho: "Abracei o ursinho. Ficou com cheiro de sabão.",
  elefante: "O elefante prometeu nunca esquecer este quarto.",
  coelhinho: "O coelhinho está me olhando. Quer uma carona.",
  cavalinho: "Dei uma volta no cavalinho. Quiquei o caminho todo.",
  gatinho: "O gatinho quis me pegar. Escapei por pouco.",
  raposinha: "A raposinha e eu temos um plano. É segredo.",
  ovelhinha: "Contei uma ovelhinha só. Foi rápido.",
  corujinha: "A corujinha cuida da noite, eu cuido do dia.",
  esquilinho: "O esquilinho escondeu uma noz. Não vou dizer onde.",
  ourico: "Do ouriço eu gosto de longe. Bem de longe.",
  mobile: "O móbile girou sozinho. Fui eu, de leve.",
  varal: "As luzinhas do varal parecem minhas primas.",
  projetor: "Subi ao teto para ver as estrelas de perto.",
  "vaga-lumes": "Os vaga-lumes me deram uma piscadinha.",
  livrinhos: "Escolhi um livrinho. Vem ver as figuras comigo?",
  pipa: "A pipa e eu disputamos quem voa mais alto.",
  balaozinho: "Meu primo balãozinho veio morar aqui.",
  "caixinha-de-musica": "A caixinha tocou, e eu dancei.",
  planta: "Contei um segredo para a planta. Cresceu.",
  cerejeira: "Uma pétala da cerejeira pousou em mim.",
  bau: "O baú é fundo. Fui até lá conferir.",
  cabideiro: "Me pendurei no cabideiro. Escorreguei.",
  "mesa-do-cha": "O chá está servido. É de vento, mas é bom.",
  "tapete-lua": "Pisei na lua sem sair do quarto.",
  "casinha-de-luz": "Tem luz acesa na casinha. Acho que é festa.",
  "girafa-de-luz": "A girafa vê tudo antes de mim.",
  cabaninha: "A cabaninha é o meu esconderijo. Agora é nosso.",
  trenzinho: "Fui de trem até a estação e voltei. Recomendo.",
  "casa-de-bonecas": "Bati na casinha. Me convidaram para o chá.",
  "balanco-da-lua": "Pedi à lua para me balançar também.",
  "dossel-de-estrelas": "Passei por baixo das estrelas. Fiz um pedido.",
  "roda-gigante": "Lá de cima da roda dá para ver o quarto inteiro.",
  "floresta-encantada": "Hoje eu passeei na floresta sem sair do quarto.",
  /* O banho. */
  "banheira-classica": "Que banheira elegante. Entrei só para experimentar.",
  banheirinha: "A banheirinha é o meu mar particular.",
  trocador: "O trocador tem a melhor vista do banheiro.",
  toalheiro: "As toalhas e eu combinamos: de longe.",
  espelho: "O espelho disse que eu sou redonda. Obrigada.",
  patinho: "O patinho boia, eu flutuo. Formamos um time.",
  polvinho: "O polvinho me deu oito abraços.",
  sapinho: "O sapinho coaxou no meu tom.",
  cisne: "O cisne me ensinou a deslizar com classe.",
  golfinho: "O golfinho pulou por cima de mim.",
  peixinho: "O peixinho também faz bolhas. Temos assunto.",
  foquinha: "A foquinha me equilibrou no nariz.",
  caranguejinho: "O caranguejinho anda de lado. Eu ando de cima.",
  galochas: "Com essas galochas, até eu pulava na poça.",
  roupao: "Esse roupãozinho tem cheiro de nuvem.",
  samambaia: "A samambaia adora o vapor. Eu também.",
  "velas-do-banho": "Com as velinhas acesas, isto virou um spa.",
  "armario-do-banho": "Tudo dobrado no armário. Menos eu.",
  banquinho: "O banquinho me deixou mais alta.",
  aquario: "Os peixinhos acham que eu sou da família.",
  "banheira-concha": "Essa concha guarda o barulho do mar. E o meu.",
  /* A cozinha. */
  cafeteira: "A cafeteira também faz bolhas. Somos colegas.",
  bule: "O bule chiou, eu respondi.",
  panela: "A panela está cheia de ideias.",
  colheres: "Ensaiei um samba com as colheres.",
  potes: "Cada pote tem um cheirinho. Já visitei todos.",
  margaridas: "Perguntei às margaridas. Bem me quer.",
  tulipas: "As tulipas abriram só para me ver passar.",
  girassol: "O girassol me confundiu com o sol. Adorei.",
  hortela: "Passei na hortelã e fiquei cheirosa.",
  cactinho: "Com o cactinho eu mantenho distância. Muita.",
  relogio: "O relógio e eu não temos pressa.",
  cuco: "O cuco me deu um susto. Quase estourei.",
  radinho: "O radinho tocou a minha música.",
  mesinha: "Na mesinha sempre cabe mais uma.",
  cadeirao: "Sentei no cadeirão. Me senti importante.",
  fruteira: "A fruteira está mais colorida do que eu.",
  "tapete-xadrez": "Joguei dama no tapete. Perdi para mim mesma.",
  "planta-grande": "Brinquei de floresta atrás da planta grande.",
  "abajur-morango": "Um morango que acende. Já vi de tudo.",
  cristaleira: "Na cristaleira eu ando de mansinho.",
  "carrinho-de-cha": "O carrinho passou, e eu peguei carona.",
  "tapete-margarida": "Achei uma margarida do tamanho do chão.",
  vitrola: "A vitrola gira, eu giro. Fiquei tonta de música.",
  "carrinho-de-pipoca": "A pipoca pula igualzinho a mim.",
};

const DOS_ITENS = (comodo: Comodo): FalaDaCasa[] =>
  (Object.entries(DE_CADA_ITEM) as [IdDoItem, string][])
    .filter(([id]) => ITEM_POR_ID[id]?.comodo === comodo)
    .map(([id, texto]) => ({ id: `item:${id}`, texto, quando: (m) => m.postos.includes(id) }));

/** Tudo o que ela pode dizer em cada cômodo. */
export const FALAS_DA_CASA: Readonly<Record<Comodo, readonly FalaDaCasa[]>> = {
  quarto: [...poco("quarto", DE_SEMPRE.quarto), ...DE_AGORA.quarto, ...DOS_ITENS("quarto")],
  banho: [...poco("banho", DE_SEMPRE.banho), ...DE_AGORA.banho, ...DOS_ITENS("banho")],
  cozinha: [...poco("cozinha", DE_SEMPRE.cozinha), ...DE_AGORA.cozinha, ...DOS_ITENS("cozinha")],
};

/* ── As de quando ela mexe na casa ─────────────────────────────────────── */

const FALAS_AO_MEXER = {
  por: [
    "Ficou lindo!",
    "Que fofura!",
    "Combinou demais!",
    "Amei esse cantinho!",
    "Parece que sempre esteve aí.",
    "Olha só que escolha.",
    "Era isso que faltava!",
    "O cômodo sorriu.",
    "Você tem olho para isso.",
    "Que charme ficou.",
    "Já é da família!",
    "Adorei. Pode pôr mais.",
  ],
  mover: [
    "Ficou ótimo aí!",
    "Bem melhor!",
    "Gostei desse lugar!",
    "Que arrumação!",
    "Agora respirou.",
    "Aí brilha mais.",
    "Mudou tudo, hein?",
    "Boa ideia.",
    "Eu teria posto aí também.",
    "Um pouquinho para cá, e pronto.",
  ],
  tirar: [
    "Tirei. Quer pôr outra coisa?",
    "Guardei com carinho.",
    "Abriu espaço para uma ideia nova.",
    "Fica guardado aqui comigo.",
    "Assim também é bonito.",
  ],
} as const;
export type JeitoDeMexer = keyof typeof FALAS_AO_MEXER;
export const POCO_AO_MEXER = Object.fromEntries(
  Object.entries(FALAS_AO_MEXER).map(([k, f]) => [k, poco(`mexer-${k}`, f)]),
) as unknown as Readonly<Record<JeitoDeMexer, readonly FalaDaCasa[]>>;

/* ── Qual frase, agora ─────────────────────────────────────────────────── */

/** Os ids das frases já ditas, da mais antiga à mais nova. */
export type Ditas = readonly string[];
const MAXIMO_DE_DITAS = 400;

export function lerDitas(bruto: unknown): Ditas {
  if (!Array.isArray(bruto)) return [];
  return [...new Set(bruto.filter((x): x is string => typeof x === "string"))].slice(
    -MAXIMO_DE_DITAS,
  );
}

const ehDeAgora = (f: FalaDaCasa) => !!f.quando || f.texto.includes("{");

/** A frase cabe neste momento, e tem com o que preencher os moldes. */
export const cabe = (f: FalaDaCasa, m: MomentoDaCasa) =>
  (!f.quando || f.quando(m)) &&
  (!f.texto.includes("{nome}") || !!m.nome?.trim()) &&
  (!f.texto.includes("{semana}") || m.semana != null);

/** Um número fixo para cada frase e cada semente: cada mãe ouve numa ordem. */
function sorte(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
}

export type FalaEscolhida = { texto: string; ditas: Ditas };

/**
 * A próxima frase de um poço: uma que ela nunca ouviu (a de agora e a de sempre
 * se revezam, para o nome dela não aparecer a cada frase) e, ouvidas todas, a
 * que descansou mais. Nunca a última dita, se houver outra.
 */
export function proximaDoPoco(
  falas: readonly FalaDaCasa[],
  m: MomentoDaCasa,
  ditas: Ditas,
  semente: string,
): FalaEscolhida {
  const podem = falas.filter((f) => cabe(f, m));
  const quando = new Map(ditas.map((id, i) => [id, i]));
  const novas = podem
    .filter((f) => !quando.has(f.id))
    .sort((a, b) => sorte(semente + a.id) - sorte(semente + b.id));
  const porId = new Map(falas.map((f) => [f.id, f]));
  const ultima = [...ditas].reverse().find((id) => porId.has(id));
  const querDeAgora = !ultima || !ehDeAgora(porId.get(ultima)!);
  const escolhida =
    novas.find((f) => ehDeAgora(f) === querDeAgora) ??
    novas[0] ??
    [...podem].sort((a, b) => quando.get(a.id)! - quando.get(b.id)!)[0]!;
  return {
    texto: preencher(
      escolhida.texto,
      { nomeDela: m.nome, nomeDoBebe: m.bebe },
      { semana: m.semana },
    ),
    ditas: lerDitas([...ditas.filter((id) => id !== escolhida.id), escolhida.id]),
  };
}

/** A próxima frase dela neste cômodo. */
export const proximaFala = (m: MomentoDaCasa, ditas: Ditas, semente: string) =>
  proximaDoPoco(FALAS_DA_CASA[m.comodo], m, ditas, semente);

/* ── Quanto ela fica ───────────────────────────────────────────────────── */

/** "Depois de uns 5 segundos ali sair" (o dono). */
export const TEMPO_DA_FALA = 5000;
/** A frase que traz um item espera o toque um pouco mais. */
export const TEMPO_DO_CONVITE = 9000;
/** De noite ela é encontrada dormindo, e também não fica o tempo todo. */
export const TEMPO_DO_SONO = 8000;
/** Sem ninguém mexer em nada, ela volta sozinha de vez em quando. */
export const TEMPO_ATE_VOLTAR = 35000;
export const VOLTAS_SOZINHA = 4;
