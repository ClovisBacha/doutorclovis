/**
 * AS PERGUNTAS DA BOLHA (16/12/2026) — uma pequena por dia, no máximo, para a
 * Bolha conhecer a mãe.
 *
 * O dono: "eu quero uma interação cada vez mais personalizada para a mãe [...]
 * todos os dias [...] de uma maneira que nunca pareça igual". A Bolha pergunta,
 * guarda a resposta no caderninho (`memoria.ts`, só no aparelho) e, dias
 * depois, volta ao assunto com as palavras dela.
 *
 * ⚠️ NENHUMA pergunta é sobre saúde, corpo, sintoma, exame ou remédio: a Bolha
 * pergunta de música, de gente, de gosto, de memória. O que o app não coleta
 * está dito na Privacidade, e `bolha/memoria.test.ts` cobra.
 *
 * Os textos seguem a régua das falas (sem conduta, sem promessa de efeito, o
 * bebê sem gênero, sem travessão nem emoji). Nos moldes: `{nome}` é a mãe,
 * `{bebe}` o nome do bebê ou "o bebê", `{dobebe}` "de Helena" ou "do bebê" e
 * `{r}` a resposta (a escrita vem entre aspas).
 */

export type OpcaoDaPergunta = {
  valor: string;
  /** O botão (até 24 letras). */
  rotulo: string;
  /** Como a resposta entra no meio de uma frase ("o mar"). */
  naFrase: string;
};

export type Pergunta = {
  id: string;
  fase: "gestacao" | "pos" | "sempre";
  /** Na gestação, a partir de que semana (e até qual) a pergunta faz sentido. */
  de?: number;
  ate?: number;
  texto: string;
  /** Com opções, a resposta é um toque; sem elas, uma linha escrita. */
  opcoes?: readonly OpcaoDaPergunta[];
  /** A dica do campo, nas perguntas escritas. */
  dica?: string;
  /** A resposta é alguém (ou um apelido): entra na frase sem aspas. */
  gente?: true;
  /** O que a Bolha diz na hora em que ela responde. */
  obrigada: string;
  /** As maneiras de voltar ao assunto, dias depois. */
  retomadas: readonly string[];
  /** Como a resposta se chama em "O que a Bolha sabe de você". */
  titulo: string;
};

const o = (valor: string, rotulo: string, naFrase = rotulo.toLocaleLowerCase("pt-BR")) => ({
  valor,
  rotulo,
  naFrase,
});

