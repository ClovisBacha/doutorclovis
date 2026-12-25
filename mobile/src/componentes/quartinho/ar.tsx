import { Image } from "expo-image";
import { memo, useEffect, useMemo, useRef } from "react";
import { Animated, Easing, StyleSheet, View, type ViewStyle } from "react-native";
import { rajada, useMovimentoReduzido } from "~/componentes/movimento";
import type { IdDoAr } from "~/lib/quartinho/migracao";

/**
 * O AR DO CÔMODO (24/11/2026; refeito em 17/12/2026, o dono: "no ar, tem 3, eu
 * acho que a gente poderia acrescentar mais"): doze ares, e quase todos com a
 * arte deles (`scripts/preparar-ar.mjs` separa cada figura da miniatura), no
 * lugar das formas chapadas de antes. A poeira e o confete seguem por código.
 *
 * ⚠️ Em RAJADAS: duas travessias e um descanso. Um ar que nunca para
 * redesenharia o vidro e as luzes a cada quadro (o travamento medido em 24/11).
 */

/** A miniatura de cada ar, na bandeja. */
export const ARTE_DO_AR: Readonly<Record<IdDoAr, number>> = {
  petalas: require("../../../assets/quartinho/ar/petalas.webp"),
  bolhas: require("../../../assets/quartinho/ar/bolhas.webp"),
  peninhas: require("../../../assets/quartinho/ar/peninhas.webp"),
  folhas: require("../../../assets/quartinho/ar/folhas.webp"),
  neve: require("../../../assets/quartinho/ar/neve.webp"),
  poeira: require("../../../assets/quartinho/ar/poeira.webp"),
  coracoes: require("../../../assets/quartinho/ar/coracoes.webp"),
  borboletas: require("../../../assets/quartinho/ar/borboletas.webp"),
  "vaga-lumes": require("../../../assets/quartinho/ar/vaga-lumes.webp"),
  notas: require("../../../assets/quartinho/ar/notas.webp"),
  "dente-de-leao": require("../../../assets/quartinho/ar/dente-de-leao.webp"),
  confete: require("../../../assets/quartinho/ar/confete.webp"),
};

/** As duas bolhinhas soltas: o ar e a que chama a Bolha de volta. */
export const BOLHINHAS = require("../../../assets/quartinho/ar/soltas/bolhas-1.webp") as number;

type Jeito = {
  /** As figuras, revezadas; sem elas, a forma desenhada (`cores`). */
  artes?: readonly number[];
  cores?: readonly string[];
  forma?: "brilho" | "papel";
  /** O tamanho, em pontos. */
  tam: readonly [number, number];
  /** Sobe (as bolhinhas), e não cai. */
  sobe?: boolean;
  /** Quanto tempo leva para atravessar o cômodo. */
  ms: number;
  /** Dá voltas, balança como folha solta ou fica de pé. */
  giro: "volta" | "balanco" | "nenhum";
  /** O vaivém de lado, em tamanhos da figura. */
  vaivem?: number;
  /** Bate asas. */
  asas?: boolean;
  /** Acende e apaga. */
  pisca?: boolean;
  quantas?: number;
};

const JEITO_DO_AR: Readonly<Record<IdDoAr, Jeito>> = {
  petalas: {
    artes: [
      require("../../../assets/quartinho/ar/soltas/petalas-1.webp"),
      require("../../../assets/quartinho/ar/soltas/petalas-2.webp"),
      require("../../../assets/quartinho/ar/soltas/petalas-3.webp"),
    ],
    tam: [13, 21],
    ms: 9000,
    giro: "volta",
  },
  bolhas: { artes: [BOLHINHAS], tam: [18, 32], sobe: true, ms: 10000, giro: "nenhum" },
  peninhas: {
    artes: [
      require("../../../assets/quartinho/ar/soltas/peninhas-1.webp"),
      require("../../../assets/quartinho/ar/soltas/peninhas-2.webp"),
    ],
    tam: [20, 30],
    ms: 12000,
    giro: "balanco",
  },
  folhas: {
    artes: [
      require("../../../assets/quartinho/ar/soltas/folhas-1.webp"),
      require("../../../assets/quartinho/ar/soltas/folhas-2.webp"),
      require("../../../assets/quartinho/ar/soltas/folhas-3.webp"),
    ],
    tam: [17, 26],
    ms: 9500,
    giro: "volta",
  },
  neve: {
    artes: [require("../../../assets/quartinho/ar/soltas/neve-1.webp")],
    tam: [9, 18],
    ms: 11000,
    giro: "volta",
  },
  poeira: {
    forma: "brilho",
    cores: ["#ffe08a", "#fff1b8"],
    tam: [3, 5],
    ms: 13000,
    giro: "nenhum",
  },
  coracoes: {
    artes: [
      require("../../../assets/quartinho/ar/soltas/coracoes-1.webp"),
      require("../../../assets/quartinho/ar/soltas/coracoes-2.webp"),
    ],
    tam: [17, 27],
    sobe: true,
    ms: 9500,
    giro: "balanco",
  },
  borboletas: {
    artes: [
      require("../../../assets/quartinho/ar/soltas/borboletas-1.webp"),
      require("../../../assets/quartinho/ar/soltas/borboletas-2.webp"),
    ],
    tam: [22, 32],
    sobe: true,
    ms: 13000,
    giro: "balanco",
    vaivem: 3,
    asas: true,
    quantas: 6,
  },
  "vaga-lumes": {
    artes: [require("../../../assets/quartinho/ar/soltas/vaga-lumes-1.webp")],
    tam: [17, 25],
    sobe: true,
    ms: 14000,
    giro: "nenhum",
    vaivem: 2.6,
    pisca: true,
    quantas: 7,
  },
  notas: {
    artes: [
      require("../../../assets/quartinho/ar/soltas/notas-1.webp"),
      require("../../../assets/quartinho/ar/soltas/notas-2.webp"),
      require("../../../assets/quartinho/ar/soltas/notas-3.webp"),
    ],
    tam: [18, 26],
    sobe: true,
    ms: 9000,
    giro: "balanco",
  },
  "dente-de-leao": {
    artes: [require("../../../assets/quartinho/ar/soltas/dente-de-leao-1.webp")],
    tam: [19, 30],
    ms: 14000,
    giro: "balanco",
    vaivem: 2.4,
    quantas: 8,
  },
  confete: {
    forma: "papel",
    cores: ["#ff9fc0", "#ffd66b", "#a9d8ff", "#c9b2ff", "#9fe3c4"],
    tam: [6, 10],
    ms: 6500,
    giro: "volta",
  },
};

