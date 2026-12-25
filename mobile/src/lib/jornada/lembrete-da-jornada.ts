/**
 * OS LEMBRETES DA JORNADA — "pra pessoa lembrar do app", nas palavras do dono.
 *
 * Dois avisos, as duas cadências que o site já tinha por push do servidor:
 *
 *   · o CUIDADO DE HOJE, uma vez por dia na hora que ela escolheu — e calado
 *     no dia em que ela já fechou o dia (cinco cuidados na gestação, três no
 *     pós-parto). Hoje, o texto sabe onde ela está (a chama, quantos faltam);
 *     nos dias seguintes, ele fala do que o dia traz (a aula, o desafio);
 *   · a SEMANA NOVA, às 9h do dia em que ela começa ("Semana 25 começou!",
 *     o push semanal do site) — e, no pós-parto, cada semana de vida, com a
 *     primeira frase do texto da semana.
 *
 * No app eles são notificações LOCAIS (o push do servidor depende da conta
 * Apple): o iPhone agenda os próximos 14 dias, e o app refaz a agenda sempre
 * que a tela Hoje abre. Se ela sumir por duas semanas, os avisos param
 * sozinhos — um app que insiste em quem não volta vira o app silenciado.
 *
 * ⚠️ MODO CUIDADO: nada de bebê, de semana, de chama nem de contagem. O
 * lembrete vira "um minuto para você", e a semana nova não existe.
 *
 * 16/12/2026 (o dono: "todos os dias de uma maneira personalizada, de uma
 * maneira que nunca pareça igual"): o corpo é o RECADO DO DIA da Bolha
 * (`recados.json`, um para cada dia), com títulos que se revezam; a chama e o
 * "falta pouco" também têm várias falas. ⚠️ A tela bloqueada é pública: o que
 * ela contou, como se sentiu e o que guardou NUNCA entra num aviso.
 *
 * Sem react-native aqui: é testado pelo bun.
 */

import { bebeDaSemana, frutaComArtigo } from "~/lib/bebe-da-semana";
import { recadoDoDia } from "~/lib/bolha/assuntos";
import { preencher } from "~/lib/bolha/escolher";
import { nestaSemanaDoPos, ULTIMA_IDADE_DA_TRILHA } from "~/lib/jornada/pos-parto";

export const DIAS_AGENDADOS = 14;
/** A hora que já vem marcada no convite: de noite, ainda dá tempo de cuidar. */
export const HORA_PADRAO_DA_JORNADA = "20:00";
/** A semana nova chega de manhã: é uma notícia boa para começar o dia. */
export const HORA_DA_SEMANA_NOVA = 9;

export type PreferenciaDosLembretes = {
  /** "HH:MM" do cuidado de hoje, ou `null` (desligado). */
  hora: string | null;
  /** O aviso da semana nova. */
  semanaNova: boolean;
};

export type ModoDoLembrete = "gestacao" | "pos" | "cuidado" | "sem-data";

export type ContextoDoLembrete = {
  agora: Date;
  modo: ModoDoLembrete;
  /** O D de hoje (gestação: dia gestacional; pós-parto: idade + 7). */
  D: number | null;
  /** Gestação: semana e dia (0–6) de hoje, para achar a próxima semana nova. */
  semana?: number;
  diasCompletos?: number;
  /** Pós-parto: a idade do bebê hoje, em dias. */
  idadeDias?: number;
  nomeDoBebe: string | null;
  chama: number;
  feitosHoje: number;
  totalDoDia: number;
  /** O desafio do dia D, como o app o mostra (`null` = não há). */
  desafio: (D: number) => string | null;
  /**
   * Gestação: o assunto da aula do dia D (`tituloCurtoDaAula`), quando já
   * se sabe — aí o aviso fala dela, e não do desafio. As aulas não seguem o
   * ritmo de temas por dia da semana: o assunto sai da própria lição.
   */
  aula?: (D: number) => string | null;
};

export type LembreteDaJornada = { id: string; quando: Date; titulo: string; corpo: string };

export function horaValida(hora: unknown): hora is string {
  return typeof hora === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);
}

const dois = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;

function noDia(agora: Date, mais: number, h: number, m: number): Date {
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + mais, h, m, 0, 0);
}

/** A primeira frase de um texto (o texto da semana é longo para um aviso). */
export function primeiraFrase(texto: string): string {
  const m = /^(.+?[.!?])(\s|$)/.exec(texto.trim());
  return m ? m[1] : texto.trim();
}

/* O Modo Cuidado não tem a Bolha guia (a tela do luto é outra): o lembrete
   fala baixo, sem personagem, sem bebê e sem contagem. */
const CUIDADO: readonly [string, string][] = [
  ["Um minuto para você", "Respirar ou escrever uma linha, no seu tempo."],
  ["Um momento seu", "Sem placar e sem pressa. Só um momento seu."],
  ["Estou aqui", "Hoje, cuidar de você já basta."],
];

/** O assunto da aula com o ponto final, sem dobrar a reticência do título cortado. */
const comPonto = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** O da vez, pelo dia: o mesmo o dia todo, outro amanhã. */
const daVez = <T>(lista: readonly T[], D: number): T =>
  lista[((D % lista.length) + lista.length) % lista.length]!;

