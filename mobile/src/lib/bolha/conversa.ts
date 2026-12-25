/**
 * A BOLHA GUIA — o que ela diz e o que ela oferece (19/11/2026).
 *
 * O dono: "o bebê bolha vai ser aquele personagem que vai conversar com a
 * mãe [...] ele tem que ser algo inteligente [...] esse aplicativo vai ser um
 * aplicativo de bem-estar materno [...] o conhecimento, a paz, os exercícios
 * [...] o bebê bolha será esse guia neste caminho."
 *
 * A "inteligência" aqui é a de um bom guia, e não a de um chat: a Bolha LÊ o
 * momento — a hora, a semana, a sequência, o que ela já fez hoje e como disse
 * que está — e escolhe a fala e as respostas certas. Tudo no aparelho, sem
 * servidor e sem dado saindo dele. É função pura (testada pelo bun), e a tela
 * só desenha (`componentes/bolha/conversa.tsx`).
 *
 * As regras que este arquivo guarda (a catraca está em `conversa.test.ts`):
 * - **nunca conduta**: a Bolha convida para o que o APP tem (a aula, respirar,
 *   se mexer, ler para o bebê, guardar uma coisa boa, os sons); não diz o que
 *   ela deve fazer pela saúde, não interpreta sintoma, não promete efeito;
 * - **o bebê sem gênero** ("ele/ela" nunca); sem nome, "o bebê";
 * - **a frase certa para o momento, nunca sorteada**: é a mesma o dia inteiro, e
 *   a que já foi dita descansa antes de voltar (`escolher.ts`);
 * - **Modo Cuidado não tem Bolha guia** (a tela do luto é outra).
 *
 * No 4º TRIMESTRE (`modo: "pos"`) ela guia o dia do pós-parto: o humor (com o
 * "Triste", que abre o apoio), o desafio do dia, a leitura da semana ("O que
 * esperar com o bebê"), respirar, a carta para o bebê, a gratidão e os sons.
 * A voz cuida DELA sem conduta nenhuma: a régua das falas novas é a do
 * conteúdo do pós-parto (`CONDUTA_DO_POS`, sem sono, amamentação, corpo nem
 * recuperação). A gestação continua exatamente igual.
 *
 * ## ELA LEMBRA (16/12/2026)
 *
 * O dono: "estar sempre ali interagindo todos os dias de uma maneira
 * personalizada, de uma maneira que nunca pareça igual". O caderninho
 * (`memoria.ts`, só no aparelho) entra pelo contexto, e cada peça tem a sua:
 * - `falas.ts`: os poços de frases; `recados.json`: um recado para cada dia;
 * - `escolher.ts`: qual frase, hoje (a que descansa há mais tempo);
 * - `assuntos.ts`: sobre o que puxar conversa (como ela estava ontem, o que ela
 *   contou, a lembrança que guardou, a novidade da Casa, o recado do dia…);
 * - `perguntas.ts`: a pergunta que conhece a mãe, uma a cada dois dias;
 * - aqui: a ordem da conversa, o que oferecer primeiro (aprendendo com o que
 *   ela aceita e recusa) e o que anotar de cada resposta (`lembrarDaResposta`).
 * Sem o caderninho (a folha do dia) tudo funciona igual, só sem lembrar.
 */

import { assuntoDoMomento, recadoDoDia } from "~/lib/bolha/assuntos";
import {
  descanso,
  escolher,
  preencher,
  temDescansada,
  type Escolhida,
  type Valores,
} from "~/lib/bolha/escolher";
import {
  ACABOU,
  ACABOU_NO_POS,
  ACABOU_VARIAS,
  ANTES_DISSO,
  ANTES_CURTO,
  COMO_CURTO,
  COMO_VOCE_ESTA,
  OLA_CURTO,
  CONVITES,
  CONVITES_DO_POS,
  DATAS,
  DE_VOLTA,
  DEPOIS as FALAS_DO_DEPOIS,
  DIA_CHEIO,
  DIA_DAS_MAES,
  ESCOLHE,
  ESTOU_AQUI,
  FALTAM,
  FECHO_DA_NOITE,
  FECHO_DO_DIA,
  FICA_AQUI,
  FIGURINHA,
  HOJE_JA,
  PENSAMENTOS,
  POCOS_DO_POS,
  POSSO_PERGUNTAR,
  PULOU,
  REACOES,
  SAUDACOES,
  TODOS_OS_POCOS,
  TRISTE,
  VIRADA,
  type Linha,
} from "~/lib/bolha/falas";
import {
  diasDesde,
  dizer,
  gostoPor,
  humorDeOntem,
  lembrarGosto,
  lembrarHumor,
  pularPergunta,
  responderPergunta,
  type Dita,
  type MemoriaDaBolha,
} from "~/lib/bolha/memoria";
import { PERGUNTAS, perguntaPorId, respostaNaFrase, type Pergunta } from "~/lib/bolha/perguntas";
import type { ChaveDoCuidado } from "~/lib/jornada/hoje";
import { desafioDoPos, HUMORES_DO_POS } from "~/lib/jornada/pos-parto";
import type { RespostasDoPlano } from "~/lib/plano/respostas";

/** As artes da Bolha (as poses de `ARTES`, em `componentes/movimento.tsx`). */
export type PoseDaBolha =
  | "feliz"
  | "comemorando"
  | "dormindo"
  | "estudiosa"
  | "exercicio"
  | "apaixonado"
  | "orgulhosa"
  | "surpresa"
  /** Só no dia em que ela diz que está triste: a Bolha fica junto, sem rir. */
  | "carinho";

/** Para onde uma resposta leva: um cuidado do dia, os sons, ou a trilha. */
export type Destino = ChaveDoCuidado | "dormir" | "trilha";

/** As duas tarefas do dia que só o 4º trimestre tem. */
export type TarefaDaBolhaNoPos = "desafio" | "leitura";

/** Para onde a Bolha leva no pós-parto (não há aula nem Mexer: ver `destinoNoPos`). */
export type DestinoNoPos = Exclude<Destino, "aula" | "movement"> | TarefaDaBolhaNoPos;

