/**
 * O GESTO NUM ITEM DO QUARTINHO, e a rolagem dos cômodos (07/12/2026, o
 * dono: "para mover os itens está um pouco bugado [...] tem vezes que eu movo
 * para a esquerda e passa para a tela esquerda").
 *
 * A causa, lida no React Native (`RCTScrollViewComponentView.mm`): no iPhone,
 * a rolagem só respeita um toque do JavaScript que esteja EM VOLTA dela,
 * nunca um item DENTRO dela. Se o dedo anda de lado com a rolagem ligada, ela
 * fica com o gesto, e o item é solto. Antes, a rolagem só travava quando o
 * item levantava (280 ms), por um estado da tela inteira: se o dedo andasse
 * antes de o desenho chegar ao iPhone, a página virava.
 *
 * Agora: segurando parado, as páginas travam cedo (`TRAVAR_PAGINAS_MS`), e o
 * item só levanta com a trava já posta. Quem arrasta de lado antes de o item
 * levantar troca de cômodo do mesmo jeito: com a rolagem travada, a tela
 * anda as páginas com o dedo e, ao soltar, vai para a mais perto (ou a do
 * lado, num gesto rápido).
 */

/** Segurar parado este tempo levanta o item (ele anda com o dedo). */
export const SEGURAR_PARA_MOVER_MS = 280;

/**
 * Segurar parado este tempo trava as páginas dos cômodos: bem antes de o
 * item levantar, para a trava chegar ao iPhone antes de o dedo andar. Um
 * gesto rápido de lado anda mais que `ANDOU` antes disso, e a rolagem do
 * iPhone fica com ele, como em qualquer página.
 */
export const TRAVAR_PAGINAS_MS = 120;

/** Quanto o dedo anda (pt) para deixar de ser um toque. */
export const ANDOU = 10;

/** Fração da largura que, arrastada, já vira a página. */
export const META_DA_PAGINA = 0.3;

/** Velocidade (pt/ms) que, num gesto rápido, vira a página mesmo curto. */
export const PAGINA_RAPIDA = 0.35;

/**
 * O que o dedo quer, enquanto o item ainda não levantou: continuar
 * esperando, andar as páginas (de lado, com as páginas já travadas) ou nada
 * (andou para cima ou para baixo, ou andou antes da trava: a rolagem do
 * iPhone decide).
 */
export function intencaoDoDedo(
  dx: number,
  dy: number,
  travadas: boolean,
): "esperando" | "paginas" | "nada" {
  if (Math.abs(dx) <= ANDOU && Math.abs(dy) <= ANDOU) return "esperando";
  return travadas && Math.abs(dx) >= Math.abs(dy) ? "paginas" : "nada";
}

/** Onde a rolagem fica com o dedo arrastado `dx` a partir da página `pagina` (sem passar das pontas). */
export function deslocamentoDasPaginas(
  pagina: number,
  dx: number,
  largura: number,
  total: number,
): number {
  return Math.min((total - 1) * largura, Math.max(0, pagina * largura - dx));
}

/** A página em que o gesto termina: a do lado, se passou da meta ou foi rápido; senão, a mesma. */
export function paginaDepoisDoGesto(
  pagina: number,
  dx: number,
  vx: number,
  largura: number,
  total: number,
): number {
  const passo =
    dx < -largura * META_DA_PAGINA || vx < -PAGINA_RAPIDA
      ? 1
      : dx > largura * META_DA_PAGINA || vx > PAGINA_RAPIDA
        ? -1
        : 0;
  return Math.max(0, Math.min(total - 1, pagina + passo));
}
