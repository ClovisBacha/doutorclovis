/**
 * AS FALAS DA BOLHA (16/12/2026) — os poços de frases, cada um com folga para
 * a frase usada descansar antes de voltar. Quem escolhe é `conversa.ts`.
 *
 * A régua (a catraca está em `conversa.test.ts`, e lê TODAS as daqui):
 * - nunca conduta, nunca promessa de efeito, nada de corpo nem de noite mal
 *   dormida no pós-parto (`CONDUTA_DO_POS`): as falas valem nas duas fases;
 * - o bebê sem gênero; a mãe sem adjetivo que suponha o que ela vive;
 * - sem cobrança: o que ela não fez nunca é assunto;
 * - sem travessão nem emoji.
 *
 * Os moldes: `{nome}` (a mãe; a frase some se não há nome), `{bebe}` ("Helena"
 * ou "o bebê"), `{Bebe}` no começo da frase, `{dobebe}` ("de Helena"/"do
 * bebê"), `{n}` um número, `{r}` o que ela contou.
 *
 * ⚠️ O id de cada frase é o nome do poço e a posição: frase nova entra no FIM.
 */

import type { Faixa } from "~/lib/bolha/conversa";
import type { Pilar, Preocupacao, Sentir } from "~/lib/plano/respostas";

export type Linha = { id: string; texto: string };

const poco = (nome: string, frases: readonly string[]): readonly Linha[] =>
  frases.map((texto, i) => ({ id: `${nome}:${i}`, texto }));

const pocos = <K extends string>(nome: string, mapa: Readonly<Record<K, readonly string[]>>) =>
  Object.fromEntries(
    Object.entries<readonly string[]>(mapa).map(([k, f]) => [k, poco(`${nome}-${k}`, f)]),
  ) as unknown as Readonly<Record<K, readonly Linha[]>>;

/* ── A chegada ─────────────────────────────────────────────────────────── */

export const SAUDACOES = pocos<Faixa>("ola", {
  madrugada: [
    "Acordada a essa hora? Estou aqui com você.",
    "Madrugada quieta. Eu fico de companhia.",
    "Oi, {nome}. A casa está em silêncio, e eu também falo baixinho.",
    "A lua e eu fazemos plantão juntas. Pode chegar.",
    "Ainda é noite lá fora. Eu fico por aqui o tempo que for.",
    "Oi. Nesta hora eu brilho menos, para não incomodar.",
    "Só nós duas acordadas, {nome}. Eu gosto dessa companhia.",
    "Que hora tranquila para uma conversa pequena.",
    "Psiu. Estou aqui, sem pressa nenhuma.",
    "As estrelas mandaram um oi. Eu também.",
  ],
  manha: [
    "Bom dia, {nome}.",
    "Bom dia! Começamos juntas?",
    "Bom dia, que bom te ver.",
    "Oi, {nome}. O dia acabou de abrir a porta.",
    "Bom dia. Eu já estava espiando a janela.",
    "Olha quem chegou. Bom dia, {nome}.",
    "Bom dia. Guardei o primeiro raio de sol para você.",
    "Oi! Eu acordei flutuando, para variar.",
    "Bom dia, {nome}. Vamos devagar ou vamos já?",
    "Manhã nova, conversa nova. Bom dia.",
    "Bom dia. Estava aqui pensando em você.",
    "Oi, {nome}. Café de um lado, eu do outro.",
    "Bom dia! Hoje eu estou especialmente redonda.",
    "Chegou a minha hora preferida: a de te ver.",
    "Bom dia. O dia ainda está em branco, que delícia.",
    "Bom dia, {nome}. Já abriu a janela hoje?",
    "Oi. Bom dia para você e para {bebe}.",
  ],
  tarde: [
    "Boa tarde, {nome}.",
    "Oi, boa tarde.",
    "Boa tarde! Passei para te ver.",
    "Oi, {nome}. Metade do dia já foi, e a melhor companhia chegou.",
    "Boa tarde. Bolha também faz visita.",
    "Que bom te ver no meio do dia.",
    "Boa tarde, {nome}. Senta um pouquinho comigo?",
    "Oi! Vim flutuando até aqui.",
    "Boa tarde. Trouxe assunto.",
    "Oi, {nome}. Como vai esse dia aí?",
    "Uma pausa no meio da tarde, só para nós.",
    "Boa tarde. Eu estava torcendo para você aparecer.",
    "Oi. A tarde fica melhor com você.",
    "Boa tarde para você e para {bebe}.",
    "Olha só, {nome}: bem na hora da minha pausa.",
  ],
  noite: [
    "Boa noite, {nome}.",
    "Oi, boa noite.",
    "Boa noite! O dia foi longo?",
    "Oi, {nome}. O dia está guardando as coisas, e a gente também.",
    "Boa noite. Eu já baixei a luz por aqui.",
    "Que bom terminar o dia com você.",
    "Boa noite, {nome}. Tira o sapato e chega mais.",
    "Oi. A lua já chegou, só faltava você.",
    "Boa noite. Hoje eu quero saber do seu dia.",
    "Chegou a hora mansa do dia. Oi, {nome}.",
    "Boa noite. Guardei um cantinho de céu para nós.",
    "Oi, {nome}. Ainda cabe uma conversa pequena hoje.",
    "Boa noite para você e para {bebe}.",
    "O dia já fez a sua parte. Agora é a nossa vez.",
    "Boa noite. Passei para te dar um oi antes das estrelas.",
    "Olha quem veio fechar o dia comigo. Boa noite.",
  ],
});

/** A pergunta do humor, depois do assunto do dia. */
export const COMO_VOCE_ESTA = poco("como", [
  "Como você está hoje?",
  "E você, como está hoje?",
  "Me conta: como você está?",
  "Como está aí dentro de você hoje?",
  "Que cara tem o seu dia?",
  "Agora você: como está se sentindo?",
  "E o seu dia, está como?",
]);

/** Quando o assunto já terminou numa pergunta, esta vem primeiro. */
export const ANTES_DISSO = poco("antes", [
  "Mas antes: como você está hoje?",
  "Primeiro me conta: como você está?",
  "Só que antes eu quero saber de você. Como está hoje?",
  "E, antes de tudo, como você está?",
  "E aí dentro, como está hoje?",
  "Agora eu quero ouvir você. Como está?",
  "E o seu dia, como está?",
]);

