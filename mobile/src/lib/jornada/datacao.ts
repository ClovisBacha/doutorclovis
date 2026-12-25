/**
 * QUANDO A DATA DA GESTAÇÃO É CORRIGIDA, O PROGRESSO ACOMPANHA.
 *
 * Os cuidados são guardados pelo dia da gestação (`dc-path-day-<D>`). Trocar a
 * DUM, ou entrar o ultrassom, muda o D de hoje — e o que ela fez ficava no D
 * antigo: o dia aparecia feito sem ela ter feito nada, ou abria um buraco que
 * zerava a chama.
 *
 * A saída: guardar junto de que data o D está sendo contado (o dia do D = 0).
 * Quando ela muda, cada registro anda o mesmo tanto, e continua no mesmo dia do
 * calendário em que foi feito. As figurinhas não andam: são conquistas.
 *
 * ⚠️ A conta é reversível: o dia que cairia antes de zero vira um número
 * negativo (que nenhuma tela lê) e volta quando a data é consertada. Deixá-lo
 * parado misturava os dias, e quem errasse a data e corrigisse perdia meses.
 *
 * O servidor não anda junto: os recibos dele são pelo número do dia. Por isso a
 * correção deixa uma nota (`dc-path-datacao-mudou`), e a aba não traz do
 * servidor nem paga de novo o que é de antes dela (`depoisDaCorrecao`).
 *
 * Vale igual no pós-parto, contado pela data de nascimento. Sem react-native
 * aqui: é testado pelo bun.
 */

import {
  CHAVE_FEITOS,
  flagsDoDia,
  listaDeNumeros,
  PREFIXO_DIA,
  PREFIXO_DIA_POS,
  type Blob,
} from "~/lib/jornada/momentos";
import { CHAVE_FEITOS_POS } from "~/lib/jornada/pos-parto";
import { aulasSemRecibo, CHAVE_AULA_SEM_RECIBO } from "~/lib/jornada/reconciliacao";

export const CHAVE_ORIGEM = "dc-path-origem";
export const CHAVE_ORIGEM_POS = "dc-path-origem-pos";
/** `{ em: o dia da correção, ate: o maior D usado na contagem de antes }`. */
export const CHAVE_DATACAO_MUDOU = "dc-path-datacao-mudou";
/** O ciclo (a chave dos recibos do servidor) com que o blob está contando. */
export const CHAVE_CICLO = "dc-path-ciclo";
/** Mais velha que isto, a contagem guardada é de outra gestação. */
const DIAS_DE_UMA_GESTACAO = 301;

export type DatacaoMudou = { em: string; ate: number };

const DIA_MS = 24 * 60 * 60 * 1000;

/** `aaaa-mm-dd` como um número de dias, sem fuso nem horário de verão. */
function emDias(ymd: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  return Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / DIA_MS);
}

/** O dia do calendário em que D = 0: hoje menos os dias já vividos. */
export function origemDaContagem(hoje: Date, dias: number): string {
  const d = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) - dias * DIA_MS);
  return d.toISOString().slice(0, 10);
}

type DatasDoPerfil = {
  birth_date?: string | null;
  lmp_date?: string | null;
  reference_date?: string | null;
  reference_weeks?: number | null;
  reference_days?: number | null;
};

/**
 * O dia do D = 0 tirado das DATAS do perfil, e não do relógio: o nascimento (no
 * pós-parto), o ultrassom ou a DUM, na mesma ordem do `computeGestation`. Assim
 * a contagem só muda quando alguém corrige uma data.
 */
export function origemDoPerfil(p: DatasDoPerfil | null | undefined): string | null {
  const valida = (ymd: string | null | undefined) => (ymd && emDias(ymd) != null ? ymd : null);
  if (p?.birth_date) return valida(p.birth_date);
  const ref = p?.reference_date ? emDias(p.reference_date) : null;
  if (ref != null && p?.reference_weeks != null) {
    const antes = p.reference_weeks * 7 + (p.reference_days ?? 0);
    return new Date((ref - antes) * DIA_MS).toISOString().slice(0, 10);
  }
  return valida(p?.lmp_date);
}

/**
 * Leva os registros de `D` para `D + delta`. `limite` (o D de hoje) segura o que
 * iria parar no futuro.
 */
export function deslocarDias(blob: Blob, delta: number, pos: boolean, limite?: number): Blob {
  if (!delta) return blob;
  const prefixo = pos ? PREFIXO_DIA_POS : PREFIXO_DIA;
  const para = (D: number) => (limite == null ? D + delta : Math.min(D + delta, limite));
  const dias = Object.keys(blob)
    .filter((k) => k.startsWith(prefixo) && /^-?\d+$/.test(k.slice(prefixo.length)))
    .map((k) => Number(k.slice(prefixo.length)));
  const novo: Blob = { ...blob };
  for (const D of dias) delete novo[`${prefixo}${D}`];
  for (const D of dias) {
    const destino = `${prefixo}${para(D)}`;
    const que = blob[`${prefixo}${D}`];
    const la = novo[destino];
    /* Dois registros seguros no mesmo limite: o feito dos dois vale. */
    novo[destino] =
      la && typeof la === "object" && que && typeof que === "object"
        ? { ...la, ...que, ...flagsDoDia(novo, para(D), pos) }
        : que;
  }
  /* A lista dos dias completos anda junto (cada fase tem a sua). */
  const chaveDosFeitos = pos ? CHAVE_FEITOS_POS : CHAVE_FEITOS;
  if (Array.isArray(blob[chaveDosFeitos])) {
    const feitos = listaDeNumeros(blob[chaveDosFeitos]).map(para);
    novo[chaveDosFeitos] = Array.from(new Set(feitos)).sort((a, b) => a - b);
  }
  /* A aula que ficou sem recibo também é guardada pelo número do dia. */
  if (!pos && CHAVE_AULA_SEM_RECIBO in blob)
    novo[CHAVE_AULA_SEM_RECIBO] = Object.fromEntries(
      Object.entries(aulasSemRecibo(blob)).map(([D, acertos]) => [para(Number(D)), acertos]),
    );
  return novo;
}

