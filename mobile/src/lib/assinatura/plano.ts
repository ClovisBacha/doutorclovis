import type { SomKey } from "@/lib/som-receitas";

/**
 * O MÃE ESPERTA PLUS — a lista de uma vez só (20/11/2026; o nome e as provas,
 * 20/12/2026, o dono: "o plano mais... o Plus, assim [...] verificar essas
 * questões do acesso que o plano dá"). Antes se chamava "plano completo".
 *
 * Aqui mora o que é GRÁTIS e o que é do PLUS. Para mudar, mude a linha, e só
 * ela: o portão das telas, as travas de dentro de cada atividade, o convite e
 * a tela de venda leem desta lista. Funções puras, sem React nem StoreKit.
 *
 * O vitalício é R$ 249,90, com o anual a 99,90 (o dono, 20/12/2026: primeiro
 * "o anual [...] multiplica por 3", 299,90; no mesmo dia, "pode deixar o
 * vitalício por 249,90"). ⚠️ O preço
 * mora no App Store Connect, nunca aqui: a tela compara os dois que a Apple
 * devolve (`notaDoVitalicio`, em `precos.ts`).
 *
 * Os produtos são da Apple (StoreKit). O Bundle ID continua
 * `br.com.obstetrica.app`; os três IDs abaixo são os que o dono cria no App
 * Store Connect.
 */

/** O nome do plano pago, em toda parte do app (e nos produtos da Apple). */
export const NOME_DO_PLANO = "Mãe Esperta Plus";
/** O nome curto, dentro de uma frase ("é do Plus"). */
export const NOME_CURTO = "Plus";
/** O selo, na coluna da tabela e na porta do Perfil. */
export const SELO_DO_PLANO = "PLUS";

/** O plano que ela escolhe na tela de venda. */
export type Plano = "anual" | "mensal" | "vitalicio";

/** A ordem dos cartões na tela (o anual primeiro, escolhido). */
export const PLANOS: readonly Plano[] = ["anual", "mensal", "vitalicio"];

/**
 * Os IDs no App Store Connect. Anual e mensal são assinaturas que se renovam
 * sozinhas, no grupo "Mãe Esperta Plus"; o vitalício é um não consumível
 * (pagamento único).
 */
export const PRODUTOS: Readonly<Record<Plano, string>> = {
  anual: "br.com.obstetrica.app.plano.anual",
  mensal: "br.com.obstetrica.app.plano.mensal",
  vitalicio: "br.com.obstetrica.app.plano.vitalicio",
};

/** O nome do grupo de assinaturas no App Store Connect. */
export const GRUPO_DE_ASSINATURAS = "Mãe Esperta Plus";

/** A página de assinaturas da conta da Apple (cancelar, trocar de plano). */
export const GERENCIAR_ASSINATURAS = "https://apps.apple.com/account/subscriptions";

export const ASSINATURAS: readonly string[] = [PRODUTOS.anual, PRODUTOS.mensal];

export function ehAssinatura(plano: Plano): boolean {
  return plano !== "vitalicio";
}

export function planoDoProduto(id: string): Plano | null {
  for (const p of PLANOS) if (PRODUTOS[p] === id) return p;
  return null;
}

/* ── O que é grátis e o que é do Plus ─────────────────────────────────── */

type Recurso_ = {
  /** O nome para quem lê o código (e o relatório). */
  nome: string;
  /** Do Plus (true) ou grátis (false). */
  doPlano: boolean;
  /**
   * A PROVA: o que desta atividade é grátis para sempre, em palavras. Com ela,
   * a porta da atividade abre para todas e só o resto tem cadeado
   * (`acessoCompleto`); sem ela (`null`), a porta inteira é do Plus.
   */
  prova?: string | null;
  /**
   * Existe no app hoje. O que ainda não existe NÃO aparece na tela de venda
   * (a Apple, 3.1.2, e o CDC: vender só o que se entrega).
   */
  existe: boolean;
};

