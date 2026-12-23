import type { PoseDaBolha } from "~/lib/bolha/conversa";
import type {
  Fase,
  Minutos,
  Momento,
  Pilar,
  Preocupacao,
  RespostasDoPlano,
  Sentir,
} from "~/lib/plano/respostas";

/**
 * OS PASSOS DO FUNIL "MONTAR O MEU PLANO" e o que a Bolha diz em cada um
 * (20/11/2026; encurtado em 23/12/2026). A tela é `app/(entrada)/plano.tsx`;
 * aqui mora o puro: a ordem, as falas, as opções e o que libera o "Continuar".
 *
 * ⚠️ SÃO 13 TELAS, DA PRIMEIRA AO PLUS (o dono, 23/12/2026: "ficaram muitas
 * telas, talvez em excesso [...] o ideal seria ali umas 13 [...] não tantas
 * perguntas, algo mais dinâmico"): a abertura, os onze passos daqui e a tela
 * do Plus. Antes eram dezenove passos, com cinco telas antes e três depois.
 * O que uma pergunta não muda no plano nem na venda não se pergunta: saíram "é
 * a sua primeira gestação?" e "quer fazer com uma amiga?" (o código dela entra
 * na página das Amigas). E o que era uma tela só de aplauso virou a reação da
 * própria tela: "Prazer, Marina" aparece enquanto ela digita, as horas somam
 * enquanto ela escolhe, e a montagem vira o plano pronto no mesmo lugar.
 *
 * A ordem conta uma história: ela se apresenta, vê a própria semana em letras
 * grandes, conta como está e o que quer, vê o plano sendo montado com os
 * números DELA e só então salva (cria a conta).
 *
 * As regras das falas (catraca em `plano.test.ts`, as mesmas do ritual):
 * nunca conduta nem promessa de efeito, o bebê sem gênero, sem travessão nem
 * emoji, e nada de número que não se conta.
 */

export type Passo =
  | "nome"
  | "fase"
  | "semana"
  | "bebe"
  | "sentir"
  | "preocupa"
  | "acolhe"
  | "cultivar"
  | "ritmo"
  | "plano"
  | "conta";

export const PASSOS: readonly Passo[] = [
  "nome",
  "fase",
  "semana",
  "bebe",
  "sentir",
  "preocupa",
  "acolhe",
  "cultivar",
  "ritmo",
  "plano",
  "conta",
];

/** Quantas telas ela vê até o Plus: a abertura, os passos e a tela do Plus. */
export const TELAS_DO_CAMINHO = 1 + PASSOS.length + 1;

/** Os que são uma pergunta só, de uma resposta: o toque já leva ao próximo. */
export const PASSOS_DE_UM_TOQUE: ReadonlySet<Passo> = new Set(["sentir"]);

export function ehPasso(v: unknown): v is Passo {
  return PASSOS.includes(v as Passo);
}

/** A fração da barra do alto: cheia na conta. */
export function progressoDoPasso(p: Passo): number {
  const i = PASSOS.indexOf(p);
  return Math.max(0.04, Math.min(1, (i + 1) / PASSOS.length));
}

const primeiroNome = (s: string) => s.trim().split(/\s+/)[0] || "";

/** "a Helena" quando há nome; "o bebê" quando não há. Para o meio da frase. */
export function oBebe(r: Pick<RespostasDoPlano, "bebe">): string {
  const n = primeiroNome(r.bebe);
  return n || "o bebê";
}

/* ── As opções ─────────────────────────────────────────────────────────── */

export type Opcao<T> = { valor: T; rotulo: string; sub?: string };

export const OPCOES_DA_FASE: readonly Opcao<Fase>[] = [
  { valor: "gravida", rotulo: "Estou grávida" },
  { valor: "nasceu", rotulo: "Meu bebê já nasceu" },
];

/** Como ela data a gestação (a DUM ou um ultrassom). */
export const OPCOES_DA_DATA: readonly Opcao<"dum" | "us">[] = [
  { valor: "dum", rotulo: "Última menstruação" },
  { valor: "us", rotulo: "Um ultrassom" },
];

export const OPCOES_DO_SENTIR: readonly Opcao<Sentir>[] = [
  { valor: "tranquila", rotulo: "Tranquila" },
  { valor: "animada", rotulo: "Animada" },
  { valor: "cansada", rotulo: "Cansada" },
  { valor: "ansiosa", rotulo: "Ansiosa" },
  { valor: "de-tudo", rotulo: "Um pouco de tudo" },
];