/** O olá em poucas letras: o céu da tela já diz "Bom dia, Marina". */
export const OLA_CURTO = poco("ola-curto", [
  "Oi, {nome}.",
  "Oi, oi.",
  "Cheguei.",
  "Oi, você.",
  "Estou aqui.",
  "Olá, {nome}.",
  "Oi! Sou eu.",
]);

/** A pergunta do humor em poucas letras, para a fala comprida caber no balão. */
export const COMO_CURTO = poco("como-curto", [
  "E você, hoje?",
  "E você, como está?",
  "Como você está?",
  "E o seu dia?",
  "Como vai você?",
  "E hoje, como está?",
  "Me conta de você?",
]);

/** O mesmo, quando o assunto já terminou numa pergunta. */
export const ANTES_CURTO = poco("antes-curto", [
  "Mas antes: e você?",
  "Antes, como você está?",
  "Primeiro: como está hoje?",
  "Só que antes: e você?",
  "Mas e você, como está?",
]);

/** Ela volta no mesmo período do dia: a Bolha não dá bom-dia de novo. */
export const DE_VOLTA = poco("de-volta", [
  "Oi de novo.",
  "Voltou! Que bom.",
  "Olha você aqui outra vez.",
  "Já estava com saudade.",
  "Que bom, mais um pouquinho de conversa.",
  "Você de volta, e eu flutuando de contente.",
  "Oi, {nome}. Senti que você vinha.",
  "Chegou na hora certa.",
  "De volta ao nosso cantinho.",
]);

/* ── Os assuntos do dia ────────────────────────────────────────────────── */

/** Ela ficou uns dias sem vir. Nunca cobrança: só a alegria de voltar. */
export const VOLTA = pocos<"curta" | "media" | "longa">("volta", {
  curta: [
    "Que bom te ver de novo. Eu guardei o seu lugar.",
    "Uns dias sem conversa, e eu juntei um monte de assunto.",
    "Olha quem voltou. Está tudo do jeitinho que você deixou.",
    "Eu não contei os dias. Está bem, contei um pouquinho.",
    "Você voltou, e eu dei até uma cambalhota.",
    "A conversa continua de onde parou, sem pressa.",
  ],
  media: [
    "Faz {n} dias que a gente não conversa. Que bom que você veio.",
    "Eu estava aqui, flutuando e pensando em você.",
    "A vida enche mesmo. O importante é que agora você está aqui.",
    "Aposto que aconteceu muita coisa. Eu quero ouvir.",
    "O seu cantinho ficou te esperando, e eu fiz companhia.",
  ],
  longa: [
    "Quanto tempo! Eu fiquei tão feliz de ver você chegar.",
    "Fazia tempo, e eu não esqueci de você nem um dia.",
    "Que saudade de conversar com você. Vamos recomeçar de leve?",
    "Você voltou. Não falta explicar nada, só chegar.",
  ],
});

/** Faltam N dias, pela contagem (`MARCOS_DA_CONTAGEM`). */
export const FALTAM: Readonly<Record<number, string>> = {
  250: "Pela contagem, faltam 250 dias para conhecer {bebe}. Dá para ler uns bons livros até lá.",
  200: "Faltam 200 dias, pela contagem. Eu já separei a roupa.",
  150: "Faltam 150 dias, pela contagem. Cinco meses de conversa entre nós.",
  120: "Pela contagem, faltam 120 dias. {Bebe} e você já são velhos conhecidos.",
  100: "Faltam 100 dias, pela contagem! Começou a fase dos dois dígitos amanhã.",
  75: "Pela contagem, faltam 75 dias. Guarda um pouquinho de cada um.",
  50: "Faltam 50 dias, pela contagem. Eu ando flutuando mais alto.",
  30: "Pela contagem, falta um mês. Mas é {bebe} quem escolhe o dia.",
  20: "Faltam uns 20 dias, pela contagem. O calendário sugere, {bebe} decide.",
  10: "Uns dez dias, pela contagem. Eu fico aqui, do ladinho, até a hora que for.",
};

/** Depois das 12 semanas de vida, a cada mês completo de {bebe}. */
export const MESVERSARIO = poco("mesversario", [
  "Hoje {bebe} completa {n} meses. Parabéns para vocês dois.",
  "{n} meses de {bebe} hoje! Eu trouxe confete.",
  "Feliz {n} meses para {bebe}, e para a mãe também.",
  "Hoje faz {n} meses que vocês se conheceram cara a cara.",
]);

/** As 12 semanas completas: a trilha do 4º trimestre terminou, e a Bolha fica. */
export const FORMOU = poco("formou", [
  "As 12 semanas de vocês estão completas, e eu continuo por aqui.",
  "A trilha terminou, a conversa não.",
  "Doze semanas na bagagem, e a gente segue se vendo.",
]);

/** As datas do calendário (mês-dia). */
export const DATAS: Readonly<Record<string, string>> = {
  "01-01": "Ano novo, folha em branco. Que o seu tenha muita coisa boa escrita.",
  "03-08": "Hoje é dia das mulheres, e eu conheço uma bem especial.",
  "06-12": "Hoje é dia dos namorados. Vale bilhete para quem você ama, e para você também.",
  "06-24": "É São João. Tem cheiro de milho por aí?",
  "09-22": "A primavera está chegando. Eu adoro, só fujo dos espinhos.",
  "10-12": "Hoje é dia das crianças. Lembra da sua brincadeira preferida?",
  "12-24": "É véspera de Natal. Eu me ofereci para ser enfeite da árvore.",
  "12-25": "Feliz Natal. Que hoje tenha risada boa e um cantinho de sossego.",
  "12-31": "Último dia do ano. Olha para trás um instante: quanta coisa você viveu.",
};
export const DIA_DAS_MAES = "Hoje é dia das mães, e eu acordei com vontade de te dar parabéns.";