/* [x inicial (fração), atraso (ms), semente] de cada partícula: fixos, para o
   quarto sair igual nas fotos e não sortear a cada desenho. */
const PARTICULAS: readonly (readonly [number, number, number])[] = [
  [0.1, 0, 0.2],
  [0.6, 1700, 0.9],
  [0.35, 900, 0.5],
  [0.84, 3300, 0.7],
  [0.22, 2600, 0.8],
  [0.72, 5200, 0.4],
  [0.48, 4100, 0.1],
  [0.9, 6100, 0.3],
  [0.15, 7000, 0.6],
  [0.55, 7800, 0.05],
];

export const ArDoQuarto = memo(function ArDoQuarto({
  ar,
  largura: L,
  altura: A,
  noite,
}: {
  ar: IdDoAr;
  largura: number;
  altura: number;
  noite: boolean;
}) {
  const reduzido = useMovimentoReduzido();
  if (reduzido) return null;
  const j = JEITO_DO_AR[ar];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {PARTICULAS.slice(0, j.quantas).map(([x, atraso, semente], i) => (
        <Particula
          key={`${ar}-${i}`}
          jeito={j}
          i={i}
          semente={semente}
          x={x * L}
          altura={A * 0.78}
          atraso={atraso}
          noite={noite}
        />
      ))}
    </View>
  );
});

/** Os pontos de um vaivém rápido (as asas, o piscar) dentro da travessia. */
const vaivens = (n: number, a: number, b: number) => ({
  inputRange: Array.from({ length: n + 1 }, (_, i) => i / n),
  outputRange: Array.from({ length: n + 1 }, (_, i) => (i % 2 ? b : a)),
});

function Particula({
  jeito: j,
  i,
  semente,
  x,
  altura,
  atraso,
  noite,
}: {
  jeito: Jeito;
  i: number;
  semente: number;
  x: number;
  altura: number;
  atraso: number;
  noite: boolean;
}) {
  const t = j.tam[0] + (j.tam[1] - j.tam[0]) * semente;
  const ms = j.ms * (0.85 + 0.3 * semente);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const laco = rajada(
      Animated.sequence([
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(atraso),
        Animated.timing(v, {
          toValue: 1,
          duration: ms,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]),
      2,
      9000,
    );
    laco.start();
    return () => laco.stop();
  }, [v, atraso, ms]);
  const arte = j.artes?.[i % j.artes.length];
  const tom = j.cores?.[i % j.cores.length];
  const cheia = noite ? 0.8 : 0.96;
  const estilo = useMemo(() => {
    const balanco = t * (j.vaivem ?? 1.5) * (i % 2 ? -1 : 1);
    return {
      opacity: v.interpolate({
        inputRange: [0, 0.06, 0.88, 1],
        outputRange: [0, cheia, cheia, 0],
      }),
      transform: [
        {
          translateY: v.interpolate({
            inputRange: [0, 1],
            outputRange: j.sobe ? [altura, altura * 0.08] : [altura * 0.04, altura],
          }),
        },
        {
          translateX: v.interpolate({
            inputRange: [0, 0.25, 0.5, 0.75, 1],
            outputRange: [0, balanco, 0, -balanco, 0],
          }),
        },
        ...(j.giro === "volta"
          ? [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "540deg"] }) }]
          : j.giro === "balanco"
            ? [
                {
                  rotate: v.interpolate({
                    inputRange: [0, 0.25, 0.5, 0.75, 1],
                    outputRange: ["-16deg", "14deg", "-12deg", "16deg", "-10deg"],
                  }),
                },
              ]
            : []),
        ...(j.asas ? [{ scaleX: v.interpolate(vaivens(44, 1, 0.5)) }] : []),
      ],
    };
  }, [v, t, j, i, altura, cheia]);
  const corpo: ViewStyle =
    j.forma === "papel"
      ? { width: t * 0.62, height: t, borderRadius: 1.5, backgroundColor: tom }
      : { width: t, height: t, borderRadius: t, backgroundColor: tom };
  return (
    <Animated.View style={[{ position: "absolute", left: x, top: 0 }, estilo]}>
      {j.forma === "brilho" ? (
        <View
          style={{
            position: "absolute",
            left: -t * 1.5,
            top: -t * 1.5,
            width: t * 4,
            height: t * 4,
            borderRadius: t * 4,
            backgroundColor: tom,
            opacity: 0.2,
          }}
        />
      ) : null}
      {arte ? (
        <Animated.View style={{ opacity: j.pisca ? v.interpolate(vaivens(9, 1, 0.45)) : 1 }}>
          <Image
            source={arte}
            contentFit="contain"
            accessible={false}
            style={{ width: t, height: t }}
          />
        </Animated.View>
      ) : (
        <View style={corpo} />
      )}
    </Animated.View>
  );
}