/** Os títulos do recado do dia. São onze: nunca caem juntos com o ritmo da semana. */
export const TITULOS_DO_RECADO: readonly string[] = [
  "Oi, é a Bolha",
  "Passei para te contar uma coisa",
  "Um recado da Bolha",
  "Pensei em você agora",
  "Guardei esta para hoje",
  "A Bolha passou na trilha",
  "Cinco minutinhos comigo?",
  "Vem ver o que eu encontrei",
  "A Bolha mandou um bilhete",
  "Hoje eu trouxe isto",
  "Posso te contar uma curiosidade?",
];

/** A chama de hoje, sem ameaça: ela continua com um gesto só. */
export const CORPOS_DA_CHAMA: readonly string[] = [
  "Um cuidado hoje e a chama continua acesa. Passa aqui rapidinho?",
  "A sua chama está linda daqui. Um minuto comigo e ela segue amanhã.",
  "Escolhe um cuidado, o menor de todos. Já conta.",
  "Estou de olho na sua chama por aqui. Vem dar um oi para ela?",
  "Uma respiração, uma aula ou uma linha boa. Qual combina com agora?",
  "Guardei o seu lugar na trilha. É só chegar.",
  "Dois minutos bastam para a chama de hoje. Eu te espero.",
];

/** Ela já começou o dia. */
export const CORPOS_DO_FALTA_POUCO: readonly string[] = [
  "{feitos} de {total} feitos. Sem pressa, eu te espero.",
  "Você já fez {feitos} de {total}. Se der vontade, eu estou por aqui.",
  "{feitos} de {total}, e o dia ainda tem um cantinho livre. Vem?",
  "O seu dia já tem {feitos} de {total}. O resto é só se for gostoso.",
  "Contei aqui: {feitos} de {total}. Quer continuar comigo?",
];

function faltaPouco(c: ContextoDoLembrete): { titulo: string; corpo: string } {
  const faltam = c.totalDoDia - c.feitosHoje;
  if (faltam === 1)
    return {
      titulo: "Só falta um",
      corpo: `Você já fez ${c.feitosHoje} de ${c.totalDoDia}. Mais um e ${
        c.modo === "pos" ? "a figurinha da semana é sua" : "eu acendo a última estrela"
      }.`,
    };
  return {
    titulo: "O seu dia já começou bem",
    corpo: daVez(CORPOS_DO_FALTA_POUCO, c.D ?? 0)
      .replace("{feitos}", String(c.feitosHoje))
      .replace("{total}", String(c.totalDoDia)),
  };
}

/** O recado do dia, na voz da Bolha. */
function recado(
  c: ContextoDoLembrete,
  modo: "gestacao" | "pos",
  D: number,
): { titulo: string; corpo: string } | null {
  const r = recadoDoDia(modo, D);
  return r ? { titulo: daVez(TITULOS_DO_RECADO, D), corpo: preencher(r.texto, c) } : null;
}

/**
 * O texto do cuidado de hoje para o dia `mais` dias à frente (0 = hoje).
 *
 * 19/11/2026 (a Bolha guia): o lembrete é a Bolha chamando, em primeira
 * pessoa ("Separei a aula de hoje…", "eu te espero"), e não o app avisando.
 * Sem emoji no título, sem travessão, e nada de "o bebê agradece": o cuidado
 * é dela, e nenhum aviso promete efeito.
 */