/** O humor de ontem: cada frase já termina perguntando do de hoje. */
export const ONTEM = pocos<"Ótima" | "Bem" | "Normal" | "Cansada" | "Enjoada" | "Triste">("ontem", {
  Ótima: [
    "Ontem você estava ótima, e eu fiquei brilhando por causa disso. E hoje?",
    "Ontem o seu dia estava lindo. Sobrou um pedaço para hoje?",
    "Ainda estou com o seu sorriso de ontem. Como você está hoje?",
    "Ontem foi dia bom, eu anotei. E este aqui, como começou?",
    "Você ontem estava daquelas que iluminam a sala. E hoje?",
  ],
  Bem: [
    "Ontem você me disse que estava bem. Continua assim hoje?",
    "Ontem foi um dia bom. Como está sendo o de hoje?",
    "Guardei o seu “bem” de ontem. Qual é a palavra de hoje?",
    "Ontem estava tudo em ordem por aí. E hoje, como você está?",
  ],
  Normal: [
    "Ontem foi um dia comum, desses que a gente nem nota. E hoje?",
    "Ontem você estava no meio do caminho entre lá e cá. Hoje pendeu para que lado?",
    "O dia de ontem passou de mansinho. Como está o de hoje?",
    "Ontem nem sol nem chuva, você me contou. E hoje, como está?",
  ],
  Cansada: [
    "Ontem você me disse que estava cansada. Como está hoje?",
    "Pensei em você depois de ontem. O cansaço deu uma folga?",
    "Ontem o dia pesou, eu lembro. E hoje, está mais leve?",
    "Ontem a bateria estava no fim. Quanto tem hoje?",
    "Você chegou cansada aqui ontem. Hoje eu quero saber primeiro de você: como está?",
    "Ontem a gente foi devagar. Hoje é devagar de novo, ou você acordou diferente?",
    "Eu torci para a sua noite ser boa, depois do dia de ontem. Como você está?",
  ],
  Enjoada: [
    "Ontem o enjoo estava chato. Como você está hoje?",
    "Lembrei de você: ontem não foi fácil. E hoje?",
    "Ontem o estômago mandou no dia. Hoje quem manda é você?",
    "Depois de ontem, eu cheguei pisando leve. Como está hoje?",
    "Ontem foi um dia enjoado, em todos os sentidos. E este?",
  ],
  Triste: [
    "Ontem o dia estava pesado, e eu pensei em você. Como está hoje?",
    "Eu lembro que ontem foi difícil. Estou aqui. E hoje?",
    "Obrigada por ter me contado como estava ontem. Como você está agora?",
    "Vim quietinha, depois de ontem. Como você está hoje?",
  ],
});

/** Três dias ou mais de cansaço, contados por ela. */
export const CANSADA_HA_DIAS = poco("cansada-seguida", [
  "Faz {n} dias que você me conta que está cansada. Eu presto atenção. E hoje?",
  "São {n} dias puxados seguidos. Hoje a conversa é curtinha: como você está?",
  "Dia {n} de cansaço, pelas minhas contas. Quem pode dividir alguma coisa com você? E como está agora?",
  "Você vem de {n} dias pesados. Sem tarefa nenhuma por enquanto: como está hoje?",
]);

export const FECHOU_ONTEM = poco("fechou-ontem", [
  "Ontem você fez todos os cuidados do dia. Eu contei para todo mundo.",
  "Ontem foi dia completo. Hoje vale ir no embalo, ou só curtir.",
  "Dia inteiro cuidado, ontem. Eu ainda estou comemorando.",
  "Ontem a sua última estrela acendeu. Que vista bonita daqui.",
  "Você fechou o dia de ontem com tudo. Que capricho.",
]);

export const FEZ_ONTEM = pocos<"aula" | "movement" | "meditation" | "bonding" | "gratitude">(
  "fez-ontem",
  {
    aula: [
      "Ontem você fez a aula. Alguma coisa ficou na cabeça?",
      "Da aula de ontem, o que você contaria para uma amiga?",
      "Você aprendeu uma coisa nova ontem. Hoje tem outra esperando.",
    ],
    movement: [
      "Ontem você mexeu o corpo comigo. Eu fiquei toda animada.",
      "Ainda estou alongada de ontem. E você?",
      "Ontem teve movimento. Gostei da nossa dupla.",
    ],
    meditation: [
      "Ontem a gente respirou juntas. Ficou um silêncio bom aqui.",
      "Lembra da pausa de ontem? Eu ainda estou flutuando por lá.",
      "A respiração de ontem foi o meu momento preferido do dia.",
    ],
    bonding: [
      "Ontem {bebe} ouviu a sua voz, e eu ouvi também.",
      "Que bonita a leitura de ontem. Eu fiquei quietinha escutando.",
      "Ontem teve história. Qual parte você leria de novo?",
    ],
    gratitude: [
      "Ontem você guardou uma coisa boa comigo. Está em lugar seguro.",
      "Reli a coisa boa que você guardou ontem. Sorri sozinha.",
      "O seu potinho de coisas boas cresceu ontem.",
    ],
  },
);

/** Uma coisa boa que ela guardou na gratidão (`{quando}`: "há um mês"; `{atras}`: "um mês atrás"). */
export const LEMBRANCA = poco("lembranca", [
  "{Quando} você guardou isto comigo: {r}.",
  "Olha o que eu achei no seu potinho de coisas boas, de {atras}: {r}.",
  "Lembra disto? {r}. Foi {quando}.",
  "Passeando pelas suas coisas boas, parei nesta: {r}.",
  "Hoje eu trouxe uma lembrança sua de {atras}: {r}.",
  "{Quando} o seu dia teve isto: {r}. Eu não esqueci.",
  "Tem coisa que merece ser relida: {r}.",
  "Uma frase sua, de {atras}, para começar bem: {r}.",
]);

export const QUARTINHO = poco("quartinho", [
  "Passei na Casa e vi novidade: {r}. Adorei.",
  "O cantinho {dobebe} mudou. Reparei logo: {r}.",
  "Tem coisa nova na Casa: {r}. Quero fazer uma visita.",
  "Fui espiar a Casa e encontrei isto: {r}. Você tem bom gosto.",
  "Cada dia a Casa fica mais de vocês. Hoje eu notei: {r}.",
  "Dei uma volta na Casa e quase esbarrei na novidade: {r}.",
]);

/** A chama: nas semanas cheias (7, 14, 21…) e, de vez em quando, no meio. */
export const CHAMA_CHEIA = poco("chama-cheia", [
  "{n} dias seguidos se cuidando. Isso é ser esperta.",
  "{n} dias seguidos! A sua chama já ilumina a trilha inteira.",
  "Hoje a sua chama faz {n} dias. Eu acendi uma velinha para combinar.",
  "{n} dias de você por você. Que sequência.",
  "Contei duas vezes para ter certeza: {n} dias seguidos.",
  "{n} dias sem faltar com você. Eu aplaudi sem mãos.",
]);
export const CHAMA = poco("chama", [
  "A sua chama está em {n} dias. Quentinha.",
  "{n} dias de chama. Eu chego perto, mas não muito.",
  "Faz {n} dias que você aparece para você. Bonito de ver.",
  "A chama segue acesa: {n} dias.",
  "Olhei a sua chama antes de vir: {n} dias, firme.",
  "{n} dias seguidos. Pequenos, mas todos seus.",
]);

