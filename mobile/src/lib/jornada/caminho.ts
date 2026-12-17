/**
 * O CAMINHO — a régua do desenho da trilha, portada do site
 * (src/components/gestacao-path.tsx). Sem react-native aqui: é testado pelo bun.
 *
 * As constantes moram num COMPONENTE do site (não em src/lib), então não dá
 * para importá-las. A catraca `caminho.test.ts` lê o fonte do site e cobra que
 * fases, marcos e humores daqui sejam os mesmos de lá: uma cópia que divergisse
 * apareceria como o app e o site contando a mesma gestação de jeitos
 * diferentes.
 *
 * As CORES saem das mesmas fórmulas do site — oklch com o matiz girando pelas
 * 42 semanas, e `color-mix(in oklab, …)` para os tons de dia futuro, perdido e
 * para o brilho da bolinha —, calculadas aqui em hex sRGB (o React Native não
 * entende oklch). Fora do gamut sRGB o canal é cortado, como o navegador faz.
 */

/* ── Fases, marcos, humores ─────────────────────────────────────────────── */

export type Fase = { n: number; from: number; to: number; emoji: string; name: string };

/**
 * ⚠️ Duas fases com nome do app (a auditoria da trilha): "Primeiros chutes" de
 * 15 a 21 virava prazo para sentir o bebê, e "Reta final" começava a onze
 * semanas do fim, com o mesmo nome do cartão das 40+.
 */
export const FASES: readonly Fase[] = [
  { n: 1, from: 1, to: 7, emoji: "🌱", name: "Primeiros passos" },
  { n: 2, from: 8, to: 14, emoji: "💗", name: "Coração e forma" },
  { n: 3, from: 15, to: 21, emoji: "🦋", name: "Sentidos despertando" },
  { n: 4, from: 22, to: 28, emoji: "🌈", name: "Crescendo forte" },
  { n: 5, from: 29, to: 35, emoji: "🌙", name: "Ganhando corpo" },
  { n: 6, from: 36, to: 40, emoji: "🎉", name: "Chegada" },
];

/** Só para quem passa da semana 40 sem o bebê nascer (dia cru > 286). */
export const FASE_BONUS: Fase = { n: 7, from: 41, to: 42, emoji: "⏳", name: "Bônus: quase lá" };

export function fasesDaGestacao(diaCru: number): Fase[] {
  return diaCru > 286 ? [...FASES, FASE_BONUS] : [...FASES];
}

/**
 * Os marcos das semanas na trilha — os do site, MENOS os que eram exame ou
 * conduta (translucência nucal, morfológico, viabilidade fetal, scan de
 * crescimento, monitoramento pós-data, avaliação para indução): o app não é
 * conselho médico (decisão do dono, 21/10/2026). Semana sem marco mostra o
 * placar dela, "N de 7 dias".
 */
export const MARCOS: Readonly<Record<number, { emoji: string; label: string }>> = {
  4: { emoji: "🌱", label: "Início da jornada" },
  /* O coração começa a bater na 5ª; na 8ª o destaque são os dedinhos. */
  8: { emoji: "💗", label: "Dedinhos surgindo" },
  /* Na 16ª os olhos seguem fechados: o destaque é o que muda neles, sem
     cravar o que o bebê percebe. */
  16: { emoji: "🫐", label: "Olhinhos amadurecendo" },
  28: { emoji: "💜", label: "3º Trimestre!" },
  36: { emoji: "🏠", label: "Quase em casa" },
  40: { emoji: "🎊", label: "Data prevista do parto!" },
};

/** Os cinco do site e, desde 16/12/2026, "Triste", que é do app: é ele que abre o apoio. */
export const HUMORES: readonly { emoji: string; label: string }[] = [
  { emoji: "😄", label: "Ótima" },
  { emoji: "🙂", label: "Bem" },
  { emoji: "😐", label: "Normal" },
  { emoji: "😔", label: "Cansada" },
  { emoji: "🤢", label: "Enjoada" },
  { emoji: "😢", label: "Triste" },
];