export function textoDoCuidado(
  c: ContextoDoLembrete,
  mais: number,
): { titulo: string; corpo: string } {
  const quem = c.nomeDoBebe?.trim() || "o bebê";
  if (c.modo === "cuidado") {
    const [titulo, corpo] =
      CUIDADO[((((c.D ?? 0) + mais) % CUIDADO.length) + CUIDADO.length) % CUIDADO.length]!;
    return { titulo, corpo };
  }
  if (c.modo === "sem-data" || c.D == null) {
    return {
      titulo: "Oi, é a Bolha",
      corpo: "Um momento seu: respirar, mexer o corpo ou guardar uma coisa boa. Eu te espero.",
    };
  }
  const D = c.D + mais;
  const hoje = mais === 0;
  if (c.modo === "pos") {
    const idade = (c.idadeDias ?? c.D - 7) + mais;
    if (idade > ULTIMA_IDADE_DA_TRILHA) {
      return {
        titulo: "Um minuto para você",
        corpo: `Respirar, um momento com ${quem} ou uma coisa boa guardada. Quando der, eu estou aqui.`,
      };
    }
    if (hoje && c.feitosHoje > 0) return faltaPouco(c);
    if (hoje && c.chama >= 2 && D % 2 === 0) {
      return {
        titulo: `${c.chama} dias seguidos`,
        corpo: "Um gesto hoje e a chama continua acesa. No seu ritmo.",
      };
    }
    /* Um dia o recado, no outro o desafio. */
    const r = D % 2 ? recado(c, "pos", D) : null;
    if (r) return r;
    const desafio = c.desafio(D);
    return {
      titulo: "Como você está hoje?",
      corpo: desafio
        ? `O desafio de hoje: ${desafio}`
        : "Três gestos, no seu ritmo: o check-in, o desafio e a leitura da semana.",
    };
  }
  /* Gestação. */
  if (hoje && c.feitosHoje > 0) return faltaPouco(c);
  /* A chama e o recado se revezam: quem vem todo dia lia a mesma frase toda noite. */
  if (hoje && c.chama >= 2 && D % 2 === 0)
    return { titulo: `${c.chama} dias seguidos`, corpo: daVez(CORPOS_DA_CHAMA, D / 2) };
  /* De três em três dias, o convite é a aula pelo nome dela; nos outros, o recado. */
  const r = D % 3 ? recado(c, "gestacao", D) : null;
  if (r) return r;
  const aula = c.aula?.(D);
  if (aula) {
    const [titulo, corpo] = (
      [
        ["Oi, é a Bolha", `Separei a aula de hoje: ${comPonto(aula)} Dois minutinhos comigo?`],
        ["A aula de hoje chegou", `${comPonto(aula)} Eu te espero na trilha.`],
        [
          "Tenho uma aula nova para você",
          `Hoje o assunto é este: ${comPonto(aula)} Vem ver comigo?`,
        ],
      ] as const
    )[((Math.floor(D / 3) % 3) + 3) % 3]!;
    return { titulo, corpo };
  }
  const desafio = c.desafio(D);
  return {
    titulo: "Oi, é a Bolha",
    corpo: desafio
      ? `O desafio de hoje: ${desafio}`
      : `Cinco minutinhos para você e ${quem}? Eu te espero aqui.`,
  };
}

/** O aviso da semana nova no dia `mais` dias à frente, ou `null` se ela não começa nesse dia. */
export function textoDaSemanaNova(
  c: ContextoDoLembrete,
  mais: number,
): { titulo: string; corpo: string } | null {
  if (c.modo === "gestacao" && c.semana != null && c.diasCompletos != null) {
    const total = c.diasCompletos + mais;
    if (total === 0 || total % 7 !== 0) return null;
    const semana = c.semana + total / 7;
    if (semana < 4 || semana > 42) return null;
    const bebe = bebeDaSemana(semana);
    const quem = c.nomeDoBebe?.trim() || "Seu bebê";
    return {
      titulo: `Semana ${semana} começou!`,
      corpo: `${quem} agora tem o tamanho de ${frutaComArtigo(bebe.fruit)}. ${bebe.desc}`,
    };
  }
  if (c.modo === "pos" && c.idadeDias != null) {
    const idade = c.idadeDias + mais;
    if (idade <= 0 || idade % 7 !== 0 || idade > ULTIMA_IDADE_DA_TRILHA + 1) return null;
    const semanas = idade / 7;
    const quem = c.nomeDoBebe?.trim() || "O bebê";
    const semanaDeVida = Math.min(12, semanas + 1);
    return {
      titulo: `${quem} completa ${semanas} ${semanas === 1 ? "semana" : "semanas"}`,
      corpo: primeiraFrase(nestaSemanaDoPos(semanaDeVida)),
    };
  }
  return null;
}

/**
 * Todos os avisos a agendar, em ordem: o cuidado de cada dia (hoje fica de
 * fora se o dia já está completo ou se a hora já passou) e as semanas novas.
 */
export function lembretesDaJornada(
  pref: PreferenciaDosLembretes,
  c: ContextoDoLembrete,
  dias = DIAS_AGENDADOS,
): LembreteDaJornada[] {
  const fora: LembreteDaJornada[] = [];
  const diaCompleto = c.totalDoDia > 0 && c.feitosHoje >= c.totalDoDia;
  if (horaValida(pref.hora)) {
    const [h, m] = pref.hora.split(":").map(Number) as [number, number];
    for (let mais = 0; mais < dias; mais++) {
      if (mais === 0 && diaCompleto) continue;
      const quando = noDia(c.agora, mais, h, m);
      if (quando.getTime() <= c.agora.getTime()) continue;
      fora.push({ id: `jornada-${ymd(quando)}`, quando, ...textoDoCuidado(c, mais) });
    }
  }
  if (pref.semanaNova && c.modo !== "cuidado") {
    for (let mais = 0; mais < dias; mais++) {
      const t = textoDaSemanaNova(c, mais);
      if (!t) continue;
      const quando = noDia(c.agora, mais, HORA_DA_SEMANA_NOVA, 0);
      if (quando.getTime() <= c.agora.getTime()) continue;
      fora.push({ id: `semana-${ymd(quando)}`, quando, ...t });
    }
  }
  return fora.sort((a, b) => a.quando.getTime() - b.quando.getTime());
}

/** A preferência guardada, validada (o que não for hora vira desligado). */
export function lerPreferencia(v: unknown): PreferenciaDosLembretes & { dispensado: boolean } {
  const o = typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
  return {
    hora: horaValida(o.hora) ? o.hora : null,
    semanaNova: o.semanaNova === true,
    dispensado: o.dispensado === true,
  };
}