/** O que ela contou no "Montar o meu plano", antes de ter conta. */
export const DO_SENTIR = pocos<Sentir>("sentir", {
  tranquila: [
    "Quando a gente se conheceu, você estava tranquila. Como está hoje?",
    "Lembro do seu jeito tranquilo do primeiro dia. E hoje, como você está?",
  ],
  animada: [
    "Você chegou aqui animada, e isso contagia. Como está hoje?",
    "No nosso primeiro dia você estava animada. Como está hoje?",
  ],
  cansada: [
    "Quando a gente se conheceu, você andava cansada. Como está isso agora?",
    "No primeiro dia você me contou do cansaço. E hoje, como você está?",
  ],
  ansiosa: [
    "Quando a gente se conheceu, a sua cabeça andava a mil. E agora, como está?",
    "No primeiro dia o seu coração estava acelerado, eu lembro. Como está hoje?",
  ],
  "de-tudo": [
    "No primeiro dia você sentia um pouco de tudo. O que está falando mais alto hoje?",
    "Você chegou aqui com um monte de sentimento junto. Como está essa mistura hoje?",
  ],
});

export const DA_PREOCUPACAO = pocos<Exclude<Preocupacao, "nenhuma">>("preocupacao", {
  semanas: [
    "Você queria saber o que acontece em cada semana. Olha quanta coisa já sabe.",
    "Lembra que cada semana era um mistério? Hoje tem mais uma peça na trilha.",
    "Você me pediu para entender as semanas. Estou cumprindo, um dia por vez.",
  ],
  ansiedade: [
    "Você me contou que às vezes a cabeça dispara. Hoje eu tenho três minutos de calma guardados.",
    "Se os pensamentos correrem hoje, eu ando devagar para equilibrar.",
    "Eu lembro que tem dia agitado aí dentro. Este pode ser dos mansos.",
  ],
  tempo: [
    "Você me disse que falta tempo para você. Hoje eu só peço dois minutos.",
    "Tempo só seu: eu lembro que era isso que faltava. Cabe um pouquinho hoje?",
    "Pensei no seu tempo, que anda curto. Por isso eu vou direto ao assunto.",
  ],
  corpo: [
    "Você anda reparando nas mudanças do corpo, eu lembro. Olha para você hoje como olharia para uma amiga.",
    "O seu corpo anda contando uma história grande. Hoje cabe um obrigada, só de você para você.",
    "Espelho gentil hoje, combinado? Você me contou que esse era um assunto seu.",
  ],
  parto: [
    "O dia do parto andava na sua cabeça. Hoje é só hoje, e a gente fica aqui.",
    "Eu lembro que você pensa no grande dia. Quando quiser falar disso, eu escuto.",
    "O grande dia chega quando chegar. Este aqui é seu.",
  ],
  sozinha: [
    "Você me contou que às vezes se sente sozinha nisso. Hoje eu já cheguei.",
    "Lembra que você não queria viver isso sozinha? Somos duas, no mínimo.",
    "Se hoje bater aquela sensação de estar só, me chama. Eu venho flutuando.",
  ],
  "mundo-do-bebe": [
    "Você queria entender o mundo {dobebe}. A leitura da semana tem um pedacinho.",
    "O mundo {dobebe} é novo para todo mundo, até para {bebe}. A gente aprende junto.",
    "Lembra que você queria conhecer {bebe} por dentro? Cada dia traz uma pista.",
  ],
  sono: [
    "As noites andavam curtas, você me contou. Hoje eu falo baixinho e peço pouco.",
    "Depois de noite curta, conversa curta. Eu lembro do que você me disse.",
    "Você me falou das noites picadas. Hoje, se sobrar um intervalo, é seu.",
  ],
});

export const DO_PILAR = pocos<Pilar>("pilar", {
  aprender: [
    "Você quis aprender sobre cada semana, e olha aonde já chegou.",
    "Aprender era um dos seus planos, eu lembro. Está indo bonito.",
    "Uma curiosa como você me dá gosto de ensinar.",
  ],
  calma: [
    "Você quis cultivar momentos de calma. Hoje eu reguei esse jardim um pouquinho.",
    "Calma era uma das suas escolhas, lembra? Vamos procurar um minuto assim.",
    "No seu plano tinha calma escrito bem grande. Eu não esqueci.",
  ],
  mexer: [
    "Você quis mexer o corpo com leveza. Eu ainda estou no clima.",
    "Leveza era a palavra do seu plano. Eu entendo disso, sou uma bolha.",
    "Mexer o corpo era um plano seu. Nem que seja uma dancinha na cozinha.",
  ],
  vinculo: [
    "Você quis criar vínculo com {bebe}. Isso se faz em conversa pequena, como esta.",
    "Lembra do seu plano? Tinha {bebe} bem no meio. Hoje também tem.",
    "Entre você e {bebe} tem um fio. Eu vejo daqui.",
  ],
  memorias: [
    "Você quis guardar as memórias boas. Hoje já apareceu alguma?",
    "Guardar memórias era um plano seu, e eu sou boa de guardar.",
    "Um dia destes vai virar lembrança. Fica de olho para a gente guardar.",
  ],
});

export const PRIMEIRA_VEZ = poco("primeira-vez", [
  "É a sua primeira vez nisso, e a minha com você. A gente aprende junta.",
  "Primeira vez é tudo novidade. Ninguém nasce sabendo, nem bolha.",
  "Tudo pela primeira vez: que sorte a minha acompanhar.",
]);

/** A Bolha reparou no jeito dela (o que ela costuma aceitar a esta hora). */
export const JEITO = pocos<"aula" | "movement" | "meditation" | "bonding" | "gratitude" | "dormir">(
  "jeito",
  {
    aula: ["Reparei que {hora} é a sua hora de aprender. Guardei esse horário."],
    movement: ["Reparei que {hora} você gosta de se mexer. Já vim de tênis."],
    meditation: [
      "Reparei que {hora} você gosta de respirar comigo. Guardei esse horário para nós.",
    ],
    bonding: ["Reparei que {hora} é quando você lê para {bebe}. Virou um costume bonito."],
    gratitude: ["Reparei que {hora} é quando você guarda as coisas boas. Já trouxe o potinho."],
    dormir: ["Reparei que {hora} você gosta de um som baixinho. Deixei separado."],
  },
);

