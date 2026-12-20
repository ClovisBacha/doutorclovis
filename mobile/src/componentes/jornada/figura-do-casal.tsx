import { memo, useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { BlocoDoCasal } from "@/lib/sessao-do-casal";
import { corNoite } from "~/componentes/jornada/cores";
import { FiguraParada } from "~/componentes/jornada/figura-movimento";
import { useMovimentoReduzido } from "~/componentes/movimento";
import { escurecer } from "~/lib/cor";
import { coresDaFigura } from "~/lib/jornada/figura-cores";
import { desenhoDoCasal } from "~/lib/jornada/figura-casal";

/**
 * AS FIGURAS DO "PARA VOCÊS DOIS": a da sessão e a da amostra na tela do plano.
 */

/* A figura: 149 × 112 na tela, desenhada em 120 × 90. */
const LARGURA = 149;
const ALTURA = 112;
const ESCALA_DO_DESENHO = Math.min(LARGURA / 120, ALTURA / 90);
const DY = (ALTURA - 90 * ESCALA_DO_DESENHO) / 2;

const TRACO = { stroke: "rgba(255,255,255,0.5)", strokeWidth: 1.6, fill: "none" } as const;

/**
 * A personagem na noite: a blusa é o lilás da noite como ele é (no dia, a cor
 * da atividade é aberta em pastel; aqui ela já é clara), e o resto é o do
 * Mexer — a legging lilás e o cabelo castanho aparecem bem no escuro.
 */
const CORES_DA_NOITE = {
  ...coresDaFigura(corNoite.lilas),
  roupa: corNoite.lilas,
  roupaSombra: escurecer(corNoite.lilas, 0.16),
  apoio: "rgba(255,255,255,0.24)",
  apoioSombra: "rgba(255,255,255,0.16)",
  alvo: corNoite.alvoDaFigura,
};

const DESENHOS_DO_CASAL = {
  "mao-no-sacro": desenhoDoCasal("mao-no-sacro"),
  "mao-na-barriga": desenhoDoCasal("mao-na-barriga"),
} as const;

/**
 * Uma das duas respirações (`dc-casal-respira`): 0,9 → 1,08 → 0,9 em 7 s, com
 * o `ease-in-out` do CSS, no motor nativo. A de trás segue a da frente com
 * 0,35 s. É a respiração guiada: o laço não para enquanto o bloco está na
 * tela (função, e não enfeite) — mas para na pausa e com "reduzir movimento".
 */
function Respiro({
  cx,
  cy,
  r,
  atraso,
  parado,
}: {
  cx: number;
  cy: number;
  r: number;
  atraso: number;
  parado: boolean;
}) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduzido || parado) {
      v.setValue(1);
      return;
    }
    v.setValue(0.9);
    const curva = Easing.bezier(0.42, 0, 0.58, 1);
    const laco = Animated.sequence([
      Animated.delay(atraso),
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1.08,
            duration: 3150,
            easing: curva,
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0.9,
            duration: 3850,
            easing: curva,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]);
    laco.start();
    return () => laco.stop();
  }, [reduzido, parado, atraso, v]);
  /* A escala em volta do centro do círculo (a vista gira em volta do próprio centro). */
  const ox = cx * ESCALA_DO_DESENHO - LARGURA / 2;
  const oy = cy * ESCALA_DO_DESENHO + DY - ALTURA / 2;
  return (
    <Animated.View
      style={{
        position: "absolute",
        width: LARGURA,
        height: ALTURA,
        transform: [
          { translateX: ox },
          { translateY: oy },
          { scale: v },
          { translateX: -ox },
          { translateY: -oy },
        ],
      }}
    >
      <Svg width={LARGURA} height={ALTURA} viewBox="0 0 120 90">
        <Circle cx={cx} cy={cy} r={r} {...TRACO} />
      </Svg>
    </Animated.View>
  );
}

/** Os quatro desenhos do site: o ponto âmbar é exatamente onde a mão vai. */
export const FiguraDoCasal = memo(function FiguraDoCasal({
  tipo,
  parado,
}: {
  tipo: BlocoDoCasal["figura"];
  parado: boolean;
}) {
  if (!tipo) return null;
  const alvo = corNoite.alvoDaFigura;
  /* As duas com gente são a personagem do Mexer, de lado no banquinho. */
  if (tipo === "mao-no-sacro" || tipo === "mao-na-barriga")
    return (
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <FiguraParada
          desenho={DESENHOS_DO_CASAL[tipo]}
          cores={CORES_DA_NOITE}
          largura={LARGURA}
          altura={ALTURA}
        />
      </View>
    );
  return (
    <View
      style={{ width: LARGURA, height: ALTURA }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {tipo === "respirar" ? (
        <>
          {/* Duas respirações que se encontram: a de trás segue a da frente. */}
          <Respiro cx={44} cy={45} r={20} atraso={0} parado={parado} />
          <Respiro cx={78} cy={45} r={14} atraso={350} parado={parado} />
        </>
      ) : null}
      <Svg
        width={LARGURA}
        height={ALTURA}
        viewBox="0 0 120 90"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {tipo === "respirar" ? (
          <>
            <Circle cx={44} cy={45} r={3} fill={alvo} />
            <Circle cx={78} cy={45} r={3} fill="rgba(255,255,255,0.45)" />
          </>
        ) : null}
        {tipo === "palavra" ? (
          <>
            {/* Duas falas, uma palavra só no meio das duas. */}
            <Path
              d="M22 30h34a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H34l-8 8v-8h-4a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6Z"
              {...TRACO}
            />
            <Path
              d="M98 30H72a6 6 0 0 0-6 6v14a6 6 0 0 0 6 6h20l8 8v-8a6 6 0 0 0 6-6V36a6 6 0 0 0-6-6Z"
              {...TRACO}
            />
            <Circle cx={60} cy={43} r={4} fill={alvo} />
          </>
        ) : null}
      </Svg>
    </View>
  );
});