/**
 * A PONTE DO PÓS. O contrato da tela (`Destino`, que `ConversaComABolha` e a
 * aba do Bebê conhecem) é o da gestação. No 4º trimestre não há aula nem Mexer
 * (o Mexer saiu: o app não tem médico para liberar exercício no pós-parto), e
 * as duas chaves levam as duas tarefas que só existem lá: a leitura da semana
 * vai pela chave da aula (é a peça de aprender do pós) e o desafio, pela do
 * Mexer. Quem recebe um `Destino` no pós o lê por aqui, e nunca pela chave crua.
 */
const CHAVE_NO_POS: Record<TarefaDaBolhaNoPos, Destino> = { leitura: "aula", desafio: "movement" };

export function destinoNoPos(d: Destino): DestinoNoPos {
  if (d === "aula") return "leitura";
  if (d === "movement") return "desafio";
  return d;
}

function chaveNoPos(d: DestinoNoPos): Destino {
  return d === "leitura" || d === "desafio" ? CHAVE_NO_POS[d] : d;
}

/**
 * Os humores do check-in ("Como você está hoje?"), os mesmos da trilha. "Triste"
 * entrou em 16/12/2026: é por ele que a tela oferece apoio, e um dia triste na
 * gestação não tinha botão.
 */
export const HUMORES_DA_CONVERSA = [
  "Ótima",
  "Bem",
  "Normal",
  "Cansada",
  "Enjoada",
  "Triste",
] as const;
/** No pós-parto, "Enjoada" sai (os de `HUMORES_DO_POS`). */
export const HUMORES_DA_CONVERSA_NO_POS = ["Ótima", "Bem", "Normal", "Cansada", "Triste"] as const;
export type HumorDela =
  | (typeof HUMORES_DA_CONVERSA)[number]
  | (typeof HUMORES_DA_CONVERSA_NO_POS)[number];

export type ContextoDaBolha = {
  /** A hora do aparelho (0–23). */
  hora: number;
  /** O dia da jornada. */
  D: number;
  modo: "gestacao" | "pos";
  nomeDela?: string | null;
  nomeDoBebe?: string | null;
  /** A semana da gestação (ou a semana de vida, no pós-parto). */
  semana: number | null;
  /** Os cuidados já feitos hoje. */
  feitos: readonly ChaveDoCuidado[];
  /** O humor que ela marcou hoje (se marcou). */
  humor?: string | null;
  /** Os dias seguidos da chama. */
  chama: number;
  /** Na gestação: o cuidado que ela acabou de fazer. A Bolha comenta antes de seguir. */
  recem?: readonly ChaveDoCuidado[];
  /** Só no 4º trimestre: as tarefas do dia (o humor está em `humor`; respirar, a carta e a gratidão, em `feitos`). */
  doPos?: DiaDoPosNaConversa;

  /* ── O que a Bolha sabe dela (16/12/2026): tudo opcional, tudo do aparelho ── */

  /** O dia civil do aparelho (aaaa-mm-dd). */
  hoje?: string;
  /** O caderninho, já recortado nesta gestação (`desdeQuando`). */
  memoria?: MemoriaDaBolha | null;
  /** O que ela contou no "Montar o meu plano". */
  plano?: Pick<RespostasDoPlano, "sentir" | "preocupacoes" | "pilares" | "primeira"> | null;
  ontemFeitos?: readonly ChaveDoCuidado[];
  fechouOntem?: boolean;
  /** O item novo do quartinho, pelo nome. */
  novoNaCasa?: string | null;
  /** Os dias até a data provável. */
  faltam?: number | null;
  /** O nascimento (aaaa-mm-dd), no pós-parto. */
  nascimento?: string | null;
};

/** O dia do pós-parto como a Bolha o lê. */
export type DiaDoPosNaConversa = {
  /** O desafio de hoje, como a tela o escreve (`null` depois das 12 semanas). */
  desafio: string | null;
  desafioFeito: boolean;
  leituraFeita: boolean;
  /** As 12 semanas completas: a trilha do 4º trimestre terminou. */
  formou: boolean;
  /** O que ela acabou de fazer nesta tela: a Bolha comenta antes de seguir. */
  recem?: readonly DestinoNoPos[];
};

export type Resposta =
  | {
      id: string;
      rotulo: string;
      tipo: "humor";
      humor: HumorDela;
      /** O emoji do check-in. */
      emoji?: string;
    }
  | { id: string; rotulo: string; tipo: "abrir"; destino: Destino }
  | { id: string; rotulo: string; tipo: "menu" }
  | { id: string; rotulo: string; tipo: "depois" }
  /** Ela quer conversar: a Bolha pergunta alguma coisa. */
  | { id: string; rotulo: string; tipo: "conversar" }
  /** A resposta da pergunta do dia (o botão, ou a linha que ela escreveu). */
  | {
      id: string;
      rotulo: string;
      tipo: "contar";
      pergunta: string;
      valor: string;
      /** A pergunta veio no meio do dia dela: depois da resposta, a Bolha segue para o convite. */
      seguir: boolean;
    }
  | { id: string; rotulo: string; tipo: "pular"; pergunta: string; seguir: boolean };

export type Fala = {
  /** O que a Bolha diz (uma, duas ou três frases curtas). */
  texto: string;
  pose: PoseDaBolha;
  respostas: readonly Resposta[];
  /** A pergunta que se responde escrevendo: a tela desenha o campo. */
  escrever?: { pergunta: string; dica: string; seguir: boolean };
  /** O que foi dito, para o caderninho anotar quando a fala aparecer na tela. */
  ditas: readonly Dita[];
};

/* ── As faixas do dia ─────────────────────────────────────────────────── */

export type Faixa = "madrugada" | "manha" | "tarde" | "noite";

export function faixaDa(hora: number): Faixa {
  const h = ((Math.floor(hora) % 24) + 24) % 24;
  if (h < 5) return "madrugada";
  if (h < 12) return "manha";
  if (h < 18) return "tarde";
  return "noite";
}