/* ── O check-in do humor ("Como você está hoje?") ───────────────────────── */

export const CHAVE_CHECKIN = "dc-path-checkin";

export type Checkin = { last: string; streak: number; mood?: string };

/** "AAAA-MM-DD" no fuso do aparelho — a mesma régua do `localDateStr` do site. */
export function dataLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function lerCheckin(v: unknown): Checkin {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return { last: "", streak: 0 };
  const o = v as Record<string, unknown>;
  return {
    last: typeof o.last === "string" ? o.last : "",
    streak: typeof o.streak === "number" && Number.isFinite(o.streak) ? o.streak : 0,
    mood: typeof o.mood === "string" ? o.mood : undefined,
  };
}

export function marcouHumorHoje(c: Checkin, hoje: Date): boolean {
  return c.last === dataLocal(hoje);
}

/** O check-in novo — `doCheckin` do site: a sequência cresce só se o último foi ontem. */
export function novoCheckin(c: Checkin, humor: string, hoje: Date): Checkin {
  const ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1);
  const streak = c.last === dataLocal(ontem) ? c.streak + 1 : 1;
  return { last: dataLocal(hoje), streak, mood: humor };
}

/* ── O símbolo de cada dia ──────────────────────────────────────────────── */

export type SimboloDoDia = "bebe" | "voce" | "dia" | "conversa" | "vinculo" | "revisao";

/**
 * O ritmo das aulas do app na semana, o mesmo da 1ª à 42ª: o bebê (o dia 0 e o
 * 4), o que você sente (1), o dia a dia (2), uma conversa (3), vocês dois (5) e
 * a revisão (6). É só o símbolo da bolinha: o assunto de verdade é o título da
 * aula, que o toque e o leitor de tela dizem.
 */
const RITMO: readonly SimboloDoDia[] = [
  "bebe",
  "voce",
  "dia",
  "conversa",
  "bebe",
  "vinculo",
  "revisao",
];

export function simboloDoDia(D: number): SimboloDoDia {
  return RITMO[((D % 7) + 7) % 7]!;
}

/* ── O desenho da trilha ────────────────────────────────────────────────── */

/** A mesma régua de arredondamento do site (`casaDoDesenho`): três casas. */
const casa = (v: number) => Math.round(v * 1000) / 1000;

/** Onde, em % da largura, mora a bolinha do passo `r` (r = D − 7): a onda de 8 passos. */
export function xDoPasso(r: number): number {
  return casa(50 + 26 * Math.sin((r * Math.PI) / 4));
}

export const ALTURA = {
  /** O passo entre duas bolinhas. */
  dia: 78,
  /** A folga a mais antes de HOJE, onde mora o balão. No site são 64; aqui ele
   * diz o assunto da aula em até duas linhas (16/12/2026). */
  folgaDeHoje: 108,
  /** Hoje no último dia da semana: o anel, maior que a bolinha, não encosta na
   * barra da semana seguinte. */
  folgaDepoisDeHoje: 20,
  semana: 112,
  fase: 120,
} as const;

export type Bloco =
  | { tipo: "fase"; fase: Fase; travada: boolean; altura: number }
  | {
      tipo: "semana";
      semana: number;
      /** As 7 bolinhas da semana, com o centro (y) relativo ao topo do bloco. */
      dias: { D: number; x: number; y: number; hoje: boolean }[];
      altura: number;
    };

/**
 * A trilha em BLOCOS — uma faixa de fase, ou uma semana inteira (a barra da
 * semana + os sete dias). É a montagem de `buildFullJourney` do site, só que
 * agrupada para a lista virtualizada do app: cada bloco tem altura fixa e
 * conhecida, e o deslocamento de qualquer um sai de uma soma.
 */
