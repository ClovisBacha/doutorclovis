import { Image } from "expo-image";
import { memo, useEffect, useRef, type ReactNode } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { rajada, useMovimentoReduzido, vaivemQueDescansa } from "~/componentes/movimento";
import type { IdDoItem } from "~/lib/quartinho/quarto";
import { Pele, type LuzNaPele } from "./pele";

/**
 * OS RAROS, VIVOS (22/12/2026, o dono: "esses itens têm que ser muito bons, tem
 * que ser especialmente vale a pena na pessoa comprar"). Cada um faz uma coisa:
 * a roda gira, o trem atravessa a vila, a pipoca pula, o disco roda.
 *
 * As peças que se mexem foram recortadas da própria arte
 * (`scripts/preparar-raros.mjs`), e as medidas daqui são frações da caixa do
 * item. Tudo anda no fio nativo, com UM valor por item sempre que dá, em
 * RAJADAS com descanso (a regra de 24/11: enfeite nenhum roda sem parar), só no
 * cômodo da tela, e nada com "reduzir movimento": aí fica a arte parada.
 */

const PECA = {
  rotulo: require("../../../assets/quartinho/raros/rotulo.webp"),
  rotuloAceso: require("../../../assets/quartinho/raros/rotulo-aceso.webp"),
  nota: require("../../../assets/quartinho/raros/nota.webp"),
  notaDois: require("../../../assets/quartinho/ar/soltas/notas-2.webp"),
  luaSuporte: require("../../../assets/quartinho/raros/lua-suporte.webp"),
  luaBalanco: require("../../../assets/quartinho/raros/lua-balanco.webp"),
  luaBalancoAceso: require("../../../assets/quartinho/raros/lua-balanco-aceso.webp"),
  aquario: require("../../../assets/quartinho/raros/aquario.webp"),
  aquarioAceso: require("../../../assets/quartinho/raros/aquario-aceso.webp"),
  peixes: [
    require("../../../assets/quartinho/raros/peixe-1.webp"),
    require("../../../assets/quartinho/raros/peixe-2.webp"),
    require("../../../assets/quartinho/raros/peixe-3.webp"),
  ],
  milhos: [
    require("../../../assets/quartinho/raros/milho-1.webp"),
    require("../../../assets/quartinho/raros/milho-2.webp"),
    require("../../../assets/quartinho/raros/milho-3.webp"),
  ],
  roda: require("../../../assets/quartinho/raros/roda.webp"),
  rodaAcesa: require("../../../assets/quartinho/raros/roda-acesa.webp"),
  gondola: require("../../../assets/quartinho/raros/gondola.webp"),
  peDaRoda: require("../../../assets/quartinho/raros/pe-da-roda.webp"),
  vila: require("../../../assets/quartinho/raros/vila.webp"),
  vilaAcesa: require("../../../assets/quartinho/raros/vila-acesa.webp"),
  morros: require("../../../assets/quartinho/raros/morros.webp"),
  morrosAcesos: require("../../../assets/quartinho/raros/morros-acesos.webp"),
  trem: require("../../../assets/quartinho/raros/trem.webp"),
  fumaca: require("../../../assets/quartinho/raros/fumaca.webp"),
  bolhinha: require("../../../assets/quartinho/ar/soltas/bolhas-1.webp"),
  vagaLume: require("../../../assets/quartinho/ar/soltas/vaga-lumes-1.webp"),
} as const;

/**
 * A sombra projetada de quem tem peças que andam é a da parte PARADA: com a
 * arte inteira, a cabine girava e a sombra dela ficava para trás.
 */
export const SOMBRA_DO_RARO: Partial<Record<IdDoItem, number>> = {
  "roda-gigante": PECA.peDaRoda,
  "balanco-da-lua": PECA.luaSuporte,
  trenzinho: PECA.vila,
};

type Parte = {
  largura: number;
  altura: number;
  /** A luz dele está acesa. */
  acesa: boolean;
  /** Pode se mexer: o cômodo na tela, sem "reduzir movimento", e ninguém o segurando. */
  viva: boolean;
  luz: LuzNaPele;
  arte: number;
  arteAcesa?: number;
};

/* ── As ferramentas ───────────────────────────────────────────────────── */

