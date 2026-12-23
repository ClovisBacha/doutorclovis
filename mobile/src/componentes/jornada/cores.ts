import type { Raridade } from "@/lib/conquistas";
import { cor } from "~/tema";

/**
 * As cores da Jornada que o tema ainda não tem. A família é o roxo do jogo
 * (`cor.jogo`); aqui entram só os tons de apoio e as três molduras de
 * raridade que o dono pediu (comum cinza, raro azul, épico dourado).
 *
 * ⚠️ Se a fundação ganhar estes tokens em `~/tema`, apague daqui e importe de lá.
 */
export const corJornada = {
  roxo: cor.jogo,
  roxoEscuro: "#4c1d95",
  roxoMedio: "#8b5cf6",
  roxoClaro: "#c4b5fd",
  roxoFundo: cor.jogoFundo,
  roxoNevoa: "#f5f3ff",
  estrela: "#f59e0b",
  estrelaApagada: "#e4dcf5",
  chama: "#ea580c",
  chamaFundo: "#ffedd5",
  trofeu: "#b7791f",
  trofeuFundo: "#fef3c7",
  sementinha: cor.sementinha,
  sementinhaFundo: "#dcfce7",
  feito: "#16a34a",
  feitoFundo: "#dcfce7",
} as const;

export const corDaRaridade: Record<
  Raridade,
  { anel: string; fundo: string; texto: string; rotulo: string }
> = {
  comum: { anel: "#94a3b8", fundo: "#f8fafc", texto: "#475569", rotulo: "Comum" },
  raro: { anel: "#2563eb", fundo: "#eff6ff", texto: "#1d4ed8", rotulo: "Rara" },
  epico: { anel: "#d4a017", fundo: "#fffbeb", texto: "#92400e", rotulo: "Épica" },
};

/**
 * AS ATIVIDADES NO AMANHECER (18/11/2026, a vistoria: "quatro marcas de cor
 * quebram a sensação de produto único"). Antes cada atividade era pintada com
 * a paleta Tailwind do site, num degradê que terminava em branco puro, com o
 * título e o texto na cor dela. Agora todas moram na luz do app (`luz.base`,
 * tinta ameixa), e a cor do assunto é só ACENTO, como os anéis do Fitness:
 * - `luz`: a ficha atrás de um ícone, o brilho atrás da arte;
 * - `acao`: o botão cheio, a escolha marcada, o rótulo e o contador. Branco
 *   sobre ela passa de 5:1 nas quatro, e ela sobre a névoa passa de 4,5:1.
 *
 * MAIS COR (23/12/2026, o dono: "algumas páginas estão com esse visual um pouco
 * muito apagado"): as quatro ficaram mais vivas, e o fundo delas deixou de ser
 * quase branco. É o céu do app, com o horizonte na cor da atividade
 * (`horizonteDaAtividade`).
 *
 * A Meditação tem um índigo próprio, e não o violeta do jogo (`cor.jogo`), que
 * fica com a aula e a trilha.
 */
export const corDaAtividade = {
  mexer: { luz: "#bdf0e4", acao: "#007066" },
  meditar: { luz: "#ddd0ff", acao: "#5540c4" },
  carta: { luz: "#ffcddb", acao: cor.primaria },
  gratidao: { luz: "#ffe39a", acao: "#c2410c" },
} as const;

export type NomeDaAtividade = keyof typeof corDaAtividade;

/**
 * O HORIZONTE: onde o céu da hora encontra a cor da atividade, embaixo. O texto
 * solto sobre ele é o do céu (`CEUS[fase].tinta` e `sec`), medido em
 * `atividades-no-amanhecer.test.ts`.
 */
export const horizonteDaAtividade: Record<NomeDaAtividade, Record<"dia" | "noite", string>> = {
  mexer: { dia: "#74dccb", noite: "#0b505a" },
  meditar: { dia: "#a99bff", noite: "#3a2ba6" },
  carta: { dia: "#ff9fc0", noite: "#7c1f63" },
  gratidao: { dia: "#ffc56b", noite: "#8a4524" },
};