export function montarCaminho(fases: readonly Fase[], hojeD: number): Bloco[] {
  const blocos: Bloco[] = [];
  let passo = 0;
  for (const fase of fases) {
    blocos.push({ tipo: "fase", fase, travada: fase.from * 7 > hojeD, altura: ALTURA.fase });
    for (let w = fase.from; w <= fase.to; w++) {
      let y = ALTURA.semana;
      const dias: { D: number; x: number; y: number; hoje: boolean }[] = [];
      for (let D = w * 7; D <= w * 7 + 6; D++) {
        const hoje = D === hojeD;
        if (hoje) y += ALTURA.folgaDeHoje;
        dias.push({ D, x: xDoPasso(passo), y: y + ALTURA.dia / 2, hoje });
        y += ALTURA.dia;
        passo++;
      }
      if (dias[6]!.hoje) y += ALTURA.folgaDepoisDeHoje;
      blocos.push({ tipo: "semana", semana: w, dias, altura: y });
    }
  }
  return blocos;
}

/* ── A Bolha pelo caminho ───────────────────────────────────────────────── */

/**
 * As cenas da Bolha na trilha (16/12/2026), uma por semana: ela lendo, na
 * rede da lua, regando um broto… São ar do caminho, como as nuvens: não se
 * tocam, não se compram e não se arrumam (a trilha continua sem os enfeites
 * da lojinha, decisão do dono de 24/11). A festa é da última semana.
 */
export const CENAS = [
  "broto",
  "livros",
  "lotus",
  "balanco",
  "telescopio",
  "cha",
  "barquinho",
  "jardim",
  "musica",
  "lua",
  "pintura",
  "carta",
  "mexer",
  "balao",
  "trico",
] as const;

export type Cena = (typeof CENAS)[number] | "festa";

/** Qual cena é a da semana: a mesma só volta quinze semanas depois. */
export function cenaDaSemana(semana: number, ultima: number): Cena {
  if (semana === ultima) return "festa";
  return CENAS[(semana - 1 + CENAS.length * 3) % CENAS.length]!;
}

/** O raio da bolinha, o respiro em volta dela e o maior lado que a cena toma. */
const RAIO_DO_NO = 32;
const RESPIRO_DA_CENA = 6;
const LADO_DA_CENA = 150;
/** O que o balão de hoje ocupa, do centro do nó para cima (`Balao`, em `blocos.tsx`). */
export const BALAO_DE_HOJE = { de: 62, ate: 150 } as const;

/** O anel de hoje é maior que a bolinha, e a barra da semana ocupa o alto do bloco. */
const RAIO_DE_HOJE = 46;
const PE_DA_BARRA = 78;

/**
 * ONDE a cena fica: do lado vazio da curva, à altura do nó mais perto da
 * borda. Ela nunca encosta num nó, na barra da semana nem no balão de hoje
 * (`caminho.test.ts` confere toda semana com hoje em cada dia). `left` e `top`
 * são dentro do bloco.
 *
 * Na semana de HOJE (16/12/2026: a trilha abria com a cena cortada pelo placar),
 * ela fica perto de hoje, que é o meio da tela: de preferência logo abaixo, onde
 * o caminho que vem ainda está vazio.
 */