/** Um relógio de 0 a 1, em rajadas, enquanto `ligado`; parado, volta ao repouso (0). */
function useRelogio(ligado: boolean, ms: number, voltas: number, descansoMs: number) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!ligado) return;
    t.setValue(0);
    const a = rajada(
      Animated.timing(t, {
        toValue: 1,
        duration: ms,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      voltas,
      descansoMs,
    );
    a.start();
    return () => {
      a.stop();
      t.setValue(0);
    };
  }, [ligado, ms, voltas, descansoMs, t]);
  return t;
}

/**
 * O valor de uma coisa que só acontece entre `a` e `b` do relógio, com os
 * pontos espalhados por igual; fora da janela, fica no primeiro e no último.
 */
const naJanela = (t: Animated.Value, a: number, b: number, pontos: readonly number[]) =>
  t.interpolate({
    inputRange: pontos.map((_, i) => a + ((b - a) * i) / (pontos.length - 1)),
    outputRange: [...pontos],
    extrapolate: "clamp",
  });

/** Uma figurinha que nasce, anda e some: a nota, a bolhinha, a fumaça, a estrela. */
type Grao = {
  arte: number | "estrela";
  /** De onde sai, em frações da caixa do item. */
  x: number;
  y: number;
  /** Quanto anda até sumir, em frações da largura dele (para cima é negativo). */
  dx: number;
  dy: number;
  /** O tamanho, em frações da largura. */
  tam: number;
  /** A altura sobre a largura da figura. */
  prop?: number;
  /** A janela no relógio (0 a 1). */
  de: number;
  ate: number;
  /** O giro até o fim, em graus. */
  giro?: number;
  /** De quanto a quanto cresce. */
  cresce?: readonly [number, number];
  /** A opacidade no auge. */
  forca?: number;
};

function Graos({
  t,
  graos,
  largura: w,
  altura: h,
}: {
  t: Animated.Value;
  graos: readonly Grao[];
  largura: number;
  altura: number;
}) {
  return (
    <>
      {graos.map((g, i) => {
        const lado = w * g.tam;
        const [c0, c1] = g.cresce ?? [0.6, 1];
        const f = g.forca ?? 1;
        const m = (g.de + g.ate) / 2;
        const cs = c0 + (c1 - c0) * 0.7;
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: g.x * w - lado / 2,
              top: g.y * h - (lado * (g.prop ?? 1)) / 2,
              width: lado,
              height: lado * (g.prop ?? 1),
              opacity: naJanela(t, g.de, g.ate, [0, f, f, f * 0.7, 0]),
              transform: [
                { translateX: naJanela(t, g.de, g.ate, [0, g.dx * w * 0.7, g.dx * w]) },
                { translateY: naJanela(t, g.de, g.ate, [0, g.dy * w]) },
                {
                  rotate: t.interpolate({
                    inputRange: [g.de, g.ate],
                    outputRange: ["0deg", `${g.giro ?? 0}deg`],
                    extrapolate: "clamp",
                  }),
                },
                {
                  scale: t.interpolate({
                    inputRange: [g.de, m, g.ate],
                    outputRange: [c0, cs, c1],
                    extrapolate: "clamp",
                  }),
                },
              ],
            }}
          >
            {g.arte === "estrela" ? (
              <Estrelinha lado={lado} />
            ) : (
              <Image source={g.arte} style={{ flex: 1 }} contentFit="contain" accessible={false} />
            )}
          </Animated.View>
        );
      })}
    </>
  );
}

/** A estrelinha dourada do dossel, com o halo dela. */
function Estrelinha({ lado }: { lado: number }) {
  return (
    <Svg width={lado} height={lado} viewBox="0 0 24 24">
      <Path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="#ffe9a8" />
      <Path
        d="M12 4.5 L13.3 10.7 L19.5 12 L13.3 13.3 L12 19.5 L10.7 13.3 L4.5 12 L10.7 10.7 Z"
        fill="#fffdf2"
      />
    </Svg>
  );
}

/** Uma peça posta numa caixa em frações do item. */
const caixa = (w: number, h: number, x: number, y: number, larg: number, prop: number) => ({
  position: "absolute" as const,
  left: x * w - (larg * w) / 2,
  top: y * h - (larg * w * prop) / 2,
  width: larg * w,
  height: larg * w * prop,
});

/* ── A roda-gigante ───────────────────────────────────────────────────── */

