import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, router, useIsFocused, useNavigation } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Check from "lucide-react-native/icons/check";
import Dices from "lucide-react-native/icons/dices";
import Gift from "lucide-react-native/icons/gift";
import Lock from "lucide-react-native/icons/lock";
import Plus from "lucide-react-native/icons/plus";
import Armchair from "lucide-react-native/icons/armchair";
import IconeDeCompartilhar from "lucide-react-native/icons/share";
import Undo2 from "lucide-react-native/icons/undo-2";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  type ScrollViewProps,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Defs,
  Ellipse,
  LinearGradient as Degrade,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { BOLHA_DA_CASA } from "~/componentes/artes";
import { selecao, sucesso, toque, useFolgaDaBarra } from "~/componentes/base";
import { FolhaDeCompartilhar } from "~/componentes/jornada/compartilhar";
import { useJornada } from "~/componentes/jornada/usarJornada";
import {
  ArteDaBolha,
  lacoQueDescansa,
  useMovimentoReduzido,
  type HumorDaArte,
} from "~/componentes/movimento";
import {
  comprarItem,
  lerALojaPorFase,
  lerOCantinho,
  type CantinhoOk,
} from "~/componentes/recompensas/economia-do-cantinho";
import { BotaoDoPerfil } from "~/componentes/botao-do-perfil";
import { corCaminho } from "~/componentes/caminho/cores";
import { IconeSementinha } from "~/componentes/caminho/pecas";
import { CartaoDoQuartinho, LARGURA_DO_CARTAO } from "~/componentes/quartinho/cartao-do-quartinho";
import { ArDoQuarto, ARTE_DO_AR, BOLHINHAS } from "~/componentes/quartinho/ar";
import { ARTE, ARTE_ACESA } from "~/componentes/quartinho/artes";
import { EtiquetaDaRaridade, FolhaDeCompra } from "~/componentes/quartinho/compra";
import { AnelDaMeta } from "~/componentes/quartinho/meta";
import { useMusicaDaVitrola } from "~/componentes/quartinho/musica-da-vitrola";
import { VidroLilas } from "~/componentes/quartinho/vidro-lilas";
import { Pele, SOMBRA_DA_NOITE, type LuzNaPele } from "~/componentes/quartinho/pele";
import {
  ehVivo,
  RaroVivo,
  SOMBRA_DO_RARO,
  VagaLumesDaFloresta,
} from "~/componentes/quartinho/raros";
import { MaozinhaQueArrasta } from "~/componentes/quartinho/dica-de-arrastar";
import { useVozDaBolha } from "~/componentes/quartinho/voz-da-bolha";
import { LuzesDasCoisas, PortasECortinas, ToquesDasCoisas } from "~/componentes/quartinho/coisas";
import {
  FundoDaArrumacao,
  Moldura,
  PainelDoItem,
  type AcaoDeArrumar,
} from "~/componentes/quartinho/arrumar";
import {
  GRAUS,
  useGestoDoItem,
  type ArrastoDoItem,
  type ControleDasPaginas,
  type MaoNoItem,
} from "~/componentes/quartinho/gesto-do-item";
import { LuzDesenhada } from "~/componentes/quartinho/luzes";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import { clarear } from "~/lib/cor";
import { primeiroNome, ymdLocal } from "~/lib/gestacao";
import { tituloDoQuartinho } from "~/lib/jornada/cartoes";
import { gravarChave } from "~/lib/jornada/loja";
import { semanaDaLoja, type ItemPorFase } from "~/lib/jornada/loja-por-fase";
import {
  alternar,
  APOIO,
  CATEGORIAS,
  CHAVE_DO_QUARTINHO,
  comMeta,
  comodoDaMissao,
  COMODOS,
  cumprirSePronta,
  decorarAoAcaso,
  ehNoiteNoQuarto,
  emOrdemDeDesenho,
  falaDoEmBreve,
  faltaOApoio,
  guardarMemoria,
  ACABAMENTOS,
  acabamentoDe,
  ajustarItem,
  caixaNaPintura,
  emCimaDe,
  ESCALA,
  foiMexido,
  gestoNoItem,
  itemNoPonto,
  ehDoTeto,
  ehRaro,
  ladoDaBolha,
  metaDela,
  muralDe,
  pendeDoTeto,
  rarosAVista,
  type LadoDaBolha,
  luminariaDoTeto,
  tirarDoTeto,
  limitarEscala,
  lugarNoQuarto,
  mudarOrdem,
  PASSO_DO_GIRO,
  pisaNoChao,
  voltarAoOriginal,
  type Ajuste,
  type Ajustes,
  type Gesto,
  alcanceDaLuz,
  luzQueChega,
  REGUA_DA_LUZ,
  type LuzQueChega,
  moverItem,
  podeMover,
  type Lugar,
  type Lugares,
  escolherAcabamento,
  ITEM_POR_ID,
  itemSugerido,
  itensDoComodo,
  lerQuartinho,
  missaoDoDia,
  pecasDaMissao,
  MISSOES,
  presenteDaMissao,
  alternarAr,
  situacaoDoAr,
  situacaoDoItem,
  vendeAlgumDia,
  type Categoria,
  type Acabamento,
  type Comodo,
  type OpcaoDeAcabamento,
  type IdDaMissao,
  type MissaoDoDia,
  type IdDoItem,
  type ItemDoQuarto,
  type Quartinho,
  type Situacao,
  type VitrineDoQuarto,
} from "~/lib/quartinho/quarto";
import { AR_DO_QUARTO, type IdDoAr } from "~/lib/quartinho/migracao";
import {
  emMilhares,
  fraseDaMeta,
  RARIDADES_DA_CASA,
  RARO_POR_ID,
  type Raridade,
} from "~/lib/quartinho/raros";
import { TEMPO_DO_CONVITE, type MomentoDaCasa } from "~/lib/quartinho/falas-da-casa";
import { deslocamentoDasPaginas, menorVolta, paginaDepoisDoGesto } from "~/lib/quartinho/gesto";
import {
  alternarCoisa,
  chaveDaCoisa,
  chaveDaLuzApagada,
  coisasDoComodo,
  falaDaCoisa,
  falaDaFloresta,
  falaDaLuzDaBandeja,
  ligada,
  lerEstadoDasCoisas,
  luzDaBandejaAcesa,
  luzesAcesas,
  type Coisa,
  type EstadoDasCoisas,
} from "~/lib/quartinho/coisas";
import {
  avisoDoApoio,
  FALA_LENDO_DE_NOVO,
  FALA_NAO_LEU,
  FALA_SEM_RESPOSTA,
  falaDaRecusa,
  falaDoApoioQueFalta,
  leituraNova,
  RELER_DEPOIS_DE_MS,
} from "~/lib/quartinho/compra";
import { gravarJson, lerJson } from "~/lib/armazem";
import { portasAbertas } from "~/lib/sementinhas/bancada";
import { ouvirSementinhas } from "~/lib/sementinhas/saldo";
import { useSessao } from "~/lib/sessao";
import { ALVO_MINIMO, cor, curva, escala, espaco, fonte, margem } from "~/tema";
import { comAlfa } from "~/lib/cor";

/**
 * O QUARTINHO DO BEBÊ (23/11/2026) — a aba da Casa, à direita da barra.
 *
 * Desde 09/12/2026 ele é uma ABA (o dono: "você não vai precisar clicar no
 * bebê bolha para entrar na casa, ela vai ser uma aba só dela"); antes abria
 * ao tocar na Bolha do céu, por cima das abas. Como aba: sem o voltar; a
 * bandeja e a folha de compra sobem acima da barra de vidro (`folga`); e a
 * pintura cabe na altura de cima da barra (`alturaDaCena`), para o quarto
 * guardar a mesma composição de antes em volta da bandeja.
 *
 * O dono mandou dois mockups de dia ("Seu quarto, do seu jeito!"), um de noite
 * e as ideias que pediu ao ChatGPT: "vamos fazer ficar o mais próximo dessas
 * imagens". Depois da primeira versão: "o fundo dos escritos não ser
 * totalmente branco, e sim nesses degradês meio Liquid Glass [...] o quarto
 * com um pouco mais de profundidade [...] bastante ênfase na iluminação, que
 * é algo que faltou". As regras moram em `~/lib/quartinho/quarto.ts`.
 *
 * ARTE e DADO separados (a skill `/tela`): o quarto (de dia e de noite) e
 * cada item são arte do Higgsfield, no estilo dos mockups
 * (`assets/quartinho/`); o saldo, os preços, a posse, a missão e a hora são
 * dado.
 *
 * O VIDRO: tudo o que flutua sobre o quarto (a fala da Bolha, o
 * saldo, o presente, a bandeja) é vidro LILÁS em degradê (`VidroLilas`): o
 * Liquid Glass do sistema com a tinta lilás por cima, e nunca um bloco branco.
 * Desde 16/12/2026 ele é mais leve (o lilás quase só um véu, o fio fino), com a
 * tinta e a framboesa das outras abas: a Casa parecia de outro app.
 *
 * O QUARTO PRIMEIRO (16/12/2026): a tela abre com a bandeja FECHADA, só os
 * cômodos e o "Decorar" embaixo; "Decorar" sobe a bandeja, com o desfazer, o
 * dado e o "Pronto" na linha de cima. Saiu o olhinho (24/11), que escondia o
 * que agora já nasce escondido.
 *
 * A PROFUNDIDADE: cada item projeta sombra (de contato, no chão; projetada, na
 * parede), e os cantos do quarto escurecem de leve.
 *
 * A LUZ é o centro da tela. De dia: o sol que entra pela janela, quente, e a
 * poeira dourada no ar. De noite, o quarto é uma pintura da noite (o luar
 * desenhando a vidraça no chão, as estrelinhas da parede acesas); os itens
 * escurecem cada um na sua forma, a luminária acende de verdade, o luar passa
 * por cima deles, as estrelinhas piscam e vaga-lumes sobem devagar.
 * ⚠️ Não use `filter: brightness` nos itens: no iOS ele pintou uma névoa
 * cinza sobre o quarto inteiro (medido no simulador, 23/11/2026).
 *
 * ⚠️ Diferenças deliberadas dos mockups, e o porquê:
 * - a moeda é a sementinha do app (e não "estrelinhas"), e não há "+" para
 *   comprar moeda: sementinha só se ganha;
 * - cada item nasce num lugar bonito, e ela o cola onde quiser (o painel de
 *   `arrumar.tsx`, 15/12/2026);
 * - o botão de compartilhar, no alto (15/12/2026): o cômodo vira um cartão 9:16;
 * - a missão não paga sementinhas (quem paga é o servidor do site, que não
 *   muda): ela dá um item, o prêmio, à vista no cartão dela.
 *
 * Modo Cuidado: o quarto não abre (as telas param de falar do bebê).
 *
 * Bancada: rota=/quartinho [&hora=21] [&postos=berco,poltrona…] [&missao=1]
 *          [&missoes=ursinho,parede (cumpridas ontem)] [&itens=objeto-berco,… (da lojinha)]
 *          [&comprar=luminaria|ar:bolhas (abre a compra)] [&saldo=N] [&semana=N]
 *          [&aba=ar|luzes|comodo|… (a aba da bandeja)] [&ar=bolhas (o ar ligado)]
 *          [&comodo=banho&acabamentos=chao,parede,janela (os que estão no "b")]
 *          [&decorar=1 (a bandeja aberta; `&aba=` também a abre)]
 *          [&cartao=1 (o cartão de compartilhar aberto)]
 *          [&provar=1 (com `&comprar=`: o item de prova no quarto)]
 *          [&meta=roda-gigante (o item que ela está juntando)] [&musica=1 (a vitrola girando)]
 *          [&fica=1 (a Bolha não sai depois de falar, para a foto)]
 */

const ARES = Object.keys(AR_DO_QUARTO) as IdDoAr[];
/** A bandeja: as categorias dos itens e o ar. */
type Aba = Categoria | "ar" | "comodo";
/** O que ela está comprando: um item do quarto ou um ar. */
type ACompra = { tipo: "item"; id: IdDoItem } | { tipo: "ar"; id: IdDoAr };

/** As pinturas dos cômodos (25/11/2026: de frente, a mesma câmera nas duas). */
const PINTURA: Record<Comodo, { dia: number; noite: number }> = {
  quarto: {
    dia: require("../../../assets/quartinho/quarto-dia.webp"),
    noite: require("../../../assets/quartinho/quarto-noite.webp"),
  },
  cozinha: {
    dia: require("../../../assets/quartinho/cozinha-dia.webp"),
    noite: require("../../../assets/quartinho/cozinha-noite.webp"),
  },
  /* O banho com a parede e a janela "a" (as outras em `PINTURA_DO_BANHO`). */
  banho: {
    dia: require("../../../assets/quartinho/banho-a-a-dia.webp"),
    noite: require("../../../assets/quartinho/banho-a-a-noite.webp"),
  },
};
/**
 * O BANHO (27/11/2026): a parede e a janela escolhidas são uma pintura inteira
 * (`<parede>-<janela>`); o chão "b" é uma camada por cima. Saem de
 * `scripts/preparar-banho.mjs`.
 */
const PINTURA_DO_BANHO: Record<string, { dia: number; noite: number }> = {
  "a-a": PINTURA.banho,
  "b-a": {
    dia: require("../../../assets/quartinho/banho-b-a-dia.webp"),
    noite: require("../../../assets/quartinho/banho-b-a-noite.webp"),
  },
  "a-b": {
    dia: require("../../../assets/quartinho/banho-a-b-dia.webp"),
    noite: require("../../../assets/quartinho/banho-a-b-noite.webp"),
  },
  "b-b": {
    dia: require("../../../assets/quartinho/banho-b-b-dia.webp"),
    noite: require("../../../assets/quartinho/banho-b-b-noite.webp"),
  },
};
const CHAO_B_DO_BANHO = {
  dia: require("../../../assets/quartinho/banho-chao-b-dia.webp"),
  noite: require("../../../assets/quartinho/banho-chao-b-noite.webp"),
};
/** As miniaturas da aba "Cômodo". */
const AMOSTRA: Record<Acabamento, Record<OpcaoDeAcabamento, number>> = {
  chao: {
    a: require("../../../assets/quartinho/banho-amostra-chao-a.webp"),
    b: require("../../../assets/quartinho/banho-amostra-chao-b.webp"),
  },
  parede: {
    a: require("../../../assets/quartinho/banho-amostra-parede-a.webp"),
    b: require("../../../assets/quartinho/banho-amostra-parede-b.webp"),
  },
  janela: {
    a: require("../../../assets/quartinho/banho-amostra-janela-a.webp"),
    b: require("../../../assets/quartinho/banho-amostra-janela-b.webp"),
  },
};
/**
 * OS MURAIS (22/12/2026): a parede do fundo repintada. É a pintura do cômodo
 * inteira, alinhada com a de sempre (a janela, a cortina e o teto são os mesmos).
 */
const PINTURA_DO_MURAL: Partial<Record<IdDoItem, { dia: number; noite: number }>> = {
  "floresta-encantada": {
    dia: require("../../../assets/quartinho/quarto-floresta-dia.webp"),
    noite: require("../../../assets/quartinho/quarto-floresta-noite.webp"),
  },
};
/** A pintura que está na tela: a do cômodo, e no banho a da parede e da janela dela. */
function pinturaDe(c: Comodo, noite: boolean, q: Quartinho | null): number {
  const hora = noite ? "noite" : "dia";
  const mural = muralDe(q?.postos, c);
  if (mural && PINTURA_DO_MURAL[mural]) return PINTURA_DO_MURAL[mural][hora];
  if (c !== "banho") return PINTURA[c][hora];
  return PINTURA_DO_BANHO[`${acabamentoDe(q, "parede")}-${acabamentoDe(q, "janela")}`]![hora];
}
/**
 * O TETO LISO (17/12/2026): os remendos que apagam as luzes embutidas de cada
 * pintura, para a luminária de teto que ela escolheu. Cobrem só o alto da
 * pintura, e saem de `scripts/preparar-teto.mjs`.
 */
const TETO_LISO: Record<string, { dia: number; noite: number }> = {
  quarto: {
    dia: require("../../../assets/quartinho/teto-liso-quarto-dia.webp"),
    noite: require("../../../assets/quartinho/teto-liso-quarto-noite.webp"),
  },
  cozinha: {
    dia: require("../../../assets/quartinho/teto-liso-cozinha-dia.webp"),
    noite: require("../../../assets/quartinho/teto-liso-cozinha-noite.webp"),
  },
  "banho-a-a": {
    dia: require("../../../assets/quartinho/teto-liso-banho-a-a-dia.webp"),
    noite: require("../../../assets/quartinho/teto-liso-banho-a-a-noite.webp"),
  },
  "banho-b-a": {
    dia: require("../../../assets/quartinho/teto-liso-banho-b-a-dia.webp"),
    noite: require("../../../assets/quartinho/teto-liso-banho-b-a-noite.webp"),
  },
  "banho-a-b": {
    dia: require("../../../assets/quartinho/teto-liso-banho-a-b-dia.webp"),
    noite: require("../../../assets/quartinho/teto-liso-banho-a-b-noite.webp"),
  },
  "banho-b-b": {
    dia: require("../../../assets/quartinho/teto-liso-banho-b-b-dia.webp"),
    noite: require("../../../assets/quartinho/teto-liso-banho-b-b-noite.webp"),
  },
};
/** Até onde o remendo desce, em frações da pintura. */
const ALTURA_DO_TETO_LISO = 991 / 2752;
const tetoLisoDe = (c: Comodo, noite: boolean, q: Quartinho | null): number =>
  TETO_LISO[c === "banho" ? `banho-${acabamentoDe(q, "parede")}-${acabamentoDe(q, "janela")}` : c]![
    noite ? "noite" : "dia"
  ];
/** A miniatura das luzes embutidas, na aba "Teto". */
const ARTE_DAS_EMBUTIDAS = require("../../../assets/quartinho/teto-embutidas.webp");
/** O brilho das estrelinhas da parede do quarto (tiradas da pintura da noite), para piscarem. */
const ESTRELAS_DA_NOITE = require("../../../assets/quartinho/estrelas-noite.webp");
/** As pinturas têm 1536 × 2752. */
const PROPORCAO_DO_QUARTO = 2752 / 1536;
/** Segurado, o item "levanta" um pouco. */
const LEVANTAR = 1.06;
/** O lado dos botões redondos (o olhinho, o desfazer, o dado). */
const LADO_DO_BOTAO = ALVO_MINIMO + 6;
/** O fundo por trás da pintura enquanto ela carrega: a cor da última faixa dela. */
const CHAO: Record<Comodo, { dia: string; noite: string }> = {
  quarto: { dia: "#f3a55f", noite: "#4a3631" },
  cozinha: { dia: "#e49e66", noite: "#463030" },
  banho: { dia: "#dba096", noite: "#422945" },
};

const NOME_DA_PINTURA: Record<Comodo, string> = {
  quarto: "O quartinho do bebê",
  banho: "O banho do bebê",
  cozinha: "A cozinha",
};

/** O cômodo com o artigo ("Ir para a cozinha", "Compartilhar o banho"). */
const O_COMODO: Record<Comodo, string> = {
  quarto: "o quarto",
  banho: "o banho",
  cozinha: "a cozinha",
};

/** O acabamento com o artigo, para a fala da Bolha. */
const O_ACABAMENTO: Record<Acabamento, string> = {
  parede: "a parede",
  chao: "o chão",
  janela: "a janela",
};

/** Onde o item está, para a bandeja e o leitor de tela. */
const NO_LUGAR: Record<Comodo, string> = {
  quarto: "No quarto",
  banho: "No banho",
  cozinha: "Na cozinha",
};

const ROXO = cor.primaria;
/** A tinta sobre o vidro lilás (11:1 sobre ele). */
const TINTA = cor.texto;
const OURO = "#f5c451";
const hojeDaTela = () => ymdLocal();
const comodoDaBancada = (): Comodo => {
  const c = parametroDaBancada("comodo");
  return c === "cozinha" || c === "banho" ? c : "quarto";
};
/**
 * O PÉ DA TELA, atrás da barra (16/12/2026): a cor do chão já com a sombra dos
 * cantos (`Cantos`), onde a pintura se dissolve. Com a cor crua do chão, havia
 * uma faixa marrom, de borda reta, atrás da barra.
 */