/**
 * A LISTA. Grátis: o coração do app (a semana do bebê, a Bolha, a aula de
 * hoje, a trilha, a Casa, as amigas, o perfil), o que traz de volta todo dia.
 *
 * ⚠️ E UMA PROVA DE CADA CUIDADO (20/12/2026). Antes as cinco atividades eram
 * do plano inteiras, e isso tinha três defeitos: quem não assina nunca fechava
 * o dia da trilha (que pede respirar, ler e mexer), o lembrete diário a
 * chamava para uma porta fechada, e ela compraria sem ter experimentado nada.
 * Agora quatro delas abrem com uma versão curta que se faz até o fim, acende a
 * chama e paga sementinhas; o Plus é ter todas, inteiras. Só o "Para vocês
 * dois" é todo do Plus (é uma sessão só, e não há como cortá-la).
 *
 * ⚠️ Nunca entra aqui, nem como plano: o 192, os Termos, a Privacidade, a
 * cópia dos dados e excluir a conta. E no Modo Cuidado (luto) TUDO abre,
 * sem venda nenhuma (`decidirPortao`).
 */
export const RECURSOS = {
  semana: {
    nome: "A semana do bebê: o céu, o tamanho, a data provável",
    doPlano: false,
    existe: true,
  },
  bolha: { nome: "A Bolha e a conversa dela", doPlano: false, existe: true },
  aulaDeHoje: { nome: "A aula de hoje", doPlano: false, existe: true },
  trilha: { nome: "A trilha do dia", doPlano: false, existe: true },
  casa: { nome: "A Casa do bebê e as missões", doPlano: false, existe: true },
  amigas: { nome: "As Amigas e a dupla", doPlano: false, existe: true },
  perfil: { nome: "O Perfil", doPlano: false, existe: true },
  /* Guardar uma coisa boa: não estava em nenhuma das duas listas do pedido.
     Fica grátis — é escrever uma linha, e é o "escrever" do Modo Cuidado. */
  gratidao: { nome: "Guardar uma coisa boa (gratidão)", doPlano: false, existe: true },
  meditar: {
    nome: "As pausas para respirar e meditar",
    doPlano: true,
    prova: "Só respirar, com 1 ou 2 minutos",
    existe: true,
  },
  sons: {
    nome: "Os sons e as histórias da noite",
    doPlano: true,
    prova: "Três sons (chuva, mar e lareira)",
    existe: true,
  },
  mexer: {
    nome: "Mexer o corpo",
    doPlano: true,
    prova: "A sessão de 2 minutos",
    existe: true,
  },
  ler: {
    nome: "As leituras em voz alta para o bebê",
    doPlano: true,
    prova: "A carta de hoje",
    existe: true,
  },
  casal: { nome: "Para vocês dois", doPlano: true, prova: null, existe: true },
  /* Rever ou recuperar a aula de um dia que passou: o app ainda NÃO abre
     aula de dia passado para ninguém (`app/jornada/aula.tsx`: "só a aula de
     HOJE abre"). Fica na lista, do plano, e fora da tela de venda até
     existir. */
  reverAulas: {
    nome: "Rever ou recuperar as aulas dos dias que passaram",
    doPlano: true,
    prova: null,
    existe: false,
  },
} as const satisfies Record<string, Recurso_>;

export type Recurso = keyof typeof RECURSOS;

export function ehDoPlano(recurso: Recurso): boolean {
  return RECURSOS[recurso].doPlano;
}

/** Esta atividade tem uma parte grátis (a porta abre para todas)? */
export function temProva(recurso: Recurso): boolean {
  const r: Recurso_ = RECURSOS[recurso];
  return !!r.prova;
}

/* ── A prova de cada atividade, em números ────────────────────────────── */