/** Mais tarde no mesmo dia: o que ela já fez (`{r}`: "fez a aula e respirou comigo"). */
export const HOJE_JA = poco("hoje-ja", [
  "Hoje você já {r}. Que dia bem cuidado.",
  "Pelas minhas contas, hoje você já {r}.",
  "Você já {r} hoje. Eu vi, e gostei.",
  "Recapitulando o seu dia: você já {r}.",
  "Hoje você já {r}. O resto é lucro.",
  "Contei para as estrelas que hoje você já {r}.",
]);

/** Os pensamentos soltos da Bolha: o que ela diz quando não há assunto, ou ao ser tocada. */
export const PENSAMENTOS = poco("pensamento", [
  "Hoje eu tentei ficar parada e saí voando. Acontece.",
  "Sabia que uma bolha nunca é igual a outra? Mãe também não.",
  "Se eu tivesse bolso, levava um pedaço do seu riso.",
  "Eu vi o meu reflexo na janela e me achei bem redonda.",
  "Estou treinando para ser calma. Por enquanto sou só transparente.",
  "O vento me contou uma fofoca, mas eu não guardo segredo de vento.",
  "Hoje eu acordei com vontade de elogiar alguém. Você está linda.",
  "Toda bolha tem um arco-íris dentro. Gente também, só que escondido.",
  "Se o dia fosse um botão, eu apertava bem de leve.",
  "Eu gosto de quando você chega. A tela fica mais clara.",
  "Andei pensando: descanso também é coisa feita.",
  "Hoje eu segui uma nuvem por dez minutos. Recomendo.",
  "Dizem que bolha dura pouco. Ninguém avisou a mim.",
  "Eu não tenho mãos, mas se tivesse batia palma para você.",
  "Coisa pequena também conta. Olha o meu tamanho.",
  "Hoje eu queria ser um chá, só para ficar na sua xícara.",
  "Guardei um silêncio bom aqui. Quer dividir?",
  "O céu de hoje tem uma cor que eu não sei o nome. Dá uma olhada.",
  "Às vezes eu só fico flutuando e gostando de você.",
  "Eu conheço muitos jeitos de ser forte. Pedir colo é um deles.",
  "Se alguém perguntar, a gente estava em reunião.",
  "Aprendi uma palavra nova hoje: sossego. Combina com você.",
  "Tem dia que é só para passar, e tudo bem.",
  "Eu ri sozinha agora há pouco. Coisa de bolha.",
  "Você já bebeu água com calma hoje, olhando pela janela?",
  "Meu plano de hoje: flutuar, brilhar e te ouvir. Nessa ordem.",
  "Um dia eu ainda aprendo a assobiar.",
  "Fiz uma lista do que eu gosto em você. Acabou o papel.",
  "O mundo corre. Eu flutuo. Fica comigo um minuto?",
  "Hoje eu troquei de lado para ver você de outro ângulo. Continua ótimo.",
  "Quem inventou a pausa merecia uma estátua.",
  "Eu ouvi dizer que {bebe} tem a melhor mãe da rua.",
  "Se eu estourar de felicidade, não se assuste. Eu volto.",
  "Uma coisa bonita por dia já dá um ano inteiro.",
  "Tem horas em que a melhor resposta é um cafuné.",
  "Eu sou leve porque não carrego o dia de ontem.",
  "Hoje eu estou de bom humor. Pode aproveitar.",
  "Já notou como a sua voz muda quando fala {dobebe}?",
  "Eu faria um bolo, mas viraria espuma.",
  "Obrigada por passar aqui. Eu gosto dos nossos minutos.",
  "Pensa numa pessoa querida por três segundos. Pronto, melhorou a minha tarde.",
  "Se der vontade de não fazer nada, eu acompanho.",
]);

/* ── Ela contou como está ──────────────────────────────────────────────── */

export const REACOES = pocos<"Ótima" | "Bem" | "Normal" | "Cansada" | "Enjoada">("reacao", {
  Ótima: [
    "Que bom! Esse dia merece ser aproveitado.",
    "Adoro te ver assim. Vamos nessa?",
    "Dá para sentir daqui. Eu até brilhei mais.",
    "Ótima é uma palavra linda em você.",
    "Então hoje a gente vai no embalo.",
    "Guardei esse seu ótima no meu potinho.",
    "Que delícia de resposta. Vamos espalhar isso pelo dia.",
    "Isso pede uma voltinha no ar. Pronto, dei.",
    "Dia assim a gente celebra até com água.",
    "Que alegria. Segura esse momento um segundo.",
    "Eu sabia que hoje tinha cara de dia bom.",
  ],
  Bem: [
    "Que bom. Vamos fazer o dia render um pouquinho?",
    "Bom saber. Eu tenho uma ideia.",
    "Bem já é muito. Vamos devagar e sempre.",
    "Gostei. Estar bem é um bom lugar para começar.",
    "Boa notícia. Trouxe uma coisinha para combinar.",
    "Anotado com letra bonita: bem.",
    "Que bom ouvir isso de você.",
    "Então está tudo no lugar para um momento nosso.",
    "Bem, obrigada por perguntar de volta. Eu também estou.",
    "Dia bom, sem alarde. Desses que eu gosto.",
    "Perfeito. Olha o que eu separei.",
    "Fico contente. Vamos cuidar para continuar assim.",
    "Isso me deixa flutuando um palmo mais alto.",
  ],
  Normal: [
    "Dia comum também conta. Um cuidado pequeno já muda o tom.",
    "Entendi. Vamos de leve hoje.",
    "Dia comum é onde mora quase tudo que é bom.",
    "Nem lá nem cá. Então eu trouxe uma coisa do tamanho certo.",
    "Tudo bem ser um dia qualquer. Eu gosto deles.",
    "Um dia de semana na alma. Eu entendo.",
    "Certo. Nada de fogos hoje, só um carinho pequeno.",
    "Dia neutro combina com coisa simples.",
    "Nem todo dia faz barulho. Este pode ser manso.",
    "Entendido. A gente põe uma corzinha, se você quiser.",
    "Dia assim pede pouca coisa e boa companhia.",
  ],
  Cansada: [
    "Dia puxado, né? Hoje a gente vai devagar, só o que couber.",
    "Cansaço pesa. Vamos com calma, e o que não der fica para amanhã.",
    "Então hoje eu falo pouco e fico perto.",
    "Você fez muita coisa, mesmo que ninguém tenha contado.",
    "Hoje a régua é outra: uma coisinha só já está ótimo.",
    "Encosta um pouco. O mundo espera cinco minutos.",
    "Eu entendi. Nada de lista comprida hoje.",
    "Dia de bateria baixa. A gente liga o modo suave.",
    "Obrigada por me contar. Fica o tempo que quiser.",
    "Hoje vale fazer só a metade, e devagar.",
    "Corpo cansado, conversa curta. Só uma ideia.",
    "Que bom que você veio mesmo assim. Vamos no mínimo.",
    "Hoje quem manda é o seu ritmo.",
    "Um dia de cada tamanho. Este é dos pequenos.",
  ],
  Enjoada: [
    "Que dia chato. Hoje vale ir bem devagar.",
    "Poxa. Vamos com calma, e eu fico aqui com você.",
    "Enjoo não manda aviso, né? Eu fico quietinha por perto.",
    "Que coisa chata. Hoje não tem pressa para nada.",
    "Então hoje é tudo no pianinho.",
    "Sinto muito. Fica parada um pouco, que eu flutuo por nós duas.",
    "Dia assim ninguém merece. Vou falar baixinho.",
    "Entendi. Só uma coisa leve, e só se der vontade.",
    "Eu queria poder soprar isso para longe.",
    "Respeito total ao seu estômago hoje.",
  ],
});