const PE_DA_TELA: Record<Comodo, { dia: string; noite: string }> = {
  quarto: { dia: "#d48c50", noite: "#2e232c" },
  cozinha: { dia: "#c88756", noite: "#2c1f2b" },
  banho: { dia: "#c1887c", noite: "#291b37" },
};
const ALTURA_DO_PE = 120;
/** A fala que vem com o próximo item (a arte dele do lado): um toque o põe. */
const FALA_DA_SUGESTAO = "Que tal este?";
/** Num cômodo sem nada, ela diz por onde começar. */
const FALA_DO_VAZIO: Record<Comodo, string> = {
  quarto: "Toque em Decorar e escolha o primeiro item!",
  banho: "O banho do bebê! Comece pela banheira.",
  cozinha: "A cozinha! Escolha o que pôr na bancada.",
};
/** O quanto ela espera para chegar, depois que o cômodo entrou na tela. */
const ATRASO_DA_BOLHA = 450;

/** A cortina deste cômodo está fechada? */
const cortinaFechada = (estado: EstadoDasCoisas, comodo: Comodo) =>
  coisasDoComodo(comodo).some((c) => c.tipo === "cortina" && ligada(estado, chaveDaCoisa(c)));

/** As coisas tocadas do quartinho, no aparelho, por conta. */
const chaveDasCoisas = (uid: string) => `dc-quartinho-coisas:${uid}`;
/** Ela já viu a mãozinha que arrasta? (no aparelho, por conta) */
const chaveDaDica = (uid: string) => `dc-quartinho-dica:${uid}`;

function horaDaTela(): number {
  const h = Number(parametroDaBancada("hora"));
  return Number.isFinite(h) && parametroDaBancada("hora") != null ? h : new Date().getHours();
}

/** O que a bancada põe no quarto, nos MESMOS estados da produção. */
function quartoDaBancada(q: Quartinho): Quartinho {
  const postos = (parametroDaBancada("postos") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is IdDoItem => s in ITEM_POR_ID);
  const ontem = ymdLocal(new Date(Date.now() - 86_400_000));
  const missoes = { ...q.missoes };
  for (const id of (parametroDaBancada("missoes") ?? "").split(","))
    if (MISSOES.some((m) => m.id === id.trim())) missoes[id.trim() as IdDaMissao] = ontem;
  const ar = parametroDaBancada("ar") ?? "";
  /* `&acabamentos=chao,parede,janela`: os que estão no "b". */
  let comAcabamentos = q;
  /* `&lugares=poltrona:0.3:0.69,berco:0.5:0.6`: itens já movidos. */
  for (const l of (parametroDaBancada("lugares") ?? "").split(",")) {
    const [id, x, base] = l.split(":");
    if (id && id in ITEM_POR_ID)
      comAcabamentos = moverItem(comAcabamentos, id as IdDoItem, Number(x), Number(base));
  }
  /* `&ajustes=poltrona:1.6:15:1`: o tamanho, o giro e virado. */
  for (const l of (parametroDaBancada("ajustes") ?? "").split(",")) {
    const [id, escala, giro, virado] = l.split(":");
    if (id && id in ITEM_POR_ID)
      comAcabamentos = ajustarItem(comAcabamentos, id as IdDoItem, {
        escala: Number(escala) || 1,
        giro: Number(giro) || 0,
        ...(virado === "1" ? { espelho: true as const } : {}),
      } satisfies Ajuste);
  }
  for (const a of (parametroDaBancada("acabamentos") ?? "").split(","))
    if (ACABAMENTOS.some((x) => x.id === a.trim()))
      comAcabamentos = escolherAcabamento(comAcabamentos, a.trim() as Acabamento, "b");
  const pronto: Quartinho = {
    ...comAcabamentos,
    postos: postos.length ? postos : q.postos,
    missoes,
    ...(ar in AR_DO_QUARTO ? { ar: ar as IdDoAr } : {}),
  };
  const meta = parametroDaBancada("meta");
  const comAMeta = meta && meta in ITEM_POR_ID ? comMeta(pronto, meta as IdDoItem) : pronto;
  /* `&atras=ursinho,cesto`: postos para trás, um passo cada vez que aparecem. */
  return (parametroDaBancada("atras") ?? "")
    .split(",")
    .reduce((q, id) => (id in ITEM_POR_ID && mudarOrdem(q, id as IdDoItem, "tras")) || q, comAMeta);
}

export default function TelaDoQuartinho() {
  const { cuidado, estadoDoPerfil } = useSessao();
  if (estadoDoPerfil === "pronto" && cuidado) return <Redirect href="/jornada" />;
  return <Quartinho />;
}