export const PERGUNTAS: readonly Pergunta[] = [
  /* ── Gosto e jeito dela: valem em qualquer fase ── */
  {
    id: "musica",
    fase: "sempre",
    titulo: "A música que te deixa leve",
    texto: "Qual música deixa o seu dia mais leve?",
    dica: "O nome da música",
    obrigada: "{r}. Anotei, e agora não sai da minha cabeça.",
    retomadas: [
      "Você me contou que {r} deixa o seu dia mais leve. Já tocou hoje?",
      "Hoje eu acordei cantarolando {r}. A culpa é sua.",
      "Se este dia tivesse trilha, eu começaria por {r}.",
    ],
  },
  {
    id: "lugar",
    fase: "sempre",
    titulo: "Mar, campo ou cidade",
    texto: "Se a gente pudesse sair voando agora, para onde seria?",
    opcoes: [
      o("mar", "Para o mar", "o mar"),
      o("campo", "Para o campo", "o campo"),
      o("cidade", "Para a cidade", "a cidade"),
      o("casa", "Para a minha cama", "a sua cama"),
    ],
    obrigada: "Ótima escolha. Eu vou flutuando, você vai de olhos fechados.",
    retomadas: [
      "Lembra que o seu lugar é {r}? Fecha os olhos um instante e vai até lá.",
      "Hoje eu fui até {r} em pensamento, e guardei um lugar para você.",
    ],
  },
  {
    id: "hora-do-dia",
    fase: "sempre",
    titulo: "A sua hora do dia",
    texto: "Qual é a sua hora preferida do dia?",
    opcoes: [
      o("cedo", "Bem cedinho", "bem cedinho"),
      o("tarde", "O meio da tarde", "o meio da tarde"),
      o("entardecer", "O fim da tarde", "o fim da tarde"),
      o("noite", "A noite", "a noite"),
    ],
    obrigada: "Gostei de saber. Vou prestar atenção nessa hora.",
    retomadas: [
      "A sua hora preferida é {r}, eu não esqueci. Reserva um minutinho para você nessa hora.",
      "Quando chegar a sua hora, {r}, pensa em mim um segundo.",
    ],
  },
  {
    id: "quem-faz-rir",
    fase: "sempre",
    titulo: "Quem te faz rir",
    texto: "Quem sempre te faz rir?",
    gente: true,
    dica: "O nome da pessoa",
    obrigada: "{r} já tem um lugar no meu caderninho.",
    retomadas: [
      "Você me contou que {r} sempre te faz rir. Já se falaram esta semana?",
      "Hoje combina com uma risada. Que tal uma mensagem para {r}?",
    ],
  },
  {
    id: "comida-de-colo",
    fase: "sempre",
    titulo: "A comida com gosto de casa",
    texto: "Que comida tem gosto de casa para você?",
    dica: "O nome do prato",
    obrigada: "{r}. Só de ouvir o nome, o dia ficou mais quentinho.",
    retomadas: [
      "Você me disse que {r} tem gosto de casa. Quem fazia melhor?",
      "Hoje eu pensei em {r} e senti cheiro de cozinha. E olha que eu nem tenho nariz.",
    ],
  },
  {
    id: "silencio",
    fase: "sempre",
    titulo: "Silêncio ou barulho bom",
    texto: "Para descansar a cabeça, o que você prefere?",
    opcoes: [
      o("silencio", "Silêncio", "silêncio"),
      o("musica", "Música baixinha", "música baixinha"),
      o("natureza", "Som de chuva ou mar", "som de chuva ou de mar"),
      o("conversa", "Uma boa conversa", "uma boa conversa"),
    ],
    obrigada: "Boa. Agora eu sei como chegar perto de você.",
    retomadas: [
      "Você descansa a cabeça com {r}. Cabe um pouquinho disso hoje?",
      "Guardei que o seu descanso tem {r}. Que seja um dia com um pedaço assim.",
    ],
  },
  {
    id: "livro-da-infancia",
    fase: "sempre",
    titulo: "A história da sua infância",
    texto: "Qual história da sua infância você nunca esqueceu?",
    dica: "Um livro, um filme ou uma história de família",
    obrigada: "{r}. Essa merece ser contada de novo.",
    retomadas: [
      "Você nunca esqueceu {r}. Já contou para {bebe}?",
      "Hoje eu pensei em {r}. Histórias boas moram na gente.",
    ],
  },
  {
    id: "cor",
    fase: "sempre",
    titulo: "A cor que combina com você",
    texto: "Que cor combina com você nesta fase?",
    opcoes: [
      o("rosa", "Rosa", "rosa"),
      o("azul", "Azul", "azul"),
      o("verde", "Verde", "verde"),
      o("amarelo", "Amarelo", "amarelo"),
    ],
    obrigada: "Combina mesmo. Vou reparar no céu para ver se aparece.",
    retomadas: [
      "Hoje eu vi um reflexo {r} em mim e lembrei de você.",
      "A sua cor desta fase é {r}. Ainda é, ou já mudou?",
    ],
  },
  {
    id: "orgulho",
    fase: "sempre",
    titulo: "Uma coisa que te dá orgulho",
    texto: "Me conta uma coisa que você fez na vida e te dá orgulho?",
    dica: "Pode ser grande ou pequena",
    obrigada: "Que bonito. Eu teria orgulho também.",
    retomadas: [
      "Você me contou um orgulho seu: {r}. Hoje é um bom dia para lembrar disso.",
      "Quem fez isso aqui, {r}, dá conta de muita coisa.",
    ],
  },
  {
    id: "amiga-do-peito",
    fase: "sempre",
    titulo: "A amiga de sempre",
    texto: "Quem é a amiga que sabe tudo de você?",
    gente: true,
    dica: "O nome da amiga",
    obrigada: "Prazer, {r}. Quem cuida de você já é de casa.",
    retomadas: [
      "E {r}, como vai? Faz tempo que vocês não se contam tudo?",
      "Hoje eu lembrei de {r}, a amiga que sabe tudo de você. Manda um oi.",
    ],
  },
  {
    id: "planta-ou-bicho",
    fase: "sempre",
    titulo: "Quem mora na casa",
    texto: "Na sua casa tem bicho, planta ou os dois?",
    opcoes: [
      o("bicho", "Tem bicho", "bicho em casa"),
      o("planta", "Tem planta", "planta em casa"),
      o("dois", "Os dois", "bicho e planta em casa"),
      o("nenhum", "Só gente", "só gente em casa"),
    ],
    obrigada: "Já estou imaginando a sua sala.",
    retomadas: [
      "Você me contou que tem {r}. Quem recebeu bom-dia primeiro hoje?",
      "Com {r}, o seu dia tem companhia. E ainda tem eu.",
    ],
  },
  {
    id: "cheiro",
    fase: "sempre",
    titulo: "Um cheiro que traz lembrança",
    texto: "Tem algum cheiro que traz uma lembrança boa?",
    dica: "Café, chuva, bolo…",
    obrigada: "{r}. Eu, que sou de sabão, entendo muito de cheiros.",
    retomadas: [
      "O cheiro que te traz lembrança boa é {r}. Sentiu algum dia destes?",
      "Se der, procura um pouquinho de {r} hoje, só pela lembrança.",
    ],
  },
  {
    id: "pausa",
    fase: "sempre",
    titulo: "O que você faz com dez minutos",
    texto: "Com dez minutos livres, o que você faz primeiro?",
    opcoes: [
      o("deitar", "Deito um pouco", "deitar um pouco"),
      o("celular", "Vejo o celular", "ver o celular"),
      o("cafe", "Faço um lanchinho", "fazer um lanchinho"),
      o("ar", "Vou tomar um ar", "tomar um ar"),
    ],
    obrigada: "Anotado. Dez minutos bem usados são um tesouro.",
    retomadas: [
      "Se sobrarem dez minutos hoje, já sei: {r}. Tem a minha bênção.",
      "Lembrei do seu jeito de usar dez minutos livres: {r}. Hoje cabe?",
    ],
  },
  {
    id: "palavra-de-casa",
    fase: "sempre",
    titulo: "Uma frase da sua família",
    texto: "Que frase todo mundo da sua família conhece?",
    dica: "Aquela que sempre repetem",
    obrigada: "Adorei. Vou sair repetindo por aí.",
    retomadas: [
      "Como se diz na sua família: {r}. Combina com hoje?",
      "Lembrei da frase da sua família, {r}, e ri sozinha.",
    ],
  },
  {
    id: "mania",
    fase: "sempre",
    titulo: "Uma mania sua",
    texto: "Qual é uma mania sua que faz as pessoas rirem?",
    dica: "Eu não conto para ninguém",
    obrigada: "Segredo guardado. Eu tenho a mania de flutuar.",
    retomadas: [
      "Já fez hoje aquela sua mania? {r}. Eu adoro saber disso.",
      "Pensei na sua mania, {r}, e fiquei de bom humor.",
    ],
  },
  {
    id: "recado-no-bolso",
    fase: "sempre",
    titulo: "A frase que te levanta",
    texto: "Que frase você gosta de ouvir num dia difícil?",
    dica: "Pode ser de alguém querido",
    obrigada: "Guardei com cuidado. Quando o dia pesar, eu te devolvo.",
    retomadas: [
      "Você me pediu para guardar esta frase: {r}. Hoje eu devolvo.",
      "Tirei do bolso a frase que você gosta de ouvir: {r}.",
    ],
  },
  {
    id: "estacao",
    fase: "sempre",
    titulo: "Dia de sol ou de chuva",
    texto: "Dia de sol ou dia de chuva?",
    opcoes: [
      o("sol", "Sol", "sol"),
      o("chuva", "Chuva", "chuva"),
      o("nublado", "Nublado e fresquinho", "céu nublado e fresquinho"),
    ],
    obrigada: "Bolha gosta de vento calmo. Mas eu me adapto por você.",
    retomadas: [
      "Olha pela janela: hoje tem {r}, do jeito que você gosta?",
      "Você é de {r}. Se não veio hoje, eu encomendo para amanhã.",
    ],
  },
  {
    id: "doce-ou-salgado",
    fase: "sempre",
    titulo: "Doce ou salgado",
    texto: "Pergunta séria: doce ou salgado?",
    opcoes: [
      o("doce", "Doce", "doce"),
      o("salgado", "Salgado", "salgado"),
      o("alternado", "Um depois do outro", "um depois do outro"),
    ],
    obrigada: "Sabia. Dava para ver pelo seu jeito.",
    retomadas: [
      "Fico pensando na sua resposta sobre doce ou salgado: {r}. Mantém?",
      "Hoje é dia de {r}, pelo que eu sei de você.",
    ],
  },
  {
    id: "primeiro-trabalho",
    fase: "sempre",
    titulo: "O que você queria ser",
    texto: "O que você queria ser quando crescesse?",
    dica: "Astronauta vale",
    obrigada: "{r}! Ainda dá para ver um pouco disso em você.",
    retomadas: [
      "Um dia você quis ser {r}. Eu acho que combinava.",
      "Contei para as outras bolhas que você queria ser {r}.",
    ],
  },
  {
    id: "sabado-perfeito",
    fase: "sempre",
    titulo: "O seu sábado perfeito",
    texto: "Como é um sábado perfeito para você?",
    opcoes: [
      o("sofa", "Sofá e filme", "sofá e filme"),
      o("familia", "Mesa cheia de gente", "mesa cheia de gente"),
      o("passeio", "Passear sem rumo", "um passeio sem rumo"),
      o("nada", "Não fazer nada", "não fazer nada"),
    ],
    obrigada: "Perfeito mesmo. Me chama que eu vou.",
    retomadas: [
      "Sábado perfeito, para você, é {r}. Quando é o próximo?",
      "Hoje pode ter um gostinho de sábado: {r}, nem que seja por dez minutos.",
    ],
  },

  /* ── A gestação ── */
  {
    id: "dia-da-noticia",
    fase: "gestacao",
    titulo: "O dia da notícia",
    texto: "Como foi o dia em que você soube?",
    opcoes: [
      o("chorei", "Chorei", "chorou"),
      o("ri", "Ri sozinha", "riu sozinha"),
      o("susto", "Levei um susto", "levou um susto"),
      o("tudo", "Um pouco de tudo", "sentiu um pouco de tudo"),
    ],
    obrigada: "Obrigada por dividir esse dia comigo.",
    retomadas: [
      "No dia da notícia você {r}, lembra? Olha onde a gente já chegou.",
      "Pensei no dia em que você soube e {r}. Eu queria ter visto.",
    ],
  },
  {
    id: "quem-soube-primeiro",
    fase: "gestacao",
    titulo: "Quem soube primeiro",
    texto: "Quem foi a primeira pessoa a saber, depois de você?",
    gente: true,
    dica: "O nome da pessoa",
    obrigada: "{r} tem uma história e tanto para contar um dia.",
    retomadas: [
      "{r} soube antes de todo mundo. Já atualizou esta semana?",
      "Um dia {bebe} vai perguntar quem soube primeiro, e a resposta é {r}.",
    ],
  },
  {
    id: "apelido-da-barriga",
    fase: "gestacao",
    de: 8,
    titulo: "O apelido da barriga",
    texto: "A barriga já tem apelido?",
    gente: true,
    dica: "Se ainda não tem, inventa um agora",
    obrigada: "{r}! Combina demais.",
    retomadas: ["E {r}, já ganhou um bom-dia hoje?", "Dá um oi para {r} por mim?"],
  },
  {
    id: "canta-para-a-barriga",
    fase: "gestacao",
    de: 14,
    titulo: "O que você canta para a barriga",
    texto: "Que música você canta, ou cantaria, para {bebe}?",
    dica: "Pode ser qualquer uma",
    obrigada: "{r}. Eu faço o coro, se precisarem.",
    retomadas: [
      "Você me contou que canta {r} para {bebe}. Já cantou hoje?",
      "Hoje teve {r} por aí? Desafinar também conta.",
      "Ainda é {r}, ou o repertório mudou?",
    ],
  },
  {
    id: "a-quem-puxa",
    fase: "gestacao",
    de: 10,
    titulo: "De quem vai ser o jeito",
    texto: "O que você torce para {bebe} puxar de você?",
    opcoes: [
      o("riso", "O meu riso", "o seu riso"),
      o("teimosia", "A minha teimosia", "a sua teimosia"),
      o("calma", "A minha calma", "a sua calma"),
      o("curiosidade", "A minha curiosidade", "a sua curiosidade"),
    ],
    obrigada: "Boa torcida. Eu fico do lado da arquibancada.",
    retomadas: [
      "Você torce para {bebe} puxar {r}. Hoje eu torci junto.",
      "Repara em você hoje: {r} apareceu?",
    ],
  },
  {
    id: "primeiro-passeio",
    fase: "gestacao",
    de: 12,
    titulo: "O primeiro lugar para mostrar",
    texto: "Que lugar você quer mostrar primeiro para {bebe}?",
    dica: "Uma praça, uma praia, a casa da avó…",
    obrigada: "{r}. Já estou vendo a cena.",
    retomadas: [
      "Um dia vocês vão juntos: {r}. Já imaginou a roupa?",
      "Hoje eu sonhei com um passeio de vocês. O lugar era {r}.",
    ],
  },
  {
    id: "imagina",
    fase: "gestacao",
    de: 9,
    titulo: "Quando você pensa no bebê",
    texto: "Quando você imagina {bebe}, o que vem primeiro?",
    opcoes: [
      o("rosto", "O rosto", "o rosto"),
      o("maos", "As mãozinhas", "as mãozinhas"),
      o("voz", "A risada", "a risada"),
      o("nao-sei", "Ainda não imagino", "um mistério"),
    ],
    obrigada: "Cada uma imagina do seu jeito, e no seu tempo.",
    retomadas: [
      "Quando você pensava em {bebe}, o que vinha primeiro era {r}. Ainda é?",
      "Hoje pensa em {r} um pouquinho, só por gosto.",
    ],
  },
  {
    id: "curiosidade-da-vez",
    fase: "gestacao",
    titulo: "O que te dá mais curiosidade",
    texto: "O que te dá mais curiosidade nesta espera?",
    opcoes: [
      o("por-dentro", "O que acontece dentro", "o que acontece aí dentro"),
      o("em-mim", "O que muda em mim", "o que muda em você"),
      o("depois", "Como vai ser depois", "como vai ser depois"),
      o("nome", "A escolha do nome", "a escolha do nome"),
    ],
    obrigada: "Também quero saber. A gente vai descobrindo.",
    retomadas: [
      "A sua curiosidade era {r}. Alguma resposta já chegou?",
      "Hoje eu lembrei da sua curiosidade: {r}. Continua a mesma?",
    ],
  },
  {
    id: "primeira-roupinha",
    fase: "gestacao",
    de: 10,
    titulo: "A primeira coisa que chegou",
    texto: "Qual foi a primeira coisinha que você ganhou ou comprou para {bebe}?",
    dica: "Uma meia, um body, um ursinho…",
    obrigada: "{r}. Essa vai para a caixa das lembranças.",
    retomadas: [
      "Lembra da primeira coisinha que chegou? {r}. E quanta coisa veio depois.",
      "Dá uma olhada hoje na primeira coisinha {dobebe}: {r}.",
    ],
  },
  {
    id: "tradicao",
    fase: "gestacao",
    de: 14,
    titulo: "A tradição que você quer levar",
    texto: "Que costume da sua família você quer que {bebe} conheça?",
    dica: "Almoço de domingo, festa junina…",
    obrigada: "Que bonito levar isso adiante.",
    retomadas: [
      "O costume que você quer levar adiante: {r}. Quem te ensinou?",
      "Daqui a uns anos vai ter {r} com mais uma pessoa na roda.",
    ],
  },
  {
    id: "quem-acompanha",
    fase: "gestacao",
    de: 8,
    titulo: "Quem vive a espera com você",
    texto: "Quem está vivendo esta espera mais perto de você?",
    gente: true,
    dica: "O nome da pessoa",
    obrigada: "Que bom que {r} está por perto.",
    retomadas: [
      "E {r}, como anda nesta espera? Pergunta por mim.",
      "Conta para {r} uma coisa que você sentiu hoje.",
    ],
  },
  {
    id: "cena-do-encontro",
    fase: "gestacao",
    de: 28,
    titulo: "A primeira frase",
    texto: "Qual vai ser a primeira coisa que você vai dizer para {bebe}?",
    dica: "Pode ser só um oi",
    obrigada: "Fiquei toda arrepiada, e olha que eu sou lisinha.",
    retomadas: [
      "Você já sabe o que vai dizer primeiro: {r}. Eu ensaio todo dia.",
      "Falta cada vez menos para aquela primeira frase: {r}.",
    ],
  },
  {
    id: "saudade-da-barriga",
    fase: "gestacao",
    de: 32,
    titulo: "Do que você vai sentir saudade",
    texto: "Do que você acha que vai sentir saudade desta fase?",
    opcoes: [
      o("mexidinhas", "Das mexidinhas", "das mexidinhas"),
      o("atencao", "Do carinho de todos", "do carinho de todos"),
      o("segredo", "Deste segredo a dois", "deste segredo a dois"),
      o("nada", "De nada, quero já", "de nada"),
    ],
    obrigada: "Justo. Eu vou sentir saudade das nossas conversas de barriga.",
    retomadas: [
      "Você achava que ia sentir saudade {r}. Repara bem nisso hoje.",
      "Lembrei da sua resposta, saudade {r}, e guardei mais um pedacinho desta fase.",
    ],
  },
  {
    id: "o-que-aprendeu",
    fase: "gestacao",
    de: 16,
    titulo: "O que a espera te ensinou",
    texto: "O que esta espera já te ensinou sobre você?",
    dica: "Uma linha basta",
    obrigada: "Isso dá um livro. Obrigada por me contar.",
    retomadas: [
      "Você me disse o que esta espera te ensinou: {r}. Continua valendo?",
      "Reli hoje uma coisa que você aprendeu: {r}.",
    ],
  },
  {
    id: "objeto-do-quarto",
    fase: "gestacao",
    de: 14,
    titulo: "O que não pode faltar no cantinho",
    texto: "O que não pode faltar no cantinho {dobebe}?",
    dica: "Uma luz, um quadro, um bichinho…",
    obrigada: "{r}. Vou ver se a Casa do app tem algo parecido.",
    retomadas: [
      "E {r}, já tem lugar no cantinho {dobebe}?",
      "Você disse que não podia faltar {r}. Deu para resolver, ou ainda está na lista?",
    ],
  },
  {
    id: "pai-ou-par",
    fase: "gestacao",
    de: 10,
    titulo: "Uma coisa boa de viver acompanhada",
    texto: "O que alguém fez por você nestas semanas e você não esqueceu?",
    dica: "Um gesto, uma mensagem…",
    obrigada: "Gente assim vale ouro.",
    retomadas: [
      "Lembra do gesto que você não esqueceu? {r}. Já contou para quem fez?",
      "Hoje eu lembrei do carinho que você recebeu: {r}.",
    ],
  },
  {
    id: "promessa",
    fase: "gestacao",
    de: 20,
    titulo: "Um combinado com o bebê",
    texto: "Se você fosse fazer um combinado com {bebe}, qual seria?",
    dica: "Rir todo dia, dançar na sala…",
    obrigada: "Combinado registrado. Eu sou testemunha.",
    retomadas: [
      "Eu sou testemunha do combinado de vocês: {r}.",
      "O combinado com {bebe} está de pé: {r}?",
    ],
  },

  /* ── O pós-parto ── */
  {
    id: "pos-com-quem-parece",
    fase: "pos",
    titulo: "Com quem o bebê se parece",
    texto: "Na sua opinião, com quem {bebe} se parece?",
    opcoes: [
      o("comigo", "Comigo", "você"),
      o("outro-lado", "Com o outro lado", "o outro lado da família"),
      o("avo", "Com avó ou avô", "a avó ou o avô"),
      o("mistura", "Uma mistura", "uma mistura de todo mundo"),
    ],
    obrigada: "Vou olhar de novo com mais atenção.",
    retomadas: [
      "Você achava {bebe} a cara de quem? {r}. Mudou de ideia?",
      "Olhei de novo hoje, e ainda vejo {r} em {bebe}.",
    ],
  },
  {
    id: "pos-apelido",
    fase: "pos",
    titulo: "O apelido do momento",
    texto: "Qual é o apelido {dobebe} esta semana?",
    gente: true,
    dica: "O mais engraçado vale",
    obrigada: "{r}! Esse pegou até em mim.",
    retomadas: [
      "Dá um cheiro em {r} por mim hoje.",
      "O apelido ainda é {r}, ou já inventaram outro?",
    ],
  },
  {
    id: "pos-momento-do-dia",
    fase: "pos",
    titulo: "O melhor momento do dia de vocês",
    texto: "Qual é o momento mais gostoso do dia de vocês?",
    opcoes: [
      o("acordar", "O primeiro olhar", "o primeiro olhar do dia"),
      o("colo", "O colo quietinho", "o colo quietinho"),
      o("conversa", "A conversa a dois", "a conversa a dois"),
      o("noite", "O fim do dia", "o fim do dia"),
    ],
    obrigada: "Deu para sentir daqui.",
    retomadas: [
      "O momento mais gostoso de vocês era {r}. Hoje já teve?",
      "Guarda um minuto para {r}. Foi você quem me contou.",
    ],
  },
  {
    id: "pos-surpresa",
    fase: "pos",
    titulo: "O que te surpreendeu",
    texto: "O que mais te surpreendeu desde que {bebe} chegou?",
    dica: "Uma linha basta",
    obrigada: "Ninguém conta essas coisas antes, né?",
    retomadas: [
      "Você me contou o que te surpreendeu: {r}. Hoje já virou rotina?",
      "Pensei na sua surpresa, {r}, e achei bonito.",
    ],
  },
  {
    id: "pos-ajuda",
    fase: "pos",
    titulo: "Quem está por perto",
    texto: "Quem mais tem ajudado vocês nestes dias?",
    gente: true,
    dica: "O nome da pessoa",
    obrigada: "Um viva para {r}.",
    retomadas: [
      "E {r}, continua por perto? Que sorte a de vocês.",
      "Hoje manda um obrigada para {r}, por mim e por vocês.",
    ],
  },
  {
    id: "pos-musica",
    fase: "pos",
    titulo: "A música de vocês",
    texto: "Que música virou a música de vocês?",
    dica: "Vale cantiga inventada",
    obrigada: "{r}. Já entrou na minha lista.",
    retomadas: ["Já teve {r} hoje por aí?", "Hoje eu cantarolei {r} pensando em vocês."],
  },
  {
    id: "pos-saudade",
    fase: "pos",
    titulo: "Uma coisa que você quer de volta",
    texto: "De que coisa só sua você está com saudade?",
    opcoes: [
      o("ler", "Ler ou ver série", "ler ou ver uma série"),
      o("sair", "Sair um pouco", "sair um pouco"),
      o("amigas", "Ver as amigas", "ver as amigas"),
      o("silencio", "De ficar sozinha", "ficar um pouco sozinha"),
    ],
    obrigada: "Faz todo sentido. Isso também é cuidar de você.",
    retomadas: [
      "Você estava com saudade de uma coisa só sua: {r}. Deu para ter um pouquinho?",
      "Lembrei do que é só seu: {r}. Pede esse tempo a alguém hoje?",
    ],
  },
  {
    id: "pos-vitoria",
    fase: "pos",
    titulo: "Uma vitória destes dias",
    texto: "Qual foi uma vitória sua destes dias, por menor que seja?",
    dica: "Saí de casa, lavei o cabelo…",
    obrigada: "Isso é vitória, sim. Eu aplaudi daqui.",
    retomadas: [
      "Lembra da sua vitória? {r}. Eu ainda estou aplaudindo.",
      "Uma mulher que conseguiu isto, {r}, consegue o dia de hoje.",
    ],
  },
  {
    id: "pos-cheirinho",
    fase: "pos",
    titulo: "O que você não quer esquecer",
    texto: "O que você não quer esquecer nunca desta fase?",
    dica: "Um cheiro, um som, um jeitinho",
    obrigada: "Então está guardado em dois lugares: em você e em mim.",
    retomadas: [
      "Você não queria esquecer, e eu não esqueci: {r}.",
      "Um dia você vai sorrir lembrando disto: {r}.",
    ],
  },
  {
    id: "pos-primeira-saida",
    fase: "pos",
    titulo: "O passeio de vocês",
    texto: "Qual passeio você quer fazer com {bebe}?",
    dica: "A praça, a casa da avó, a praia…",
    obrigada: "{r}. Me leva no bolso?",
    retomadas: [
      "E o passeio, {r}, já aconteceu ou ainda está nos planos?",
      "Fiquei imaginando vocês dois: {r}.",
    ],
  },
];