/** O tema grátis do respirar: o que não tem palavra nenhuma, só o ar. */
export const TEMA_DA_PROVA = "Só respirar";
export const MINUTOS_DA_PROVA = { meditar: [1, 2], mexer: [2] } as const;
/** Os três sons que ficam para todas: os mais procurados de cada família. */
export const SONS_DA_PROVA: readonly SomKey[] = ["chuva", "mar", "lareira"];

export function temaLiberado(tema: string, completo: boolean): boolean {
  return completo || tema === TEMA_DA_PROVA;
}
export function minutosLiberados(
  onde: keyof typeof MINUTOS_DA_PROVA,
  minutos: number,
  completo: boolean,
): boolean {
  return completo || (MINUTOS_DA_PROVA[onde] as readonly number[]).includes(minutos);
}
/** A duração que vale: a que ela escolheu, ou a maior da prova se a dela é do Plus. */
export function minutosQueValem<M extends number>(
  onde: keyof typeof MINUTOS_DA_PROVA,
  escolhidos: M,
  completo: boolean,
): M {
  if (minutosLiberados(onde, escolhidos, completo)) return escolhidos;
  return Math.max(...MINUTOS_DA_PROVA[onde]) as M;
}
/** O tema que vale: o dela (ou o do dia), ou o grátis se esse é do Plus. */
export function temaQueVale(
  temas: readonly { tema: string }[],
  indice: number,
  completo: boolean,
): number {
  const i = Math.min(Math.max(indice, 0), temas.length - 1);
  if (temaLiberado(temas[i]?.tema ?? "", completo)) return i;
  return Math.max(
    0,
    temas.findIndex((t) => t.tema === TEMA_DA_PROVA),
  );
}
/** Os temas na tela: com a prova, o grátis vem primeiro, e os do Plus depois. */
export function emOrdemDaProva<T extends { tema: string }>(
  temas: readonly T[],
  completo: boolean,
): readonly T[] {
  if (completo) return temas;
  return [...temas].sort(
    (a, b) => Number(temaLiberado(b.tema, false)) - Number(temaLiberado(a.tema, false)),
  );
}
export function somLiberado(som: SomKey, completo: boolean): boolean {
  return completo || SONS_DA_PROVA.includes(som);
}

/**
 * Ela tem a atividade INTEIRA? As travas de dentro das telas perguntam isto.
 * Na dúvida (a venda desligada, o Modo Cuidado, o StoreKit que ainda não
 * respondeu) a resposta é sim: o pior caso é abrir uma vez de graça, e nunca
 * um cadeado na cara de quem já paga, nem de quem está de luto.
 */
export function acessoCompleto(o: {
  chaveLigada: boolean;
  emCuidado: boolean;
  recurso: Recurso;
  conhecido: boolean;
  temPlano: boolean;
}): boolean {
  if (!o.chaveLigada || o.emCuidado) return true;
  if (!ehDoPlano(o.recurso)) return true;
  return !o.conhecido || o.temPlano;
}

/* ── O portão ─────────────────────────────────────────────────────────── */

export type DecisaoDoPortao = "liberado" | "convite" | "esperando";

/**
 * O PORTÃO de uma atividade:
 * - chave desligada → liberado (nada muda para quem usa o app);
 * - Modo Cuidado (ou ainda não se sabe) → liberado: quem está de luto nunca
 *   recebe venda;
 * - recurso grátis, ou com uma parte grátis (`temProva`) → liberado: a porta
 *   abre, e o resto tem cadeado lá dentro;
 * - ainda não se sabe se ela tem o plano → esperando (um instante, sem piscar
 *   o convite para quem assina);
 * - tem o plano → liberado; não tem → o convite.
 */
export function decidirPortao(o: {
  chaveLigada: boolean;
  emCuidado: boolean;
  recurso: Recurso;
  conhecido: boolean;
  temPlano: boolean;
}): DecisaoDoPortao {
  if (!o.chaveLigada) return "liberado";
  if (o.emCuidado) return "liberado";
  if (!ehDoPlano(o.recurso) || temProva(o.recurso)) return "liberado";
  if (!o.conhecido) return "esperando";
  return o.temPlano ? "liberado" : "convite";
}