/** A virada de ontem para hoje. */
export const VIRADA = pocos<"melhorou" | "pesou" | "cansada-de-novo" | "bem-de-novo">("virada", {
  melhorou: [
    "Olha a diferença de ontem para hoje. Que bom te ver assim.",
    "Ontem estava mais pesado, e hoje você chegou com outra cara. Adorei.",
    "Que virada boa de ontem para cá.",
    "O dia de ontem passou mesmo. Fiquei feliz por você.",
    "Ontem eu torci daqui. Parece que chegou até aí.",
    "Que alívio bom ouvir isso, depois de ontem.",
  ],
  pesou: [
    "Ontem estava mais leve, eu lembro. Os dias têm dessas, e este passa.",
    "De ontem para hoje o dia engrossou. Vamos bem devagar.",
    "Ontem você voou, hoje a gente anda a pé. Sem problema.",
    "Dia bom, dia puxado, é a mesma estrada. Eu vou junto.",
    "Hoje pesou mais que ontem. Então eu deixo tudo mais leve por aqui.",
  ],
  "cansada-de-novo": [
    "Mais um dia puxado. Eu não vou pedir quase nada.",
    "Ainda cansada, né? Então hoje é só o mínimo, bem de leve.",
    "De novo um dia pesado. Obrigada por vir me contar.",
    "Dois dias assim pedem um pedacinho de sossego.",
    "Continua puxado por aí. Eu continuo por aqui.",
    "Outro dia comprido. Hoje eu faço a conversa curtinha.",
  ],
  "bem-de-novo": [
    "Mais um dia bom. Estou começando a me acostumar.",
    "Dois dias bons seguidos. Eu vou anotar no céu.",
    "Continua bem, que maravilha. Vamos no mesmo passo.",
    "Ontem bem, hoje também. Gosto dessa rima.",
    "Que sequência boa a sua.",
    "De novo um dia bom. Eu já estou fazendo a minha dancinha.",
  ],
});

/* ── Ela acabou de fazer um cuidado ────────────────────────────────────── */

export const ACABOU = pocos<"aula" | "movement" | "meditation" | "bonding" | "gratitude">(
  "acabou",
  {
    aula: [
      "Aula feita. Agora você sabe uma coisa que ontem não sabia.",
      "Mais uma aula na bagagem. Conta para alguém hoje?",
      "Que aluna. Eu já separei a de amanhã.",
      "Aula feita, curiosidade em dia.",
      "Você voltou sabida. Dá para ver no brilho.",
      "Aprendeu e voltou para me contar. Adoro.",
      "Pronto, mais um pedacinho da sua semana é conhecido seu.",
      "Aula feita. Dois minutos muito bem gastos.",
    ],
    movement: [
      "Corpo mexido. Eu acompanhei daqui, quicando.",
      "Que bom que você se mexeu no seu ritmo.",
      "Movimento feito. Agora uma água e um sorriso.",
      "Olha você, toda alongada.",
      "A gente dançou, vai. Pode chamar do que quiser.",
      "Feito, do seu jeito e no seu tempo.",
    ],
    meditation: [
      "Que bom que você parou para respirar.",
      "Pausa feita. Eu gostei de respirar junto.",
      "Três minutos que ninguém tira de você.",
      "Ficou um silêncio bom entre nós.",
      "Respiramos. O dia pode continuar daqui.",
      "Voltou mais mansa, ou fui eu que amansei?",
      "Essa pausa foi toda sua.",
    ],
    bonding: [
      "Que momento bonito de vocês dois.",
      "Na sua voz fica diferente. Eu ouvi tudo.",
      "{Bebe} tem uma contadora de histórias em casa.",
      "Leitura feita. Um minuto que cabe numa vida.",
      "Que história bem contada.",
      "Mais uma conversa entre vocês dois. Eu só fiquei olhando.",
    ],
    gratitude: [
      "Coisa boa guardada. Um dia eu te devolvo.",
      "Guardei. Fica lá para quando você quiser reler.",
      "O potinho ficou mais cheio agora.",
      "Que coisa boa de guardar. Obrigada por dividir.",
      "Essa eu guardei na prateleira de cima.",
      "Anotado. Daqui a um mês eu te lembro disso.",
    ],
  },
);

/** As duas tarefas que só existem no pós-parto. */
export const ACABOU_NO_POS = pocos<"desafio" | "leitura">("acabou-pos", {
  desafio: [
    "Desafio feito. Que bom ter isso guardado.",
    "Feito. Gesto pequeno também vira lembrança.",
    "Desafio feito. Eu queria ter visto a cena.",
    "Feito. Coube no dia, e ficou bonito.",
    "Desafio feito. Você me contou, eu comemorei.",
    "Feito. Mais um pedacinho da história de vocês.",
    "Desafio feito. Coisa simples, dessas que ficam.",
    "Feito. Vou lembrar disso com você um dia.",
  ],
  leitura: [
    "Leitura feita. Guardei o marcador de página.",
    "Lido. Agora você conhece mais um pedacinho do mundo do bebê.",
    "Leitura feita. Um minuto bem usado.",
    "Lido. Gostei da sua companhia nessa página.",
    "Leitura feita. Semana nova, página nova.",
  ],
});