export function lugarDaCena(
  bloco: Extract<Bloco, { tipo: "semana" }>,
  largura: number,
): { left: number; top: number; lado: number } | null {
  if (largura <= 0) return null;
  const borda = 14;
  const lado = Math.min(
    LADO_DA_CENA,
    Math.floor(largura / 2 - RAIO_DO_NO - RESPIRO_DA_CENA - borda),
  );
  const direita = largura - borda - lado;
  const hoje = bloco.dias.find((d) => d.hoje);
  if (!hoje) {
    const beira = bloco.dias.find((d, i) => i > 0 && i < 6 && Math.abs(d.x - 50) >= 25);
    return beira
      ? { left: beira.x > 50 ? borda : direita, top: Math.round(beira.y - lado / 2), lado }
      : null;
  }
  const livre = (left: number, top: number) => {
    /* O balão de hoje (a fala, com o assunto da aula) toma os dois lados da curva. */
    if (top < hoje.y - BALAO_DE_HOJE.de && top + lado > hoje.y - BALAO_DE_HOJE.ate) return false;
    return bloco.dias.every((d) => {
      const cx = (d.x / 100) * largura;
      const dx = Math.max(left - cx, 0, cx - left - lado);
      const dy = Math.max(top - d.y, 0, d.y - top - lado);
      return Math.hypot(dx, dy) >= (d.hoje ? RAIO_DE_HOJE : RAIO_DO_NO);
    });
  };
  let melhor: { left: number; top: number; lado: number } | null = null;
  let menor = Infinity;
  for (let top = PE_DA_BARRA; top <= bloco.altura - lado; top += 2) {
    const longe = Math.abs(top - hoje.y);
    if (longe >= menor) continue;
    const left = [borda, direita].find((l) => livre(l, top));
    if (left == null) continue;
    melhor = { left, top, lado };
    menor = longe;
  }
  return melhor;
}

/**
 * O MEIO do que a trilha mostra ao abrir (`y` dentro do bloco de hoje): o botão
 * de hoje, o balão dele e a cena da Bolha, os três inteiros na tela. Nos
 * últimos dias da semana a cena só cabe em cima do balão, e a tela desce o botão
 * para mostrá-la.
 */
export function meioDeHoje(bloco: Extract<Bloco, { tipo: "semana" }>, largura: number): number {
  const hoje = bloco.dias.find((d) => d.hoje);
  if (!hoje) return 0;
  const cena = lugarDaCena(bloco, largura);
  const alto = Math.min(hoje.y - BALAO_DE_HOJE.ate, cena?.top ?? Infinity);
  const pe = Math.max(hoje.y + RAIO_DE_HOJE, cena ? cena.top + cena.lado : 0);
  return (alto + pe) / 2;
}

/** Onde a barra da semana mora no alto do bloco dela, e a altura dela. */
const BARRA_DA_SEMANA = { topo: 8, altura: 64 } as const;

/** A faixa de uma fase, no meio do bloco dela (`FaixaDaFase`, em `blocos.tsx`). */
const FAIXA_DA_FASE = { topo: 20, altura: 80 } as const;

/** Um cartão da trilha: onde começa, contado do primeiro bloco, e a altura dele. */
export type CartaoDaTrilha = { alto: number; altura: number };

/** O cartão logo depois da semana de hoje: a barra da seguinte, ou a faixa da fase nova. */
export function cartaoDepoisDeHoje(blocos: readonly Bloco[]): CartaoDaTrilha | null {
  const i = blocos.findIndex((b) => b.tipo === "semana" && b.dias.some((d) => d.hoje));
  const depois = i < 0 ? undefined : blocos[i + 1];
  if (!depois) return null;
  const antes = blocos.slice(0, i + 1).reduce((s, b) => s + b.altura, 0);
  const { topo, altura } = depois.tipo === "fase" ? FAIXA_DA_FASE : BARRA_DA_SEMANA;
  return { alto: antes + topo, altura };
}

/**
 * O cartão seguinte, ao abrir: inteiro ou escondido, nunca a metade de cima
 * aparecendo sobre a barra de abas. Devolve o quanto a rolagem muda (no máximo
 * uns 55 pontos): `fim` é onde a trilha some, contado do primeiro bloco, e
 * `nevoa`, o fio em que ela vai sumindo.
 */
export function ajusteDoProximoCartao(
  fim: number,
  { alto, altura }: CartaoDaTrilha,
  nevoa: number,
): number {
  const escondida = alto - fim;
  const inteira = alto + altura + nevoa - fim;
  if (escondida >= 0 || inteira <= 0) return 0;
  return -escondida <= inteira ? escondida : inteira;
}

