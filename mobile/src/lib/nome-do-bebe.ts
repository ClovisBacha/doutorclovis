/**
 * O NOME DO BEBÊ DEPOIS DE UMA PREPOSIÇÃO (23/12/2026).
 *
 * O nome vai SEM artigo ("de Helena", nunca "da Helena": o app não dá gênero ao
 * bebê), mas quem ainda não escolheu um nome é "o bebê", e aí o artigo se junta:
 * "do bebê", "no bebê", "ao bebê", "pelo bebê". Sem isto a tela dizia "Cuidar de
 * você é cuidar de o bebê". `nome-do-bebe.test.ts` cobra.
 */

const JUNTA = { de: "do", em: "no", a: "ao", por: "pelo" } as const;

/** "de Helena", ou "do bebê" quando ainda não há nome. */
export function comPreposicao(preposicao: keyof typeof JUNTA, nome?: string | null): string {
  const n = nome?.trim();
  return n ? `${preposicao} ${n}` : `${JUNTA[preposicao]} bebê`;
}

/** O molde de uma frase sem nome: "o sono de {bebe}" vira "o sono do bebê". */
export const contrairSemNome = (molde: string): string =>
  molde.replace(
    /(^|\s)(de|em|a|por) \{bebe\}/g,
    (_, antes: string, p: keyof typeof JUNTA) => `${antes}${comPreposicao(p)}`,
  );