function Quartinho() {
  const area = useSafeAreaInsets();
  const { width: L, height: H } = useWindowDimensions();
  /* A barra de vidro flutua sobre o pé da aba: a bandeja, os botões e a folha
     de compra moram acima dela. */
  const folga = useFolgaDaBarra();
  /* A altura do quarto: a tela menos o que a barra come ACIMA do traço do
     iPhone. A pintura cabe nela, e a bandeja fica no mesmo lugar da pintura em
     que ficava quando o quarto abria por cima das abas (a composição que o
     dono aprovou). Embaixo da barra, a cor do chão. */
  const alturaDaCena = H - Math.max(0, folga - area.bottom);
  /* A barra do relógio só enquanto a Casa está à vista: a aba escondida fica
     montada (congelada), e a barra dela mandaria nas outras abas. */
  const aVista = useIsFocused();
  /* Abre a jornada dela (o quarto mora no blob da jornada), como toda tela
     da Jornada: aberta direto, sem passar pela aba, ela também carrega. */
  const { dia, loja } = useJornada();
  const hoje = hojeDaTela();
  const noite = ehNoiteNoQuarto(horaDaTela());

  const [quarto, setQuarto] = useState<Quartinho | null>(null);
  /* O cômodo na tela: o quarto, ou a cozinha à direita dele (na bancada, `&comodo=cozinha`). */
  const [comodo, setComodo] = useState<Comodo>(comodoDaBancada);
  const [categoria, setCategoria] = useState<Aba>(() => {
    const aba = parametroDaBancada("aba");
    if (aba === "ar") return "ar";
    if (aba === "comodo" && comodoDaBancada() === "banho") return "comodo";
    const abas = CATEGORIAS[comodoDaBancada()];
    return abas.find((c) => c.id === aba)?.id ?? abas[0]!.id;
  });
  const paginas = useRef<ScrollView>(null);
  const [cantinho, setCantinho] = useState<CantinhoOk | null | "lendo">("lendo");
  /* A loja por fase do banco: `undefined` lendo, `null` sem a tabela. */
  const [porFase, setPorFase] = useState<ReadonlyMap<string, ItemPorFase> | null | undefined>();
  /* O item que ela está comprando ali mesmo (a folha de compra aberta). */
  const [aComprar, setAComprar] = useState<ACompra | null>(() => {
    const id = parametroDaBancada("comprar") ?? "";
    if (id in ITEM_POR_ID) return { tipo: "item", id: id as IdDoItem };
    const ar = id.replace(/^ar:/, "");
    return id.startsWith("ar:") && ar in AR_DO_QUARTO ? { tipo: "ar", id: ar as IdDoAr } : null;
  });
  const [comprando, setComprando] = useState(false);
  const naCompra = useRef(false);
  /* VER NO QUARTO (22/12/2026): o item da folha de compra posto de prova. Nada
     se guarda: fechou a folha, ele sai (na bancada, `&provar=1` com `&comprar=`). */
  const [provando, setProvando] = useState(() => parametroDaBancada("provar") === "1");
  const emProva = provando && aComprar?.tipo === "item" ? aComprar.id : null;
  /* A vitrola só toca com o dedo dela, e não se guarda: a Casa abre em silêncio
     (na bancada, `&musica=1` a mostra girando, sem som). */
  const [musica, setMusica] = useState(() => parametroDaBancada("musica") === "1");
  const [pose, setPose] = useState<HumorDaArte>(noite ? "dormindo" : "feliz");
  /* À noite ela dorme CALADA (16/12/2026: ela sugeria um item de olhos
     fechados). Tocar nela ou mexer na casa a acorda, e ela fica acordada até a
     mãe sair da aba. */
  const dormindo = pose === "dormindo";
  const [novo, setNovo] = useState<IdDoItem | null>(null);
  const [cumprida, setCumprida] = useState<IdDaMissao | null>(null);
  /* O cartão da missão abre no presente (o mockup 2): fechado, ele não cobre
     a parede. Na bancada, `&missao=1` o abre. */
  const [missaoAberta, setMissaoAberta] = useState(() => parametroDaBancada("missao") === "1");
  /* O cartão para compartilhar o cômodo (na bancada, `&cartao=1`). */
  const [cartaoAberto, setCartaoAberto] = useState(() => parametroDaBancada("cartao") === "1");
  /* O que o "Desfazer" devolve: os quartos de antes, do mais velho ao mais novo. */
  const [antes, setAntes] = useState<Pick<Quartinho, "postos" | "lugares" | "ajustes">[]>([]);
  /* ARRUMANDO (15/12/2026): o item escolhido, com a moldura nele e o painel no
     lugar da bandeja (na bancada, `&escolhido=berco`). */
  const [escolhido, setEscolhido] = useState<IdDoItem | null>(() => {
    const id = parametroDaBancada("escolhido") ?? "";
    return id in ITEM_POR_ID ? (id as IdDoItem) : null;
  });
  const [alturaDoPainel, setAlturaDoPainel] = useState(140);
  const dicaDeMover = useRef(false);
  /* DECORANDO (16/12/2026): a bandeja aberta. A tela nasce com ela fechada, e
     o quarto aparece quase inteiro (na bancada, `&decorar=1` ou `&aba=`). */
  const [decorando, setDecorando] = useState(
    () => parametroDaBancada("decorar") === "1" || !!parametroDaBancada("aba"),
  );
  const sumir = useRef(new Animated.Value(decorando ? 0 : 1)).current;
  const [alturaDaBandeja, setAlturaDaBandeja] = useState(200);
  const reduzido = useMovimentoReduzido();

  /* O quarto se grava COM FOLGA (24/11/2026): cada gravação acorda a loja da
     jornada inteira (e a tela do bebê, que está por baixo, se redesenhava a
     cada toque). Grava 600 ms depois do último toque, e na saída. */
  const aGravar = useRef<Quartinho | null>(null);
  const relogio = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gravarJa = useCallback(() => {
    if (relogio.current) clearTimeout(relogio.current);
    relogio.current = null;
    if (aGravar.current) gravarChave(CHAVE_DO_QUARTINHO, aGravar.current);
    aGravar.current = null;
  }, []);
  const guardar = useCallback(
    (q: Quartinho) => {
      aGravar.current = q;
      if (relogio.current) clearTimeout(relogio.current);
      relogio.current = setTimeout(gravarJa, 600);
    },
    [gravarJa],
  );
  useEffect(() => gravarJa, [gravarJa]);
  /* O que é pesado de desenhar (as luzes, as cintilas) entra depois da entrada da tela. */
  const acesa = useDepoisDaEntrada();

  /* AS COISAS QUE SE TOCAM (25/11/2026): a luz do teto, a geladeira, o forno
     e a cortina. É brincadeira, não posse: o estado mora no aparelho, por
     conta (`dc-`: apagado no sair), e não no servidor. Na bancada,
     `&coisas=cozinha:geladeira,quarto:luz-esquerda`. */
  const { sessao, perfil } = useSessao();
  const uid = sessao?.user.id ?? null;
  const [guardadas, setCoisas] = useState<EstadoDasCoisas>(() =>
    lerEstadoDasCoisas((parametroDaBancada("coisas") ?? "").split(",")),
  );
  useEffect(() => {
    if (!uid || ehBancada()) return;
    let vivo = true;
    void lerJson<unknown>(chaveDasCoisas(uid), []).then((b) => {
      if (vivo) setCoisas(lerEstadoDasCoisas(b));
    });
    return () => {
      vivo = false;
    };
  }, [uid]);
  /* O que está aceso NA TELA: o guardado, com a vitrola pela música e o item de
     prova sempre aceso (é para ver o que ele faz). */
  const coisas = useMemo<EstadoDasCoisas>(() => {
    const daVitrola = chaveDaLuzApagada("vitrola");
    const fora = guardadas.filter(
      (k) => k !== daVitrola && !(emProva && k === chaveDaLuzApagada(emProva)),
    );
    return musica || emProva === "vitrola" ? fora : [...fora, daVitrola];
  }, [guardadas, musica, emProva]);
  /* O quarto da tela: o dela, com o item de prova. */
  const naTela = useMemo(
    () =>
      quarto && emProva && !quarto.postos.includes(emProva) ? alternar(quarto, emProva) : quarto,
    [quarto, emProva],
  );
  const pararAMusica = useCallback(() => setMusica(false), []);
  useMusicaDaVitrola(
    aVista && !!naTela?.postos.includes("vitrola") && luzDaBandejaAcesa(coisas, "vitrola"),
    pararAMusica,
  );
  /* Saiu da aba, ou tirou a vitrola: silêncio, e ela volta parada. */
  useEffect(() => (aVista ? pararAMusica : undefined), [aVista, pararAMusica]);
  const temVitrola = !quarto || quarto.postos.includes("vitrola");
  useEffect(() => {
    if (!temVitrola) setMusica(false);
  }, [temVitrola]);
  /* OS VAGA-LUMES DA FLORESTA: cada toque na parede os acorda. */
  const [vezNoMural, setVezNoMural] = useState(0);

  /* A VOZ DELA (17/12/2026): chega, fala, sai depois de uns 5 segundos e volta
     com outra frase (`useVozDaBolha`). O que ela diz sai do momento: o nome, a
     hora, a semana, o cômodo e o que a mãe pôs nele. */
  const momento = useMemo<MomentoDaCasa>(() => {
    const postos = (quarto?.postos ?? []).filter((id) => ITEM_POR_ID[id].comodo === comodo);
    const ehLuz = (id: IdDoItem) => ITEM_POR_ID[id].acende || ITEM_POR_ID[id].desenhado;
    return {
      comodo,
      hora: horaDaTela(),
      nome: primeiroNome(perfil?.display_name),
      bebe: perfil?.baby_name?.trim() || null,
      semana: dia.modo === "gestacao" ? dia.semana : null,
      postos,
      comLuz:
        luzesAcesas(coisas, comodo, luminariaDoTeto(postos, comodo)) > 0 ||
        postos.some((id) => ehLuz(id) && luzDaBandejaAcesa(coisas, id)),
      comAr: !!quarto?.ar,
    };
  }, [comodo, quarto, coisas, perfil?.display_name, perfil?.baby_name, dia]);
  const voz = useVozDaBolha({
    uid,
    momento,
    aVista,
    quieta: decorando || !!escolhido || !!aComprar || missaoAberta || cartaoAberto,
    dormindo,
    fica: parametroDaBancada("fica") === "1",
  });
  const { fala, dizer: setFala } = voz;
  const toquesNaLuz = useRef<Partial<Record<IdDoItem, number>>>({});
  const toquesNaCoisa = useRef<Record<string, number>>({});
  const aoTocarNaCoisa = useCallback(
    (c: Coisa) => {
      toque();
      const chave = chaveDaCoisa(c);
      setCoisas((antes) => {
        const depois = alternarCoisa(antes, chave);
        if (uid && !ehBancada()) void gravarJson(chaveDasCoisas(uid), depois);
        return depois;
      });
      const vez = (toquesNaCoisa.current[c.id] = (toquesNaCoisa.current[c.id] ?? -1) + 1);
      setFala(falaDaCoisa(c, !ligada(coisas, chave), vez >> 1));
      setPose("feliz");
    },
    [uid, coisas, setFala],
  );
  /* Tocar numa luz da bandeja posta no cômodo acende ou apaga (e mostra a aba). */
  const aoTocarNaLuz = useCallback(
    (id: IdDoItem) => {
      toque();
      const chave = chaveDaLuzApagada(id);
      if (id === "vitrola") setMusica((toca) => !toca);
      else
        setCoisas((antes) => {
          const depois = alternarCoisa(antes, chave);
          if (uid && !ehBancada()) void gravarJson(chaveDasCoisas(uid), depois);
          return depois;
        });
      /* Ligar e desligar andam juntos: cada par de toques, outra frase. */
      const vez = (toquesNaLuz.current[id] = (toquesNaLuz.current[id] ?? -1) + 1);
      setFala(falaDaLuzDaBandeja(id, !luzDaBandejaAcesa(coisas, id), vez >> 1));
      setPose("feliz");
      setCategoria(ITEM_POR_ID[id].categoria);
    },
    [uid, coisas, setFala],
  );

  const aoTocarNoMural = useCallback(() => {
    toque();
    setVezNoMural((v) => v + 1);
    setFala(falaDaFloresta(vezNoMural));
    setPose("feliz");
  }, [vezNoMural, setFala]);

  /* O quarto guardado chega com a loja; a bancada entra pelo mesmo estado. */
  useEffect(() => {
    if (quarto || !loja.pronto) return;
    const q = lerQuartinho(loja.blob[CHAVE_DO_QUARTINHO]);
    const dela = ehBancada() ? quartoDaBancada(q) : q;
    setQuarto(dela);
  }, [loja.pronto, loja.blob, quarto]);

  /* A posse e o saldo são os da lojinha (o servidor; na bancada, os de exemplo).
     ⚠️ LIDOS A CADA VOLTA À CASA (23/12/2026): a aba fica montada, e quem ganhava
     sementinhas num exercício voltava e via o saldo de antes — e a folha dizia
     que faltava o que ela já tinha. `leitura` numera as leituras: a que começou
     antes de uma compra nunca escreve por cima do saldo que a compra devolveu. */
  const leitura = useRef(0);
  const lidaEm = useRef(0);
  const reler = useCallback(async (): Promise<CantinhoOk | null> => {
    const vez = ++leitura.current;
    lidaEm.current = Date.now();
    const [c, f] = await Promise.all([lerOCantinho(), lerALojaPorFase()]);
    if (vez !== leitura.current) return null;
    if (!c) lidaEm.current = 0;
    setCantinho((antes) => leituraNova(antes, c));
    setPorFase((antes) => f ?? antes ?? null);
    return c;
  }, []);
  useEffect(() => {
    if (!aVista || Date.now() - lidaEm.current < RELER_DEPOIS_DE_MS) return;
    void reler();
  }, [aVista, reler]);
  useEffect(
    () => () => {
      leitura.current++;
    },
    [],
  );
  /* Um pacote de sementinhas chegou (22/12/2026): lê o saldo de novo e, se ela
     veio completar um item, abre a folha dele, agora com o "Comprar". */
  useEffect(() => {
    let vivo = true;
    const parar = ouvirSementinhas(({ abrir }) => {
      void reler().then(() => {
        if (!vivo) return;
        if (abrir && abrir in ITEM_POR_ID) {
          setProvando(false);
          setAComprar({ tipo: "item", id: abrir as IdDoItem });
        }
      });
    });
    return () => {
      vivo = false;
      parar();
    };
  }, [reler]);

  const semana = semanaDaLoja({
    semanaDaGestacao: dia.modo === "gestacao" ? dia.semana : null,
    nasceu: dia.modo === "pos",
  });
  const vitrine = useMemo<VitrineDoQuarto>(
    () => ({
      posse: cantinho && cantinho !== "lendo" ? new Set(cantinho.owned) : null,
      porFase: porFase ?? null,
      semana,
    }),
    [cantinho, porFase, semana],
  );
  /* Enquanto a posse ou a loja por fase chegam, o item da lojinha não diz nada. */
  const lendo = cantinho === "lendo" || porFase === undefined;
  const saldo = cantinho && cantinho !== "lendo" ? cantinho.balance : null;
  /* A META dela, com o preço de hoje (nada enquanto a lojinha chega). */
  const meta = useMemo(
    () => (quarto && !lendo ? metaDela(quarto, vitrine) : null),
    [quarto, lendo, vitrine],
  );
  /* A missão de hoje olha a lojinha: primeiro a que ela cumpre com o que tem. */
  const paraAMissao = lendo ? null : vitrine;

  /* O PRÓXIMO ITEM (16/12/2026): num cômodo ainda vazio, a Bolha sugere um que
     já é dela, com a arte do lado; um toque na fala o põe. Uma vez, ao chegar. */
  const sugestao = useMemo(
    () => (quarto && !lendo ? itemSugerido(quarto, comodo, hoje, vitrine) : null),
    [quarto, lendo, comodo, hoje, vitrine],
  );
  const jaSugeriu = useRef(false);
  /* ELA CHEGA (17/12/2026): ao abrir a Casa e a cada cômodo. Espera a posse e as
     frases já ditas, mas não mais que um instante: sem rede, ela vem assim mesmo. */
  const [esperou, setEsperou] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setEsperou(true), 1500);
    return () => clearTimeout(t);
  }, []);
  const chegouEm = useRef<Comodo | null>(null);
  const podeChegar = aVista && !!quarto && voz.lidas && (!lendo || esperou);
  useEffect(() => {
    if (!podeChegar || chegouEm.current === comodo) return;
    chegouEm.current = comodo;
    if (dormindo) return voz.aparecer(ATRASO_DA_BOLHA);
    if (sugestao && !jaSugeriu.current && !decorando) {
      jaSugeriu.current = true;
      return setFala(FALA_DA_SUGESTAO, TEMPO_DO_CONVITE, ATRASO_DA_BOLHA);
    }
    if (!momento.postos.length && !decorando)
      return setFala(FALA_DO_VAZIO[comodo], TEMPO_DO_CONVITE, ATRASO_DA_BOLHA);
    voz.nova(ATRASO_DA_BOLHA);
  }, [podeChegar, comodo, dormindo, sugestao, decorando, momento, voz, setFala]);
  /* Saiu da aba: ela vai junto, e chega de novo na volta. */
  const { sair: aBolhaSai } = voz;
  useEffect(() => {
    if (!aVista) return;
    return () => {
      chegouEm.current = null;
      aBolhaSai();
    };
  }, [aVista, aBolhaSai]);

  /* A MÃOZINHA (16/12/2026): a primeira vez que há o que mover no cômodo, ela
     mostra o gesto em cima do item. Uma vez por conta, no aparelho (na bancada,
     `&dica=1`). Com "reduzir movimento", fica só a frase da Bolha. */
  const [dicaPorVer, setDicaPorVer] = useState(() => parametroDaBancada("dica") === "1");
  useEffect(() => {
    if (!uid || ehBancada()) return;
    let vivo = true;
    void lerJson<boolean>(chaveDaDica(uid), false).then((viu) => {
      if (vivo && !viu) setDicaPorVer(true);
    });
    return () => {
      vivo = false;
    };
  }, [uid]);
  const dicaVista = useCallback(() => {
    setDicaPorVer(false);
    if (uid && !ehBancada()) void gravarJson(chaveDaDica(uid), true);
  }, [uid]);
  const itemDaDica = useMemo(() => {
    if (!dicaPorVer || reduzido || !acesa || !aVista || !quarto) return null;
    const meus = quarto.postos.filter((id) => ITEM_POR_ID[id].comodo === comodo);
    /* O último que ela pôs e que anda: o que ela está olhando. */
    return meus.reverse().find((id) => podeMover(ITEM_POR_ID[id])) ?? null;
  }, [dicaPorVer, reduzido, acesa, aVista, quarto, comodo]);

  const mudar = useCallback(
    (proximo: Quartinho, de: Quartinho) => {
      /* O quarto se guarda sozinho a cada mudança (não há "Salvar"), e a
         lembrança do dia é a última arrumação dele. */
      const { quarto: cumprido, cumprida: m } = cumprirSePronta(proximo, hoje, paraAMissao);
      const q = guardarMemoria(cumprido, hoje);
      setAntes((h) => [
        ...h.slice(-19),
        { postos: de.postos, lugares: de.lugares, ajustes: de.ajustes },
      ]);
      setQuarto(q);
      guardar(q);
      if (m) {
        sucesso();
        setCumprida(m.id);
        setMissaoAberta(true);
        setPose("comemorando");
        const p = presenteDaMissao(m);
        setFala(
          p
            ? `Missão cumprida! Você ganhou: ${p.nome.toLowerCase()}.`
            : "Missão cumprida! O quarto está ficando a sua cara.",
          TEMPO_DO_CONVITE,
        );
      }
      return m;
    },
    [hoje, guardar, paraAMissao, setFala],
  );

  /* Sem o saldo e a posse não se vende: a leitura que falhou se refaz ali, no
     toque, e a folha abre quando ela chega (antes só a Bolha pedia para tentar
     de novo, e tentar de novo não lia nada). */
  const abrirACompra = useCallback(
    (oQue: ACompra) => {
      if (cantinho !== null) {
        setAComprar(oQue);
        return;
      }
      setPose("feliz");
      setFala(FALA_LENDO_DE_NOVO);
      void reler().then((c) => {
        if (c) setAComprar(oQue);
        else {
          setPose("surpresa");
          setFala(FALA_NAO_LEU);
        }
      });
    },
    [cantinho, reler, setFala],
  );

  const aoTocarNoItem = useCallback(
    (item: ItemDoQuarto, s: Situacao) => {
      if (!quarto) return;
      if (s.tipo === "comprar") {
        toque();
        abrirACompra({ tipo: "item", id: item.id });
        return;
      }
      if (s.tipo === "em-breve") {
        toque();
        setPose("feliz");
        setFala(falaDoEmBreve(s.quando));
        return;
      }
      if (s.tipo === "missao") {
        toque();
        setPose("feliz");
        setFala(`Esse é o prêmio da missão "${s.missao.texto.toLowerCase()}".`);
        return;
      }
      const apoio = faltaOApoio(quarto, item.id);
      if (apoio) {
        toque();
        setFala(
          apoio === "berco"
            ? "O móbile vai no berço. Põe o berço primeiro?"
            : "Esse fica em cima da cômoda. Põe a cômoda primeiro?",
        );
        return;
      }
      selecao();
      const tinha = quarto.postos.includes(item.id);
      const m = mudar(alternar(quarto, item.id), quarto);
      if (!tinha) setNovo(item.id);
      if (!m) {
        setPose(tinha ? "feliz" : "apaixonado");
        /* A primeira vez que ela põe algo podendo mover: o jeito de mover. */
        if (!tinha && !dicaDeMover.current && podeMover(item) && !ehDoTeto(item)) {
          dicaDeMover.current = true;
          setFala("Toque nele para mudar o lugar e o tamanho!");
        } else voz.mexeu(tinha ? "tirar" : "por");
      }
    },
    [quarto, mudar, abrirACompra, setFala, voz],
  );

  /** O ar do quarto: liga um (e desliga o outro), ou compra, como o item. */
  const aoTocarNoAr = useCallback(
    (a: IdDoAr, s: Situacao) => {
      if (!quarto) return;
      const nome = AR_DO_QUARTO[a].nome;
      if (s.tipo === "comprar") {
        toque();
        abrirACompra({ tipo: "ar", id: a });
        return;
      }
      if (s.tipo === "em-breve") {
        toque();
        setPose("feliz");
        setFala(falaDoEmBreve(s.quando));
        return;
      }
      selecao();
      const q = alternarAr(quarto, a);
      setQuarto(q);
      guardar(q);
      setPose(q.ar ? "apaixonado" : "feliz");
      setFala(q.ar ? `${nome} no ar. Que delícia!` : "Desliguei o ar do quarto.");
    },
    [quarto, abrirACompra, guardar, setFala],
  );
  /** De volta às luzes embutidas da pintura: tira a luminária de teto. */
  const voltarAsEmbutidas = useCallback(() => {
    if (!quarto || !luminariaDoTeto(quarto.postos, comodo)) return;
    selecao();
    mudar(tirarDoTeto(quarto, comodo), quarto);
    setPose("feliz");
    setFala("As luzinhas do teto voltaram.");
  }, [quarto, comodo, mudar, setFala]);
  /* O CHÃO, A PAREDE E A JANELA DO BANHO (27/11/2026): de graça, um toque troca. */
  const aoEscolherAcabamento = useCallback(
    (a: Acabamento, opcao: OpcaoDeAcabamento) => {
      if (!quarto || acabamentoDe(quarto, a) === opcao) return;
      selecao();
      const q = escolherAcabamento(quarto, a, opcao);
      setQuarto(q);
      guardar(q);
      setPose("comemorando");
      setFala(`Trocamos ${O_ACABAMENTO[a]}. Ficou lindo!`);
    },
    [quarto, guardar, setFala],
  );

  /**
   * A COMPRA ALI MESMO (24/11/2026): a mesma compra da lojinha
   * (`comprarItem`, com as mesmas recusas), e o item entra no quarto na hora
   * (o ar, liga na hora).
   */
  const comprar = useCallback(async () => {
    /* A trava é um `ref`: dois toques seguidos chegam antes de o estado mudar. */
    if (!aComprar || naCompra.current || !quarto || cantinho === "lendo") return;
    const s =
      aComprar.tipo === "item"
        ? situacaoDoItem(ITEM_POR_ID[aComprar.id], quarto, vitrine)
        : situacaoDoAr(aComprar.id, vitrine);
    if (s.tipo !== "comprar") return;
    naCompra.current = true;
    /* A leitura que estava no caminho traria o saldo de antes da compra. */
    leitura.current++;
    setComprando(true);
    try {
      let r = await comprarItem(s.lojinha, s.daFase);
      if (!r) {
        /* A rede caiu no meio: a compra pode ter chegado ao banco. Confere antes
           de dizer que não deu (e de ela pagar de novo pelo que já é dela). */
        const c = await reler();
        if (c?.owned.includes(s.lojinha))
          r = { ok: false, error: "", motivo: "ja_possui", balance: c.balance };
        else {
          setPose("surpresa");
          setFala(c ? falaDaRecusa({}, s.preco) : FALA_SEM_RESPOSTA);
          return;
        }
      }
      /* Comprado noutro aparelho conta como dela: só falta pôr no quarto. */
      if (!r.ok && r.motivo !== "ja_possui") {
        /* Só a recusa por saldo traz o saldo de verdade (o mesmo cuidado da lojinha). */
        if (r.motivo === "saldo_insuficiente" && typeof r.balance === "number") {
          const b = r.balance;
          setCantinho((c) => (c && c !== "lendo" ? { ...c, balance: b } : c));
        }
        setPose("surpresa");
        setFala(falaDaRecusa(r, s.preco));
        return;
      }
      const pago = r.ok ? r : null;
      setCantinho((c) =>
        c && c !== "lendo"
          ? {
              ...c,
              balance: pago ? pago.balance : c.balance,
              dela: pago && c.dela ? { ...c.dela, saldo: pago.balance } : c.dela,
              owned: c.owned.includes(s.lojinha) ? c.owned : [...c.owned, s.lojinha],
            }
          : c,
      );
      setAComprar(null);
      setProvando(false);
      sucesso();
      const bonus = pago?.bonusNovo ? ` E fechou um conjunto: +${pago.bonusNovo} sementinhas!` : "";
      if (aComprar.tipo === "ar") {
        const q = { ...quarto, ar: aComprar.id };
        setQuarto(q);
        guardar(q);
        setPose("comemorando");
        setFala(`${AR_DO_QUARTO[aComprar.id].nome} no ar! É seu.${bonus}`);
        return;
      }
      const item = ITEM_POR_ID[aComprar.id];
      /* Era a meta: chegou lá, e o lugar fica para a próxima. */
      const semMeta = quarto.meta === item.id ? comMeta(quarto, null) : quarto;
      if (item.id === "vitrola") setMusica(true);
      const jaEstava = quarto.postos.includes(item.id);
      const depois = jaEstava ? semMeta : alternar(semMeta, item.id);
      const entrou = depois.postos.includes(item.id);
      setNovo(item.id);
      setPose("comemorando");
      /* ⚠️ Só diz "já pus" quando pôs: sem o berço ou a cômoda, ele espera. */
      const espera = falaDoApoioQueFalta(quarto, item.id);
      if (!entrou) {
        if (semMeta !== quarto) {
          setQuarto(semMeta);
          guardar(semMeta);
        }
        setFala(`${espera ?? "É seu! Ele está esperando na bandeja."}${bonus}`);
        return;
      }
      const m = jaEstava && depois === quarto ? null : mudar(depois, quarto);
      if (!m) setFala(`É seu! Já pus ${NO_LUGAR[item.comodo].toLowerCase()}.${bonus}`);
    } finally {
      naCompra.current = false;
      setComprando(false);
    }
  }, [aComprar, quarto, cantinho, vitrine, mudar, guardar, setFala, reler]);

  /** "Quero este" (ou "Tirar a meta"): o item vira a meta dela, e a folha fecha. */
  const querer = useCallback(() => {
    if (!quarto || aComprar?.tipo !== "item") return;
    const era = quarto.meta === aComprar.id;
    const q = comMeta(quarto, era ? null : aComprar.id);
    setQuarto(q);
    guardar(q);
    setAComprar(null);
    setProvando(false);
    selecao();
    setPose(era ? "feliz" : "apaixonado");
    setFala(era ? "Tirei a meta. Tudo bem mudar de ideia." : "Anotei! Vamos juntando.");
  }, [quarto, aComprar, guardar, setFala]);
  const provar = useCallback(() => {
    if (aComprar?.tipo !== "item") return;
    const { comodo: onde, id } = ITEM_POR_ID[aComprar.id];
    irParaAgora.current(onde);
    setMissaoAberta(false);
    setNovo(id);
    setProvando(true);
  }, [aComprar]);
  const pararDeProvar = useCallback(() => {
    setProvando(false);
    setNovo(null);
  }, []);

  const desfazer = useCallback(() => {
    if (!quarto || !antes.length) return;
    const { postos, lugares, ajustes } = antes[antes.length - 1]!;
    setAntes((h) => h.slice(0, -1));
    const q = guardarMemoria({ ...quarto, postos, lugares, ajustes }, hoje);
    /* Desfez até antes de ela pôr o escolhido: não há o que arrumar. */
    setEscolhido((id) => (id && postos.includes(id) ? id : null));
    setQuarto(q);
    guardar(q);
    setNovo(null);
    setPose("feliz");
    setFala("Voltei como estava.");
  }, [quarto, antes, hoje, guardar, setFala]);

  const aoAcaso = useCallback(() => {
    if (!quarto) return;
    /* Só o cômodo que está na tela: o outro fica como ela deixou. */
    const livres = itensDoComodo(comodo)
      .filter((i) => situacaoDoItem(i, quarto, vitrine).tipo === "livre")
      .map((i) => i.id);
    const m = mudar(decorarAoAcaso(quarto, livres, Math.random, comodo), quarto);
    setNovo(null);
    if (!m) {
      setPose("apaixonado");
      setFala("Arrumei do meu jeito. Gostou?");
    }
  }, [quarto, vitrine, mudar, comodo, setFala]);

  /**
   * OS CÔMODOS (25/11/2026): arrastar para o lado leva à cozinha, e o
   * seletor de baixo leva também. Ao chegar, a bandeja mostra as abas do
   * cômodo, e a Bolha sai de um e chega no outro com uma frase nova.
   */
  const chegarEm = useCallback(
    (c: Comodo) => {
      if (c === comodo) return;
      selecao();
      setComodo(c);
      setCategoria((a) => (a === "ar" ? a : CATEGORIAS[c][0]!.id));
      setNovo(null);
      /* Andar pela casa não a acorda. */
      setPose((p) => (p === "dormindo" ? p : "feliz"));
      aBolhaSai();
    },
    [comodo, aBolhaSai],
  );
  const irPara = useCallback(
    (c: Comodo) => {
      const i = COMODOS.findIndex((x) => x.id === c);
      paginas.current?.scrollTo({ x: i * L, y: 0, animated: !reduzido });
      chegarEm(c);
    },
    [L, reduzido, chegarEm],
  );
  /* AS PÁGINAS E O DEDO NUM ITEM (07/12/2026): a trava da rolagem (contada:
     dois dedos, duas travas) e as páginas andadas à mão, quando o dedo
     arrasta de lado um item que ainda não levantou. */
  const trava = useRef({ travar: (_: boolean) => {}, travada: false });
  const dedos = useRef(0);
  const irParaAgora = useRef(irPara);
  irParaAgora.current = irPara;
  const comodoAgora = useRef(comodo);
  comodoAgora.current = comodo;
  const controleDasPaginas = useMemo<ControleDasPaginas>(() => {
    const pagina = () =>
      Math.max(
        0,
        COMODOS.findIndex((x) => x.id === comodoAgora.current),
      );
    return {
      travar: (sim) => {
        dedos.current = Math.max(0, dedos.current + (sim ? 1 : -1));
        trava.current.travar(dedos.current > 0);
      },
      travadas: () => trava.current.travada,
      arrastar: (dx) =>
        paginas.current?.scrollTo({
          x: deslocamentoDasPaginas(pagina(), dx, L, COMODOS.length),
          y: 0,
          animated: false,
        }),
      soltar: (dx, vx) =>
        irParaAgora.current(COMODOS[paginaDepoisDoGesto(pagina(), dx, vx, L, COMODOS.length)]!.id),
    };
  }, [L]);
  /* Os postos de cada cômodo, estáveis (a Cena é `memo`). */
  const postosDe = useMemo(() => {
    const p = naTela?.postos ?? [];
    return {
      quarto: p.filter((id) => ITEM_POR_ID[id].comodo === "quarto"),
      banho: p.filter((id) => ITEM_POR_ID[id].comodo === "banho"),
      cozinha: p.filter((id) => ITEM_POR_ID[id].comodo === "cozinha"),
    } satisfies Record<Comodo, IdDoItem[]>;
  }, [naTela?.postos]);
  /**
   * A PINTURA COBRE A TELA (25/11/2026, o dono: "deixar a imagem mais
   * centralizada [...] tá tampando um pouco o que tem em cima"): a altura da
   * pintura é a da tela, e as laterais sobram (num iPhone comprido, 8,8% de
   * cada lado). Assim a parede do fundo fica no meio, entre o alto e a
   * bandeja, e não há chão liso embaixo. Os itens vivem nas mesmas frações.
   */
  const pintura = useMemo(() => {
    const largura = Math.max(L, alturaDaCena / PROPORCAO_DO_QUARTO);
    const altura = largura * PROPORCAO_DO_QUARTO;
    return { largura, altura, left: (L - largura) / 2, top: (alturaDaCena - altura) / 2 };
  }, [L, alturaDaCena]);
  /* ATÉ ONDE O PÉ VEM (02/12/2026): o alto da linha de botões, com a bandeja
     aberta, em frações da pintura. Mais para a frente, o pé do item sumia
     atrás dos botões (o dono: "eles fogem um pouco da imagem"). */
  const frente = useMemo(() => {
    const topoDosBotoes = H - folga - espaco.xs - alturaDaBandeja - espaco.sm - LADO_DO_BOTAO;
    /* Arrumando, a bandeja sai: o chão vai até o painel do item. */
    const topoDoPainel = H - folga - espaco.xs - alturaDoPainel - espaco.sm;
    return ((escolhido ? topoDoPainel : topoDosBotoes) - pintura.top) / pintura.altura - 0.004;
  }, [H, folga, alturaDaBandeja, alturaDoPainel, escolhido, pintura]);
  const origem = useMemo(() => [pintura.left, pintura.top] as const, [pintura]);

  /* A BOLHA NO CHÃO (16/12/2026): ela mora na casa. Senta na faixa da frente,
     acima dos botões, onde nenhum item chega com a bandeja aberta, e fala dali.
     Decorando ou arrumando, ela sai da frente, e a fala volta para o alto. */
  const chaoDaBolha = useMemo(() => {
    const pe = H - folga - espaco.xs - espaco.sm - (LADO_DO_BOTAO + 4) - espaco.sm;
    const livre = pe - (pintura.top + 0.62 * pintura.altura);
    const alto = Math.round(Math.max(92, Math.min(128, livre)));
    const caixa = (x: number) =>
      [
        (x - pintura.left) / pintura.largura,
        (pe - alto - pintura.top) / pintura.altura,
        (x + alto * 0.9 - pintura.left) / pintura.largura,
        (pe - pintura.top) / pintura.altura,
      ] as const;
    const borda = espaco.sm;
    return {
      pe,
      alto,
      borda,
      lados: { esquerda: caixa(borda), direita: caixa(L - borda - alto * 0.9) },
    };
  }, [H, L, folga, pintura]);
  const ladoDela = useMemo(
    () =>
      Object.fromEntries(
        COMODOS.map((c) => [c.id, naTela ? ladoDaBolha(naTela, c.id, chaoDaBolha.lados) : null]),
      ) as Record<Comodo, LadoDaBolha | null>,
    [naTela, chaoDaBolha],
  );
  const noChao = !decorando && !escolhido && ladoDela[comodo] != null;
  const aoTocarNela = useCallback(() => {
    toque();
    setPose("feliz");
    /* Acordada com o cômodo ainda vazio, ela diz o que tinha para dizer. */
    if (dormindo && sugestao) return setFala(FALA_DA_SUGESTAO, TEMPO_DO_CONVITE);
    /* Cada toque, uma frase que ela ainda não ouviu. */
    voz.nova();
  }, [dormindo, sugestao, setFala, voz]);
  /* Saiu da aba, à noite ela volta a dormir. */
  useEffect(() => (aVista && noite ? () => setPose("dormindo") : undefined), [aVista, noite]);

  /* DECORAR E PRONTO (16/12/2026; em 24/11 o dono já pedia "esconder os
     elementos de baixo [...] deixando a imagem mais clean"): o quarto aparece
     inteiro, e a bandeja só sobe quando ela quer decorar. */
  const abrirABandeja = useCallback(
    (sim: boolean) => {
      setDecorando(sim);
      setMissaoAberta(false);
      if (sim) setPose((p) => (p === "dormindo" ? "feliz" : p));
      /* A bandeja sobe no lugar dela; fechada, ela volta e comenta. */
      if (sim) aBolhaSai();
      else voz.nova(ATRASO_DA_BOLHA);
      Animated.timing(sumir, {
        toValue: sim ? 0 : 1,
        duration: reduzido ? 0 : 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    },
    [sumir, reduzido, aBolhaSai, voz],
  );
  const aparecer = useMemo(
    () => sumir.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0, 0] }),
    [sumir],
  );
  const aparecerFechada = useMemo(
    () => sumir.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1] }),
    [sumir],
  );

  /** Guarda um quarto arrumado, com o de antes no "Desfazer". */
  const arrumar = useCallback(
    (q: Quartinho, de: Quartinho) => {
      setAntes((h) => [
        ...h.slice(-19),
        { postos: de.postos, lugares: de.lugares, ajustes: de.ajustes },
      ]);
      setQuarto(q);
      guardar(q);
    },
    [guardar],
  );

  /**
   * O GESTO ACABOU (27/11/2026; 15/12/2026, com o tamanho e o giro): ela soltou
   * o item longe de onde estava, maior ou girado. Devolve se algo mudou (a cena
   * desfaz o arrasto quando não mudou).
   */
  const aoMover = useCallback(
    (id: IdDoItem, g: Gesto): boolean => {
      if (!quarto) return false;
      const q = gestoNoItem(quarto, id, g, frente);
      const igual = (a?: object, b?: object) => JSON.stringify(a) === JSON.stringify(b);
      if (
        igual(q.lugares?.[id], quarto.lugares?.[id]) &&
        igual(q.ajustes?.[id], quarto.ajustes?.[id])
      )
        return false;
      arrumar(q, quarto);
      setPose("feliz");
      voz.mexeu("mover");
      return true;
    },
    [quarto, arrumar, frente, voz],
  );

  /* Estável: a Cena é `memo`, e uma seta nova a cada fala a redesenhava inteira. */
  const aoEscolher = useCallback(
    (id: IdDoItem) => {
      /* Ela já sabe: a mãozinha não precisa mais aparecer. */
      dicaVista();
      setEscolhido((antes) => {
        if (antes !== id) selecao();
        return id;
      });
      setCategoria(ITEM_POR_ID[id].categoria);
      setMissaoAberta(false);
      aBolhaSai();
    },
    [dicaVista, aBolhaSai],
  );
  const terminarDeArrumar = useCallback(() => setEscolhido(null), []);
  const tirarDoQuarto = useCallback(
    (id: IdDoItem) => {
      if (!quarto || !quarto.postos.includes(id)) return;
      setEscolhido(null);
      mudar(alternar(quarto, id), quarto);
      voz.mexeu("tirar");
    },
    [quarto, mudar, voz],
  );
  const missao = useMemo<MissaoDoDia>(
    () => (quarto ? missaoDoDia(quarto, hoje, vitrine) : { estado: "nenhuma" }),
    [quarto, hoje, vitrine],
  );
  const compartilhar = useCallback(() => {
    setEscolhido(null);
    setMissaoAberta(false);
    setCartaoAberto(true);
  }, []);
  const agir = useCallback(
    (a: AcaoDeArrumar) => {
      if (!quarto || !escolhido) return;
      if (a === "tirar") return tirarDoQuarto(escolhido);
      const q =
        a === "original"
          ? voltarAoOriginal(quarto, escolhido)
          : a === "frente" || a === "tras"
            ? mudarOrdem(quarto, escolhido, a)
            : a === "virar"
              ? ajustarItem(quarto, escolhido, (x) => ({
                  ...x,
                  espelho: x.espelho ? undefined : true,
                }))
              : gestoNoItem(
                  quarto,
                  escolhido,
                  {
                    dx: 0,
                    dy: 0,
                    fator: a === "maior" ? ESCALA.passo : a === "menor" ? 1 / ESCALA.passo : 1,
                    giro: a === "girar" ? PASSO_DO_GIRO : 0,
                  },
                  frente,
                );
      if (q) arrumar(q, quarto);
    },
    [quarto, escolhido, arrumar, tirarDoQuarto, frente],
  );
  /* Arrumando, os cômodos não viram (o dedo é do item); saiu da aba, acabou. */
  const arrumando = escolhido != null;
  useEffect(() => {
    if (!arrumando) return;
    controleDasPaginas.travar(true);
    return () => controleDasPaginas.travar(false);
  }, [arrumando, controleDasPaginas]);
  useEffect(() => (aVista ? () => setEscolhido(null) : undefined), [aVista]);
  /* A bandeja desce e o painel do item sobe no lugar dela. */
  const semBandeja = arrumando || emProva != null;
  const troca = useRef(new Animated.Value(semBandeja ? 1 : 0)).current;
  useEffect(() => {
    const a = Animated.timing(troca, {
      toValue: semBandeja ? 1 : 0,
      duration: reduzido ? 0 : 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [semBandeja, reduzido, troca]);
  /* O último escolhido: o painel ainda o mostra enquanto desce. */
  const noPainel = useRef<IdDoItem | null>(escolhido);
  if (escolhido) noPainel.current = escolhido;
  const ordem = useMemo(
    () => ({
      frente: !!quarto && !!escolhido && !!mudarOrdem(quarto, escolhido, "frente"),
      tras: !!quarto && !!escolhido && !!mudarOrdem(quarto, escolhido, "tras"),
    }),
    [quarto, escolhido],
  );

  /* O preço da folha aberta: some se o item deixou de estar à venda. */
  const aVenda =
    !aComprar || !quarto
      ? null
      : aComprar.tipo === "item"
        ? situacaoDoItem(ITEM_POR_ID[aComprar.id], quarto, vitrine)
        : situacaoDoAr(aComprar.id, vitrine);
  const precoDaCompra = aVenda?.tipo === "comprar" ? aVenda.preco : null;
  /* Sem preço não há folha, e sem folha a prova não teria como acabar: sai. */
  const semVenda = !lendo && !comprando && aComprar != null && precoDaCompra == null;
  useEffect(() => {
    if (!semVenda) return;
    setAComprar(null);
    pararDeProvar();
  }, [semVenda, pararDeProvar]);

  return (
    <View style={{ flex: 1, backgroundColor: PE_DA_TELA[comodo][noite ? "noite" : "dia"] }}>
      {aVista ? <StatusBar style={noite ? "light" : "dark"} animated /> : null}
      {/* OS CÔMODOS, lado a lado: arrastar para a esquerda leva do quarto à
          cozinha (como toda página do iPhone). Cada um é a pintura cobrindo a
          tela e os itens nos lugares dela. */}
      <PaginasDosComodos
        rolagem={paginas}
        trava={trava}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: COMODOS.findIndex((c) => c.id === comodoDaBancada()) * L, y: 0 }}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / L);
          const c = COMODOS[Math.max(0, Math.min(COMODOS.length - 1, i))]!.id;
          chegarEm(c);
        }}
        style={StyleSheet.absoluteFill}
      >
        {COMODOS.map((c) => (
          <View
            key={c.id}
            style={{
              width: L,
              height: H,
              overflow: "hidden",
              backgroundColor: PE_DA_TELA[c.id][noite ? "noite" : "dia"],
            }}
          >
            <View
              style={{
                position: "absolute",
                left: pintura.left,
                top: pintura.top,
                width: pintura.largura,
                height: pintura.altura,
              }}
            >
              <ComodoPintado
                comodo={c.id}
                quarto={naTela}
                noite={noite}
                coisas={coisas}
                largura={pintura.largura}
                altura={pintura.altura}
              >
                <ToquesDasCoisas
                  comodo={c.id}
                  estado={coisas}
                  luminaria={luminariaDoTeto(naTela?.postos, c.id)}
                  largura={pintura.largura}
                  altura={pintura.altura}
                  aoTocar={aoTocarNaCoisa}
                />
                {muralDe(naTela?.postos, c.id) ? (
                  <ParedeDaFloresta
                    vez={vezNoMural}
                    viva={acesa && c.id === comodo}
                    largura={pintura.largura}
                    altura={pintura.altura}
                    aoTocar={aoTocarNoMural}
                  />
                ) : null}
                <Cena
                  comodo={c.id}
                  postos={postosDe[c.id]}
                  novo={novo}
                  noite={noite}
                  largura={pintura.largura}
                  altura={pintura.altura}
                  escolhido={escolhido && ITEM_POR_ID[escolhido].comodo === c.id ? escolhido : null}
                  aoEscolher={aoEscolher}
                  aoTerminar={terminarDeArrumar}
                  aoTirar={tirarDoQuarto}
                  origem={origem}
                  acesa={acesa}
                  viva={acesa && c.id === comodo}
                  ar={quarto?.ar ?? null}
                  mural={muralDe(naTela?.postos, c.id) != null}
                  semJanela={cortinaFechada(coisas, c.id)}
                  coisas={coisas}
                  aoTocarNaLuz={aoTocarNaLuz}
                  lugares={naTela?.lugares}
                  ajustes={naTela?.ajustes}
                  aoMover={aoMover}
                  paginas={controleDasPaginas}
                  frente={frente}
                />
              </ComodoPintado>
              {itemDaDica && c.id === comodo && !escolhido ? (
                <MaozinhaQueArrasta
                  key={itemDaDica}
                  {...pousoDaMao(itemDaDica, quarto!, pintura.largura, pintura.altura)}
                  aoTerminar={dicaVista}
                />
              ) : null}
            </View>
            {/* O chão se dissolve no pé da tela, atrás da barra. */}
            <LinearGradient
              pointerEvents="none"
              colors={[
                comAlfa(PE_DA_TELA[c.id][noite ? "noite" : "dia"], 0),
                PE_DA_TELA[c.id][noite ? "noite" : "dia"],
              ]}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: alturaDaCena - ALTURA_DO_PE,
                height: ALTURA_DO_PE + 1,
              }}
            />
            {quarto && ladoDela[c.id] ? (
              <BolhaDaCasa
                comodo={c.id}
                lado={ladoDela[c.id]!}
                pe={chaoDaBolha.pe}
                alto={chaoDaBolha.alto}
                borda={chaoDaBolha.borda}
                largura={L}
                noite={noite}
                dormindo={dormindo}
                aVista={c.id === comodo && !decorando && !escolhido && voz.presente}
                chamavel={c.id === comodo && !decorando && !escolhido && fala != null}
                fala={c.id === comodo && !dormindo ? fala : null}
                sugestao={fala === FALA_DA_SUGESTAO ? sugestao : null}
                aoPor={(item) => aoTocarNoItem(item, { tipo: "livre" })}
                aoTocar={aoTocarNela}
              />
            ) : null}
          </View>
        ))}
      </PaginasDosComodos>

      {/* O alto, igual ao das outras abas (16/12/2026): o nome da tela na
          serifada, o cômodo e o bebê embaixo, o saldo e o perfil à direita. Na
          linha de baixo, a Bolha falando, o compartilhar e a missão. */}
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", top: area.top + espaco.xs, left: 0, right: 0 }}
      >
        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espaco.sm,
            paddingHorizontal: margem.tela,
          }}
        >
          <View pointerEvents="none" style={{ flex: 1 }}>
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              style={{
                ...fonte.display,
                ...escala.grande,
                letterSpacing: -0.2,
                color: noite ? cor.branco : TINTA,
                ...(noite ? SOMBRA_DO_TITULO : null),
              }}
            >
              Sua casa
            </Text>
            <Text
              numberOfLines={1}
              style={{
                ...fonte.media,
                ...escala.legenda,
                color: noite ? "rgba(255,255,255,0.86)" : TINTA,
                ...(noite ? SOMBRA_DO_TITULO : null),
              }}
            >
              {[COMODOS.find((c) => c.id === comodo)!.nome, perfil?.baby_name?.trim()]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
          <Saldo
            cantinho={cantinho}
            meta={meta}
            aoTocar={(id) => setAComprar({ tipo: "item", id })}
            aoPedirMais={portasAbertas() ? () => irAsSementinhas() : undefined}
          />
          <BotaoDoPerfil />
        </View>
        {quarto ? (
          <View
            pointerEvents="box-none"
            style={{ gap: espaco.sm, marginTop: espaco.sm, paddingHorizontal: margem.tela }}
          >
            <View
              pointerEvents="box-none"
              style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}
            >
              <View pointerEvents="box-none" style={{ flex: 1, alignItems: "flex-start" }}>
                {noChao || dormindo || !fala ? null : (
                  <SurgeESome visivel={voz.presente}>
                    <FalaDaBolha
                      fala={fala}
                      pose={pose}
                      sugestao={fala === FALA_DA_SUGESTAO ? sugestao : null}
                      aoPor={(item) => aoTocarNoItem(item, { tipo: "livre" })}
                    />
                  </SurgeESome>
                )}
              </View>
              {/* Um botão só (16/12/2026; eram dois, e um dizia "presente" e o
                  outro "enviar"): o presente abre a missão, com o compartilhar
                  embaixo dela. Sem missão nenhuma, o botão é o de compartilhar. */}
              {lendo ? null : missao.estado === "nenhuma" ? (
                <BotaoRedondo rotulo={`Compartilhar ${O_COMODO[comodo]}`} aoTocar={compartilhar}>
                  <IconeDeCompartilhar size={21} color={ROXO} strokeWidth={2.3} />
                </BotaoRedondo>
              ) : (
                <BotaoDaMissao
                  missao={missao}
                  aberta={missaoAberta}
                  aoTocar={() => setMissaoAberta((a) => !a)}
                />
              )}
            </View>
            {missaoAberta && !lendo && missao.estado !== "nenhuma" ? (
              <View pointerEvents="box-none" style={{ alignItems: "flex-end", gap: espaco.sm }}>
                <CartaoDaMissao
                  missao={missao}
                  quarto={quarto}
                  vitrine={vitrine}
                  acabouDeCumprir={cumprida}
                  comodo={comodo}
                  aoIr={irPara}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Compartilhar ${O_COMODO[comodo]}`}
                  onPress={() => {
                    toque();
                    compartilhar();
                  }}
                  style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }] })}
                >
                  <VidroLilas
                    estilo={{
                      minHeight: ALVO_MINIMO,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      paddingHorizontal: 16,
                    }}
                  >
                    <View>
                      <IconeDeCompartilhar size={18} color={ROXO} strokeWidth={2.4} />
                    </View>
                    <Text style={{ ...fonte.forte, fontSize: 15, color: TINTA }}>
                      Compartilhar {O_COMODO[comodo]}
                    </Text>
                  </VidroLilas>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Embaixo: fechada, os cômodos e o "Decorar"; aberta, o desfazer, o dado
          e o "Pronto" sobre as abas e os itens. O quarto se guarda sozinho: o
          "Salvar meu quarto" saiu (o dono, 24/11/2026). */}
      <Animated.View
        pointerEvents={semBandeja ? "none" : "box-none"}
        accessibilityElementsHidden={semBandeja}
        importantForAccessibility={semBandeja ? "no-hide-descendants" : "auto"}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          paddingBottom: folga + espaco.xs,
          paddingHorizontal: espaco.sm,
          gap: espaco.sm,
          opacity: troca.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0, 0] }),
          /* Fechada, tudo desce a altura da bandeja: a linha de cima pousa onde
             ela estava, e ela some por baixo da tela. */
          transform: [
            {
              translateY: sumir.interpolate({
                inputRange: [0, 1],
                /* Um respiro acima da barra. */
                outputRange: [0, alturaDaBandeja],
              }),
            },
            { translateY: troca.interpolate({ inputRange: [0, 1], outputRange: [0, 60] }) },
          ],
        }}
      >
        {/* As duas linhas no mesmo lugar: uma some enquanto a outra chega. */}
        <View pointerEvents="box-none" style={{ height: LADO_DO_BOTAO + 4 }}>
          {/* ⚠️ Os mockups não têm o seletor dos cômodos: sem ele, ninguém
              descobre que o banho e a cozinha existem (arrastar não se vê). */}
          <Animated.View
            pointerEvents={decorando ? "none" : "box-none"}
            accessibilityElementsHidden={decorando}
            importantForAccessibility={decorando ? "no-hide-descendants" : "auto"}
            style={[LINHA_DE_BAIXO, { opacity: aparecerFechada }]}
          >
            <SeletorDeComodo ativo={comodo} aoEscolher={irPara} />
            <BotaoDeAgir
              nome="Decorar"
              rotulo={`Decorar ${O_COMODO[comodo]}`}
              icone={<Armchair size={20} color={cor.branco} strokeWidth={2.3} />}
              aoTocar={() => abrirABandeja(true)}
            />
          </Animated.View>
          <Animated.View
            pointerEvents={decorando ? "box-none" : "none"}
            accessibilityElementsHidden={!decorando}
            importantForAccessibility={decorando ? "auto" : "no-hide-descendants"}
            style={[LINHA_DE_BAIXO, { opacity: aparecer }]}
          >
            <View pointerEvents="box-none" style={{ flexDirection: "row", gap: espaco.sm }}>
              <BotaoRedondo rotulo="Desfazer" aoTocar={desfazer} apagado={!antes.length}>
                <Undo2 size={22} color={TINTA} strokeWidth={2.4} />
              </BotaoRedondo>
              <BotaoRedondo rotulo="Decorar aleatoriamente" aoTocar={aoAcaso} apagado={!quarto}>
                <Dices size={22} color={TINTA} strokeWidth={2.2} />
              </BotaoRedondo>
            </View>
            <BotaoDeAgir
              nome="Pronto"
              rotulo="Pronto, fechar a bandeja"
              aoTocar={() => abrirABandeja(false)}
            />
          </Animated.View>
        </View>
        <Animated.View
          pointerEvents={decorando ? "auto" : "none"}
          accessibilityElementsHidden={!decorando}
          importantForAccessibility={decorando ? "auto" : "no-hide-descendants"}
          onLayout={(e) => setAlturaDaBandeja(Math.round(e.nativeEvent.layout.height))}
          style={{ opacity: aparecer }}
        >
          <VidroLilas raio={30} estilo={{ paddingVertical: espaco.sm }}>
            <Abas
              comodo={comodo}
              ativa={categoria}
              comRaros={!lendo && rarosAVista(comodo, vitrine).length > 0}
              aoEscolher={setCategoria}
            />
            {quarto ? (
              <Bandeja
                comodo={comodo}
                categoria={categoria}
                quarto={quarto}
                vitrine={vitrine}
                lendo={lendo}
                aoTocar={aoTocarNoItem}
                aoTocarNoAr={aoTocarNoAr}
                aoEscolherAcabamento={aoEscolherAcabamento}
                aoVoltarAsEmbutidas={voltarAsEmbutidas}
              />
            ) : (
              <View style={{ height: 116 }} />
            )}
          </VidroLilas>
        </Animated.View>
      </Animated.View>

      {/* O PAINEL DO ITEM (15/12/2026), no lugar da bandeja enquanto ela arruma. */}
      {quarto && noPainel.current && !emProva ? (
        <Animated.View
          pointerEvents={arrumando ? "box-none" : "none"}
          accessibilityElementsHidden={!arrumando}
          importantForAccessibility={arrumando ? "auto" : "no-hide-descendants"}
          onLayout={(e) =>
            setAlturaDoPainel(Math.round(e.nativeEvent.layout.height - folga - espaco.xs))
          }
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            paddingBottom: folga + espaco.xs,
            paddingHorizontal: espaco.sm,
            opacity: troca,
            transform: [
              { translateY: troca.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) },
            ],
          }}
        >
          <VidroLilas raio={30} estilo={{ paddingVertical: espaco.sm }}>
            <PainelDoItem
              item={ITEM_POR_ID[noPainel.current]}
              escala={quarto.ajustes?.[noPainel.current]?.escala ?? 1}
              mexido={foiMexido(quarto, noPainel.current)}
              podeFrente={ordem.frente}
              podeTras={ordem.tras}
              podeDesfazer={antes.length > 0}
              aoAgir={agir}
              aoDesfazer={desfazer}
              aoTerminar={terminarDeArrumar}
            />
          </VidroLilas>
        </Animated.View>
      ) : null}

      {/* O CARTÃO PARA COMPARTILHAR: o cômodo da tela como está, no 9:16 dos
          Stories. Só existe com a folha aberta (é outra cena inteira). */}
      {cartaoAberto && quarto ? (
        <FolhaDeCompartilhar
          aberta
          aoFechar={() => setCartaoAberto(false)}
          largura={LARGURA_DO_CARTAO}
        >
          <CartaoDoQuartinho
            titulo={tituloDoQuartinho(comodo, perfil?.baby_name ?? null)}
            sub={dia.modo === "gestacao" && dia.semana ? semanasDoCartao(dia.semana) : null}
            alturaDaPintura={LARGURA_DO_CARTAO * PROPORCAO_DO_QUARTO}
            fundo={CHAO[comodo][noite ? "noite" : "dia"]}
          >
            <ComodoPintado
              comodo={comodo}
              quarto={quarto}
              noite={noite}
              coisas={coisas}
              largura={LARGURA_DO_CARTAO}
              altura={LARGURA_DO_CARTAO * PROPORCAO_DO_QUARTO}
              reduzida
            >
              <Cena
                comodo={comodo}
                postos={postosDe[comodo]}
                novo={null}
                noite={noite}
                largura={LARGURA_DO_CARTAO}
                altura={LARGURA_DO_CARTAO * PROPORCAO_DO_QUARTO}
                escolhido={null}
                aoEscolher={NADA}
                aoTerminar={NADA}
                aoTirar={NADA}
                origem={ORIGEM_DO_CARTAO}
                acesa
                viva={false}
                ar={null}
                mural={muralDe(quarto.postos, comodo) != null}
                semJanela={cortinaFechada(coisas, comodo)}
                coisas={coisas}
                aoTocarNaLuz={NADA}
                lugares={quarto.lugares}
                ajustes={quarto.ajustes}
                aoMover={() => false}
                paginas={PAGINAS_PARADAS}
                frente={1}
              />
            </ComodoPintado>
          </CartaoDoQuartinho>
        </FolhaDeCompartilhar>
      ) : null}

      {aComprar && quarto && precoDaCompra != null ? (
        <FolhaDeCompra
          nome={
            aComprar.tipo === "item"
              ? ITEM_POR_ID[aComprar.id].nome
              : `${AR_DO_QUARTO[aComprar.id].nome} no ar`
          }
          arte={
            aComprar.tipo === "ar"
              ? ARTE_DO_AR[aComprar.id]
              : /* O raro se mostra aceso: é o que ela vai levar. */
                ((RARO_POR_ID[aComprar.id] ? ARTE_ACESA[aComprar.id] : undefined) ??
                ARTE[aComprar.id])
          }
          raro={aComprar.tipo === "item" ? RARO_POR_ID[aComprar.id] : undefined}
          acao={
            aComprar.tipo === "ar"
              ? "Comprar e ligar"
              : faltaOApoio(quarto, aComprar.id)
                ? "Comprar"
                : `Comprar e pôr ${NO_LUGAR[ITEM_POR_ID[aComprar.id].comodo].toLowerCase()}`
          }
          verEm={
            aComprar.tipo === "item"
              ? `Ver ${NO_LUGAR[ITEM_POR_ID[aComprar.id].comodo].toLowerCase()}`
              : ""
          }
          aviso={aComprar.tipo === "item" ? avisoDoApoio(quarto, aComprar.id) : null}
          preco={precoDaCompra}
          saldo={saldo}
          dela={cantinho && cantinho !== "lendo" ? (cantinho.dela ?? null) : null}
          ehMeta={aComprar.tipo === "item" && quarto.meta === aComprar.id}
          provando={emProva != null}
          comprando={comprando}
          noite={noite}
          aoComprar={() => void comprar()}
          aoProvar={
            aComprar.tipo === "item" && !faltaOApoio(quarto, aComprar.id) ? provar : undefined
          }
          aoVoltar={pararDeProvar}
          aoQuerer={aComprar.tipo === "item" ? querer : undefined}
          aoCompletar={
            aComprar.tipo === "item" && portasAbertas()
              ? () => irAsSementinhas(aComprar.id)
              : undefined
          }
          aoFechar={() => {
            if (comprando) return;
            setAComprar(null);
            pararDeProvar();
          }}
          fundo={folga}
        />
      ) : null}
    </View>
  );
}

/**
 * UM CÔMODO PINTADO, num tamanho: a pintura da hora, o chão escolhido, as
 * portas e cortinas e a luz do teto, com os itens (`children`) no meio. O mesmo
 * na tela e no cartão de compartilhar (15/12/2026).
 */
function ComodoPintado({
  comodo,
  quarto,
  noite,
  coisas,
  largura,
  altura,
  reduzida = false,
  children,
}: {
  comodo: Comodo;
  quarto: Quartinho | null;
  noite: boolean;
  coisas: EstadoDasCoisas;
  largura: number;
  altura: number;
  /** No cartão ela é bem menor que o arquivo: reduzida na carga, fica nítida. */
  reduzida?: boolean;
  children: ReactNode;
}) {
  const pintura = pinturaDe(comodo, noite, quarto);
  const luminaria = luminariaDoTeto(quarto?.postos, comodo);
  return (
    <>
      <Image
        source={pintura}
        /* A pintura chega do tamanho dela (1536 × 2752, quase o da tela): sem a
           redução que o expo-image faria no fio principal, no meio da entrada
           da tela (24/11/2026). */
        allowDownscaling={reduzida}
        style={StyleSheet.absoluteFill}
        contentFit="fill"
        accessible
        accessibilityLabel={`${NOME_DA_PINTURA[comodo]}${noite ? ", à noite" : ""}`}
      />
      {/* O chão "b" do banho: a camada recortada no polígono do chão. */}
      {comodo === "banho" && acabamentoDe(quarto, "chao") === "b" ? (
        <Image
          source={CHAO_B_DO_BANHO[noite ? "noite" : "dia"]}
          allowDownscaling={reduzida}
          style={StyleSheet.absoluteFill}
          contentFit="fill"
          accessible={false}
        />
      ) : null}
      {/* A luminária de teto que ela escolheu: as embutidas da pintura somem. */}
      {luminaria ? (
        <Image
          source={tetoLisoDe(comodo, noite, quarto)}
          allowDownscaling={reduzida}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: largura,
            height: altura * ALTURA_DO_TETO_LISO,
          }}
          contentFit="fill"
          accessible={false}
        />
      ) : null}
      <PortasECortinas
        comodo={comodo}
        estado={coisas}
        pintura={pintura}
        noite={noite}
        largura={largura}
        altura={altura}
      />
      {/* A luz do teto na parede e no chão: por baixo dos itens. */}
      <LuzesDasCoisas
        comodo={comodo}
        estado={coisas}
        luminaria={luminaria}
        noite={noite}
        camada="pintura"
        largura={largura}
        altura={altura}
      />
      {children}
      <LuzesDasCoisas
        comodo={comodo}
        estado={coisas}
        luminaria={luminaria}
        noite={noite}
        camada="ar"
        largura={largura}
        altura={altura}
      />
    </>
  );
}

const semanasDoCartao = (n: number) => `${n} ${n === 1 ? "semana" : "semanas"}`;

/** No cartão nada se toca: as mãos da cena não fazem nada. */
const NADA = () => {};
const PAGINAS_PARADAS: ControleDasPaginas = {
  travar: NADA,
  travadas: () => false,
  arrastar: NADA,
  soltar: NADA,
};
const ORIGEM_DO_CARTAO = [0, 0] as const;

/**
 * `true` quando a tela terminou de entrar (o fim da transição da pilha), ou
 * meio segundo depois, se o evento não vier (a bancada abre direto). Até lá,
 * o quarto aparece sem as luzes: tudo de uma vez travava a entrada.
 */
function useDepoisDaEntrada(): boolean {
  const navegacao = useNavigation() as {
    addListener?: (evento: string, f: () => void) => () => void;
  };
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    if (pronto) return;
    const t = setTimeout(() => setPronto(true), 500);
    const tirar = navegacao.addListener?.("transitionEnd", () => setPronto(true));
    return () => {
      clearTimeout(t);
      tirar?.();
    };
  }, [navegacao, pronto]);
  return pronto;
}

/* ── O vidro lilás ────────────────────────────────────────────────────── */

function BotaoRedondo({
  rotulo,
  aoTocar,
  apagado,
  children,
}: {
  rotulo: string;
  aoTocar: () => void;
  apagado?: boolean;
  children: ReactNode;
}) {
  const lado = LADO_DO_BOTAO;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: !!apagado }}
      disabled={apagado}
      onPress={() => {
        toque();
        aoTocar();
      }}
      style={({ pressed }) => ({
        opacity: apagado ? 0.55 : 1,
        transform: [{ scale: pressed ? 0.93 : 1 }],
      })}
    >
      <VidroLilas
        estilo={{ width: lado, height: lado, alignItems: "center", justifyContent: "center" }}
      >
        {/* Numa vista: solto, na prévia da web o desenho ficava por baixo do degradê. */}
        <View>{children}</View>
      </VidroLilas>
    </Pressable>
  );
}

/** A linha de baixo: uma ponta em cada lado. */
const LINHA_DE_BAIXO: ViewStyle = {
  ...StyleSheet.absoluteFill,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: espaco.xs,
};

/** O botão de agir da Casa ("Decorar", "Pronto"): a framboesa do app inteiro. */
function BotaoDeAgir({
  nome,
  rotulo,
  icone,
  aoTocar,
}: {
  nome: string;
  rotulo: string;
  icone?: ReactNode;
  aoTocar: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPress={() => {
        toque();
        aoTocar();
      }}
      style={({ pressed }) => ({
        height: LADO_DO_BOTAO,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        paddingHorizontal: 16,
        borderRadius: 999,
        backgroundColor: pressed ? cor.primariaEscura : cor.primaria,
        boxShadow: "0px 10px 22px -10px rgba(35,25,66,0.7)",
        transform: [{ scale: pressed ? 0.96 : 1 }],
      })}
    >
      {icone}
      <Text maxFontSizeMultiplier={1.2} style={{ ...fonte.forte, fontSize: 16, color: cor.branco }}>
        {nome}
      </Text>
    </Pressable>
  );
}

/* ── A compra ali mesmo ───────────────────────────────────────────────── */

/* ── O quarto: os itens, as sombras e a luz ───────────────────────────── */

/**
 * A LUZ DE CADA CÔMODO, em frações da pintura dele (medidas nas pinturas de
 * 25/11/2026). `janela` é a diagonal do vidro e `mancha` a vidraça no chão: o
 * feixe vai de uma à outra (só no quarto, onde a janela fica de lado; na
 * cozinha a janela é de frente, e a luz já está pintada na pia e no chão).
 */
type Ponto = readonly [number, number, number, number];
type LuzDoComodo = {
  janela: readonly (readonly [number, number])[] | null;
  mancha: readonly (readonly [number, number])[] | null;
  /** O clarão no vidro da janela. */
  vidro: readonly [number, number, number];
  /** A poça de luz no chão (o sol, de dia; o luar, de noite). */
  poca: readonly [number, number, number];
  /** Uma luz da noite que é da pintura (a luzinha da coifa), ou nenhuma. */
  daNoite: { cx: number; cy: number; raio: number; tom: string; forca: number } | null;
  cintilasDoDia: readonly Ponto[];
  cintilasDaNoite: readonly Ponto[];
};
const LUZ: Record<Comodo, LuzDoComodo> = {
  quarto: {
    janela: [
      [0.19, 0.3],
      [0.105, 0.445],
    ],
    mancha: [
      [0.16, 0.69],
      [0.55, 0.6],
    ],
    vidro: [0.15, 0.37, 0.3],
    poca: [0.35, 0.645, 0.36],
    daNoite: null,
    /* De dia, a poeira dourada na faixa do sol; de noite, os vaga-lumes. */
    cintilasDoDia: [
      [0.2, 0.36, 4, 0],
      [0.26, 0.42, 3, 900],
      [0.31, 0.5, 5, 1700],
      [0.24, 0.53, 3, 2600],
      [0.38, 0.56, 4, 400],
      [0.42, 0.47, 3, 3100],
      [0.18, 0.46, 3, 2100],
      [0.33, 0.4, 3, 1300],
    ],
    cintilasDaNoite: [
      [0.16, 0.5, 4, 0],
      [0.36, 0.33, 3, 1200],
      [0.62, 0.45, 4, 2300],
      [0.8, 0.32, 3, 700],
      [0.88, 0.52, 4, 3000],
      [0.5, 0.62, 3, 1800],
      [0.27, 0.6, 3, 2700],
      [0.72, 0.62, 4, 400],
    ],
  },
  /* O banho: a janela de frente, no meio (a luz já está pintada no chão). */
  banho: {
    janela: null,
    mancha: null,
    vidro: [0.5, 0.42, 0.26],
    poca: [0.5, 0.8, 0.4],
    daNoite: null,
    cintilasDoDia: [
      [0.42, 0.4, 4, 0],
      [0.5, 0.46, 3, 900],
      [0.58, 0.42, 4, 1700],
      [0.46, 0.53, 3, 2600],
      [0.55, 0.58, 4, 400],
      [0.4, 0.6, 3, 3100],
      [0.62, 0.5, 3, 2100],
      [0.36, 0.45, 3, 1300],
    ],
    cintilasDaNoite: [
      [0.22, 0.42, 4, 0],
      [0.35, 0.34, 3, 1200],
      [0.64, 0.36, 4, 2300],
      [0.3, 0.6, 3, 700],
      [0.8, 0.56, 4, 3000],
      [0.5, 0.64, 3, 1800],
      [0.7, 0.6, 3, 2700],
      [0.16, 0.56, 4, 400],
    ],
  },
  cozinha: {
    janela: null,
    mancha: null,
    vidro: [0.5, 0.41, 0.28],
    poca: [0.42, 0.64, 0.34],
    /* A luzinha da coifa, que a pintura da noite acende. */
    daNoite: { cx: 0.79, cy: 0.45, raio: 0.2, tom: "#ffb45e", forca: 0.3 },
    cintilasDoDia: [
      [0.42, 0.38, 4, 0],
      [0.5, 0.43, 3, 900],
      [0.58, 0.4, 4, 1700],
      [0.46, 0.5, 3, 2600],
      [0.55, 0.56, 4, 400],
      [0.4, 0.58, 3, 3100],
      [0.62, 0.47, 3, 2100],
      [0.36, 0.44, 3, 1300],
    ],
    cintilasDaNoite: [
      [0.2, 0.42, 4, 0],
      [0.35, 0.33, 3, 1200],
      [0.6, 0.36, 4, 2300],
      [0.3, 0.6, 3, 700],
      [0.86, 0.56, 4, 3000],
      [0.5, 0.62, 3, 1800],
      [0.68, 0.58, 3, 2700],
      [0.16, 0.56, 4, 400],
    ],
  },
};

/**
 * A rolagem dos cômodos com a trava num estado SÓ DELA: travar não redesenha
 * a tela (os filhos são os mesmos), e a trava chega ao iPhone num instante.
 */
function PaginasDosComodos({
  rolagem,
  trava,
  children,
  ...props
}: ScrollViewProps & {
  rolagem: RefObject<ScrollView | null>;
  trava: MutableRefObject<{ travar: (sim: boolean) => void; travada: boolean }>;
}) {
  const [travada, setTravada] = useState(false);
  useLayoutEffect(() => {
    trava.current.travar = setTravada;
  }, [trava]);
  useLayoutEffect(() => {
    trava.current.travada = travada;
  }, [trava, travada]);
  return (
    <ScrollView ref={rolagem} {...props} scrollEnabled={!travada}>
      {children}
    </ScrollView>
  );
}

const Cena = memo(function Cena({
  comodo,
  postos,
  novo,
  noite,
  largura: L,
  altura: A,
  escolhido,
  aoEscolher,
  aoTerminar,
  aoTirar,
  origem,
  acesa,
  viva,
  ar,
  mural,
  semJanela,
  coisas,
  aoTocarNaLuz,
  lugares,
  ajustes,
  aoMover,
  paginas,
  frente,
}: {
  comodo: Comodo;
  /** O que está NESTE cômodo. */
  postos: readonly IdDoItem[];
  novo: IdDoItem | null;
  noite: boolean;
  largura: number;
  altura: number;
  /** O item que ela está arrumando, se é deste cômodo. */
  escolhido: IdDoItem | null;
  aoEscolher: (id: IdDoItem) => void;
  aoTerminar: () => void;
  aoTirar: (id: IdDoItem) => void;
  /** Onde a pintura começa na tela (pt). */
  origem: readonly [number, number];
  /** A tela já entrou: as luzes podem acender. */
  acesa: boolean;
  /** É o cômodo na tela: o que se mexe (as cintilas, as estrelinhas, o ar) só nele. */
  viva: boolean;
  /** O ar do quarto ligado (as pétalas, as bolhinhas), ou nenhum. */
  ar: IdDoAr | null;
  /** A parede do fundo é um mural: as estrelinhas da pintura de sempre não estão lá. */
  mural: boolean;
  /** A cortina fechada: o sol e o luar não entram pela janela. */
  semJanela: boolean;
  /** As coisas tocadas (as luzes da bandeja que ela apagou moram aqui). */
  coisas: EstadoDasCoisas;
  aoTocarNaLuz: (id: IdDoItem) => void;
  /** Onde ela pôs o que moveu. */
  lugares: Lugares | undefined;
  /** O tamanho, o giro, o lado e a ordem que ela deu. */
  ajustes: Ajustes | undefined;
  /** O gesto acabou (o quanto andou em frações da pintura): algo mudou? */
  aoMover: (id: IdDoItem, g: Gesto) => boolean;
  /** O dedo num item e as páginas dos cômodos (a trava da rolagem). */
  paginas: ControleDasPaginas;
  /** Até onde o pé de um item pode vir (frações da pintura): o alto dos botões. */
  frente: number;
}) {
  const itens = useMemo(
    () => emOrdemDeDesenho(postos, lugares, ajustes),
    [postos, lugares, ajustes],
  );
  /* O ARRASTO: um item de cada vez. O que está em cima dele vai junto. */
  const [arrastado, setArrastado] = useState<IdDoItem | null>(null);
  const pan = useRef(new Animated.ValueXY()).current;
  /* O tamanho de quem anda, relativo ao de agora (a profundidade, os dois
     dedos e o "levantar" de quem ela segura): o que está em cima dele cresce
     junto. O giro, em graus a mais. */
  const escala = useRef(new Animated.Value(1)).current;
  const giro = useRef(new Animated.Value(0)).current;
  const arrasto = useMemo<ArrastoDoItem>(() => ({ pan, escala, giro }), [pan, escala, giro]);
  const soltando = useRef(false);
  /* O que o gesto lê, sempre o de agora: a mão não muda a cada desenho. */
  const atual = useRef({
    itens,
    postos,
    lugares,
    ajustes,
    frente,
    escolhido,
    aoMover,
    aoEscolher,
    aoTocarNaLuz,
    origem,
  });
  atual.current = {
    itens,
    postos,
    lugares,
    ajustes,
    frente,
    escolhido,
    aoMover,
    aoEscolher,
    aoTocarNaLuz,
    origem,
  };
  const mao = useMemo<MaoNoItem>(() => {
    const emFracoes = (dx: number, dy: number, fator: number, g: number): Gesto => ({
      dx: dx / L,
      dy: dy / A,
      fator,
      giro: g,
    });
    const ehLuz = (id: IdDoItem) => !!(ITEM_POR_ID[id].acende || ITEM_POR_ID[id].desenhado);
    return {
      comecar: (id) => {
        pan.setValue({ x: 0, y: 0 });
        escala.setValue(LEVANTAR);
        giro.setValue(0);
        setArrastado(id);
        toque();
        atual.current.aoEscolher(id);
      },
      /* A cada passo do dedo, o item vai para onde a MESMA conta de soltar o
         poria (`gestoNoItem`): o que ela vê é onde ele fica. */
      seguir: (id, dx, dy, fator, g) => {
        const { postos, lugares, ajustes, frente } = atual.current;
        const item = ITEM_POR_ID[id];
        const agora = lugarNoQuarto(item, lugares, ajustes);
        const q = gestoNoItem(
          { v: 1, postos: [...postos], missoes: {}, memorias: [], lugares, ajustes },
          id,
          emFracoes(dx, dy, fator, g),
          frente,
        );
        const novo = lugarNoQuarto(item, q.lugares, q.ajustes);
        pan.setValue({ x: (novo.x - agora.x) * L, y: (novo.base - agora.base) * A });
        escala.setValue((novo.largura / agora.largura) * LEVANTAR);
        giro.setValue(menorVolta((novo.giro ?? 0) - (agora.giro ?? 0)));
      },
      soltar: (id, dx, dy, fator, g) => {
        if (atual.current.aoMover(id, emFracoes(dx, dy, fator, g))) {
          /* O lugar novo chega no próximo desenho: o arrasto zera junto com ele
             (o `useLayoutEffect` abaixo), sem o item piscar no lugar velho. */
          soltando.current = true;
          return;
        }
        Animated.parallel([
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true, speed: 20 }),
          Animated.spring(escala, { toValue: 1, useNativeDriver: true, speed: 20 }),
          Animated.spring(giro, { toValue: 0, useNativeDriver: true, speed: 20 }),
        ]).start(() => setArrastado(null));
      },
      tocar: (id, x, y) => {
        const { escolhido, itens, origem, aoEscolher, aoTocarNaLuz } = atual.current;
        if (!escolhido && ehLuz(id)) return aoTocarNaLuz(id);
        if (escolhido !== id) return aoEscolher(id);
        /* Tocou no escolhido: escolhe quem está na frente dele, ou acende. */
        const cima = itemNoPonto(itens, (x - origem[0]) / L, (y - origem[1]) / A);
        if (cima && cima !== id) aoEscolher(cima);
        else if (ehLuz(id)) aoTocarNaLuz(id);
      },
      escolher: (id) => atual.current.aoEscolher(id),
    };
  }, [pan, escala, giro, L, A]);
  useLayoutEffect(() => {
    if (!soltando.current) return;
    soltando.current = false;
    pan.setValue({ x: 0, y: 0 });
    escala.setValue(1);
    giro.setValue(0);
    setArrastado(null);
  }, [lugares, ajustes, pan, escala, giro]);
  /** Está em cima do que anda (e vai junto). */
  const vaiJunto = (id: IdDoItem) => !!arrastado && emCimaDe(id, lugares) === arrastado;
  /* O lugar de cada item agora (o do móvel embaixo, para quem está em cima). */
  const lugarDe = useMemo(() => new Map(itens.map((i) => [i.id, i.lugar])), [itens]);
  /* AS LUZES ACESAS AGORA (07/12/2026): cada uma clareia os itens em volta
     (`luzQueChega`), e as do teto, o cômodo inteiro. Só à noite e depois da
     entrada da tela (é peso de desenho). A que anda com o dedo apaga até
     ser solta, como o clarão dela. */
  const acesaAgora = (i: ItemDoQuarto) =>
    !!i.luz && (!(i.acende || i.desenhado) || luzDaBandejaAcesa(coisas, i.id));
  const fontes = itens.filter((i) => acesaAgora(i) && i.id !== arrastado && !vaiJunto(i.id));
  const teto = luzesAcesas(coisas, comodo, luminariaDoTeto(postos, comodo));
  /* A luminária de teto já conta em `teto`: clareia o cômodo inteiro por igual. */
  const lampadas = fontes.filter((i) => !ehDoTeto(i));
  const luzDe = (item: ItemDoQuarto) => (noite && acesa ? luzQueChega(item, lampadas, teto) : null);
  /* As luzes que se desenham aqui (a desenhada se desenha sozinha). */
  const luzesPintadas = noite && acesa ? fontes.filter((i) => !i.desenhado) : [];
  const luz = LUZ[comodo];
  const feixe =
    !semJanela && luz.janela && luz.mancha ? { janela: luz.janela, chao: luz.mancha } : null;
  return (
    <>
      {/* As estrelinhas da parede do quarto piscam (por baixo dos itens: estão na parede). */}
      {noite && viva && comodo === "quarto" && !mural ? <EstrelasQuePiscam /> : null}

      {/* O LUAR NO CHÃO (16/12/2026): de noite, sem itens, a metade de baixo da
          tela era um breu. Uma luz larga e baixa, por baixo dos itens. */}
      {noite && acesa && !semJanela ? (
        <Brilho
          cx={0.5 * L}
          cy={0.79 * A}
          raio={0.72 * L}
          achatar={0.5}
          tom="#8d86cf"
          forca={0.42}
        />
      ) : null}

      {/* A luz das lâmpadas na parede e no chão, por baixo dos itens. */}
      {luzesPintadas.map((item) => (
        <LuzDoItem key={item.id} item={item} parte="pintura" largura={L} altura={A} />
      ))}

      {/* As sombras de contato: é o que põe cada coisa NO chão. */}
      {itens
        .filter((i) => pisaNoChao(i) && i.id !== arrastado && !vaiJunto(i.id))
        .map((item) => (
          <SombraNoChao key={item.id} item={item} noite={noite} largura={L} altura={A} />
        ))}

      {/* Arrumando: tocar no vazio termina, e dois dedos valem em toda a tela. */}
      {escolhido ? <FundoDaArrumacao id={escolhido} mao={mao} aoTerminar={aoTerminar} /> : null}

      {itens.map((item) =>
        item.desenhado ? (
          /* A luz desenhada em cima de um móvel (o projetor na cômoda) some
             enquanto o móvel anda, e volta no lugar novo dele. */
          vaiJunto(item.id) ? null : (
            <LuzDesenhada
              key={item.id}
              item={item}
              acesa={luzDaBandejaAcesa(coisas, item.id)}
              noite={noite}
              novo={novo === item.id}
              largura={L}
              altura={A}
              aoTocar={aoTocarNaLuz}
              arrumando={!!escolhido}
              arrasto={item.id === arrastado ? arrasto : null}
              mao={mao}
              paginas={paginas}
            />
          )
        ) : (
          <ItemNoQuarto
            key={item.id}
            item={item}
            novo={novo === item.id}
            noite={noite}
            largura={L}
            altura={A}
            acesa={item.acende ? luzDaBandejaAcesa(coisas, item.id) : undefined}
            aoTocarNaLuz={aoTocarNaLuz}
            luzDeFora={luzDe(item)}
            arrasto={item.id === arrastado || vaiJunto(item.id) ? arrasto : null}
            embaixo={vaiJunto(item.id) ? (lugarDe.get(arrastado!) ?? null) : null}
            levantado={item.id === arrastado}
            arrumando={!!escolhido}
            viva={viva}
            mao={mao}
            paginas={paginas}
          />
        ),
      )}

      {!acesa ? null : noite ? (
        <>
          {/* O LUAR passa por cima dos itens: a faixa fria que vem da janela
              e a poça de luz onde a vidraça cai no chão. */}
          {feixe ? (
            <Feixe
              id={`luar-${comodo}`}
              largura={L}
              altura={A}
              janela={feixe.janela}
              chao={feixe.chao}
              tom="#b9c8ff"
              forca={0.075}
            />
          ) : null}
          {semJanela ? null : (
            <Brilho
              cx={luz.poca[0] * L}
              cy={luz.poca[1] * A}
              raio={luz.poca[2] * L}
              achatar={0.4}
              tom="#b4c4ff"
              forca={0.3}
            />
          )}
          {luz.daNoite ? (
            <Brilho
              cx={luz.daNoite.cx * L}
              cy={luz.daNoite.cy * A}
              raio={luz.daNoite.raio * L}
              tom={luz.daNoite.tom}
              forca={luz.daNoite.forca}
            />
          ) : null}
          {/* A LUZ DOS ITENS: cada um acende pelo que a ficha dele diz
              (`luz`, na `REGUA_DA_LUZ`): o abajur ilumina o quarto, o móbile
              que brilha no escuro só acende de leve. */}
          {luzesPintadas.map((item) => (
            <LuzDoItem key={item.id} item={item} parte="ar" largura={L} altura={A} />
          ))}
          <Cantos largura={L} altura={A} tom="#070824" forca={0.42} />
          {viva ? <Cintilas pontos={luz.cintilasDaNoite} noite largura={L} altura={A} /> : null}
        </>
      ) : (
        <>
          {/* O SOL: o clarão na janela, a faixa quente que entra e a poeira
              dourada no ar. */}
          {semJanela ? null : (
            <Brilho
              cx={luz.vidro[0] * L}
              cy={luz.vidro[1] * A}
              raio={luz.vidro[2] * L}
              tom="#fff3cf"
              forca={0.6}
            />
          )}
          {/* O dourado da manhã, que toma o cômodo inteiro a partir da janela. */}
          <Brilho
            cx={(luz.vidro[0] + 0.15) * L}
            cy={(luz.vidro[1] + 0.08) * A}
            raio={0.95 * L}
            tom="#ffc98a"
            forca={0.22}
          />
          {feixe ? (
            <Feixe
              id={`sol-${comodo}`}
              largura={L}
              altura={A}
              janela={feixe.janela}
              chao={feixe.chao}
              tom="#ffe6ad"
              forca={0.07}
            />
          ) : null}
          {semJanela ? null : (
            <Brilho
              cx={luz.poca[0] * L}
              cy={luz.poca[1] * A}
              raio={luz.poca[2] * L}
              achatar={0.4}
              tom="#ffd99a"
              forca={0.26}
            />
          )}
          <Cantos largura={L} altura={A} tom="#5a2a14" forca={0.2} />
          {viva ? <Cintilas pontos={luz.cintilasDoDia} largura={L} altura={A} /> : null}
        </>
      )}

      {/* O AR DO QUARTO, por cima de tudo (está no ar, entre ela e o cômodo). */}
      {viva && ar ? <ArDoQuarto ar={ar} largura={L} altura={A} noite={noite} /> : null}

      {escolhido && itens.some((i) => i.id === escolhido) ? (
        <Moldura
          key={escolhido}
          item={itens.find((i) => i.id === escolhido)!}
          largura={L}
          altura={A}
          origem={origem}
          andando={arrastado != null}
          mao={mao}
          paginas={paginas}
          aoTirar={aoTirar}
        />
      ) : null}
    </>
  );
});

function caixaDoItem(item: ItemDoQuarto, L: number, A: number) {
  const [x0, y0, x1, y1] = caixaNaPintura(item);
  return { left: x0 * L, top: y0 * A, width: (x1 - x0) * L, height: (y1 - y0) * A };
}

function SombraNoChao({
  item,
  noite,
  largura,
  altura,
}: {
  item: ItemDoQuarto;
  noite: boolean;
  largura: number;
  altura: number;
}) {
  const c = caixaDoItem(item, largura, altura);
  const w = c.width * 1.12;
  const h = Math.max(12, c.width * 0.24);
  const id = `sombra-${item.id}`;
  const tom = noite ? "#05061c" : "#4a2412";
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: c.left + c.width / 2 - w / 2 + c.width * 0.04,
        top: c.top + c.height - h * 0.58,
        width: w,
        height: h,
      }}
    >
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={tom} stopOpacity={noite ? 0.66 : 0.5} />
            <Stop offset="0.6" stopColor={tom} stopOpacity={noite ? 0.3 : 0.2} />
            <Stop offset="1" stopColor={tom} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

function ItemNoQuarto({
  item,
  novo,
  noite,
  largura,
  altura,
  acesa,
  aoTocarNaLuz,
  luzDeFora,
  arrasto,
  embaixo,
  levantado,
  arrumando,
  viva,
  mao,
  paginas,
}: {
  item: ItemDoQuarto;
  novo: boolean;
  noite: boolean;
  largura: number;
  altura: number;
  /** É o cômodo na tela: os raros se mexem (`componentes/quartinho/raros.tsx`). */
  viva: boolean;
  /** Só no que acende (`item.acende`): a arte acesa por cima da apagada. */
  acesa?: boolean;
  aoTocarNaLuz: (id: IdDoItem) => void;
  /** À noite, a luz das OUTRAS luzes acesas que chega nele (`luzQueChega`). */
  luzDeFora: LuzQueChega | null;
  /** O arrasto em curso, se é este item (ou o móvel embaixo dele) que está andando. */
  arrasto: ArrastoDoItem | null;
  /** Quem anda é o móvel embaixo dele: onde o móvel estava (este vai junto, em escala). */
  embaixo: Lugar | null;
  /** É este que ela está segurando (vem por cima de tudo, um pouco maior). */
  levantado: boolean;
  /** Ela está arrumando (algum item escolhido): o dedo arrasta sem esperar. */
  arrumando: boolean;
  mao: MaoNoItem;
  paginas: ControleDasPaginas;
}) {
  const reduzido = useMovimentoReduzido();
  const movel = podeMover(item);
  const gesto = useGestoDoItem(item.id, movel, arrumando, mao, paginas);
  const andando = useMemo(() => {
    if (!arrasto) return null;
    if (!embaixo) return { translateX: arrasto.pan.x, translateY: arrasto.pan.y };
    /* Em cima do móvel que anda: o pé dele vai para o mesmo ponto do móvel,
       em escala — o móvel cresce a partir do pé, e este junto. */
    const kx = (item.lugar.x - embaixo.x) * largura;
    const ky = (item.lugar.base - embaixo.base) * altura;
    const mais = (k: number) =>
      arrasto.escala.interpolate({
        inputRange: [0, 1],
        outputRange: [-k, 0],
        extrapolate: "extend",
      });
    return {
      translateX: Animated.add(arrasto.pan.x, mais(kx)),
      translateY: Animated.add(arrasto.pan.y, mais(ky)),
    };
  }, [arrasto, embaixo, item.lugar, largura, altura]);
  /* O que acende: a arte acesa entra por cima da apagada, num esmaecer curto. */
  const luzAcesa = useRef(new Animated.Value(acesa ? 1 : 0)).current;
  useEffect(() => {
    if (acesa == null) return;
    if (reduzido) {
      luzAcesa.setValue(acesa ? 1 : 0);
      return;
    }
    const a = Animated.timing(luzAcesa, {
      toValue: acesa ? 1 : 0,
      duration: 260,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [acesa, reduzido, luzAcesa]);
  const v = useRef(new Animated.Value(novo && !reduzido ? 0 : 1)).current;
  useEffect(() => {
    if (!novo || reduzido) return;
    v.setValue(0);
    Animated.spring(v, { toValue: 1, speed: 14, bounciness: 12, useNativeDriver: true }).start();
  }, [novo, reduzido, v]);
  const caixa = caixaDoItem(item, largura, altura);
  const naParede = APOIO[item.id] === "parede";
  const doTeto = pendeDoTeto(item);
  /* À noite cada item escurece na SUA forma (a mesma arte, tingida, por
     cima), e menos quanto mais luz ele tem — a dele (a luminária quase nada)
     e a que chega das outras luzes acesas (o pufe ao lado do lampião). */
  const potencia = item.acende && !acesa ? 0 : (item.luz?.potencia ?? 0);
  const escuro = noite ? 0.34 * (1 - 0.78 * potencia) : 0;
  /* A luz que chega de fora acende e apaga num esmaecer curto, como a
     lâmpada; depois da primeira vez, a camada dela fica (em zero quando
     apaga), para poder sumir devagar. */
  const deFora = noite ? (luzDeFora?.forca ?? 0) : 0;
  const claro = useRef(new Animated.Value(deFora)).current;
  const tomDeFora = useRef(luzDeFora?.tom ?? "#ffffff");
  if (luzDeFora) tomDeFora.current = luzDeFora.tom;
  const jaClareou = useRef(false);
  if (deFora > 0) jaClareou.current = true;
  useEffect(() => {
    if (reduzido) {
      claro.setValue(deFora);
      return;
    }
    const a = Animated.timing(claro, {
      toValue: deFora,
      duration: 300,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [deFora, reduzido, claro]);
  const naPele: LuzNaPele = {
    noite,
    escuro,
    claro,
    tom: tomDeFora.current,
    jaClareou: jaClareou.current,
    aceso: luzAcesa,
  };
  return (
    <Animated.View
      style={{
        position: "absolute",
        ...caixa,
        opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
        zIndex: levantado ? 50 : undefined,
        /* O que cresce com a profundidade cresce a partir do pé. */
        transformOrigin: "bottom",
        transform: [
          ...(andando && arrasto
            ? [
                { translateX: andando.translateX },
                { translateY: andando.translateY },
                /* A profundidade, e o "levantar" de quem ela segura. */
                { scale: arrasto.escala },
              ]
            : []),
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
        ],
      }}
    >
      {/* O GIRO e o ESPELHO (15/12/2026), em volta do meio: numa vista de dentro,
          porque a de fora cresce a partir do pé. */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          item.lugar.giro || item.lugar.espelho || arrasto
            ? {
                transform: [
                  ...(arrasto && levantado ? [{ rotate: arrasto.giro.interpolate(GRAUS) }] : []),
                  { rotate: `${item.lugar.giro ?? 0}deg` },
                  { scaleX: item.lugar.espelho ? -1 : 1 },
                ],
              }
            : null,
        ]}
      >
        {/* A SOMBRA PROJETADA: a mesma arte, tingida de escuro e deslocada (o
          que está na parede a lança para baixo e para o lado). ⚠️ Não use
          `shadowColor`/`shadowRadius` numa vista sem fundo: o iOS recalcula a
          forma pelos pixels, fora da tela, a cada quadro (o travamento medido
          em 24/11/2026). */}
        <Image
          source={SOMBRA_DO_RARO[item.id] ?? ARTE[item.id]}
          tintColor={noite ? "#03041a" : "#3b1c10"}
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: noite ? 0.42 : naParede ? 0.22 : doTeto ? 0.1 : 0.14,
              transform: naParede
                ? [{ translateX: 4 }, { translateY: 7 }]
                : [{ translateX: 2 }, { translateY: 3 }],
            },
          ]}
          contentFit="fill"
          accessible={false}
        />
        <View
          {...gesto}
          accessible
          accessibilityRole={acesa == null ? "button" : "switch"}
          accessibilityState={acesa == null ? undefined : { checked: acesa }}
          accessibilityLabel={`${item.nome}, ${NO_LUGAR[item.comodo].toLowerCase()}`}
          accessibilityHint={
            acesa == null ? "Muda o tamanho e o lugar, ou tira" : "Toque para acender ou apagar"
          }
          /* Quem não arrasta (o leitor de tela) move pelas ações. */
          accessibilityActions={[
            { name: "activate" },
            ...(movel
              ? [
                  ...(acesa == null
                    ? []
                    : [{ name: "arrumar", label: "Mudar o tamanho e o lugar" }]),
                  { name: "esquerda", label: "Mover para a esquerda" },
                  { name: "direita", label: "Mover para a direita" },
                  { name: "fundo", label: "Mover para o fundo" },
                  { name: "frente", label: "Mover para a frente" },
                ]
              : []),
          ]}
          onAccessibilityAction={(e) => {
            const passo = 0.04;
            const n = e.nativeEvent.actionName;
            const andar = (dx: number, dy: number) => mao.soltar(item.id, dx, dy, 1, 0);
            if (n === "activate" && acesa != null) aoTocarNaLuz(item.id);
            else if (n === "activate" || n === "arrumar") mao.escolher(item.id);
            else if (n === "esquerda") andar(-passo * largura, 0);
            else if (n === "direita") andar(passo * largura, 0);
            else if (n === "fundo") andar(0, -passo * altura * 0.5);
            else if (n === "frente") andar(0, passo * altura * 0.5);
          }}
          style={{ flex: 1 }}
        >
          {ehVivo(item.id) ? (
            <RaroVivo
              id={item.id}
              largura={caixa.width}
              altura={caixa.height}
              acesa={!!acesa}
              /* Com o dedo nele, ele para: só anda atrás da mão. */
              viva={viva && !arrasto}
              luz={naPele}
              arte={ARTE[item.id]}
              arteAcesa={ARTE_ACESA[item.id]}
            />
          ) : (
            <Pele arte={ARTE[item.id]} arteAcesa={ARTE_ACESA[item.id]} luz={naPele} />
          )}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * A LUZ DE UM ITEM, tirada da ficha dele (`item.luz`): o miolo aceso, o
 * clarão em volta e, para quem ilumina de verdade, a luz larga na parede e a
 * poça no chão. Tudo sai da `potencia` (a lâmpada é o 1): um item novo só
 * precisa da ficha no catálogo, e nada aqui muda.
 */
function LuzDoItem({
  item,
  parte,
  largura: L,
  altura,
}: {
  item: ItemDoQuarto;
  /**
   * `pintura`: a luz larga e a poça, que caem na parede e no chão — por BAIXO
   * dos itens (por cima, eram névoa e desbotavam o que estava perto; o item
   * recebe a luz dele mesmo, `luzQueChega`). `ar`: o brilho da lâmpada, por
   * cima de tudo.
   */
  parte: "pintura" | "ar";
  largura: number;
  altura: number;
}) {
  const luz = item.luz;
  if (!luz) return null;
  const p = luz.potencia;
  const c = caixaDoItem(item, L, altura);
  const cx = c.left + c.width * luz.de[0];
  const cy = c.top + c.height * luz.de[1];
  if (parte === "pintura")
    return (
      <>
        {/* A luz larga, na parede e no chão em volta: das luzinhas para cima,
            do tamanho de até onde ela chega nos itens (`alcanceDaLuz`). */}
        {p >= REGUA_DA_LUZ.luzinhas ? (
          <Brilho
            cx={cx}
            cy={cy + c.height * 0.3}
            raio={L * alcanceDaLuz(p)}
            tom={luz.tom}
            forca={(0.15 + 0.6 * p) * (ehDoTeto(item) ? 0.62 : 1)}
          />
        ) : null}
        {luz.chao ? (
          <Brilho
            cx={cx}
            /* A do teto cai no meio do chão, larga; a do abajur, no pé dele. */
            cy={ehDoTeto(item) ? altura * 0.7 : c.top + c.height}
            raio={L * (ehDoTeto(item) ? 0.46 : 0.3) * p}
            achatar={0.36}
            tom={luz.tom}
            forca={0.5 * p}
          />
        ) : null}
      </>
    );
  /* A do teto já brilha na arte acesa, e de frente para quem olha: com o brilho
     inteiro por cima, ela virava um clarão branco. */
  /* O raro também: a luz já está pintada nele, em vários pontos, e um clarão no
     meio apagava o que ele mostra (os quartinhos da casa de bonecas). */
  const k = ehRaro(item) ? 0.28 : ehDoTeto(item) ? 0.45 : 1;
  return (
    <>
      <Brilho
        cx={cx}
        cy={cy}
        raio={L * (0.06 + 0.18 * p)}
        tom={luz.tom}
        forca={(0.15 + 0.55 * p) * k}
      />
      <Brilho
        cx={cx}
        cy={cy}
        raio={L * (0.03 + 0.055 * p)}
        tom={clarear(luz.tom, 0.55)}
        forca={(0.3 + 0.7 * p) * k}
      />
    </>
  );
}

/** Uma luz redonda (ou achatada), somada ao quarto (`screen`). */
function Brilho({
  cx,
  cy,
  raio,
  tom,
  forca,
  achatar = 1,
}: {
  cx: number;
  cy: number;
  raio: number;
  tom: string;
  forca: number;
  achatar?: number;
}) {
  const w = raio * 2;
  const h = w * achatar;
  const id = `brilho-${tom.slice(1)}-${Math.round(raio)}-${Math.round(cy)}`;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        mixBlendMode: "screen",
      }}
    >
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={tom} stopOpacity={forca} />
            <Stop offset="0.42" stopColor={tom} stopOpacity={forca * 0.42} />
            <Stop offset="1" stopColor={tom} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * O feixe de luz da janela (o sol ou o luar): da diagonal do vidro até a
 * mancha no chão, somado ao quarto. As bordas são CINCO camadas, cada uma
 * mais estreita: a luz some aos poucos, sem a quina dura de um triângulo.
 */
function Feixe({
  id,
  largura: L,
  altura: A,
  janela,
  chao,
  tom,
  forca,
}: {
  id: string;
  largura: number;
  altura: number;
  janela: readonly (readonly [number, number])[];
  chao: readonly (readonly [number, number])[];
  tom: string;
  forca: number;
}) {
  const camadas = [0, 0.12, 0.24, 0.36, 0.48];
  const ponto = (a: readonly number[], b: readonly number[], t: number) =>
    `${(a[0]! + (b[0]! - a[0]!) * t) * L},${(a[1]! + (b[1]! - a[1]!) * t) * A}`;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { mixBlendMode: "screen" }]}>
      <Svg width={L} height={A}>
        <Defs>
          <Degrade id={`feixe-${id}`} x1="0.16" y1="0.24" x2="0.5" y2="0.62">
            <Stop offset="0" stopColor={tom} stopOpacity={forca} />
            <Stop offset="0.7" stopColor={tom} stopOpacity={forca * 0.55} />
            <Stop offset="1" stopColor={tom} stopOpacity={0} />
          </Degrade>
        </Defs>
        {camadas.map((t) => (
          <Polygon
            key={t}
            points={[
              ponto(janela[0]!, janela[1]!, t / 2),
              ponto(janela[0]!, janela[1]!, 1 - t / 2),
              ponto(chao[0]!, chao[1]!, t / 2),
              ponto(chao[0]!, chao[1]!, 1 - t / 2),
            ].join(" ")}
            fill={`url(#feixe-${id})`}
          />
        ))}
      </Svg>
    </View>
  );
}