/** O maior D da gestação que tem algum registro no blob (0 se nenhum). */
function maiorDiaRegistrado(blob: Blob): number {
  const dias = Object.keys(blob)
    .filter((k) => k.startsWith(PREFIXO_DIA) && /^\d+$/.test(k.slice(PREFIXO_DIA.length)))
    .map((k) => Number(k.slice(PREFIXO_DIA.length)));
  return Math.max(
    0,
    ...dias,
    ...listaDeNumeros(blob[CHAVE_FEITOS]),
    ...Object.keys(aulasSemRecibo(blob)).map(Number),
  );
}

export function datacaoMudou(blob: Blob): DatacaoMudou | null {
  const v = blob[CHAVE_DATACAO_MUDOU] as Partial<DatacaoMudou> | undefined;
  return v && typeof v.em === "string" && typeof v.ate === "number"
    ? { em: v.em, ate: v.ate }
    : null;
}

/**
 * O que a aba ainda pode fazer com um dia (`dia`, que no calendário é
 * `calendario`) depois de uma correção: trazer o que o servidor tem nele e
 * pagar o que está marcado aqui.
 */
export function depoisDaCorrecao(
  blob: Blob,
  dia: number,
  calendario: string,
): { importar: boolean; pagar: boolean } {
  const m = datacaoMudou(blob);
  return { importar: !m || dia > m.ate, pagar: !m || calendario > m.em };
}

/**
 * Confere a origem guardada com a de agora. Devolve o blob a gravar, ou `null`
 * quando não há nada a mudar. Sem origem guardada (a primeira vez), só anota.
 * `hoje` e `ciclo` vêm quando é a data do PERFIL que manda: aí nada vai para o
 * futuro, e a correção fica anotada.
 */
export function ajustarADatacao(
  blob: Blob,
  origem: string,
  pos: boolean,
  hoje?: Date,
  ciclo?: string,
): Blob | null {
  const chave = pos ? CHAVE_ORIGEM_POS : CHAVE_ORIGEM;
  const guardada = blob[chave];
  const cicloGuardado = blob[CHAVE_CICLO];
  /* O ciclo pode mudar sem a conta de dias mudar (um ultrassom que concorda). */
  const trocouCiclo = !pos && ciclo != null && cicloGuardado !== ciclo;
  if (guardada === origem && !trocouCiclo) return null;
  const antes = typeof guardada === "string" ? emDias(guardada) : null;
  const agora = emDias(origem);
  if (agora == null) return null;
  const delta = antes == null ? 0 : antes - agora;
  const hojeEm = hoje ? emDias(origemDaContagem(hoje, 0))! : null;
  const limite =
    hojeEm == null ? undefined : pos ? hojeEm - agora + 7 : Math.max(7, hojeEm - agora);
  const novo: Blob = { ...deslocarDias(blob, delta, pos, limite), [chave]: origem };
  if (!pos && ciclo != null) novo[CHAVE_CICLO] = ciclo;
  /* Os recibos do servidor ficaram no número (ou no ciclo) de antes. */
  const mudouORecibo = delta !== 0 || (trocouCiclo && typeof cicloGuardado === "string");
  if (!pos && hoje && hojeEm != null && antes != null && mudouORecibo) {
    if (hojeEm - antes > DIAS_DE_UMA_GESTACAO) delete novo[CHAVE_DATACAO_MUDOU];
    else
      novo[CHAVE_DATACAO_MUDOU] = {
        em: origemDaContagem(hoje, 0),
        ate: Math.max(maiorDiaRegistrado(blob), datacaoMudou(blob)?.ate ?? 0),
      } satisfies DatacaoMudou;
  }
  return novo;
}

/**
 * Antes de mesclar dois blobs (o do aparelho e o da nuvem), os dois precisam
 * contar o D da mesma data: senão o mesmo cuidado aparece em dois dias. Leva o
 * primeiro para a contagem do segundo; o acerto pelo perfil move tudo depois.
 */
export function alinharADatacao(local: Blob, nuvem: Blob): Blob {
  let r = local;
  for (const pos of [false, true]) {
    const chave = pos ? CHAVE_ORIGEM_POS : CHAVE_ORIGEM;
    const deles = nuvem[chave];
    if (typeof r[chave] === "string" && typeof deles === "string" && r[chave] !== deles)
      r = ajustarADatacao(r, deles, pos) ?? r;
  }
  return r;
}