const POR_ID: Readonly<Record<string, Pergunta>> = Object.fromEntries(
  PERGUNTAS.map((p) => [p.id, p]),
);

export const perguntaPorId = (id: string): Pergunta | null => POR_ID[id] ?? null;

/** O maior que ela escreve numa resposta: uma linha, e não um diário. */
export const LIMITE_DA_RESPOSTA = 60;

/** "minha irmã" → "a sua irmã": quem ela contou, do lado de cá da conversa. */
function alguem(dito: string): string {
  const m = /^(?:(?:a|o)\s+)?(minha|meu)\s+(.+)$/i.exec(dito);
  if (m) return m[1]!.toLowerCase() === "minha" ? `a sua ${m[2]}` : `o seu ${m[2]}`;
  return dito;
}

/** A resposta dentro de uma frase: a opção como se fala, alguém pelo nome, o resto entre aspas. */
export function respostaNaFrase(p: Pergunta, valor: string): string | null {
  if (p.opcoes) return p.opcoes.find((x) => x.valor === valor)?.naFrase ?? null;
  const limpo = valor.trim().replace(/[.!?…\s]+$/, "");
  if (!limpo) return null;
  return p.gente ? alguem(limpo) : `“${limpo}”`;
}

/** A resposta como ela aparece na tela "O que a Bolha sabe de você". */
export function respostaNaLista(p: Pergunta, valor: string): string | null {
  if (p.opcoes) return p.opcoes.find((x) => x.valor === valor)?.rotulo ?? null;
  return valor.trim() || null;
}