/** O escuro dos cantos: dá fundo ao quarto, e a luz aparece contra ele. */
function Cantos({
  largura,
  altura,
  tom,
  forca,
}: {
  largura: number;
  altura: number;
  tom: string;
  forca: number;
}) {
  return (
    <Svg width={largura} height={altura} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="cantos-do-quarto" cx="46%" cy="42%" rx="74%" ry="56%">
          <Stop offset="0.5" stopColor={tom} stopOpacity={0} />
          <Stop offset="1" stopColor={tom} stopOpacity={forca} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={largura} height={altura} fill="url(#cantos-do-quarto)" />
    </Svg>
  );
}

/** As estrelinhas da parede acendem e apagam devagar, como as que brilham no escuro. */
function EstrelasQuePiscam() {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    if (reduzido) return;
    const ir = (para: number, ms: number) =>
      Animated.timing(v, {
        toValue: para,
        duration: ms,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    /* Três piscadas e descansa acesa (24/11/2026: um laço eterno numa camada
       da tela inteira redesenhava o vidro e as luzes a cada quadro). */
    const laco = Animated.sequence([
      lacoQueDescansa(Animated.sequence([ir(1, 1700), ir(0.15, 2100)]), 3),
      ir(0.7, 1400),
    ]);
    laco.start();
    return () => laco.stop();
  }, [reduzido, v]);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: v }]}>
      <Image
        source={ESTRELAS_DA_NOITE}
        allowDownscaling={false}
        style={StyleSheet.absoluteFill}
        contentFit="fill"
        accessible={false}
      />
    </Animated.View>
  );
}