const primeiroNome = (s?: string | null) => s?.trim().split(/\s+/)[0] || null;
const PARA = (c: ContextoDaBolha) => primeiroNome(c.nomeDoBebe) ?? "o bebê";

/** A primeira letra em minúscula (o desafio vem como frase solta: "Fotografe…"). */
const minuscula = (s: string) => s.charAt(0).toLocaleLowerCase("pt-BR") + s.slice(1);
const comPonto = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

/* ── Montar uma fala ──────────────────────────────────────────────────── */

/** Um pedaço da fala e o que ele diz ao caderninho. */
type Parte = { texto: string; ditas: readonly Dita[] };

const dizendo = (e: Escolhida): Parte => ({ texto: e.texto, ditas: [e.dita] });
const solta = (texto: string): Parte => ({ texto, ditas: [] });

function montar(
  partes: readonly (Parte | null | undefined)[],
  pose: PoseDaBolha,
  respostas: readonly Resposta[],
): Fala {
  const ficam = partes.filter((p): p is Parte => !!p);
  /* Um "!" por fala: dois pedaços animados juntos viram um grito. */
  let gritos = 0;
  const texto = ficam
    .map((p) => p.texto)
    .join(" ")
    .replace(/!/g, () => (gritos++ ? "." : "!"));
  return {
    texto,
    pose,
    respostas,
    ditas: ficam.flatMap((p) => p.ditas),
  };
}

/** A frase deste lugar da conversa, hoje. */
const diga = (lugar: string, linhas: readonly Linha[], c: ContextoDaBolha, v?: Valores): Parte =>
  dizendo(escolher(lugar, linhas, c, v));

/** O que já foi dito hoje neste lugar (`undefined`: nada, ou sem caderninho). */
const ditoHoje = (c: ContextoDaBolha, lugar: string): string | undefined =>
  c.memoria && c.hoje && c.memoria.hoje.dia === c.hoje ? c.memoria.hoje.lugares[lugar] : undefined;

/* ── A chegada ────────────────────────────────────────────────────────── */

function saudacao(c: ContextoDaBolha): Parte {
  const f = faixaDa(c.hora);
  /* De volta no mesmo período, com o humor já contado: nada de outro "bom dia". */
  if (c.humor && (ditoHoje(c, `ola-${f}`) || ditoHoje(c, `ola-curto-${f}`)))
    return diga(`de-volta-${f}`, DE_VOLTA, c);
  return diga(`ola-${f}`, SAUDACOES[f], c);
}

/* ── O que ela pode fazer agora ───────────────────────────────────────── */

const tarefaFalta = (c: ContextoDaBolha, t: TarefaDaBolhaNoPos): boolean => {
  const p = c.doPos;
  if (!p || p.formou) return false;
  return t === "desafio" ? !!p.desafio && !p.desafioFeito : !p.leituraFeita;
};

/** O cuidado que cada escolha do plano puxa para a frente. */
const DO_PLANO: Partial<Record<string, RespostasDoPlano["pilares"][number]>> = {
  aula: "aprender",
  movement: "mexer",
  meditation: "calma",
  bonding: "vinculo",
  gratitude: "memorias",
};

/**
 * A ordem com o jeito dela: o que ela costuma aceitar a esta hora sobe, o que
 * costuma recusar vai para o fim, e o que ela quis cultivar no plano ganha um
 * degrau. O primeiro da hora só perde o lugar se ela o recusa de verdade. As
 * tarefas do pós não se aprendem: "agora não" ali é "ainda não fiz".
 */
function comOJeitoDela<T extends Destino | DestinoNoPos>(ordem: readonly T[], c: ContextoDaBolha) {
  const f = faixaDa(c.hora);
  return ordem
    .map((d, i) => {
      const tarefa = d === "desafio" || d === "leitura";
      const gosto = tarefa || !c.memoria || !c.hoje ? 0 : gostoPor(c.memoria, d, f, c.hoje);
      const pilar = DO_PLANO[d];
      let peso = i === 0 ? -3 : i;
      if (gosto < 0) peso = 10 + i;
      else if (gosto > 0) peso -= 1.5;
      if (pilar && c.plano?.pilares.includes(pilar)) peso -= 1.25;
      return { d, peso };
    })
    .sort((a, b) => a.peso - b.peso)
    .map((x) => x.d);
}

/** Os cuidados que faltam hoje, na ordem que a Bolha os sugere a esta hora. */
export function ordemDaSugestao(c: ContextoDaBolha): Destino[] {
  const faltam = (d: ChaveDoCuidado) => !c.feitos.includes(d);
  const faixa = faixaDa(c.hora);
  const humor = c.humor ?? null;
  let ordem: ChaveDoCuidado[];
  if (humor === "Cansada" || humor === "Enjoada" || humor === "Triste")
    ordem = ["meditation", "bonding", "gratitude", "aula", "movement"];
  else if (faixa === "manha") ordem = ["aula", "movement", "meditation", "bonding", "gratitude"];
  else if (faixa === "tarde") ordem = ["aula", "movement", "bonding", "meditation", "gratitude"];
  else ordem = ["meditation", "bonding", "gratitude", "aula", "movement"];
  const lista: Destino[] = comOJeitoDela(ordem, c).filter(faltam);
  /* À noite, os sons entram no fim (ou no lugar de tudo, com o dia cheio). */
  if (faixa === "noite" || faixa === "madrugada") lista.push("dormir");
  return lista;
}