const RODA = {
  eixo: [0.50015, 0.37145],
  /** Do eixo à bolinha onde a cabine pende, em larguras. */
  raio: 0.42018,
  lado: 0.874,
  cabine: 0.15279,
  propDaCabine: 300 / 230,
  /** O gancho da cabine, em frações da altura dela. */
  gancho: 0.045,
  /** Uma saída, o giro e a parada: três voltas. */
  voltas: 3,
  ms: 48000,
} as const;
const CABINES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

function RodaGigante({ largura: w, altura: h, viva, acesa, luz }: Parte) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!viva || !acesa) return;
    v.setValue(0);
    /* Sai devagar, gira e para devagar, como as de verdade. */
    const a = rajada(
      Animated.timing(v, {
        toValue: 1,
        duration: RODA.ms,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      1,
      9000,
    );
    a.start();
    return () => {
      a.stop();
      v.setValue(0);
    };
  }, [viva, acesa, v]);
  const ida = v.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${360 * RODA.voltas}deg`],
  });
  const volta = v.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${-360 * RODA.voltas}deg`],
  });
  const lado = RODA.lado * w;
  const cabineL = RODA.cabine * w;
  const cabineA = cabineL * RODA.propDaCabine;
  return (
    <>
      <Animated.View
        style={{
          position: "absolute",
          left: RODA.eixo[0] * w - lado / 2,
          top: RODA.eixo[1] * h - lado / 2,
          width: lado,
          height: lado,
          transform: [{ rotate: ida }],
        }}
      >
        <Pele arte={PECA.roda} arteAcesa={PECA.rodaAcesa} luz={luz} />
        {CABINES.map((graus) => {
          const r = (graus * Math.PI) / 180;
          return (
            /* Cada cabine pende do gancho e gira ao contrário da roda: fica em pé. */
            <Animated.View
              key={graus}
              style={{
                position: "absolute",
                left: lado / 2 + Math.sin(r) * RODA.raio * w - cabineL / 2,
                top: lado / 2 - Math.cos(r) * RODA.raio * w - cabineA * RODA.gancho,
                width: cabineL,
                height: cabineA,
                transformOrigin: `50% ${RODA.gancho * 100}%`,
                transform: [{ rotate: volta }],
              }}
            >
              <Pele arte={PECA.gondola} luz={luz} simples />
            </Animated.View>
          );
        })}
      </Animated.View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Pele arte={PECA.peDaRoda} luz={luz} />
      </View>
    </>
  );
}

/* ── O trenzinho da vila ──────────────────────────────────────────────── */

const TREM = {
  largura: 0.31,
  prop: 211 / 640,
  /** O pé do trem nos trilhos. */
  base: 0.667,
  /** A janela por onde ele se vê, em frações da caixa. */
  vista: [0.035, 0.2, 0.965, 0.7],
  /** A chaminé, em frações da caixa do trem. */
  chamine: [0.86, 0.02],
} as const;