/* [x, y, tamanho, atraso em ms] de cada cintila: `LUZ` (no alto do arquivo) diz onde. */
function Cintilas({
  pontos,
  noite,
  largura,
  altura,
}: {
  pontos: readonly Ponto[];
  noite?: boolean;
  largura: number;
  altura: number;
}) {
  const reduzido = useMovimentoReduzido();
  if (reduzido) return null;
  return (
    <>
      {pontos.map(([x, y, t, atraso], i) => (
        <Cintila
          key={i}
          x={x * largura}
          y={y * altura}
          tamanho={t}
          atraso={atraso}
          tom={noite ? "#ffe9a6" : "#fff6d6"}
        />
      ))}
    </>
  );
}

function Cintila({
  x,
  y,
  tamanho,
  atraso,
  tom,
}: {
  x: number;
  y: number;
  tamanho: number;
  atraso: number;
  tom: string;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    /* Algumas subidas e descansa (a régua do app: enfeite não gira para sempre). */
    const laco = lacoQueDescansa(
      Animated.sequence([
        Animated.delay(atraso),
        Animated.timing(v, {
          toValue: 1,
          duration: 4200,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]),
      3,
    );
    laco.start();
    return () => laco.stop();
  }, [atraso, v]);
  const halo = tamanho * 4;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: x - halo / 2 + tamanho / 2,
        top: y - halo / 2 + tamanho / 2,
        width: halo,
        height: halo,
        alignItems: "center",
        justifyContent: "center",
        opacity: v.interpolate({ inputRange: [0, 0.25, 0.7, 1], outputRange: [0, 0.95, 0.7, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, -22] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 5, -2] }) },
        ],
      }}
    >
      {/* O brilho em volta é um círculo claro, e não um `boxShadow` (cada
          sombra é uma passada fora da tela). */}
      <View
        style={{
          position: "absolute",
          width: halo,
          height: halo,
          borderRadius: halo,
          backgroundColor: tom,
          opacity: 0.18,
        }}
      />
      <View
        style={{ width: tamanho, height: tamanho, borderRadius: tamanho, backgroundColor: tom }}
      />
    </Animated.View>
  );
}