/** O que falta hoje no pós, na ordem que a Bolha sugere a esta hora. */
export function ordemNoPos(c: ContextoDaBolha): DestinoNoPos[] {
  const faixa = faixaDa(c.hora);
  const humor = c.humor ?? null;
  let ordem: DestinoNoPos[];
  /* Cansada ou triste, o mais leve primeiro. */
  if (humor === "Cansada" || humor === "Triste")
    ordem = ["meditation", "leitura", "desafio", "gratitude", "bonding"];
  else if (faixa === "manha") ordem = ["desafio", "leitura", "bonding", "meditation", "gratitude"];
  else if (faixa === "tarde") ordem = ["desafio", "leitura", "meditation", "bonding", "gratitude"];
  else ordem = ["leitura", "desafio", "meditation", "gratitude", "bonding"];
  const lista = comOJeitoDela(ordem, c).filter((d) =>
    d === "desafio" || d === "leitura"
      ? tarefaFalta(c, d)
      : !c.feitos.includes(d as ChaveDoCuidado),
  );
  if (faixa === "noite" || faixa === "madrugada") lista.push("dormir");
  return lista;
}

/** O humor, o desafio e a leitura feitos: o dia do pós fechou (e a figurinha veio). */
export function diaDoPosFechado(c: ContextoDaBolha): boolean {
  const p = c.doPos;
  if (!p || p.formou || !c.humor) return false;
  return !tarefaFalta(c, "desafio") && !tarefaFalta(c, "leitura");
}

/** O que dá para fazer agora, nas duas fases, com os nomes do pós. */
const ordemDeAgora = (c: ContextoDaBolha): (Destino | DestinoNoPos)[] =>
  c.modo === "pos" ? ordemNoPos(c) : ordemDaSugestao(c);

/* ── Os convites ──────────────────────────────────────────────────────── */

const ROTULOS: Record<Exclude<Destino, "bonding"> | TarefaDaBolhaNoPos, string> = {
  aula: "Começar a aula",
  movement: "Mexer o corpo",
  meditation: "Respirar comigo",
  gratitude: "Guardar uma coisa boa",
  dormir: "Sons para a noite",
  trilha: "Ver a trilha",
  desafio: "Já fiz",
  leitura: "Ler a semana",
};

const rotuloDe = (d: Destino | DestinoNoPos, c: ContextoDaBolha) =>
  d === "bonding" ? `Ler para ${PARA(c)}` : ROTULOS[d];

/** O convite para cada cuidado, na voz da Bolha (o que o APP tem, nunca conduta). */
function convite(
  d: Destino | DestinoNoPos,
  c: ContextoDaBolha,
  antes: readonly Parte[] = [],
): Parte {
  const lugar = `convite-${d}`;
  if (d === "desafio")
    return diga(lugar, CONVITES_DO_POS.desafio, c, {
      r: minuscula(comPonto(c.doPos?.desafio ?? "")),
    });
  if (d === "leitura") return diga(lugar, CONVITES_DO_POS.leitura, c, { n: c.semana ?? 1 });
  if (d === "aula") {
    /* O recado do dia é o convite da aula, se ainda não foi o assunto de hoje. */
    const r = c.modo === "gestacao" ? recadoDoDia("gestacao", c.D) : null;
    const jaVeio =
      !!r &&
      (antes.some((p) => p.ditas.some((x) => x.id === r.id)) ||
        (descanso(r.id, c) === 0 && ditoHoje(c, lugar) !== r.id));
    if (r && !jaVeio)
      return {
        texto: preencher(r.texto, c),
        ditas: [{ lugar, id: r.id, assunto: "recado" }],
      };
  }
  return diga(lugar, CONVITES[d], c);
}

/** A pose da Bolha para cada convite. */
export function poseDe(d: Destino): PoseDaBolha {
  switch (d) {
    case "aula":
      return "estudiosa";
    case "movement":
      return "exercicio";
    case "meditation":
    case "dormir":
      return "dormindo";
    case "bonding":
      return "apaixonado";
    case "gratitude":
      return "orgulhosa";
    case "trilha":
      return "comemorando";
  }
}

/** A pose da Bolha para cada passo do pós. */
export function poseNoPos(d: DestinoNoPos): PoseDaBolha {
  if (d === "desafio") return "feliz";
  if (d === "leitura") return "estudiosa";
  return poseDe(d);
}

const poseDoPasso = (d: Destino | DestinoNoPos): PoseDaBolha =>
  d === "aula" || d === "movement" ? poseDe(d) : poseNoPos(d);

/* ── As respostas ─────────────────────────────────────────────────────── */

const DEPOIS: Resposta = { id: "depois", rotulo: "Agora não", tipo: "depois" };
const MENU: Resposta = { id: "menu", rotulo: "Outra coisa", tipo: "menu" };
const CONVERSAR: Resposta = { id: "conversar", rotulo: "Conversar", tipo: "conversar" };

/** "Conversar" só existe com o caderninho (é ele que guarda as respostas), e nunca no dia triste. */
const conversaVale = (c: ContextoDaBolha): Resposta[] =>
  c.memoria && c.hoje && c.humor !== "Triste" ? [CONVERSAR] : [];

const abrir = (d: Destino | DestinoNoPos, c: ContextoDaBolha): Resposta => ({
  id: `abrir-${d}`,
  rotulo: rotuloDe(d, c),
  tipo: "abrir",
  destino: d === "aula" || d === "movement" ? d : chaveNoPos(d),
});

const EMOJI_DO_HUMOR_NO_POS: Readonly<Record<string, string>> = Object.fromEntries(
  HUMORES_DO_POS.map((h) => [h.label, h.emoji]),
);

const humoresDe = (c: ContextoDaBolha): Resposta[] =>
  c.modo === "pos"
    ? HUMORES_DA_CONVERSA_NO_POS.map((h) => ({
        id: `humor-${h}`,
        rotulo: h,
        tipo: "humor" as const,
        humor: h,
        emoji: EMOJI_DO_HUMOR_NO_POS[h],
      }))
    : HUMORES_DA_CONVERSA.map((h) => ({
        id: `humor-${h}`,
        rotulo: h,
        tipo: "humor" as const,
        humor: h,
      }));

/* ── As falas ─────────────────────────────────────────────────────────── */

/**
 * O que a Bolha diz quando ela acabou de fazer alguma coisa. Uma vez só: com o
 * app aberto o dia todo, a conversa da tarde não festeja de novo a aula da manhã.
 */