function Trenzinho({ largura: w, altura: h, viva, acesa, luz }: Parte) {
  /* Uma travessia e a pausa atrás do morro; seis, e o descanso. No repouso (0),
     ele está parado na estação, no meio da vila. */
  const t = useRelogio(viva && acesa, 11500, 6, 8000);
  const [x0, y0, x1, y1] = TREM.vista;
  const lt = TREM.largura * w;
  const at = lt * TREM.prop;
  const fora = 0.62 * w;
  const anda = t.interpolate({
    inputRange: [0, 0.4, 0.45, 0.4501, 0.55, 1],
    outputRange: [0, fora, fora, -fora, -fora, 0],
  });
  const afunda = t.interpolate({
    inputRange: [0, 0.2, 0.4, 0.4501, 0.75, 1],
    outputRange: [0, 0, h * 0.03, h * 0.03, 0, 0],
  });
  const fumacas: Grao[] = [0.02, 0.1, 0.18, 0.62, 0.72, 0.82, 0.92].map((de, i) => ({
    arte: PECA.fumaca,
    x: TREM.chamine[0],
    y: TREM.chamine[1],
    /* Ela fica para trás: o trem anda, a fumaça não. */
    dx: -0.5 - (i % 2) * 0.12,
    dy: -0.42 - (i % 3) * 0.06,
    tam: 0.3,
    prop: 162 / 190,
    de,
    ate: Math.min(1, de + 0.14),
    cresce: [0.35, 1.1],
    forca: 0.9,
  }));
  return (
    <>
      <Pele arte={PECA.vila} arteAcesa={PECA.vilaAcesa} luz={luz} />
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: x0 * w,
          top: y0 * h,
          width: (x1 - x0) * w,
          height: (y1 - y0) * h,
          overflow: "hidden",
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            left: 0.5 * w - lt / 2 - x0 * w,
            top: TREM.base * h - at - y0 * h,
            width: lt,
            height: at,
            transform: [{ translateX: anda }, { translateY: afunda }],
          }}
        >
          <Graos t={t} graos={fumacas} largura={lt} altura={at} />
          <Pele arte={PECA.trem} luz={luz} simples />
        </Animated.View>
      </View>
      {/* Os morros da frente: é atrás deles que ele some. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Pele arte={PECA.morros} arteAcesa={PECA.morrosAcesos} luz={luz} />
      </View>
    </>
  );
}

/* ── O aquário ────────────────────────────────────────────────────────── */

/** Cada peixe: onde está parado, até onde nada para cada lado, o tamanho e o passo. */
const PEIXES = [
  { x: 0.33, y: 0.25, larg: 0.17, prop: 143 / 190, vira: false, de: 0.13, ate: 0.8, ms: 15000 },
  { x: 0.62, y: 0.32, larg: 0.14, prop: 147 / 190, vira: true, de: 0.12, ate: 0.7, ms: 12000 },
  { x: 0.44, y: 0.43, larg: 0.12, prop: 140 / 190, vira: false, de: 0.24, ate: 0.68, ms: 9500 },
] as const;

function Peixe({
  i,
  largura: w,
  altura: h,
  viva,
  luz,
}: {
  i: 0 | 1 | 2;
  largura: number;
  altura: number;
  viva: boolean;
  luz: LuzNaPele;
}) {
  const p = PEIXES[i];
  const t = useRelogio(viva, p.ms, 5, 4000 + i * 900);
  /* Vai até um lado, vira, atravessa, vira e volta: o tempo segue a distância,
     para a velocidade ser uma só. */
  const frente = p.vira ? p.de : p.ate;
  const costas = p.vira ? p.ate : p.de;
  const giro = 0.03;
  const total = 2 * Math.abs(p.ate - p.de);
  const util = 1 - 2 * giro;
  const a = (Math.abs(frente - p.x) / total) * util;
  const b = a + giro + util / 2;
  const anda = t.interpolate({
    inputRange: [0, a, a + giro, b, b + giro, 1],
    outputRange: [0, frente - p.x, frente - p.x, costas - p.x, costas - p.x, 0].map((d) => d * w),
  });
  const lado = p.vira ? -1 : 1;
  const olha = t.interpolate({
    inputRange: [0, a, a + giro, b, b + giro, 1],
    outputRange: [lado, lado, -lado, -lado, lado, lado],
  });
  const boia = h * 0.012;
  const sobe = t.interpolate({
    inputRange: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1],
    outputRange: [0, -boia, 0, boia, 0, -boia, 0, boia, 0],
  });
  return (
    <Animated.View
      style={{
        ...caixa(w, h, p.x, p.y, p.larg, p.prop),
        transform: [{ translateX: anda }, { translateY: sobe }, { scaleX: olha }],
      }}
    >
      <Pele arte={PECA.peixes[i]!} luz={luz} simples />
    </Animated.View>
  );
}

const BOLHINHAS_DO_AQUARIO: readonly Grao[] = [0, 0.16, 0.3, 0.52, 0.68].map((de, i) => ({
  arte: PECA.bolhinha,
  x: [0.22, 0.25, 0.2, 0.6, 0.57][i]!,
  y: 0.5,
  dx: i % 2 ? 0.02 : -0.02,
  dy: -0.42,
  tam: [0.035, 0.026, 0.03, 0.028, 0.036][i]!,
  de,
  ate: de + 0.3,
}));

function Aquario({ largura: w, altura: h, viva, luz }: Parte) {
  const t = useRelogio(viva, 9000, 6, 6000);
  return (
    <Pele arte={PECA.aquario} arteAcesa={PECA.aquarioAceso} luz={luz}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Peixe i={1} largura={w} altura={h} viva={viva} luz={SEM_NOITE(luz)} />
        <Peixe i={2} largura={w} altura={h} viva={viva} luz={SEM_NOITE(luz)} />
        <Peixe i={0} largura={w} altura={h} viva={viva} luz={SEM_NOITE(luz)} />
        <Graos t={t} graos={BOLHINHAS_DO_AQUARIO} largura={w} altura={h} />
      </View>
    </Pele>
  );
}

