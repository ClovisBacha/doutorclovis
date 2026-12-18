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

/** Arrumando (o item já escolhido), o dedo anda menos que isto e ainda é um toque. */
export const ANDOU_ARRUMANDO = 4;

type Dedo = { pageX: number; pageY: number };

/**
 * DOIS DEDOS (15/12/2026): abrir e fechar muda o tamanho, rodar gira. Cada
 * vez que o segundo dedo volta, a conta continua de onde parou. Devolve o
 * quanto cresceu (`fator`) e girou (`giro`, em graus) desde o começo do gesto.
 */
export function acompanharPinca() {
  let comeco: { distancia: number; angulo: number } | null = null;
  let antes = { fator: 1, giro: 0 };
  let agora = { fator: 1, giro: 0 };
  return (dedos: readonly Dedo[]): { fator: number; giro: number } => {
    const [a, b] = dedos;
    if (!a || !b) {
      comeco = null;
      antes = agora;
      return agora;
    }
    const distancia = Math.max(1, Math.hypot(b.pageX - a.pageX, b.pageY - a.pageY));
    const angulo = (Math.atan2(b.pageY - a.pageY, b.pageX - a.pageX) * 180) / Math.PI;
    if (!comeco) comeco = { distancia, angulo };
    agora = {
      fator: antes.fator * (distancia / comeco.distancia),
      giro: antes.giro + menorVolta(angulo - comeco.angulo),
    };
    return agora;
  };
}

/** Uma diferença de ângulos, pelo caminho mais curto (-180 a 180). */
export const menorVolta = (g: number): number => ((((g + 180) % 360) + 360) % 360) - 180;

/**
 * AS ALÇAS da moldura: o dedo foi de `de` a `ate`, em volta do `meio` do item.
 * Afastar do meio aumenta; rodar em volta dele gira.
 */
export function gestoDaAlca(
  alca: "tamanho" | "giro",
  meio: readonly [number, number],
  de: readonly [number, number],
  ate: readonly [number, number],
): { fator: number; giro: number } {
  const v = (p: readonly [number, number]) => [p[0] - meio[0], p[1] - meio[1]] as const;
  const [a, b] = [v(de), v(ate)];
  if (alca === "tamanho")
    return { fator: Math.hypot(...b) / Math.max(1, Math.hypot(...a)), giro: 0 };
  const grau = (p: readonly [number, number]) => (Math.atan2(p[1], p[0]) * 180) / Math.PI;
  return { fator: 1, giro: menorVolta(grau(b) - grau(a)) };
}