/* ── As cores ───────────────────────────────────────────────────────────── */

type Lab = { L: number; a: number; b: number };

function oklchParaLab(L: number, C: number, h: number): Lab {
  const r = (h * Math.PI) / 180;
  return { L, a: C * Math.cos(r), b: C * Math.sin(r) };
}

function labParaRgbLinear({ L, a, b }: Lab): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function rgbLinearParaLab([r, g, b]: [number, number, number]): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

const paraLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const paraGama = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexParaLab(hex: string): Lab {
  const n = parseInt(hex.slice(1), 16);
  return rgbLinearParaLab([
    paraLinear(((n >> 16) & 255) / 255),
    paraLinear(((n >> 8) & 255) / 255),
    paraLinear((n & 255) / 255),
  ]);
}

function labParaHex(lab: Lab): string {
  return (
    "#" +
    labParaRgbLinear(lab)
      .map((c) => {
        const v = Math.round(Math.min(1, Math.max(0, paraGama(Math.min(1, Math.max(0, c))))) * 255);
        return v.toString(16).padStart(2, "0");
      })
      .join("")
  );
}

/** `color-mix(in oklab, X p, Y)` — p é a parte de X, de 0 a 1. */
function misturar(x: Lab, p: number, y: Lab): Lab {
  return { L: x.L * p + y.L * (1 - p), a: x.a * p + y.a * (1 - p), b: x.b * p + y.b * (1 - p) };
}

const BRANCO = hexParaLab("#ffffff");
const PRETO = hexParaLab("#000000");

/** O matiz da semana: do rosé da marca (348°) girando 300° até a semana 42. */
export function matizDaSemana(semana: number): number {
  const w = Math.max(1, Math.min(42, semana));
  return Number(((348 - ((w - 1) / 41) * 300 + 360) % 360).toFixed(1));
}

/**
 * Um tom da trilha: corpo e "lábio" (a sombra sólida embaixo da moeda 3D), em
 * hex para desenhar e em oklab para as misturas seguintes — o navegador mistura
 * a cor CHEIA, antes do corte do gamut, e aqui também.
 */
export type Tom = { main: string; lip: string; mainLab: Lab; lipLab: Lab };

function tomDeLab(mainLab: Lab, lipLab: Lab): Tom {
  return { main: labParaHex(mainLab), lip: labParaHex(lipLab), mainLab, lipLab };
}

/** Um tom de dois hex fixos (as cores do 4º trimestre, o `posMeta` do site). */
export function tomDeHex(main: string, lip: string): Tom {
  return tomDeLab(hexParaLab(main), hexParaLab(lip));
}

export function coresDaSemana(semana: number): Tom {
  const h = matizDaSemana(semana);
  return tomDeLab(oklchParaLab(0.64, 0.163, h), oklchParaLab(0.47, 0.142, h));
}

/** Dia que ainda vem: a cor da semana, pálida ("tem caminho pela frente"). */
export function tomFuturo(c: Tom): Tom {
  return tomDeLab(misturar(c.mainLab, 0.2, BRANCO), misturar(c.lipLab, 0.28, BRANCO));
}

/**
 * Dia que passou sem ser feito: névoa lilás, com um fio da cor da semana. Era a
 * cor da semana acinzentada (42%), e ao lado do dia feito os dois liam como o
 * mesmo verde (16/12/2026). A cor cheia é só do que ela fez.
 */
export function tomPerdido(c: Tom): Tom {
  return tomDeLab(
    misturar(c.mainLab, 0.1, hexParaLab("#d9d1ea")),
    misturar(c.lipLab, 0.14, hexParaLab("#aca1c9")),
  );
}

/** A semana inteira ainda no futuro: cinza, como a régua do site (`LOCKED`). */
export const TOM_TRAVADO: Tom = tomDeLab(hexParaLab("#dde5ee"), hexParaLab("#9fb0c4"));