/** Dentro da pele do item: quem escurece é ele, e a peça não escurece duas vezes. */
const SEM_NOITE = (luz: LuzNaPele): LuzNaPele => ({ ...luz, escuro: 0, jaClareou: false });

/* ── O carrinho de pipoca ─────────────────────────────────────────────── */

const VIDRO_DA_PIPOCA = [0.14, 0.285, 0.735, 0.585] as const;
/** Cada pipoca: de onde pula, para onde, a altura do pulo e a hora. */
const PIPOCAS = [
  { x: 0.24, dx: 0.07, alto: 0.16, de: 0, tam: 0.075, i: 0, giro: 220 },
  { x: 0.55, dx: -0.06, alto: 0.12, de: 0.14, tam: 0.065, i: 1, giro: -180 },
  { x: 0.4, dx: 0.08, alto: 0.19, de: 0.27, tam: 0.07, i: 2, giro: 260 },
  { x: 0.64, dx: -0.05, alto: 0.17, de: 0.42, tam: 0.07, i: 0, giro: -240 },
  { x: 0.3, dx: 0.05, alto: 0.1, de: 0.56, tam: 0.06, i: 1, giro: 160 },
  { x: 0.48, dx: -0.08, alto: 0.15, de: 0.68, tam: 0.07, i: 2, giro: -200 },
] as const;
const PROP_DO_MILHO = [177 / 190, 161 / 190, 178 / 190] as const;

function CarrinhoDePipoca({ largura: w, altura: h, viva, acesa, luz, arte, arteAcesa }: Parte) {
  const t = useRelogio(viva && acesa, 2800, 7, 5000);
  const [x0, y0, x1, y1] = VIDRO_DA_PIPOCA;
  return (
    <Pele arte={arte} arteAcesa={arteAcesa} luz={luz}>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: x0 * w,
          top: y0 * h,
          width: (x1 - x0) * w,
          height: (y1 - y0) * h,
          overflow: "hidden",
        }}
      >
        {PIPOCAS.map((p, k) => {
          const ate = p.de + 0.3;
          return (
            <Animated.View
              key={k}
              style={{
                ...caixa(w, h, p.x, 0.505, p.tam, PROP_DO_MILHO[p.i]),
                marginLeft: -x0 * w,
                marginTop: -y0 * h,
                opacity: naJanela(t, p.de, ate, [0, 1, 1, 1, 1, 1, 0]),
                transform: [
                  { translateX: naJanela(t, p.de, ate, [0, p.dx * w]) },
                  {
                    /* A parábola do pulo, em cinco pontos. */
                    translateY: naJanela(
                      t,
                      p.de,
                      ate,
                      [0, 0.56, 0.89, 1, 0.89, 0.56, 0].map((k) => -k * p.alto * h),
                    ),
                  },
                  {
                    rotate: t.interpolate({
                      inputRange: [p.de, ate],
                      outputRange: ["0deg", `${p.giro}deg`],
                      extrapolate: "clamp",
                    }),
                  },
                ],
              }}
            >
              <Image
                source={PECA.milhos[p.i]}
                style={{ flex: 1 }}
                contentFit="fill"
                accessible={false}
              />
            </Animated.View>
          );
        })}
      </View>
    </Pele>
  );
}

/* ── A vitrola ────────────────────────────────────────────────────────── */

const ROTULO = { x: 0.4955, y: 0.6105, lado: 0.225 } as const;
const NOTAS: readonly Grao[] = [
  { arte: PECA.nota, x: 0.42, y: 0.12, dx: -0.42, dy: -0.75, tam: 0.24, prop: 167 / 190 },
  { arte: PECA.notaDois, x: 0.58, y: 0.11, dx: 0.4, dy: -0.85, tam: 0.22 },
  { arte: PECA.nota, x: 0.52, y: 0.1, dx: 0.14, dy: -0.95, tam: 0.2, prop: 167 / 190 },
  { arte: PECA.notaDois, x: 0.46, y: 0.11, dx: -0.22, dy: -0.9, tam: 0.2 },
].map((g, i) => ({
  ...g,
  de: i * 0.22,
  ate: i * 0.22 + 0.34,
  giro: i % 2 ? 18 : -18,
}));