/** O dia do pós fechado: a figurinha da semana de vida (`{n}`). */
export const FIGURINHA = poco("figurinha", [
  "Dia completo: a figurinha da semana {n} de vida é sua. Sobrou um minuto?",
  "Fechou o dia, e a figurinha da semana {n} de vida é sua. Quer mais um minutinho?",
  "Três gestos feitos: a figurinha da semana {n} de vida é sua. E agora, um minuto só para você?",
  "Pode colar: a figurinha da semana {n} de vida é sua. Cabe mais uma coisinha boa?",
]);

export const ACABOU_VARIAS = poco("acabou-varias", [
  "Mais coisas feitas por aqui. Que dia bem cuidado.",
  "Você voltou com a cesta cheia.",
  "Olha quanta coisa você fez por você.",
]);

/* ── Os convites ───────────────────────────────────────────────────────── */

export const CONVITES = pocos<
  "aula" | "movement" | "meditation" | "bonding" | "gratitude" | "dormir" | "trilha"
>("convite", {
  aula: [
    "Que tal começar pela aula de hoje? São dois minutos e umas perguntinhas.",
    "A aula de hoje está esperando. Dois minutos e você já sabe mais da sua semana.",
    "Bora aprender uma coisa nova sobre a sua semana? É rapidinho.",
    "Vamos à aula? Eu levo a curiosidade, você leva as respostas.",
    "Abri a sala. A aula de hoje cabe em dois minutos.",
    "A trilha tem uma bolinha nova acesa. Vem ver o que é?",
    "Começamos pela aula? Depois o dia é seu.",
    "Dois minutos de aula, e você ganha assunto para o jantar.",
    "Tem aula fresquinha. Aceita?",
  ],
  movement: [
    "Vamos soltar o corpo? Cinco minutos de movimentos leves, no seu ritmo.",
    "Que tal mexer o corpo comigo? Movimentos leves, e você pula o que quiser.",
    "Bora espreguiçar? Leve, curtinho, do seu jeito.",
    "O corpo pediu uma musiquinha e um pouco de movimento. Vamos?",
    "Cinco minutos de movimento leve, e vale parar na hora que quiser.",
    "Levanta comigo? Só uns movimentos gostosos, sem pressa.",
    "Hora de balançar um pouco. Eu quico, você acompanha.",
    "Separei uns movimentos bem leves para agora. Topa?",
    "Que tal um pouco de ginga na sala? Sem plateia, prometo.",
    "Um ombro para lá, um ombro para cá. Continuamos juntas?",
    "Vamos mexer um tiquinho? Você manda no ritmo.",
  ],
  meditation: [
    "Respira comigo? Três minutos para a cabeça desacelerar.",
    "Que tal uma pausa para respirar juntas? Eu conto o tempo.",
    "Três minutos de ar e silêncio. Vem?",
    "Eu abro e fecho devagar, você acompanha com a respiração. Vamos?",
    "Uma pausa pequena, dessas que ninguém percebe. Respira comigo?",
    "Bora parar o mundo por três minutos?",
    "Tenho um silêncio novinho aqui. Quer experimentar?",
    "Senta do jeito que estiver. A gente respira e pronto.",
    "Que tal desacelerar um pouco? Eu vou na frente, bem devagar.",
    "Só respirar. Nada para acertar, nada para errar. Vamos?",
    "Um minuto já conta, três são um luxo. Respira comigo?",
    "Deixa o celular fazer uma coisa boa: três minutos de calma.",
    "Fecho os olhos se você fechar. Respiramos juntas?",
  ],
  bonding: [
    "Quer ler uma história curtinha para {bebe}? É um minuto, na sua voz.",
    "Que tal um minuto de leitura para {bebe}? A sua voz faz o resto.",
    "Tem uma carta curtinha esperando a sua voz. Lê para {bebe}?",
    "Hora da história. {Bebe} na plateia, você no palco.",
    "Um minuto só de vocês dois: eu trouxe o texto.",
    "Lê uma coisa bonita para {bebe}? Pode ser sussurrando.",
    "Separei umas linhas para você dizer a {bebe}. Vamos?",
    "A sua voz, {bebe} e um minuto de sossego. Que tal?",
    "Que tal uma leitura baixinha agora? Eu fico quieta escutando.",
  ],
  gratitude: [
    "Guarda comigo uma coisa boa de hoje? Vira uma carta para depois.",
    "O que teve de bom hoje? Pode ser bem pequeno.",
    "Uma coisa boa, uma linha só. Eu guardo.",
    "O potinho está aberto. O que entra hoje?",
    "Teve um momento que valeu o dia? Conta para eu guardar.",
    "Me dá uma coisa boa de hoje, antes que o dia leve.",
    "Um cheiro, uma risada, um recado: o que você guardaria de hoje?",
    "Escreve uma linha boa comigo? Um dia eu te devolvo.",
    "Qual foi o melhor minuto do seu dia? Eu quero guardar.",
    "Vamos salvar um pedacinho de hoje?",
    "Coisa boa não faz barulho. Reparou em alguma hoje?",
  ],
  dormir: [
    "Hora de desacelerar. Quer um som de chuva ou de mar para a noite?",
    "A noite chegou. Escolho uma chuva ou um marzinho para você?",
    "Que tal apagar a luz e deixar só o som do mar?",
    "Fecha o dia com um barulhinho bom? Tem chuva, mar e mais.",
    "Um som baixinho, e o resto do mundo fica lá fora. Vamos?",
    "Já posso pôr a chuva para tocar?",
    "Terminou por hoje. Quer um som para acompanhar o sossego?",
    "Trouxe o mar num potinho. Quer ouvir?",
    "Que noite pede hoje: chuva, mar ou silêncio?",
  ],
  trilha: [
    "Quer ver o caminho que você já fez? A trilha guarda cada dia.",
    "Dá uma olhada na trilha. Olha de onde você veio.",
    "A trilha está bonita hoje. Vamos passear por lá?",
    "Que tal rever o caminho até aqui?",
  ],
});