function reacaoAoFeito(c: ContextoDaBolha): Parte | null {
  const recem: readonly (Destino | DestinoNoPos)[] =
    (c.modo === "pos" ? c.doPos?.recem : c.recem) ?? [];
  if (!recem.length) return null;
  const d = recem[0]!;
  const lugar = recem.length > 1 ? "acabou-varias" : `acabou-${d}`;
  if (ditoHoje(c, lugar)) return null;
  if (recem.length > 1) return diga(lugar, ACABOU_VARIAS, c);
  if (d === "desafio" || d === "leitura") return diga(lugar, ACABOU_NO_POS[d], c);
  return d in ACABOU ? diga(lugar, ACABOU[d as keyof typeof ACABOU], c) : null;
}

const FEZ: Record<Exclude<Destino | DestinoNoPos, "dormir" | "trilha">, string> = {
  aula: "fez a aula",
  movement: "mexeu o corpo",
  meditation: "respirou comigo",
  bonding: "leu para {bebe}",
  gratitude: "guardou uma coisa boa",
  desafio: "fez o desafio",
  leitura: "leu a semana",
};

/** "fez a aula e respirou comigo", ou `null` se o dia ainda está em branco. */
function oQueJaFez(c: ContextoDaBolha): string | null {
  const lista: (keyof typeof FEZ)[] = [...c.feitos];
  if (c.doPos?.desafioFeito && c.doPos.desafio) lista.unshift("desafio");
  if (c.doPos?.leituraFeita) lista.push("leitura");
  if (!lista.length) return null;
  const ditos = lista.map((d) => FEZ[d].replace("{bebe}", PARA(c)));
  return ditos.length === 1 ? ditos[0]! : `${ditos.slice(0, -1).join(", ")} e ${ditos.at(-1)}`;
}

/** O que cabe em três linhas do balão: acima disso, a pergunta encolhe, e depois o olá. */
const FALA_CURTA = 90;

/** Ela contou que está triste: a Bolha não ri nem comemora, em fala nenhuma do dia. */
const comCarinho = (c: ContextoDaBolha, f: Fala): Fala =>
  c.humor === "Triste" ? { ...f, pose: "carinho" } : f;

/** A abertura da conversa: a saudação, o assunto do momento e a pergunta certa. */
export const abrirConversa = (c: ContextoDaBolha): Fala => comCarinho(c, abertura(c));

function abertura(c: ContextoDaBolha): Fala {
  const feito = reacaoAoFeito(c);
  /* Sem humor marcado hoje, a Bolha pergunta primeiro. */
  if (!c.humor) {
    const pose: PoseDaBolha =
      faixaDa(c.hora) !== "madrugada" ? "feliz" : c.modo === "pos" ? "apaixonado" : "dormindo";
    if (feito) return montar([feito, diga("como", COMO_VOCE_ESTA, c)], pose, humoresDe(c));
    const assunto = assuntoDoMomento(c, "assunto");
    const pergunta = assunto?.jaPergunta
      ? null
      : assunto && /\?$/.test(assunto.texto)
        ? diga("antes", ANTES_DISSO, c)
        : diga("como", COMO_VOCE_ESTA, c);
    const ola = saudacao(c);
    const inteira = montar([ola, assunto, pergunta], pose, humoresDe(c));
    /* A FALA CURTA (16/12/2026): comprida, ela empurrava as carinhas para trás
       da barra de abas. Quem encolhe é a pergunta: as carinhas já a fazem. */
    if (inteira.texto.length <= FALA_CURTA) return inteira;
    const curta = !pergunta
      ? null
      : /\?$/.test(assunto?.texto ?? "")
        ? diga("antes-curto", ANTES_CURTO, c)
        : diga("como-curto", COMO_CURTO, c);
    const menor = montar([ola, assunto, curta], pose, humoresDe(c));
    if (menor.texto.length <= FALA_CURTA) return menor;
    const oi = diga(`ola-curto-${faixaDa(c.hora)}`, OLA_CURTO, c);
    return montar([oi, assunto, curta], pose, humoresDe(c));
  }
  if (feito) return podePerguntar(c) ? perguntar(c, [feito], true) : sugerir(c, [feito]);
  /* Ela contou que está triste: a Bolha volta mais quieta, sem comentário de jogo
     e sem a saudação, que às vezes é uma brincadeira ("hoje eu estou redonda"). */
  if (c.humor === "Triste") return sugerir(c, [diga("estou-aqui", ESTOU_AQUI, c)]);
  /* Com o dia fechado, a comemoração já é o assunto (a fala não cresce). */
  if (diaDoPosFechado(c) || !ordemDeAgora(c).some((d) => d !== "dormir"))
    return sugerir(c, [saudacao(c)]);
  const fez = c.memoria ? oQueJaFez(c) : null;
  const assunto = fez
    ? diga(`hoje-ja-${faixaDa(c.hora)}`, HOJE_JA, c, { r: fez })
    : assuntoDoMomento(c, "assunto-2", {
        sem: c.memoria && c.memoria.hoje.dia === c.hoje ? c.memoria.hoje.assuntos : [],
        humorContado: true,
      });
  return sugerir(c, [saudacao(c), assunto]);
}

const BONS: readonly string[] = ["Ótima", "Bem"];
const PUXADOS: readonly string[] = ["Cansada", "Enjoada", "Triste"];