export function opcoesDaPreocupacao(fase: Fase | null): readonly Opcao<Preocupacao>[] {
  if (fase === "nasceu")
    return [
      { valor: "mundo-do-bebe", rotulo: "Entender o mundo do bebê" },
      { valor: "sono", rotulo: "Noites curtas e pouco descanso" },
      { valor: "tempo", rotulo: "Não ter tempo para mim" },
      { valor: "corpo", rotulo: "O meu corpo depois do parto" },
      { valor: "sozinha", rotulo: "Me sentir sozinha nisso" },
      { valor: "nenhuma", rotulo: "Nada disso, estou bem" },
    ];
  return [
    { valor: "semanas", rotulo: "O que acontece em cada semana" },
    { valor: "ansiedade", rotulo: "Ficar agitada ou ansiosa" },
    { valor: "tempo", rotulo: "Não ter tempo para mim" },
    { valor: "corpo", rotulo: "As mudanças no meu corpo" },
    { valor: "parto", rotulo: "O dia do parto" },
    { valor: "sozinha", rotulo: "Me sentir sozinha nisso" },
    { valor: "nenhuma", rotulo: "Nada disso, estou bem" },
  ];
}

export const OPCOES_DO_PILAR: readonly Opcao<Pilar>[] = [
  { valor: "aprender", rotulo: "Aprender sobre cada semana" },
  { valor: "calma", rotulo: "Momentos de calma" },
  { valor: "mexer", rotulo: "Mexer o corpo com leveza" },
  { valor: "vinculo", rotulo: "Criar vínculo com o bebê" },
  { valor: "memorias", rotulo: "Guardar as memórias boas" },
];

export const OPCOES_DO_TEMPO: readonly Opcao<Minutos>[] = [
  { valor: 3, rotulo: "3 minutos", sub: "Um respiro" },
  { valor: 5, rotulo: "5 minutos", sub: "Leve" },
  { valor: 10, rotulo: "10 minutos", sub: "Com calma" },
  { valor: 15, rotulo: "15 minutos", sub: "Só meus" },
];

export const OPCOES_DO_MOMENTO: readonly Opcao<Momento>[] = [
  { valor: "manha", rotulo: "Ao acordar", sub: "8h" },
  { valor: "almoco", rotulo: "No almoço", sub: "12h30" },
  { valor: "tarde", rotulo: "À tarde", sub: "16h" },
  { valor: "noite", rotulo: "Antes de dormir", sub: "21h" },
];

/** "no fim do dia", "ao acordar": o momento no meio de uma frase. */
export const MOMENTO_NA_FRASE: Readonly<Record<Momento, string>> = {
  manha: "ao acordar",
  almoco: "na hora do almoço",
  tarde: "à tarde",
  noite: "antes de dormir",
};

/* ── O que a Bolha diz ─────────────────────────────────────────────────── */

/**
 * A fala de um passo, no desenho de 21/11/2026 ("mais clean, de outro nível"):
 * a Bolha pequena com uma REAÇÃO curta (quando há o que reagir), e a PERGUNTA
 * grande, na serifada, como o título da tela. Antes era um balão só, com a
 * reação e a pergunta coladas, e a resposta anterior num balão do lado: muito
 * texto junto, e a pergunta se perdia.
 */
export type FalaDoPasso = {
  /** A pergunta do passo, o título da tela. Vazio nos passos de vitrine. */
  pergunta: string;
  /** O que a Bolha diz antes da pergunta (uma linha ou duas), ou `null`. */
  reacao: string | null;
  pose: PoseDaBolha;
  /** O apoio embaixo da pergunta ("Pode marcar mais de uma"). */
  apoio?: string;
};

const REACAO_AO_SENTIR: Readonly<Record<Sentir, string>> = {
  tranquila: "Que bom! Vamos cuidar para continuar assim.",
  animada: "Que delícia sentir isso!",
  cansada: "Obrigada por me contar. Vou pensar em momentos bem leves para você.",
  ansiosa: "Obrigada por me contar. Muitas mães se sentem assim, e você não está sozinha.",
  "de-tudo": "Faz sentido, é muita coisa acontecendo ao mesmo tempo.",
};