/** O disco gira e as notas sobem enquanto ela toca: aqui o laço é a função, e ela para sozinha. */
function Vitrola({ largura: w, altura: h, viva, acesa, luz, arte, arteAcesa }: Parte) {
  const gira = useRelogio(viva && acesa, 3600, 40, 0);
  const t = useRelogio(viva && acesa, 6400, 40, 0);
  const lado = ROTULO.lado * w;
  return (
    <>
      <Pele arte={arte} arteAcesa={arteAcesa} luz={luz}>
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: ROTULO.x * w - lado / 2,
            top: ROTULO.y * h - lado / 2,
            width: lado,
            height: lado,
            transform: [
              {
                rotate: gira.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }),
              },
            ],
          }}
        >
          <Pele arte={PECA.rotulo} arteAcesa={PECA.rotuloAceso} luz={SEM_NOITE(luz)} />
        </Animated.View>
      </Pele>
      <Graos t={t} graos={NOTAS} largura={w} altura={h} />
    </>
  );
}

/* ── O balanço da lua ─────────────────────────────────────────────────── */

const PINO_DA_LUA = [0.4975, 0.06] as const;

function BalancoDaLua({ viva, luz }: Parte) {
  const v = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    if (!viva) return;
    const a = vaivemQueDescansa(v, 4600, 7);
    a.start();
    return () => {
      a.stop();
      v.setValue(0.5);
    };
  }, [viva, v]);
  return (
    <>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transformOrigin: `${PINO_DA_LUA[0] * 100}% ${PINO_DA_LUA[1] * 100}%`,
            transform: [
              { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["-3.6deg", "3.6deg"] }) },
            ],
          },
        ]}
      >
        <Pele arte={PECA.luaBalanco} arteAcesa={PECA.luaBalancoAceso} luz={luz} />
      </Animated.View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Pele arte={PECA.luaSuporte} luz={luz} />
      </View>
    </>
  );
}

/* ── A cabaninha ──────────────────────────────────────────────────────── */

/** As lâmpadas do varalzinho, da esquerda para a direita. */
const LAMPADAS = [
  [0.22, 0.57],
  [0.26, 0.52],
  [0.3, 0.47],
  [0.35, 0.44],
  [0.4, 0.4],
  [0.45, 0.37],
  [0.495, 0.34],
  [0.54, 0.37],
  [0.595, 0.4],
  [0.64, 0.44],
  [0.69, 0.47],
  [0.73, 0.52],
  [0.77, 0.57],
] as const;

function Cabaninha({ largura: w, altura: h, viva, acesa, luz, arte, arteAcesa }: Parte) {
  const t = useRelogio(viva && acesa, 3200, 6, 5000);
  const lado = w * 0.085;
  return (
    <Pele arte={arte} arteAcesa={arteAcesa} luz={luz}>
      {LAMPADAS.map(([x, y], i) => {
        const de = (i / LAMPADAS.length) * 0.72;
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: x * w - lado / 2,
              top: y * h - lado / 2,
              width: lado,
              height: lado,
              opacity: naJanela(t, de, de + 0.26, [0, 1, 0]),
              transform: [{ scale: naJanela(t, de, de + 0.26, [0.5, 1.15, 0.5]) }],
            }}
          >
            <Estrelinha lado={lado} />
          </Animated.View>
        );
      })}
    </Pele>
  );
}

/* ── A casa de bonecas ────────────────────────────────────────────────── */

/** Os quartinhos [x0, y0, x1, y1], na ordem em que acendem: de baixo para cima. */
const QUARTINHOS = [
  [0.08, 0.7, 0.49, 0.945],
  [0.51, 0.7, 0.92, 0.945],
  [0.51, 0.455, 0.92, 0.69],
  [0.08, 0.455, 0.49, 0.69],
  [0.08, 0.205, 0.49, 0.44],
  [0.51, 0.205, 0.92, 0.44],
] as const;