/** A reação ao humor, lembrando do de ontem de vez em quando. */
function reagir(c: ContextoDaBolha, humor: HumorDela): Parte {
  const chave = humor in REACOES ? (humor as keyof typeof REACOES) : "Normal";
  const simples = () => diga(`reacao-${chave}`, REACOES[chave], c);
  const { memoria: m, hoje } = c;
  const ontem = m && hoje ? humorDeOntem(m, hoje) : null;
  if (!m || !hoje || !ontem) return simples();
  const virada =
    PUXADOS.includes(ontem) && BONS.includes(humor)
      ? "melhorou"
      : BONS.includes(ontem) && PUXADOS.includes(humor)
        ? "pesou"
        : ontem === "Cansada" && humor === "Cansada"
          ? "cansada-de-novo"
          : BONS.includes(ontem) && BONS.includes(humor)
            ? "bem-de-novo"
            : null;
  /* Muitos dias iguais seguidos gastam as viradas: descansam, e vale a reação simples. */
  const lugar = `virada-${virada}`;
  if (!virada || (!ditoHoje(c, lugar) && !temDescansada(VIRADA[virada], c, 20))) return simples();
  const ultima = m.assuntos.virada;
  /* Se a conversa abriu falando de ontem, a virada é a resposta natural. */
  const falouDeOntem = m.hoje.dia === hoje && m.hoje.assuntos.includes("ontem");
  if (!falouDeOntem && ultima && diasDesde(ultima, hoje) < 3 && diasDesde(ultima, hoje) > 0)
    return simples();
  return dizendo(escolher(lugar, VIRADA[virada], c, undefined, "virada"));
}

/** Depois do humor: a reação, e a pergunta do dia ou a sugestão do momento. */
export function responderAoHumor(c: ContextoDaBolha, humor: HumorDela): Fala {
  const k = { ...c, humor };
  if (humor === "Triste")
    return montar(
      [
        diga("triste", TRISTE, k),
        solta("O CVV escuta a qualquer hora, de graça. O número está aqui embaixo."),
      ],
      "carinho",
      c.feitos.includes("meditation")
        ? [DEPOIS]
        : [{ ...abrir("meditation", k), rotulo: "Respirar junto" }, DEPOIS],
    );
  const reacao = reagir(k, humor);
  return podePerguntar(k) ? perguntar(k, [reacao], true) : sugerir(k, [reacao]);
}

/** A sugestão do momento: o próximo cuidado, ou a festa do dia cheio. */
export function sugestao(c: ContextoDaBolha, antes = ""): Fala {
  return sugerir(c, antes ? [solta(antes)] : []);
}

function sugerir(c: ContextoDaBolha, antes: readonly (Parte | null)[] = []): Fala {
  const partes = antes.filter((p): p is Parte => !!p);
  const ordem = ordemDeAgora(c);
  const primeiro = ordem.find((d) => d !== "dormir");
  if (!primeiro) {
    const noite = ordem.includes("dormir");
    return montar(
      [
        ...partes,
        diga("dia-cheio", DIA_CHEIO, c),
        noite ? diga("fecho-noite", FECHO_DA_NOITE, c) : diga("fecho-dia", FECHO_DO_DIA, c),
      ],
      "comemorando",
      [...(noite ? [abrir("dormir", c)] : []), abrir("trilha", c), ...conversaVale(c)],
    );
  }
  /* As três tarefas do pós fecharam: a Bolha comemora e oferece um minuto só dela. */
  if (diaDoPosFechado(c))
    return montar(
      [...partes, diga("figurinha", FIGURINHA, c, { n: c.semana ?? 1 })],
      "comemorando",
      [abrir(primeiro, c), MENU, DEPOIS],
    );
  return montar([...partes, convite(primeiro, c, partes)], poseDoPasso(primeiro), [
    abrir(primeiro, c),
    MENU,
    DEPOIS,
  ]);
}

/** "Outra coisa": a Bolha mostra tudo o que dá para fazer agora. */
export function menu(c: ContextoDaBolha): Fala {
  const ordem = ordemDeAgora(c).slice(0, 4);
  return montar([diga("escolhe", ESCOLHE, c)], "feliz", [
    ...(ordem.length ? ordem : (["trilha"] as const)).map((d) => abrir(d, c)),
    ...conversaVale(c),
    DEPOIS,
  ]);
}

/** "Agora não": a Bolha não insiste. */
export function depois(c: ContextoDaBolha): Fala {
  return montar([diga("depois", FALAS_DO_DEPOIS, c)], "feliz", conversaVale(c));
}

/**
 * Ela tocou na Bolha: outro assunto, e não a mesma abertura. Sem humor contado,
 * a pergunta continua valendo.
 */
export const outroAssunto = (c: ContextoDaBolha): Fala => comCarinho(c, mudarDeAssunto(c));

function mudarDeAssunto(c: ContextoDaBolha): Fala {
  if (!c.memoria || !c.hoje) return abrirConversa(c);
  const deHoje = c.memoria.hoje.dia === c.hoje ? c.memoria.hoje : null;
  const toques = Object.keys(deHoje?.lugares ?? {}).filter((l) => l.startsWith("toque-")).length;
  const lugar = `toque-${toques}`;
  /* Um assunto dela, depois um pensamento, e assim por diante. */
  const assunto =
    c.humor === "Triste"
      ? null
      : toques % 2 === 0
        ? assuntoDoMomento(c, lugar, { sem: deHoje?.assuntos, humorContado: true })
        : null;
  const parte: Parte = assunto ?? dizendo(escolher(lugar, PENSAMENTOS, c, undefined, "pensamento"));
  if (!c.humor)
    return montar([parte, diga(`antes-${toques}`, ANTES_DISSO, c)], "feliz", humoresDe(c));
  const primeiro = ordemDeAgora(c)[0];
  return montar([parte], "feliz", [
    ...(primeiro ? [abrir(primeiro, c)] : []),
    ...(c.humor === "Triste" ? [] : [MENU]),
    ...conversaVale(c),
  ]);
}

/* ── A pergunta do dia ────────────────────────────────────────────────── */

const DA_PERGUNTA = "pergunta:";
/** De quantos em quantos dias a Bolha pergunta sem ela pedir. */
const INTERVALO_DA_PERGUNTA = 2;
/** A pulada volta a poder ser feita depois de tanto tempo. */
const DESCANSO_DA_PULADA = 45;
/** Por dia, quando é ela quem puxa conversa. */
const MAXIMO_POR_DIA = 3;

const perguntasDaFase = (c: ContextoDaBolha) =>
  PERGUNTAS.filter((p) => {
    if (p.fase !== "sempre" && p.fase !== c.modo) return false;
    if (c.modo !== "gestacao") return true;
    const s = c.semana ?? 0;
    return (p.de == null || s >= p.de) && (p.ate == null || s <= p.ate);
  });

