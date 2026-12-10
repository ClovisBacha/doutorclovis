/**
 * DENUNCIAR E BLOQUEAR NAS AMIGAS (02/12/2026, a diretriz 1.2 da App Store:
 * app com conteúdo de outras pessoas — o nome, a foto, o nome do bebê — tem
 * um jeito de denunciar e de bloquear).
 *
 * - Denunciar abre um e-mail para o contato do app, com o nome e o código de
 *   quem ela denuncia (o servidor do site, que não muda, não tem denúncia).
 * - Bloquear tira a amizade (o "Sair da amizade" do servidor) e guarda o
 *   código dela NO APARELHO, por conta (`dc-amigas-bloqueadas:<uid>`, apagado
 *   no sair como todo `dc-`): os pedidos de amizade dela não aparecem mais.
 *
 * Sem react-native: é testado pelo bun.
 */

export const chaveDasBloqueadas = (uid: string) => `dc-amigas-bloqueadas:${uid}`;

/** O que estava guardado (já lido, ou o texto cru), só com os códigos que fazem sentido. */
export function lerBloqueadas(guardado: unknown): string[] {
  let v = guardado;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0))];
}

export function bloquear(lista: readonly string[], id: string): string[] {
  return lista.includes(id) ? [...lista] : [...lista, id];
}

/** Tira dos pedidos quem ela bloqueou. */
export function semAsBloqueadas<T extends { id: string }>(
  pedidos: readonly T[],
  bloqueadas: readonly string[],
): T[] {
  if (!bloqueadas.length) return [...pedidos];
  const fora = new Set(bloqueadas);
  return pedidos.filter((p) => !fora.has(p.id));
}

/** O e-mail da denúncia: para o contato do app, com quem e o código. */
export function linkDaDenuncia(contato: string, nome: string, id: string): string {
  const assunto = "Denúncia no app Mãe Esperta";
  const corpo = [
    `Quero denunciar uma usuária das Amigas: ${nome} (código ${id}).`,
    "",
    "O que aconteceu:",
    "",
  ].join("\n");
  return `mailto:${contato}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}