export function falaDoPasso(p: Passo, r: RespostasDoPlano): FalaDoPasso {
  const nome = primeiroNome(r.nome);
  const nasceu = r.fase === "nasceu";
  switch (p) {
    case "nome":
      return nome.length >= 2
        ? {
            reacao: `Prazer, ${nome}! São poucas perguntas, e o seu plano fica pronto.`,
            pergunta: "Como você quer que eu te chame?",
            pose: "comemorando",
          }
        : {
            reacao: "Oi! Eu sou a Bolha. Vou montar com você um plano de cuidado para cada dia.",
            pergunta: "Como você quer que eu te chame?",
            pose: "feliz",
          };
    case "fase":
      return {
        reacao: nasceu ? "Que alegria!" : "Para eu saber a sua semana.",
        pergunta: nome ? `${nome}, em que fase você está?` : "Em que fase você está?",
        pose: nasceu ? "apaixonado" : "estudiosa",
      };
    case "bebe": {
      const bebe = r.bebe.trim();
      return {
        reacao:
          bebe.length >= 3
            ? `${bebe}, que amor de nome!`
            : nasceu
              ? "Agora me conta de quem chegou."
              : "Agora me conta de quem vem aí.",
        pergunta: "Como vocês chamam o bebê?",
        apoio: "Pode ser o nome ou um apelido carinhoso.",
        pose: "apaixonado",
      };
    }
    case "sentir":
      return {
        reacao: "E agora, você. Aqui não tem resposta errada.",
        pergunta: nasceu
          ? "Como você tem se sentido nesses dias?"
          : "Como você tem se sentido nos últimos dias?",
        pose: "feliz",
      };
    case "preocupa":
      return {
        reacao: r.sentir ? REACAO_AO_SENTIR[r.sentir] : null,
        pergunta: "O que mais ocupa a sua cabeça agora?",
        apoio: "Pode marcar mais de uma.",
        pose: r.sentir === "ansiosa" || r.sentir === "cansada" ? "apaixonado" : "feliz",
      };
    case "cultivar":
      return {
        reacao: "Vamos escolher juntas.",
        pergunta: nasceu
          ? "O que você quer cultivar nessas semanas?"
          : "O que você quer cultivar nesta fase?",
        apoio: "Pode marcar mais de uma. O seu plano começa por elas.",
        pose: "estudiosa",
      };
    case "ritmo":
      return {
        reacao: "Pode ser pouquinho. O que vale é ser seu.",
        pergunta: "Quanto tempo por dia você quer para você?",
        apoio: "Dá para mudar quando quiser.",
        pose: "feliz",
      };
    case "conta":
      return {
        reacao: nome ? `Pronto, ${nome}!` : "Pronto!",
        pergunta: "Agora é só salvar o seu plano.",
        pose: "comemorando",
      };
    default:
      /* Os passos de vitrine (semana, acolhe, plano) desenham o próprio texto. */
      return { reacao: null, pergunta: "", pose: "feliz" };
  }
}

/* ── O que libera o "Continuar" ────────────────────────────────────────── */

/**
 * Se o passo já tem o que precisa. A data é conferida na tela (com as mesmas
 * recusas do ritual), não aqui. O nome do bebê pode ficar em branco.
 */
export function passoPronto(p: Passo, r: RespostasDoPlano): boolean {
  switch (p) {
    case "nome":
      return primeiroNome(r.nome).length >= 2;
    case "fase":
      return r.fase != null && /^\d{2}\/\d{2}\/\d{4}$/.test(r.data.trim());
    case "sentir":
      return r.sentir != null;
    case "preocupa":
      return r.preocupacoes.length > 0;
    case "cultivar":
      return r.pilares.length > 0;
    case "ritmo":
      return r.minutos != null && r.momento != null;
    default:
      return true;
  }
}

/* ── O "você não está sozinha": cada preocupação, o que o app tem ───────── */

/**
 * A resposta do app para cada preocupação: o que EXISTE no app, nunca o efeito
 * ("pausas para respirar", e nunca "para a ansiedade passar").
 */
export const O_QUE_O_APP_TEM: Readonly<Record<Exclude<Preocupacao, "nenhuma">, string>> = {
  semanas: "Todo dia, uma aula curtinha sobre a semana em que você está.",
  ansiedade: "Pausas guiadas para respirar, de 1 a 10 minutos, quando você quiser.",
  tempo: "Um plano que cabe em poucos minutos, no momento que você escolher.",
  corpo: "Movimentos leves, no seu ritmo, e você pula o que quiser.",
  parto: "A reta final contada aos poucos, uma aula por dia, no tempo certo.",
  sozinha: "As Amigas: chame uma amiga e formem uma dupla para manter a chama.",
  "mundo-do-bebe": "A cada semana, um pouco do mundo do bebê, para ler com calma.",
  sono: "Sons para a noite, como chuva e mar, para descansar quando der.",
};

/** As linhas do "você não está sozinha", na ordem em que ela marcou. */
export function linhasDoAcolhimento(r: RespostasDoPlano): { de: string; app: string }[] {
  const opcoes = opcoesDaPreocupacao(r.fase);
  const marcadas = r.preocupacoes.filter((p) => p !== "nenhuma");
  if (!marcadas.length)
    return [
      {
        de: "Seguir bem, um dia de cada vez",
        app: "Um passo pequeno por dia, sem pressa, com a trilha guardando o caminho.",
      },
    ];
  return marcadas.map((p) => ({
    de: opcoes.find((o) => o.valor === p)?.rotulo ?? "",
    app: O_QUE_O_APP_TEM[p as Exclude<Preocupacao, "nenhuma">],
  }));
}