/**
 * As três paradas do degradê radial de uma moeda: brilho (corpo misturado com
 * branco), corpo e borda (corpo misturado com preto). A bolinha do dia usa
 * 55 % / 82 %; a moeda da barra da semana, 45 % / 80 %.
 */
export function degradeDaMoeda(t: Tom, claro: number, escuro: number) {
  return {
    brilho: labParaHex(misturar(t.mainLab, claro, BRANCO)),
    corpo: t.main,
    borda: labParaHex(misturar(t.mainLab, escuro, PRETO)),
  };
}

/** `color-mix(in oklab, <cor do tom> p, white)`. */
export function comBranco(t: Tom, p: number, qual: "main" | "lip" = "main"): string {
  return labParaHex(misturar(qual === "main" ? t.mainLab : t.lipLab, p, BRANCO));
}

/**
 * O TRIMESTRE de uma fase, pela semana em que ela começa: é ele que dá a cor
 * da ficha da fase (a tela traduz em cor do tema).
 */
export function trimestreDaFase(semanaInicial: number): 1 | 2 | 3 {
  if (semanaInicial <= 13) return 1;
  if (semanaInicial <= 27) return 2;
  return 3;
}

/* ── O traço que liga os nós ────────────────────────────────────────────── */

/** Um nó da trilha: `x` em % da largura, `y` em px dentro do bloco. */
export type PontoDaTrilha = { x: number; y: number; D: number };

/**
 * ONDE O CAMINHO CONTINUA (18/11/2026, a vistoria: "os nós são bolas soltas
 * sobre o céu, sem nada que os ligue"). Para cada bloco de semana, o primeiro
 * nó da PRÓXIMA semana, em coordenadas deste bloco (passando por cima da
 * faixa de fase que houver no meio). É o bloco de cima que desenha a ponte:
 * o de baixo vem depois na lista e fica por cima dela — a barra e o nó
 * cobrem a ponta do traço, e o traço "passa por baixo" deles.
 */
export function ligacoesDaTrilha(blocos: readonly Bloco[]): (PontoDaTrilha | null)[] {
  return blocos.map((b, i) => {
    if (b.tipo !== "semana") return null;
    let dy = b.altura;
    for (let j = i + 1; j < blocos.length; j++) {
      const n = blocos[j]!;
      if (n.tipo === "semana") {
        const d = n.dias[0]!;
        return { x: d.x, y: dy + d.y, D: d.D };
      }
      dy += n.altura;
    }
    return null;
  });
}

/**
 * O traço de um bloco, em dois pedaços: o que já foi andado (até hoje) e o que
 * vem. Cúbicas de tangente vertical entre os centros (`C x1,meio x2,meio
 * x2,y2`): a curva sai de um nó para baixo e chega no outro de cima, como uma
 * estrada. `largura` em px (os nós guardam `x` em %).
 */
export function tracadoDoBloco(
  nos: readonly PontoDaTrilha[],
  proximo: PontoDaTrilha | null,
  hojeD: number,
  largura: number,
): { andado: string; porVir: string } {
  const pontos = proximo ? [...nos, proximo] : [...nos];
  const px = (x: number) => Math.round((x / 100) * largura * 10) / 10;
  let andado = "";
  let porVir = "";
  for (let i = 1; i < pontos.length; i++) {
    const a = pontos[i - 1]!;
    const b = pontos[i]!;
    const meio = Math.round(((a.y + b.y) / 2) * 10) / 10;
    const curva = `C ${px(a.x)} ${meio} ${px(b.x)} ${meio} ${px(b.x)} ${b.y}`;
    if (b.D <= hojeD) {
      andado += `${andado ? "" : `M ${px(a.x)} ${a.y} `}${curva} `;
    } else {
      porVir += `${porVir ? "" : `M ${px(a.x)} ${a.y} `}${curva} `;
    }
  }
  return { andado: andado.trim(), porVir: porVir.trim() };
}