/**
 * A SALA DO MEXER (23/12/2026, o dono: "os movimentos têm que estar claros, mas
 * achei que ficou um pouco apagado"): a parede turquesa, a luz quente da janela e
 * o chão de madeira clara. A personagem veste framboesa e violeta
 * (`scripts/poses-receita.json`), que são o contrário das duas: ela salta.
 */
export const palcoDoMexer = {
  parede: ["#43c4b1", "#a5eadb"],
  janela: "#fff3c9",
  chao: "#ffd9a3",
  rodape: "#f0b978",
  seta: "#231942",
} as const;

/**
 * A NOITE: "Para vocês dois", "Só sons, para dormir" e a história. Elas moram
 * no céu da noite do app (`CEUS.noite`, parado) com um véu de azul-noite por
 * cima, e não mais num degradê chapado de outro produto. Texto é branco a 60%
 * ou mais (6,5:1 sobre o véu); 40% e abaixo, só ícone, borda e trilho.
 */
export const corNoite = {
  /** O véu sobre o céu: deixa o céu aparecer no alto e fecha embaixo, onde mora o texto. */
  veu: ["rgba(14,18,38,0.25)", "rgba(14,18,38,0.62)", "rgba(14,18,38,0.85)"] as const,
  /** A história, que escurece a tela: quase preto. */
  historia: "#0b0f21",
  estrela: "#dfe6ff",
  texto: "#ffffff",
  textoForte: "rgba(255,255,255,0.92)",
  textoCorpo: "rgba(255,255,255,0.78)",
  /** O mínimo para texto no escuro. */
  textoApagado: "rgba(255,255,255,0.62)",
  /** Só ícone, trilho e borda. */
  icone: "rgba(255,255,255,0.45)",
  trilho: "rgba(255,255,255,0.16)",
  cartao: "rgba(255,255,255,0.08)",
  /** O cartão que passa por cima da lua (os sons e as histórias): cheio, ou ela risca a letra. */
  cartaoCheio: "rgba(35,40,82,0.86)",
  cartaoBorda: "rgba(255,255,255,0.12)",
  /** O "vidro" da noite (o tocador, o fechar): um material escuro, e não o vidro claro do sistema. */
  material: "rgba(30,34,72,0.72)",
  materialForte: "rgba(30,34,72,0.9)",
  materialBorda: "rgba(255,255,255,0.18)",
  /** O botão claro da noite: branco, com a letra na tinta da noite. */
  tintaDoBotao: "#1d1840",
  /**
   * O balão da Bolha na noite: o material escuro, mas OPACO (a ponta do balão
   * se sobrepõe ao corpo, e duas camadas translúcidas fariam um losango mais
   * escuro). A letra é `textoForte` (mais de 10:1 sobre ele).
   */
  balao: "#272b55",
  balaoBorda: "rgba(255,255,255,0.16)",
  /* quem é o alvo da fala: rosa ela, azul quem acompanha, âmbar os dois */
  ela: { fundo: "rgba(255,32,86,0.2)", texto: "#ffccd3", borda: "rgba(255,99,126,0.3)" },
  par: { fundo: "rgba(0,166,244,0.2)", texto: "#b8e6fe", borda: "rgba(0,188,255,0.3)" },
  dois: { fundo: "rgba(254,154,0,0.2)", texto: "#fef3c6", borda: "rgba(255,185,0,0.3)" },
  alvoDaFigura: "#ffd230",
  /** O lilás da noite: a ficha dos gestos, o brilho atrás da arte. */
  lilas: "#b9a8ff",
  /* os sons para dormir: o cartão escolhido (índigo, mais claro que o resto) */
  escolhidoBorda: "rgba(163,179,255,0.7)",
  escolhidoFundo: "rgba(124,134,255,0.35)",
  onda: "#c6d2ff",
  tempo: "#aab6ff",
  tempoTexto: "#141a34",
} as const;