/** A próxima pergunta que ela ainda não respondeu (as da fase e as de sempre, uma de cada). */
export function proximaPergunta(c: ContextoDaBolha): Pergunta | null {
  const { memoria: m, hoje } = c;
  if (!m || !hoje) return null;
  const livres = perguntasDaFase(c).filter((p) => {
    if (m.respostas[p.id]) return false;
    const pulou = m.puladas[p.id];
    return !pulou || diasDesde(pulou, hoje) >= DESCANSO_DA_PULADA;
  });
  if (!livres.length) return null;
  /* A que já foi feita e ficou sem resposta vai para o fim da fila (hoje, continua a mesma). */
  const frescas = livres.filter((p) => {
    const faz = descanso(`${DA_PERGUNTA}${p.id}`, c);
    return faz === 0 || faz > 20;
  });
  const lista = frescas.length ? frescas : livres;
  const feitaHoje = lista.find((p) => descanso(`${DA_PERGUNTA}${p.id}`, c) === 0);
  if (feitaHoje) return feitaHoje;
  const ja = Object.keys(m.respostas).length + Object.keys(m.puladas).length;
  const daVez = lista.filter((p) => (p.fase === "sempre") === (ja % 2 === 1));
  return (daVez.length ? daVez : lista)[0]!;
}

/** Quantas ela já respondeu ou pulou hoje. */
const tratadasHoje = (m: MemoriaDaBolha, hoje: string) =>
  Object.values(m.respostas).filter((r) => r.quando === hoje).length +
  Object.values(m.puladas).filter((d) => d === hoje).length;

/**
 * A Bolha pode perguntar agora, sem ela pedir? Só num dia que está bem, nunca
 * na primeira visita (ela acabou de montar o plano), de dois em dois dias, e
 * quem pula três vezes seguidas só recebe pergunta se pedir.
 */
export function podePerguntar(c: ContextoDaBolha): boolean {
  const { memoria: m, hoje } = c;
  if (!m || !hoje) return false;
  if (!c.humor || PUXADOS.includes(c.humor)) return false;
  if (!m.visitas.some((d) => d < hoje)) return false;
  const feitas = Object.entries(m.ditas)
    .filter(([id]) => id.startsWith(DA_PERGUNTA))
    .map(([, d]) => d);
  if (feitas.some((d) => diasDesde(d, hoje) < INTERVALO_DA_PERGUNTA)) return false;
  const puladas = Object.values(m.puladas).filter((d) => diasDesde(d, hoje) <= 10);
  const contou = Object.values(m.respostas).some((r) => diasDesde(r.quando, hoje) <= 10);
  if (puladas.length >= 3 && !contou) return false;
  return !!proximaPergunta(c);
}

function perguntar(c: ContextoDaBolha, antes: readonly Parte[], seguir: boolean): Fala {
  const p = proximaPergunta(c)!;
  const f = montar(
    [
      ...antes,
      diga("posso-perguntar", POSSO_PERGUNTAR, c),
      {
        texto: preencher(p.texto, c),
        ditas: [{ lugar: `pergunta-${p.id}`, id: `${DA_PERGUNTA}${p.id}` }],
      },
    ],
    "surpresa",
    [
      ...(p.opcoes ?? []).map((o) => ({
        id: `contar-${o.valor}`,
        rotulo: o.rotulo,
        tipo: "contar" as const,
        pergunta: p.id,
        valor: o.valor,
        seguir,
      })),
      { id: "pular", rotulo: "Pular", tipo: "pular" as const, pergunta: p.id, seguir },
    ],
  );
  return p.opcoes ? f : { ...f, escrever: { pergunta: p.id, dica: p.dica ?? "", seguir } };
}

/** "Conversar": uma pergunta nova, ou um pensamento quando já conversaram bastante hoje. */
function conversar(c: ContextoDaBolha): Fala {
  if (c.memoria && c.hoje && tratadasHoje(c.memoria, c.hoje) < MAXIMO_POR_DIA && proximaPergunta(c))
    return perguntar(c, [], false);
  return outroAssunto(c);
}

/** Depois da resposta dela (o caderninho já anotou): o obrigada, e a conversa segue. */
function agradecer(c: ContextoDaBolha, r: Extract<Resposta, { tipo: "contar" }>): Fala {
  const p = perguntaPorId(r.pergunta);
  const dita = p ? respostaNaFrase(p, r.valor) : null;
  if (!p || !dita) return sugerir(c);
  const obrigada = solta(preencher(p.obrigada, c, { r: dita }));
  const primeira = Object.keys(c.memoria?.respostas ?? {}).length <= 1;
  const partes = primeira ? [obrigada, solta(FICA_AQUI)] : [obrigada];
  /* Na primeira vez a fala já é comprida: o convite vai só nos botões. */
  if (r.seguir && !primeira) return sugerir(c, partes);
  const proxima = sugerir(c);
  return montar(
    partes,
    "apaixonado",
    r.seguir ? proxima.respostas : [...conversaVale(c), ...(ordemDeAgora(c).length ? [MENU] : [])],
  );
}

/* ── O que a tela pergunta ao cérebro ─────────────────────────────────── */

/** A próxima fala para uma resposta tocada (`null` quando a resposta leva a uma tela). */
export function responder(c: ContextoDaBolha, r: Resposta): Fala | null {
  const fala = falaPara(c, r);
  return fala && comCarinho(c, fala);
}

function falaPara(c: ContextoDaBolha, r: Resposta): Fala | null {
  switch (r.tipo) {
    case "humor":
      return responderAoHumor(c, r.humor);
    case "menu":
      return menu(c);
    case "depois":
      return depois(c);
    case "conversar":
      return conversar(c);
    case "contar":
      return agradecer(c, r);
    case "pular": {
      const pulou = diga("pulou", PULOU, c);
      return r.seguir ? sugerir(c, [pulou]) : montar([pulou], "feliz", [...conversaVale(c), MENU]);
    }
    case "abrir":
      return null;
  }
}