/* ── O alto ───────────────────────────────────────────────────────────── */

/** O título branco sobre o teto da noite. */
const SOMBRA_DO_TITULO = {
  textShadowColor: "rgba(10,8,40,0.55)",
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 8,
} as const;

/** Onde a mãozinha pousa num item posto, em pontos da pintura. */
function pousoDaMao(id: IdDoItem, q: Quartinho, L: number, A: number) {
  const item = ITEM_POR_ID[id];
  const c = caixaDoItem({ ...item, lugar: lugarNoQuarto(item, q.lugares, q.ajustes) }, L, A);
  /* Do lado do meio e mais embaixo, para o item aparecer atrás dela. */
  return { x: c.left + c.width * 0.72, y: c.top + c.height * 0.82 };
}

/**
 * A BOLHA QUE MORA NA CASA (16/12/2026): sentada no chão do cômodo (a almofada
 * do quarto, as toalhas do banho, o banquinho da cozinha), com a fala num balão
 * ao lado. À noite ela dorme, e acorda quando a mãe toca nela ou mexe na casa.
 * Tocar dá um pulinho e uma frase; com uma sugestão, o balão traz a arte do
 * item, e tocar nele o põe. Nada atrás dela: só a sombra no chão, como a dos
 * itens.
 *
 * ELA VAI E VEM (17/12/2026, o dono: "depois de uns 5 segundos ali sair"): chega
 * de baixo, fala, e sobe flutuando até sumir, como bolha de sabão. No lugar dela
 * ficam duas bolhinhas, que a chamam.
 */