function CasaDeBonecas({ largura: w, altura: h, viva, acesa, luz, arte, arteAcesa }: Parte) {
  /* 0: apagada; 1: acesa inteira. Acende em fila; apaga de uma vez. */
  const v = useRef(new Animated.Value(acesa ? 1 : 0)).current;
  const antes = useRef(acesa);
  useEffect(() => {
    if (antes.current === acesa) return;
    antes.current = acesa;
    if (!viva) {
      v.setValue(acesa ? 1 : 0);
      return;
    }
    const a = Animated.timing(v, {
      toValue: acesa ? 1 : 0,
      duration: acesa ? 2400 : 320,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [acesa, viva, v]);
  const n = QUARTINHOS.length + 1;
  return (
    <Pele
      arte={arte}
      luz={luz}
      acesaPorPartes={
        <>
          {QUARTINHOS.map(([x0, y0, x1, y1], i) => (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: x0 * w,
                top: y0 * h,
                width: (x1 - x0) * w,
                height: (y1 - y0) * h,
                overflow: "hidden",
                opacity: naJanela(v, i / n, (i + 0.6) / n, [0, 1]),
              }}
            >
              <Image
                source={arteAcesa}
                style={{ position: "absolute", left: -x0 * w, top: -y0 * h, width: w, height: h }}
                contentFit="fill"
                accessible={false}
              />
            </Animated.View>
          ))}
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity: naJanela(v, (n - 1) / n, 1, [0, 1]) }]}
          >
            <Image source={arteAcesa} style={{ flex: 1 }} contentFit="fill" accessible={false} />
          </Animated.View>
        </>
      }
    />
  );
}

/* ── A banheira de concha e o dossel ──────────────────────────────────── */

const BOLHAS_DO_BANHO: readonly Grao[] = [
  { x: 0.3, dx: -0.1, tam: 0.1, de: 0 },
  { x: 0.62, dx: 0.08, tam: 0.075, de: 0.12 },
  { x: 0.45, dx: 0.05, tam: 0.12, de: 0.27 },
  { x: 0.74, dx: 0.1, tam: 0.085, de: 0.4 },
  { x: 0.36, dx: -0.06, tam: 0.07, de: 0.52 },
  { x: 0.55, dx: -0.04, tam: 0.1, de: 0.64 },
].map((g) => ({ ...g, arte: PECA.bolhinha, y: 0.52, dy: -0.78, ate: g.de + 0.36 }));

function BanheiraConcha({ largura: w, altura: h, viva, acesa, luz, arte, arteAcesa }: Parte) {
  const t = useRelogio(viva && acesa, 8200, 4, 7000);
  return (
    <>
      <Pele arte={arte} arteAcesa={arteAcesa} luz={luz} />
      <Graos t={t} graos={BOLHAS_DO_BANHO} largura={w} altura={h} />
    </>
  );
}

const ESTRELAS_DO_DOSSEL: readonly Grao[] = [
  { x: 0.42, dx: -0.1, dy: 0.62, tam: 0.055, de: 0 },
  { x: 0.56, dx: 0.12, dy: 0.7, tam: 0.045, de: 0.09 },
  { x: 0.48, dx: -0.03, dy: 0.5, tam: 0.065, de: 0.2 },
  { x: 0.38, dx: -0.13, dy: 0.76, tam: 0.042, de: 0.3 },
  { x: 0.6, dx: 0.1, dy: 0.56, tam: 0.06, de: 0.4 },
  { x: 0.52, dx: 0.04, dy: 0.72, tam: 0.05, de: 0.5 },
  { x: 0.44, dx: -0.07, dy: 0.66, tam: 0.058, de: 0.58 },
].map((g) => ({
  ...g,
  arte: "estrela" as const,
  y: 0.27,
  ate: g.de + 0.4,
  giro: 90,
  cresce: [0.4, 1] as const,
}));

function DosselDeEstrelas({ largura: w, altura: h, viva, acesa, luz, arte, arteAcesa }: Parte) {
  const t = useRelogio(viva && acesa, 7600, 5, 6000);
  return (
    <Pele arte={arte} arteAcesa={arteAcesa} luz={luz}>
      <Graos t={t} graos={ESTRELAS_DO_DOSSEL} largura={w} altura={h} />
    </Pele>
  );
}

/* ── Quem é quem ──────────────────────────────────────────────────────── */

const VIVOS: Partial<Record<IdDoItem, (p: Parte) => ReactNode>> = {
  "roda-gigante": RodaGigante,
  trenzinho: Trenzinho,
  aquario: Aquario,
  "carrinho-de-pipoca": CarrinhoDePipoca,
  vitrola: Vitrola,
  "balanco-da-lua": BalancoDaLua,
  cabaninha: Cabaninha,
  "casa-de-bonecas": CasaDeBonecas,
  "banheira-concha": BanheiraConcha,
  "dossel-de-estrelas": DosselDeEstrelas,
};

