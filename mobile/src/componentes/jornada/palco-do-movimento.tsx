import type { ReactNode } from "react";
import { Animated, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { Movimento } from "@/lib/exercicios";
import { materialDe, sombraDe } from "~/componentes/jornada/atividade";
import { corDaAtividade } from "~/componentes/jornada/cores";
import { FiguraMovimento } from "~/componentes/jornada/figura-movimento";
import { canto, cor, curva } from "~/tema";

/**
 * O PALCO DO MOVIMENTO: a personagem demonstrando, dentro do anel que conta o
 * tempo. É o mesmo na sessão do Mexer e na amostra da tela do plano.
 */

const PALETA = corDaAtividade.mexer;
const MATERIAL = materialDe(PALETA);

const ANEL = 208;
/** O palco claro em volta do anel. */
const PALCO = 240;
const GROSSURA = 12;
const RAIO = ANEL / 2 - 4 - GROSSURA / 2;
const C = ANEL / 2;

/**
 * O ANEL do app antigo: começa cheio e esvazia com o tempo do movimento. Era
 * um traço SVG redesenhado pelo relógio do JS (aos trancos, a cada 250 ms).
 * Agora são duas meias-luas que GIRAM dentro de duas metades recortadas — giro
 * é transformação, e transformação anda no motor nativo, liso, sem o JS. As
 * pontas redondas são dois pingos: um parado no alto, um que anda com a ponta.
 */
function Anel({ resta }: { resta: Animated.Value }) {
  const giroDireita = resta.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["0deg", "180deg", "180deg"],
  });
  const giroEsquerda = resta.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["0deg", "0deg", "180deg"],
  });
  /* Vazio é vazio: no zero, nem o pingo do alto aparece. */
  const temAlgo = resta.interpolate({
    inputRange: [0, 0.004, 1],
    outputRange: [0, 1, 1],
    extrapolate: "clamp",
  });
  /* A metade esquerda só existe da metade do tempo para cima (o pingo dela
     ficaria parado embaixo, sozinho). */
  const passouDaMetade = resta.interpolate({
    inputRange: [0, 0.5, 0.505, 1],
    outputRange: [0, 0, 1, 1],
    extrapolate: "clamp",
  });
  const meia = (lado: "esquerda" | "direita") => (
    <Svg width={ANEL} height={ANEL}>
      <Path
        d={`M${C} ${C - RAIO} A${RAIO} ${RAIO} 0 0 ${lado === "esquerda" ? 0 : 1} ${C} ${C + RAIO}`}
        stroke={PALETA.acao}
        strokeWidth={GROSSURA}
        fill="none"
      />
      <Circle
        cx={C}
        cy={lado === "esquerda" ? C - RAIO : C + RAIO}
        r={GROSSURA / 2}
        fill={PALETA.acao}
      />
    </Svg>
  );
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={{ position: "absolute", width: ANEL, height: ANEL }}
    >
      <Svg width={ANEL} height={ANEL} style={{ position: "absolute" }}>
        <Circle cx={C} cy={C} r={RAIO} stroke={PALETA.luz} strokeWidth={GROSSURA} fill="none" />
      </Svg>
      <Animated.View style={{ position: "absolute", width: ANEL, height: ANEL, opacity: temAlgo }}>
        {/* A metade direita (do alto até embaixo): a meia-lua da esquerda girando para dentro dela. */}
        <View
          style={{
            position: "absolute",
            left: C,
            top: 0,
            width: C,
            height: ANEL,
            overflow: "hidden",
          }}
        >
          <Animated.View
            style={{
              position: "absolute",
              left: -C,
              top: 0,
              width: ANEL,
              height: ANEL,
              transform: [{ rotate: giroDireita }],
            }}
          >
            {meia("esquerda")}
          </Animated.View>
        </View>
        <Animated.View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: C,
            height: ANEL,
            overflow: "hidden",
            opacity: passouDaMetade,
          }}
        >
          <Animated.View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: ANEL,
              height: ANEL,
              transform: [{ rotate: giroEsquerda }],
            }}
          >
            {meia("direita")}
          </Animated.View>
        </Animated.View>
        {/* O pingo do começo, parado no alto. */}
        <Svg width={ANEL} height={ANEL} style={{ position: "absolute" }}>
          <Circle cx={C} cy={C - RAIO} r={GROSSURA / 2} fill={PALETA.acao} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/**
 * O palco claro (a parede, o tapete e o chão terminam no vão do anel), com o
 * relógio no TOPO do anel: embaixo ele cobria os pés, e o pé é justamente o que
 * se mexe em metade dos exercícios.
 */
export function PalcoDoMovimento({
  resta,
  movimento,
  children,
}: {
  /** De 1 (cheio) a 0 (vazio), no motor nativo. */
  resta: Animated.Value;
  movimento: Pick<Movimento, "id" | "pose">;
  /** O que o relógio diz. */
  children: ReactNode;
}) {
  return (
    <View
      style={{
        width: PALCO,
        height: PALCO,
        borderRadius: PALCO / 2,
        backgroundColor: cor.branco,
        alignItems: "center",
        justifyContent: "center",
        ...sombraDe(PALETA.acao, 1.4),
      }}
    >
      <Anel resta={resta} />
      <FiguraMovimento pose={movimento.pose} anim={movimento.id} tinta={PALETA.acao} />
      <View
        style={{
          position: "absolute",
          top: -12,
          borderRadius: canto.pilula,
          ...curva,
          backgroundColor: MATERIAL.labioCheio,
          paddingBottom: 3,
        }}
      >
        <View
          style={{
            minWidth: 64,
            alignItems: "center",
            borderRadius: canto.pilula,
            ...curva,
            backgroundColor: PALETA.acao,
            paddingHorizontal: 14,
            paddingVertical: 3,
          }}
        >
          {children}
        </View>
      </View>
    </View>
  );
}