/** O que a fala na tela põe no caderninho. */
export const anotarFala = (m: MemoriaDaBolha, f: Fala, hoje: string): MemoriaDaBolha =>
  dizer(m, f.ditas, hoje);

/**
 * O que a resposta dela ensina: o humor do dia, o que ela contou ou pulou, e se
 * aceitou o que a Bolha ofereceu a esta hora. A tela chama ANTES de `responder`.
 */
export function lembrarDaResposta(
  m: MemoriaDaBolha,
  f: Fala,
  r: Resposta,
  c: ContextoDaBolha,
): MemoriaDaBolha {
  const hoje = c.hoje;
  if (!hoje) return m;
  let novo = anotarFala(m, f, hoje);
  if (r.tipo === "humor") novo = lembrarHumor(novo, r.humor, hoje);
  if (r.tipo === "contar") novo = responderPergunta(novo, r.pergunta, r.valor, hoje);
  if (r.tipo === "pular") novo = pularPergunta(novo, r.pergunta, hoje);
  const primeira = f.respostas[0];
  const oferecido = primeira?.tipo === "abrir" ? primeira : null;
  const nome = (d: Destino) => (c.modo === "pos" ? destinoNoPos(d) : d);
  const faixa = faixaDa(c.hora);
  if (r.tipo === "abrir")
    novo = lembrarGosto(novo, { destino: nome(r.destino), faixa, aceitou: true }, hoje);
  /* "Outra coisa" e "Agora não" falam do primeiro convite (o menu não convida). */ else if (
    (r.tipo === "depois" || r.tipo === "menu") &&
    oferecido &&
    f.respostas.includes(MENU)
  )
    novo = lembrarGosto(novo, { destino: nome(oferecido.destino), faixa, aceitou: false }, hoje);
  return novo;
}

/* ── O álbum ──────────────────────────────────────────────────────────── */

/** O que a Bolha diz na capa do álbum (a régua de conteúdo é a mesma das falas). */
export function falaDoAlbum(o: { ganhas: number; pos: boolean }): string {
  if (o.pos)
    return "A gestação inteira e as 12 primeiras semanas de vida, num lugar só. Toque numa semana para relembrar.";
  if (o.ganhas === 0)
    return "Feche um dia completo e a figurinha da semana vem para cá. Eu guardo cada uma.";
  return "Cada semana com um dia completo ganha a sua figurinha. A semana que passou sem figurinha fica tracejada, sem cobrança.";
}

/* ── A catraca ────────────────────────────────────────────────────────── */

const NOMES: ContextoDaBolha = {
  hora: 9,
  D: 120,
  modo: "gestacao",
  nomeDela: "Marina",
  nomeDoBebe: "Helena",
  semana: 24,
  feitos: [],
  chama: 14,
};

/** As frases dos poços, dos recados e das perguntas de uma fase, com e sem o nome do bebê. */
function doPapel(modo: "gestacao" | "pos", dias: readonly [number, number]): string[] {
  const valores = {
    n: 14,
    r: "o mar",
    hora: "de manhã",
    quando: "há um mês",
    Quando: "Há um mês",
    atras: "um mês atrás",
  };
  const moldes = [
    ...TODOS_OS_POCOS.flat().map((l) => l.texto),
    ...(modo === "pos" ? POCOS_DO_POS.flat().map((l) => l.texto) : Object.values(FALTAM)),
    ...Object.values(DATAS),
    DIA_DAS_MAES,
    FICA_AQUI,
    ...PERGUNTAS.filter((p) => p.fase === "sempre" || p.fase === modo).flatMap((p) => [
      p.texto,
      p.obrigada,
      p.titulo,
      p.dica ?? "",
      ...p.retomadas,
      ...(p.opcoes ?? []).flatMap((o) => [o.rotulo, o.naFrase]),
    ]),
    ...Object.values(FEZ),
  ];
  for (let D = dias[0]; D <= dias[1]; D++) moldes.push(recadoDoDia(modo, D)?.texto ?? "");
  return [
    ...new Set(
      [NOMES, { ...NOMES, nomeDoBebe: null }].flatMap((c) =>
        moldes.filter(Boolean).map((m) => preencher(m, c, valores)),
      ),
    ),
  ];
}

const DESTINOS = [
  "aula",
  "movement",
  "meditation",
  "bonding",
  "gratitude",
  "dormir",
  "trilha",
] as const;

/** Todas as frases que a Bolha pode dizer (para a catraca de conteúdo). */
export function todasAsFrases(): string[] {
  return [...doPapel("gestacao", [7, 300]), ...DESTINOS.map((d) => rotuloDe(d, NOMES))];
}

/** Todas as frases e botões da Bolha no pós-parto (para a catraca de conteúdo). */
export function todasAsFrasesDoPos(): string[] {
  const frases = new Set(doPapel("pos", [7, 90]));
  const destinos: DestinoNoPos[] = [
    "desafio",
    "leitura",
    "meditation",
    "bonding",
    "gratitude",
    "dormir",
    "trilha",
  ];
  for (const d of destinos) frases.add(rotuloDe(d, NOMES));
  for (let D = 7; D <= 90; D++) {
    const c: ContextoDaBolha = {
      ...NOMES,
      D,
      modo: "pos",
      semana: Math.max(1, Math.min(12, Math.floor(D / 7))),
      doPos: {
        desafio: desafioDoPos(D)?.label ?? null,
        desafioFeito: false,
        leituraFeita: false,
        formou: false,
      },
    };
    for (const hora of [2, 9, 15, 21]) {
      frases.add(abrirConversa({ ...c, hora }).texto);
      for (const h of HUMORES_DA_CONVERSA_NO_POS) {
        frases.add(responderAoHumor({ ...c, hora }, h).texto);
        frases.add(abrirConversa({ ...c, hora, humor: h }).texto);
      }
    }
  }
  for (const ganhas of [0, 3])
    for (const pos of [false, true]) frases.add(falaDoAlbum({ ganhas, pos }));
  return [...frases];
}