/** Este item tem o desenho dele aqui (e não a pele simples)? */
export const ehVivo = (id: IdDoItem): boolean => id in VIVOS;

export function RaroVivo({ id, viva, ...p }: Parte & { id: IdDoItem }) {
  const reduzido = useMovimentoReduzido();
  const Desenho = VIVOS[id];
  return Desenho ? <Desenho {...p} viva={viva && !reduzido} /> : null;
}

/* ── A floresta encantada ─────────────────────────────────────────────── */

const VAGA_LUMES: readonly Grao[] = [
  { x: 0.12, y: 0.72, dx: 0.1, dy: -0.22, tam: 0.05, de: 0 },
  { x: 0.34, y: 0.86, dx: -0.06, dy: -0.28, tam: 0.042, de: 0.08 },
  { x: 0.55, y: 0.64, dx: 0.08, dy: -0.2, tam: 0.055, de: 0.17 },
  { x: 0.8, y: 0.8, dx: -0.1, dy: -0.26, tam: 0.046, de: 0.26 },
  { x: 0.24, y: 0.5, dx: 0.05, dy: -0.18, tam: 0.04, de: 0.35 },
  { x: 0.68, y: 0.9, dx: 0.07, dy: -0.3, tam: 0.05, de: 0.44 },
  { x: 0.46, y: 0.78, dx: -0.09, dy: -0.24, tam: 0.044, de: 0.53 },
  { x: 0.9, y: 0.6, dx: -0.05, dy: -0.2, tam: 0.04, de: 0.6 },
].map((g) => ({
  ...g,
  arte: PECA.vagaLume,
  ate: g.de + 0.38,
  cresce: [0.7, 1] as const,
}));

/**
 * O DESPERTAR, a cada toque: a mata inteira se acende. Trinta luzes espalhadas
 * por igual (a sequência R2, sem sorteio: duas razões que não andam juntas), das
 * grandes, na beira do chão, às pequenas, lá no fundo das árvores.
 */
const DESPERTAR: readonly Grao[] = Array.from({ length: 30 }, (_, i) => {
  const x = (0.5 + (i + 1) * 0.7548776662) % 1;
  const y = (0.5 + (i + 1) * 0.569840291) % 1;
  const de = ((i * 7) % 30) / 30 / 2.4;
  return {
    arte: PECA.vagaLume,
    x: 0.02 + x * 0.96,
    y: 0.22 + y * 0.76,
    dx: (i % 2 ? 1 : -1) * (0.04 + (i % 5) * 0.018),
    dy: -0.08 - (i % 3) * 0.05,
    tam: 0.034 + y * 0.034 + (i % 3) * 0.012,
    de,
    ate: de + 0.55,
    cresce: [0.5, 1.1] as const,
  };
});

/**
 * OS VAGA-LUMES DA FLORESTA: a parede é a pintura (`muralDe`), e isto é o que
 * se mexe nela. Cada toque (`vez`) os acorda de novo.
 */
export const VagaLumesDaFloresta = memo(function VagaLumesDaFloresta({
  vez,
  viva,
  largura,
  altura,
}: {
  vez: number;
  viva: boolean;
  /** O tamanho da parede do fundo, na tela. */
  largura: number;
  altura: number;
}) {
  const reduzido = useMovimentoReduzido();
  const ligado = viva && !reduzido;
  return (
    <>
      <VooDosVagaLumes ligado={ligado} largura={largura} altura={altura} />
      {vez > 0 && ligado ? <Despertar key={vez} largura={largura} altura={altura} /> : null}
    </>
  );
});

function VooDosVagaLumes({
  ligado,
  largura,
  altura,
}: {
  ligado: boolean;
  largura: number;
  altura: number;
}) {
  const t = useRelogio(ligado, 9000, 3, 14000);
  return <Graos t={t} graos={VAGA_LUMES} largura={largura} altura={altura} />;
}

function Despertar({ largura, altura }: { largura: number; altura: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(t, {
      toValue: 1,
      duration: 6500,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [t]);
  return <Graos t={t} graos={DESPERTAR} largura={largura} altura={altura} />;
}