const BolhaDaCasa = memo(function BolhaDaCasa({
  comodo,
  lado,
  pe,
  alto,
  borda,
  largura,
  noite,
  dormindo,
  aVista,
  chamavel,
  fala,
  sugestao,
  aoPor,
  aoTocar,
}: {
  comodo: Comodo;
  lado: LadoDaBolha;
  pe: number;
  alto: number;
  borda: number;
  largura: number;
  noite: boolean;
  dormindo: boolean;
  /** Ela está no cômodo agora (fala uns segundos, e sai). */
  aVista: boolean;
  /** Fora de cena, duas bolhinhas no lugar dela a chamam de volta. */
  chamavel: boolean;
  fala: string | null;
  sugestao: ItemDoQuarto | null;
  aoPor: (item: ItemDoQuarto) => void;
  aoTocar: () => void;
}) {
  const reduzido = useMovimentoReduzido();
  const arte = BOLHA_DA_CASA[comodo];
  const w = Math.round(alto / arte.altura);
  const fonteDaArte = dormindo ? arte.dormindo : arte.acordada;
  const caixa = { width: w, height: alto };
  /* 0: por chegar · 1: aqui · 2: foi embora, por cima. */
  const entra = useRef(new Animated.Value(aVista ? 1 : 0)).current;
  const veio = useRef(aVista);
  useEffect(() => {
    if (aVista) entra.setValue(reduzido ? 1 : 0);
    else if (!veio.current || reduzido) {
      entra.setValue(0);
      return;
    }
    veio.current = true;
    if (reduzido) return;
    const a = aVista
      ? Animated.spring(entra, { toValue: 1, speed: 9, bounciness: 9, useNativeDriver: true })
      : Animated.timing(entra, {
          toValue: 2,
          duration: 620,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        });
    a.start();
    return () => a.stop();
  }, [aVista, reduzido, entra]);
  /* Saindo, o balão ainda é o da última frase. */
  const ultima = useRef({ fala, sugestao });
  if (aVista) ultima.current = { fala, sugestao };
  const dita = ultima.current;
  const pulo = useRef(new Animated.Value(0)).current;
  const pular = () => {
    aoTocar();
    if (reduzido) return;
    pulo.setValue(0);
    Animated.timing(pulo, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };
  const daEsquerda = lado === "esquerda";
  const h = Math.round(w * 0.2);
  return (
    <>
      {chamavel ? (
        <ChamarABolha
          aVista={!aVista}
          x={daEsquerda ? borda + w / 2 : largura - borda - w / 2}
          y={pe - 26}
          noite={noite}
          aoTocar={aoTocar}
        />
      ) : null}
      <Animated.View
        pointerEvents={aVista ? "box-none" : "none"}
        accessibilityElementsHidden={!aVista}
        importantForAccessibility={aVista ? "auto" : "no-hide-descendants"}
        style={{
          position: "absolute",
          left: borda,
          right: borda,
          top: pe - alto,
          height: alto,
          flexDirection: daEsquerda ? "row" : "row-reverse",
          opacity: entra.interpolate({
            inputRange: [0, 0.6, 1, 1.35, 2],
            outputRange: [0, 1, 1, 0.9, 0],
            extrapolate: "clamp",
          }),
          transform: [
            { translateY: entra.interpolate({ inputRange: [0, 1, 2], outputRange: [20, 0, -54] }) },
          ],
        }}
      >
        <View pointerEvents="box-none" style={caixa}>
          <Svg
            pointerEvents="none"
            width={w * 1.1}
            height={h}
            style={{ position: "absolute", left: -w * 0.05, bottom: -h * 0.36 }}
          >
            <Defs>
              <RadialGradient id={`sombra-dela-${comodo}`} cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor={noite ? "#05061c" : "#4a2412"} stopOpacity={0.5} />
                <Stop offset="0.6" stopColor={noite ? "#05061c" : "#4a2412"} stopOpacity={0.22} />
                <Stop offset="1" stopColor={noite ? "#05061c" : "#4a2412"} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse
              cx={w * 0.55}
              cy={h / 2}
              rx={w * 0.55}
              ry={h / 2}
              fill={`url(#sombra-dela-${comodo})`}
            />
          </Svg>
          <Animated.View
            style={{
              transform: [
                {
                  translateY: pulo.interpolate({
                    inputRange: [0, 0.35, 1],
                    outputRange: [0, -12, 0],
                  }),
                },
              ],
            }}
          >
            <Pressable
              accessibilityRole="imagebutton"
              accessibilityLabel={dormindo ? "A Bolha, dormindo" : "A Bolha"}
              accessibilityHint="Toque para ela falar com você"
              onPress={pular}
            >
              <Image
                source={fonteDaArte}
                contentFit="contain"
                transition={reduzido ? 0 : 160}
                style={caixa}
              />
              {noite ? (
                <Image
                  source={fonteDaArte}
                  accessible={false}
                  contentFit="contain"
                  tintColor={SOMBRA_DA_NOITE}
                  style={[caixa, { position: "absolute", left: 0, top: 0, opacity: 0.2 }]}
                />
              ) : null}
            </Pressable>
          </Animated.View>
        </View>
        {dita.fala ? (
          <View
            pointerEvents="box-none"
            style={{
              flex: 1,
              maxWidth: Math.min(250, largura - w - borda * 2),
              alignItems: daEsquerda ? "flex-start" : "flex-end",
              marginHorizontal: 4,
              paddingTop: Math.round(alto * 0.12),
            }}
          >
            <FalaDaBolha fala={dita.fala} pose={null} sugestao={dita.sugestao} aoPor={aoPor} />
            {/* Da boca dela ao balão, duas bolhinhas. */}
            {[11, 6].map((d, i) => (
              <View
                key={d}
                pointerEvents="none"
                style={{
                  width: d,
                  height: d,
                  borderRadius: d,
                  marginTop: i ? 1 : 2,
                  [daEsquerda ? "marginLeft" : "marginRight"]: i ? 0 : 9,
                  backgroundColor: "rgba(232,223,253,0.95)",
                }}
              />
            ))}
          </View>
        ) : null}
      </Animated.View>
    </>
  );
});

/** As duas bolhinhas que ela deixa no chão: um toque, e ela volta com outra frase. */
function ChamarABolha({
  aVista,
  x,
  y,
  noite,
  aoTocar,
}: {
  aVista: boolean;
  x: number;
  y: number;
  noite: boolean;
  aoTocar: () => void;
}) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(aVista ? 1 : 0)).current;
  useEffect(() => {
    if (reduzido) {
      v.setValue(aVista ? 1 : 0);
      return;
    }
    const a = aVista
      ? Animated.sequence([
          Animated.delay(420),
          Animated.spring(v, { toValue: 1, speed: 10, bounciness: 12, useNativeDriver: true }),
        ])
      : Animated.timing(v, { toValue: 0, duration: 140, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [aVista, reduzido, v]);
  return (
    <Animated.View
      pointerEvents={aVista ? "auto" : "none"}
      accessibilityElementsHidden={!aVista}
      importantForAccessibility={aVista ? "auto" : "no-hide-descendants"}
      style={{
        position: "absolute",
        left: x - 26,
        top: y - 26,
        opacity: v,
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Chamar a Bolha"
        onPress={aoTocar}
        style={({ pressed }) => ({
          width: 52,
          height: 52,
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale: pressed ? 0.88 : 1 }],
        })}
      >
        <Image
          source={BOLHINHAS}
          accessible={false}
          contentFit="contain"
          style={{ width: 32, height: 32, opacity: noite ? 0.82 : 1 }}
        />
      </Pressable>
    </Animated.View>
  );
}

/** Surge e some devagar, com o último conteúdo enquanto some (a fala no alto). */
function SurgeESome({ visivel, children }: { visivel: boolean; children: ReactNode }) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(visivel ? 1 : 0)).current;
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: visivel ? 1 : 0,
      duration: reduzido ? 0 : visivel ? 200 : 360,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [visivel, reduzido, v]);
  return (
    <Animated.View
      pointerEvents={visivel ? "box-none" : "none"}
      accessibilityElementsHidden={!visivel}
      importantForAccessibility={visivel ? "auto" : "no-hide-descendants"}
      style={{
        maxWidth: "100%",
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/**
 * A Bolha falando, do tamanho da frase. Sem `pose`, quem fala é a do chão, e o
 * balão é só a frase. Com uma `sugestao`, a arte do item vem
 * do lado, e tocar na fala o põe no cômodo.
 */
function FalaDaBolha({
  fala,
  pose,
  sugestao,
  aoPor,
}: {
  fala: string;
  pose: HumorDaArte | null;
  sugestao: ItemDoQuarto | null;
  aoPor: (item: ItemDoQuarto) => void;
}) {
  const vidro = (
    <VidroLilas
      raio={26}
      estilo={{
        minHeight: LADO_DO_BOTAO,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingLeft: pose ? 5 : 15,
        paddingRight: sugestao ? 8 : pose ? 14 : 16,
        paddingVertical: pose ? 4 : 8,
      }}
    >
      {pose ? (
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          <ArteDaBolha humor={pose} tamanho={38} />
        </View>
      ) : null}
      <Text
        numberOfLines={3}
        style={{ flexShrink: 1, ...fonte.forte, fontSize: 15, lineHeight: 18, color: TINTA }}
      >
        {fala}
      </Text>
      {sugestao ? (
        <View
          style={{
            width: 40,
            height: 40,
            padding: 4,
            borderRadius: 20,
            backgroundColor: cor.branco,
          }}
        >
          <Image
            source={ARTE[sugestao.id]}
            accessible={false}
            contentFit="contain"
            style={{ flex: 1 }}
          />
        </View>
      ) : null}
    </VidroLilas>
  );
  /* Nunca mais larga que o lugar dela: no iPhone (na web, não) a frase de duas
     linhas passava por baixo do botão do presente. */
  if (!sugestao)
    return (
      <View accessibilityLiveRegion="polite" style={{ maxWidth: "100%" }}>
        {vidro}
      </View>
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${fala} ${sugestao.nome}`}
      accessibilityHint="Põe o item no cômodo"
      onPress={() => aoPor(sugestao)}
      style={({ pressed }) => ({
        maxWidth: "100%",
        transform: [{ scale: pressed ? 0.96 : 1 }],
      })}
    >
      {vidro}
    </Pressable>
  );
}

/** A página dos pacotes, com o item que ela quer completar no palco. */
const irAsSementinhas = (item?: IdDoItem) =>
  router.push({ pathname: "/sementinhas", params: item ? { item } : {} });

function Saldo({
  cantinho,
  meta,
  aoTocar,
  aoPedirMais,
}: {
  cantinho: CantinhoOk | null | "lendo";
  meta: { item: ItemDoQuarto; preco: number } | null;
  aoTocar: (id: IdDoItem) => void;
  /** Os pacotes de sementinhas (sem ele, não há venda). Com meta, quem leva lá é a folha dela. */
  aoPedirMais?: () => void;
}) {
  if (!cantinho || cantinho === "lendo") return null;
  const saldo = cantinho.balance;
  const mais = meta ? undefined : aoPedirMais;
  return (
    <Pressable
      accessible
      accessibilityRole={meta || mais ? "button" : undefined}
      accessibilityLabel={
        meta
          ? `${saldo} sementinhas. A sua meta: ${meta.item.nome}. ${fraseDaMeta(meta.preco, saldo)}`
          : `${saldo} sementinhas${mais ? ". Conseguir mais" : ""}`
      }
      disabled={!meta && !mais}
      onPress={() => {
        toque();
        if (meta) aoTocar(meta.item.id);
        else mais?.();
      }}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }] })}
    >
      <VidroLilas
        estilo={{
          minHeight: ALVO_MINIMO + 6,
          flexDirection: "row",
          alignItems: "center",
          gap: 3,
          paddingLeft: 11,
          paddingRight: meta ? 6 : mais ? 8 : 11,
        }}
      >
        <View>
          <IconeSementinha cor={corCaminho.sementinhas} tamanho={20} />
        </View>
        <Text style={{ ...fonte.forte, fontSize: 17, color: TINTA, fontVariant: ["tabular-nums"] }}>
          {emMilhares(saldo)}
        </Text>
        {/* A META (22/12/2026): o item que ela está juntando, com o anel do
            quanto já foi. Tocar abre a folha dele. */}
        {meta ? (
          <View style={{ marginLeft: 4 }}>
            <AnelDaMeta item={meta.item.id} preco={meta.preco} saldo={saldo} lado={36} />
          </View>
        ) : mais ? (
          <View
            style={{
              marginLeft: 4,
              width: 26,
              height: 26,
              borderRadius: 13,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: cor.primaria,
            }}
          >
            <Plus size={17} color={cor.branco} strokeWidth={3} />
          </View>
        ) : null}
      </VidroLilas>
    </Pressable>
  );
}

/** A parede da floresta: os vaga-lumes nela, por baixo dos itens, e o toque que os acorda. */
function ParedeDaFloresta({
  vez,
  viva,
  largura,
  altura,
  aoTocar,
}: {
  vez: number;
  viva: boolean;
  largura: number;
  altura: number;
  aoTocar: () => void;
}) {
  const c = caixaDoItem(ITEM_POR_ID["floresta-encantada"], largura, altura);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Floresta encantada, na parede"
      accessibilityHint="Toque para acordar os vaga-lumes"
      onPress={aoTocar}
      style={{ position: "absolute", ...c }}
    >
      <VagaLumesDaFloresta vez={vez} viva={viva} largura={c.width} altura={c.height} />
    </Pressable>
  );
}

/** O presente do canto (o mockup 2): o ponto vermelho quando a missão de hoje espera. */
function BotaoDaMissao({
  missao: d,
  aberta,
  aoTocar,
}: {
  missao: MissaoDoDia;
  aberta: boolean;
  aoTocar: () => void;
}) {
  if (d.estado === "nenhuma") return null;
  const espera = d.estado === "aberta";
  return (
    <View>
      <BotaoRedondo
        rotulo={
          aberta
            ? "Fechar a missão de hoje"
            : espera
              ? "Missão de hoje, esperando"
              : "Missão de hoje, cumprida"
        }
        aoTocar={aoTocar}
      >
        <Gift size={24} color={ROXO} strokeWidth={2.2} />
      </BotaoRedondo>
      {espera && !aberta ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 3,
            right: 3,
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: "#ef4444",
            borderWidth: 2,
            borderColor: cor.branco,
          }}
        />
      ) : null}
    </View>
  );
}

/**
 * O cartão da missão: o que falta e, desde 15/12/2026, o PRÊMIO à vista (a arte
 * e o nome do item que ela ganha). Se a missão é de outro cômodo, tocar no
 * cartão leva até lá.
 */
function CartaoDaMissao({
  missao: d,
  quarto,
  vitrine,
  acabouDeCumprir,
  comodo,
  aoIr,
}: {
  missao: MissaoDoDia;
  quarto: Quartinho;
  vitrine: VitrineDoQuarto;
  acabouDeCumprir: IdDaMissao | null;
  /** O cômodo na tela. */
  comodo: Comodo;
  aoIr: (c: Comodo) => void;
}) {
  if (d.estado === "nenhuma") return null;
  const missao = d.missao;
  const feita = d.estado === "cumprida-hoje";
  const total = missao.precisa.length;
  const feitos = feita ? total : d.feitos;
  const pecas = pecasDaMissao(missao, quarto, vitrine);
  const falta = pecas.filter((x) => !x.posto).map((x) => ITEM_POR_ID[x.id].nome);
  const premio = presenteDaMissao(missao);
  const onde = comodoDaMissao(missao);
  const longe = !feita && onde !== comodo;
  return (
    <Pressable
      disabled={!longe}
      onPress={() => aoIr(onde)}
      accessible
      accessibilityRole={longe ? "button" : undefined}
      accessibilityLabel={
        feita
          ? `Missão de hoje cumprida: ${missao.texto}. ${premio ? `Você ganhou: ${premio.nome}. ` : ""}Amanhã tem outra.`
          : `Sua missão de hoje: ${missao.texto}. ${feitos} de ${total}. Falta: ${falta.join(", ")}.${premio ? ` Prêmio: ${premio.nome}.` : ""}`
      }
      accessibilityHint={longe ? `Vai para ${O_COMODO[onde]}` : undefined}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}
    >
      <LinearGradient
        colors={["rgba(255,250,243,0.97)", "rgba(255,236,220,0.95)"]}
        style={{
          width: 226,
          borderRadius: 20,
          ...curva,
          padding: 12,
          gap: 8,
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: acabouDeCumprir === missao.id ? OURO : "#f0c7a6",
          boxShadow: "0px 10px 24px -10px rgba(76,29,149,0.5)",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ flex: 1, ...fonte.forte, fontSize: 13, color: cor.texto }}>
            {feita ? "Missão cumprida!" : "Sua missão de hoje"}
          </Text>
          <Text
            style={{
              ...fonte.forte,
              fontSize: 13,
              color: cor.texto,
              fontVariant: ["tabular-nums"],
            }}
          >
            {feitos} / {total}
          </Text>
        </View>
        <Text style={{ ...fonte.media, fontSize: 15, lineHeight: 19, color: cor.textoCorpo }}>
          {feita ? "Amanhã tem outra." : missao.texto}
        </Text>
        {/* O que ela pede, um por grupo, com o visto no que já está no cômodo. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {pecas.map((x) => {
            const ok = feita || x.posto;
            return (
              <View
                key={x.id}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  ...curva,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: ok ? cor.branco : "rgba(255,255,255,0.45)",
                  borderWidth: 1.5,
                  borderStyle: ok ? "solid" : "dashed",
                  borderColor: ok ? cor.sementinha : "#d9b79b",
                }}
              >
                <Image source={ARTE[x.id]} style={{ width: 30, height: 30 }} contentFit="contain" />
                {ok ? (
                  <View
                    style={{
                      position: "absolute",
                      top: -5,
                      right: -5,
                      width: 17,
                      height: 17,
                      borderRadius: 9,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: cor.sementinha,
                    }}
                  >
                    <Check size={11} color={cor.branco} strokeWidth={3.4} />
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
        {premio ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              borderRadius: 14,
              ...curva,
              backgroundColor: "rgba(207,36,104,0.07)",
              paddingVertical: 6,
              paddingHorizontal: 8,
            }}
          >
            <Image
              source={ARTE[premio.id]}
              style={{ width: 34, height: 34 }}
              contentFit="contain"
            />
            <View style={{ flex: 1 }}>
              <Text style={{ ...fonte.forte, fontSize: 13, lineHeight: 16, color: ROXO }}>
                {feita ? "Você ganhou" : "Prêmio"}
              </Text>
              <Text style={{ ...fonte.forte, fontSize: 15, lineHeight: 19, color: cor.texto }}>
                {premio.nome}
              </Text>
            </View>
            <Gift size={20} color={ROXO} strokeWidth={2.2} />
          </View>
        ) : null}
        {longe ? (
          <Text style={{ ...fonte.forte, fontSize: 15, lineHeight: 19, color: ROXO }}>
            Ir para {O_COMODO[onde]} →
          </Text>
        ) : null}
      </LinearGradient>
    </Pressable>
  );
}

/* ── A bandeja ────────────────────────────────────────────────────────── */

/** As abas de cada cômodo: as categorias dele e o ar (que é do quartinho inteiro). */
const ABAS: Record<Comodo, readonly { id: Aba; nome: string; arte: number }[]> = {
  quarto: [
    ...CATEGORIAS.quarto.map((c) => ({ id: c.id, nome: c.nome, arte: ARTE[c.icone] })),
    { id: "ar", nome: "No ar", arte: ARTE_DO_AR.bolhas },
  ],
  banho: [
    { id: "comodo", nome: "Cômodo", arte: AMOSTRA.parede.b },
    ...CATEGORIAS.banho.map((c) => ({ id: c.id, nome: c.nome, arte: ARTE[c.icone] })),
    { id: "ar", nome: "No ar", arte: ARTE_DO_AR.bolhas },
  ],
  cozinha: [
    ...CATEGORIAS.cozinha.map((c) => ({ id: c.id, nome: c.nome, arte: ARTE[c.icone] })),
    { id: "ar", nome: "No ar", arte: ARTE_DO_AR.bolhas },
  ],
};

/** O quarto e a cozinha: o cômodo na tela, e tocar no outro leva até ele. */
function SeletorDeComodo({
  ativo,
  aoEscolher,
}: {
  ativo: Comodo;
  aoEscolher: (c: Comodo) => void;
}) {
  /* Nos iPhones de 375 pontos as três palavras encostavam no "Decorar". */
  const estreita = useWindowDimensions().width < 385;
  return (
    <VidroLilas estilo={{ flexDirection: "row", padding: 4, gap: estreita ? 0 : 2 }}>
      {COMODOS.map((c) => {
        const sim = c.id === ativo;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: sim }}
            accessibilityLabel={c.nome}
            accessibilityHint={sim ? undefined : "Vai para este cômodo; dá para arrastar também"}
            onPress={() => aoEscolher(c.id)}
            style={{ minHeight: ALVO_MINIMO, justifyContent: "center" }}
          >
            <View
              style={{
                paddingHorizontal: estreita ? 8 : 11,
                minHeight: 40,
                justifyContent: "center",
                borderRadius: 999,
                /* O escolhido como na barra de abas: branco, em framboesa. */
                backgroundColor: sim ? "rgba(255,255,255,0.92)" : "transparent",
              }}
            >
              <Text style={{ ...fonte.forte, fontSize: 15, color: sim ? ROXO : TINTA }}>
                {c.nome}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </VidroLilas>
  );
}

function Abas({
  comodo,
  ativa,
  comRaros,
  aoEscolher,
}: {
  comodo: Comodo;
  ativa: Aba;
  /** Há raro para mostrar: sem as linhas no banco, a aba não existe. */
  comRaros: boolean;
  aoEscolher: (c: Aba) => void;
}) {
  /* A aba escolhida fica à vista (a de Luzes mora no fim da fileira: tocar
     numa luz do cômodo a abre, e ela não pode ficar fora da tela). */
  const rolagem = useRef<ScrollView>(null);
  const posicoes = useRef<Partial<Record<Aba, number>>>({});
  useEffect(() => {
    const x = posicoes.current[ativa];
    if (x != null) rolagem.current?.scrollTo({ x: Math.max(0, x - 40), animated: true });
  }, [ativa]);
  return (
    <ScrollView
      ref={rolagem}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6, paddingHorizontal: espaco.sm, paddingVertical: 4 }}
    >
      {ABAS[comodo].map((c) => {
        const sim = c.id === ativa;
        if (c.id === "raros" && !comRaros) return null;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: sim }}
            accessibilityLabel={c.nome}
            onLayout={(e) => {
              posicoes.current[c.id] = e.nativeEvent.layout.x;
              if (c.id === ativa && e.nativeEvent.layout.x > 200)
                rolagem.current?.scrollTo({ x: e.nativeEvent.layout.x - 40, animated: false });
            }}
            onPress={() => {
              selecao();
              aoEscolher(c.id);
            }}
          >
            <LinearGradient
              colors={
                sim
                  ? [cor.primaria, cor.primaria]
                  : c.id === "raros"
                    ? ["#fffaf0", "#ffe9bd"]
                    : ["rgba(255,255,255,0.86)", "rgba(255,255,255,0.6)"]
              }
              style={{
                minWidth: 74,
                minHeight: 52,
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                paddingHorizontal: 8,
                borderRadius: 18,
                ...curva,
              }}
            >
              <Image source={c.arte} style={{ width: 24, height: 24 }} contentFit="contain" />
              <Text style={{ ...fonte.forte, fontSize: 13, color: sim ? cor.branco : TINTA }}>
                {c.nome}
              </Text>
            </LinearGradient>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Bandeja({
  comodo,
  categoria,
  quarto,
  vitrine,
  lendo,
  aoTocar,
  aoTocarNoAr,
  aoEscolherAcabamento,
  aoVoltarAsEmbutidas,
}: {
  comodo: Comodo;
  categoria: Aba;
  quarto: Quartinho;
  vitrine: VitrineDoQuarto;
  lendo: boolean;
  aoTocar: (item: ItemDoQuarto, s: Situacao) => void;
  aoTocarNoAr: (a: IdDoAr, s: Situacao) => void;
  aoEscolherAcabamento: (a: Acabamento, opcao: OpcaoDeAcabamento) => void;
  /** Na aba "Teto": tira a luminária e devolve as luzes da pintura. */
  aoVoltarAsEmbutidas: () => void;
}) {
  /* A aba "Cômodo" do banho: a parede, o chão e a janela, dois de cada. */
  if (categoria === "comodo")
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: espaco.sm,
          paddingHorizontal: espaco.sm,
          paddingVertical: 10,
        }}
      >
        {ACABAMENTOS.flatMap((a) =>
          (["a", "b"] as const).map((opcao) => (
            <CartaoDoItem
              key={`${a.id}-${opcao}`}
              nome={`${a.nome}: ${a.opcoes[opcao]}`}
              arte={AMOSTRA[a.id][opcao]}
              daLojinha={false}
              noLugar={a.nome}
              escolha={a.opcoes[opcao]}
              situacao={{ tipo: "livre" }}
              posto={acabamentoDe(quarto, a.id) === opcao}
              aoTocar={() => aoEscolherAcabamento(a.id, opcao)}
            />
          )),
        )}
      </ScrollView>
    );
  if (categoria === "ar")
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: espaco.sm,
          paddingHorizontal: espaco.sm,
          paddingVertical: 10,
        }}
      >
        {ARES.filter((a) => {
          /* Presente da Bolha, ou o da lojinha que ela tem ou que se vende. */
          const l = AR_DO_QUARTO[a].lojinha;
          return !l || vitrine.posse?.has(l) || vendeAlgumDia(l, vitrine.porFase);
        }).map((a) => {
          const s = situacaoDoAr(a, vitrine);
          const daLojinha = !!AR_DO_QUARTO[a].lojinha;
          return (
            <CartaoDoItem
              key={a}
              nome={AR_DO_QUARTO[a].nome}
              arte={ARTE_DO_AR[a]}
              daLojinha={daLojinha}
              noLugar="No ar"
              situacao={lendo && daLojinha ? null : s}
              posto={quarto.ar === a}
              aoTocar={() => aoTocarNoAr(a, s)}
            />
          );
        })}
      </ScrollView>
    );
  const itens =
    categoria === "raros"
      ? rarosAVista(comodo, vitrine)
      : itensDoComodo(comodo).filter((i) => i.categoria === categoria);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      /* A folga em volta é para o brilho dourado do escolhido não ser cortado. */
      contentContainerStyle={{ gap: espaco.sm, paddingHorizontal: espaco.sm, paddingVertical: 10 }}
    >
      {categoria === "teto" ? (
        <CartaoDoItem
          nome="Luzes embutidas"
          arte={ARTE_DAS_EMBUTIDAS}
          daLojinha={false}
          noLugar={NO_LUGAR[comodo]}
          escolha="Embutidas"
          situacao={{ tipo: "livre" }}
          posto={!luminariaDoTeto(quarto.postos, comodo)}
          aoTocar={aoVoltarAsEmbutidas}
        />
      ) : null}
      {itens.map((item) => {
        const s = situacaoDoItem(item, quarto, vitrine);
        return (
          <CartaoDoItem
            key={item.id}
            nome={item.nome}
            arte={(ehRaro(item) ? ARTE_ACESA[item.id] : undefined) ?? ARTE[item.id]}
            raridade={RARO_POR_ID[item.id]?.raridade}
            daLojinha={!!item.lojinha}
            noLugar={NO_LUGAR[comodo]}
            situacao={lendo && item.lojinha ? null : s}
            posto={quarto.postos.includes(item.id)}
            aoTocar={() => aoTocar(item, s)}
          />
        );
      })}
    </ScrollView>
  );
}

function CartaoDoItem({
  nome,
  arte,
  daLojinha,
  noLugar,
  situacao: s,
  posto,
  aoTocar,
  escolha,
  raridade,
}: {
  nome: string;
  arte: number;
  /**
   * Uma ESCOLHA da aba "Cômodo" (o chão, a parede, a janela): o cartão diz o
   * nome dela sempre, e não "Grátis", e tocar escolhe (não tira).
   */
  escolha?: string;
  /** Um raro: a etiqueta, o fundo da cor dela, e a arte inteira mesmo antes de ser dela. */
  raridade?: Raridade;
  /** É da lojinha (o que ela tem diz "Seu"; o presente, "Grátis"). */
  daLojinha: boolean;
  /** O que o cartão diz quando está em uso ("No quarto", "No ar"). */
  noLugar: string;
  /** `null`: ainda lendo a posse na lojinha. */
  situacao: Situacao | null;
  posto: boolean;
  aoTocar: () => void;
}) {
  const r = raridade ? RARIDADES_DA_CASA[raridade] : null;
  const fechado = s?.tipo === "comprar" || s?.tipo === "missao" || s?.tipo === "em-breve";
  const rotulo =
    escolha != null
      ? escolha
      : s === null
        ? ""
        : s.tipo === "comprar"
          ? emMilhares(s.preco)
          : s.tipo === "em-breve"
            ? "Em breve"
            : s.tipo === "missao"
              ? "Missão"
              : posto
                ? noLugar
                : daLojinha
                  ? "Seu"
                  : "Grátis";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: posto, disabled: s === null }}
      accessibilityLabel={
        s?.tipo === "comprar"
          ? `${nome}${r ? `, ${r.nome.toLowerCase()}` : ""}, ${s.preco} sementinhas. Toque para comprar`
          : s?.tipo === "em-breve"
            ? `${nome}, ${s.quando.toLowerCase()} na lojinha`
            : s?.tipo === "missao"
              ? `${nome}, prêmio da missão ${s.missao.texto}`
              : escolha != null
                ? `${nome}${posto ? ", escolhido" : ". Toque para escolher"}`
                : `${nome}${posto ? `, ${noLugar.toLowerCase()}. Toque para tirar` : ". Toque para pôr"}`
      }
      disabled={s === null}
      onPress={aoTocar}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
    >
      <LinearGradient
        colors={posto ? ["#fffdf6", "#fff1d6"] : r ? [...r.fundo] : ["#ffffff", "#f8f5fd"]}
        style={{
          width: r ? 104 : 86,
          height: 96,
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          borderRadius: 20,
          ...curva,
          borderWidth: posto ? 2 : 1,
          borderColor: posto ? OURO : (r?.borda ?? "rgba(255,255,255,0.95)"),
          boxShadow: posto
            ? "0px 4px 12px -4px rgba(245,196,81,0.8)"
            : "0px 5px 10px -6px rgba(35,25,66,0.3)",
        }}
      >
        <Image
          source={arte}
          style={
            r
              ? { width: 84, height: 58, marginTop: 6 }
              : { width: 60, height: 54, opacity: fechado ? 0.55 : 1 }
          }
          contentFit="contain"
          accessible={false}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 3, minHeight: 18 }}>
          {s?.tipo === "comprar" ? (
            <IconeSementinha cor={corCaminho.sementinhas} tamanho={16} />
          ) : null}
          {s?.tipo === "missao" || s?.tipo === "em-breve" ? (
            <Lock size={13} color={cor.textoApagado} strokeWidth={2.4} />
          ) : null}
          <Text
            style={{
              ...fonte.forte,
              fontSize: 13,
              color: posto ? "#8a4f00" : fechado && !r ? cor.textoApagado : TINTA,
            }}
          >
            {rotulo}
          </Text>
        </View>
      </LinearGradient>
      {raridade ? (
        <View pointerEvents="none" style={{ position: "absolute", top: -9, left: 8 }}>
          <EtiquetaDaRaridade raridade={raridade} />
        </View>
      ) : null}
      {posto ? (
        <View
          style={{
            position: "absolute",
            top: -5,
            right: -5,
            width: 24,
            height: 24,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: OURO,
            borderWidth: 2,
            borderColor: cor.branco,
            boxShadow: "0px 2px 6px rgba(180,120,20,0.5)",
          }}
        >
          <Check size={14} color={TINTA} strokeWidth={3.2} />
        </View>
      ) : null}
    </Pressable>
  );
}