/** Os dois passos que só existem no pós-parto (`{r}`: o desafio do dia). */
export const CONVITES_DO_POS = pocos<"desafio" | "leitura">("convite-pos", {
  desafio: [
    "O desafio de hoje: {r} Quando fizer, me conta.",
    "Tenho um desafio pequeno para hoje: {r} Me conta quando fizer.",
    "Para hoje eu pensei nisto: {r} Depois me diz como foi.",
    "Um gesto só, se couber no dia: {r} Eu espero notícias.",
    "Hoje o convite é este: {r} Me avisa quando estiver feito.",
    "Separei uma coisinha para vocês: {r} Conta para mim depois.",
    "Se sobrar um minuto, é para isto: {r} Volta para me contar.",
  ],
  leitura: [
    "Tem leitura da semana {n} de vida, sobre o mundo {dobebe}. Lê comigo?",
    "Quer ler o que esperar com o bebê nesta semana? É um minuto.",
    "A semana {n} tem uma página só. Vamos?",
    "Um minuto de leitura sobre esta semana de vocês. Topa?",
    "Separei a página da semana {n}. É curtinha e gentil.",
    "Que tal ler a semana de vocês antes que o dia engate?",
  ],
});

export const DIA_CHEIO = poco("dia-cheio", [
  "Você fez todos os cuidados de hoje. Isso é ser esperta.",
  "Dia completo! Cuidar de você é cuidar de vocês dois.",
  "Tudo feito. Agora é só gostar do dia.",
  "Não sobrou nenhum cuidado na lista. Que capricho.",
  "Todas as estrelas de hoje são suas.",
  "Dia inteiro cuidado. Eu estou boiando de orgulho.",
  "Você deu a volta completa no dia.",
  "Fechou tudo, e ainda sobrou conversa.",
  "Lista vazia, coração cheio. Que dia.",
  "Feito, feito e feito. Pode se exibir um pouco.",
]);
export const FECHO_DA_NOITE = poco("fecho-noite", [
  "Agora é desacelerar.",
  "O resto da noite é só seu.",
  "Pode soltar os ombros.",
  "Boa hora para um som baixinho.",
]);
export const FECHO_DO_DIA = poco("fecho-dia", [
  "Amanhã tem novidade.",
  "Amanhã eu volto com assunto novo.",
  "Aproveita o resto do dia.",
  "Nos vemos amanhã, ou daqui a pouco, se bater saudade.",
]);

export const DEPOIS = poco("depois", [
  "Tudo bem. Eu fico por aqui quando você quiser.",
  "Combinado. É só tocar em mim que eu volto.",
  "Sem problema. Eu flutuo por perto.",
  "Fica para outra hora. Eu não saio daqui.",
  "Está certo. O dia é seu.",
  "Claro. Eu vou ali contar nuvens.",
  "Tranquilo. Quando der vontade, me chama.",
  "Pode ser depois, ou nem ser. Está tudo bem.",
  "Entendido. Vou brilhar baixinho por enquanto.",
]);

export const ESCOLHE = poco("escolhe", [
  "Escolhe comigo. Tudo é curtinho:",
  "Tenho mais coisas aqui. Qual combina com agora?",
  "Vamos ver o que mais tem no meu bolso:",
  "Claro. O que o seu momento pede?",
  "Outra ideia, então. Qual destas?",
]);

/* ── A pergunta do dia ─────────────────────────────────────────────────── */

export const POSSO_PERGUNTAR = poco("posso-perguntar", [
  "Posso te perguntar uma coisa?",
  "Fiquei curiosa com uma coisa.",
  "Me deixa te conhecer mais um pouquinho?",
  "Uma pergunta só, daquelas boas.",
  "Pensei numa pergunta para você.",
  "Tenho uma curiosidade sobre você.",
  "Pergunta rápida, de amiga.",
]);

export const PULOU = poco("pulou", [
  "Tudo bem, essa fica para outro dia.",
  "Sem problema, eu pergunto outra coisa depois.",
  "Combinado, pulamos essa.",
  "Pode deixar. Nem toda pergunta cai no dia certo.",
]);

/** Só na primeira resposta: onde isso fica. */
export const FICA_AQUI = "Isso fica só no seu celular, e você vê e apaga no Perfil.";

/* ── Os dias pesados do pós-parto ──────────────────────────────────────── */

export const TRISTE = poco("triste", [
  "Sinto muito que hoje esteja pesado. Você não está sozinha.",
  "Obrigada por me contar. Dias assim acontecem, e você não está sozinha.",
  "Eu fico aqui com você. Você não está sozinha nisso.",
  "Que bom que você me contou. Você não está sozinha, nem hoje.",
]);
export const ESTOU_AQUI = poco("estou-aqui", [
  "Estou aqui com você.",
  "Estou aqui com você. Sem pressa.",
  "Vim ficar um pouco. Estou aqui com você.",
]);

/** Os poços que valem nas duas fases, para a catraca ler cada frase e cada id. */
export const TODOS_OS_POCOS: readonly (readonly Linha[])[] = [
  ...Object.values(SAUDACOES),
  DE_VOLTA,
  COMO_VOCE_ESTA,
  ANTES_DISSO,
  OLA_CURTO,
  COMO_CURTO,
  ANTES_CURTO,
  ...Object.values(VOLTA),
  ...Object.values(ONTEM),
  CANSADA_HA_DIAS,
  FECHOU_ONTEM,
  ...Object.values(FEZ_ONTEM),
  LEMBRANCA,
  QUARTINHO,
  CHAMA_CHEIA,
  CHAMA,
  ...Object.values(DO_SENTIR),
  ...Object.values(DA_PREOCUPACAO),
  ...Object.values(DO_PILAR),
  PRIMEIRA_VEZ,
  ...Object.values(JEITO),
  HOJE_JA,
  PENSAMENTOS,
  ...Object.values(REACOES),
  ...Object.values(VIRADA),
  ...Object.values(ACABOU),
  ACABOU_VARIAS,
  ...Object.values(CONVITES),
  DIA_CHEIO,
  FECHO_DA_NOITE,
  FECHO_DO_DIA,
  DEPOIS,
  ESCOLHE,
  POSSO_PERGUNTAR,
  PULOU,
];

/** Os que só existem no pós-parto. */
export const POCOS_DO_POS: readonly (readonly Linha[])[] = [
  MESVERSARIO,
  FORMOU,
  ...Object.values(ACABOU_NO_POS),
  FIGURINHA,
  ...Object.values(CONVITES_DO_POS),
  TRISTE,
  ESTOU_AQUI,
];