/* ── O direito (ela TEM o Plus?) ───────────────────────────────────────── */

/** Uma compra como o StoreKit a devolve, só com o que importa aqui. */
export type CompraNoAparelho = {
  produto: string;
  /** Quando a assinatura vence (ms). Nulo: o StoreKit não disse. */
  expiraEm?: number | null;
  /** A Apple devolveu o dinheiro (ou revogou): não vale mais. */
  revogadaEm?: number | null;
};

/**
 * QUAL plano ela tem: o vitalício comprado, ou uma assinatura nossa ainda
 * valendo — e nenhum revogado. Quem tem os dois tem o vitalício (é o que fica).
 * As compras vêm de `getAvailablePurchases` com só as ativas, então a
 * assinatura sem data de vencimento conta como valendo.
 */
export function planoAtual(compras: readonly CompraNoAparelho[], agora: number): Plano | null {
  const valendo = compras.filter((c) => !(c.revogadaEm != null && c.revogadaEm > 0));
  if (valendo.some((c) => c.produto === PRODUTOS.vitalicio)) return "vitalicio";
  for (const p of ["anual", "mensal"] as const) {
    if (
      valendo.some((c) => c.produto === PRODUTOS[p] && (c.expiraEm == null || c.expiraEm > agora))
    )
      return p;
  }
  return null;
}

/* ── A navegação da tela de venda ─────────────────────────────────────── */

/** De onde ela veio: o funil antes do cadastro, um portão, o Perfil. */
export type Origem = "plano" | "portao" | "perfil";

export function origemValida(o: unknown): Origem | null {
  return o === "plano" || o === "portao" || o === "perfil" ? o : null;
}

/** O endereço da tela do plano, aberta na atividade em que ela tocou o cadeado. */
export function rotaDaOferta(recurso: Recurso): string {
  return `/assinatura?origem=portao&foco=${recurso}`;
}

/**
 * O `depois` que a tela aceita: uma rota DO APP ("/ritual", "/jornada"),
 * nunca um endereço de fora ("//site", "https://"). Inválido vale nada (e a
 * tela volta para trás).
 */
export function destinoDepois(depois: unknown): string | null {
  if (typeof depois !== "string") return null;
  const d = depois.trim();
  if (!d.startsWith("/") || d.startsWith("//") || d.includes("://") || d.includes("\\"))
    return null;
  return d;
}

/* ── O que a tela diz ─────────────────────────────────────────────────── */

/**
 * "Helena" ou "o bebê". Sem artigo antes do nome ("para você e Helena"):
 * "da Helena"/"do Pedro" diria o gênero do bebê, e o app nunca diz.
 */
export function paraOBebe(nomeDoBebe: string | null | undefined): string {
  const n = (nomeDoBebe ?? "").trim();
  return n ? n : "o bebê";
}

/** O convite da porta fechada: o título. */
export function tituloDoConvite(recurso: Recurso, nomeDoBebe: string | null | undefined): string {
  switch (recurso) {
    case "meditar":
      return `As pausas para respirar são do ${NOME_CURTO}`;
    case "sons":
      return `Os sons da noite são do ${NOME_CURTO}`;
    case "mexer":
      return `Mexer o corpo é do ${NOME_CURTO}`;
    case "ler":
      return `As leituras para ${paraOBebe(nomeDoBebe)} são do ${NOME_CURTO}`;
    case "casal":
      return `O momento Para vocês dois é do ${NOME_CURTO}`;
    case "reverAulas":
      return `Rever as aulas que passaram é do ${NOME_CURTO}`;
    default:
      return `Isto é do ${NOME_CURTO}`;
  }
}

/** O apoio do convite: o que continua aberto, para ela não se sentir trancada fora. */
export const TEXTO_DO_CONVITE =
  "A aula de hoje, a trilha, a Casa e um pouco de cada cuidado continuam abertos para você.";
