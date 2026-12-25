/**
 * QUAL FRASE, HOJE (16/12/2026) — a escolha que não repete.
 *
 * Com o caderninho (`memoria.ts`), a frase é a que está descansando há mais
 * tempo: primeiro as que ela nunca ouviu, depois a mais antiga. Sem ele (a
 * folha do dia, ou antes de o aparelho responder), sai do dia da jornada. Nos
 * dois casos ela é a MESMA o dia inteiro naquele lugar da conversa: o que já
 * foi dito hoje fica guardado em `hoje.lugares`.
 */

import type { ContextoDaBolha } from "~/lib/bolha/conversa";
import type { Linha } from "~/lib/bolha/falas";
import { diasDesde, type Dita } from "~/lib/bolha/memoria";
import { comPreposicao, contrairSemNome } from "~/lib/nome-do-bebe";

export type Valores = Readonly<Record<string, string | number | null | undefined>>;

const primeiroNome = (s?: string | null) => s?.trim().split(/\s+/)[0] || null;

/** O número do dia: o civil, quando a tela o dá; senão, o da jornada. */
export function diaDaConta(c: ContextoDaBolha): number {
  return c.hoje ? diasDesde("2026-01-01", c.hoje) : c.D;
}

/** Um número fixo para cada lugar da conversa: dois poços do mesmo tamanho não andam juntos. */
function sal(lugar: string): number {
  let h = 0;
  for (const letra of lugar) h = (h * 31 + letra.charCodeAt(0)) % 9973;
  return h;
}

const maiuscula = (s: string) => s.charAt(0).toLocaleUpperCase("pt-BR") + s.slice(1);

/** Os moldes trocados pelo que é desta mãe (`{bebe}` sem nome vira "o bebê"). */
export function preencher(
  molde: string,
  c: Pick<ContextoDaBolha, "nomeDela" | "nomeDoBebe">,
  valores: Valores = {},
): string {
  const bebe = primeiroNome(c.nomeDoBebe);
  const todos: Valores = {
    nome: primeiroNome(c.nomeDela),
    bebe: bebe ?? "o bebê",
    Bebe: bebe ?? "O bebê",
    dobebe: comPreposicao("de", bebe),
    ...valores,
  };
  /* Sem nome, "de {bebe}" é "do bebê", e nunca "de o bebê" (23/12/2026). */
  const texto = (bebe ? molde : contrairSemNome(molde)).replace(
    /\{(\w+)\}/g,
    (tudo, chave: string) => {
      const v = todos[chave];
      return v == null ? tudo : String(v);
    },
  );
  return maiuscula(texto);
}

/** As que se pode dizer agora: sem o nome dela, as que a chamam pelo nome ficam de fora. */
const cabem = (linhas: readonly Linha[], c: ContextoDaBolha) =>
  primeiroNome(c.nomeDela) ? linhas : linhas.filter((l) => !l.texto.includes("{nome}"));

/** Quantos dias faz que a frase foi dita (infinito: nunca). */
export function descanso(id: string, c: ContextoDaBolha): number {
  const quando = c.memoria?.ditas[id];
  return quando && c.hoje ? diasDesde(quando, c.hoje) : Number.POSITIVE_INFINITY;
}

/** Alguma frase do poço já descansou `dias`? */
export const temDescansada = (linhas: readonly Linha[], c: ContextoDaBolha, dias: number) =>
  cabem(linhas, c).some((l) => descanso(l.id, c) >= dias);

export type Escolhida = { texto: string; dita: Dita };

/** A frase deste lugar da conversa, hoje. */
export function escolher(
  lugar: string,
  linhas: readonly Linha[],
  c: ContextoDaBolha,
  valores?: Valores,
  assunto?: string,
): Escolhida {
  const lista = cabem(linhas, c);
  const deHoje =
    c.memoria && c.hoje && c.memoria.hoje.dia === c.hoje ? c.memoria.hoje.lugares[lugar] : null;
  let linha = deHoje ? lista.find((l) => l.id === deHoje) : undefined;
  if (!linha) {
    const comeco = (sal(lugar) + diaDaConta(c)) % lista.length;
    const n = (comeco + lista.length) % lista.length;
    const naOrdem = [...lista.slice(n), ...lista.slice(0, n)];
    linha = naOrdem[0]!;
    if (c.memoria && c.hoje)
      for (const l of naOrdem) if (descanso(l.id, c) > descanso(linha.id, c)) linha = l;
  }
  return {
    texto: preencher(linha.texto, c, valores),
    dita: assunto ? { lugar, id: linha.id, assunto } : { lugar, id: linha.id },
  };
}
