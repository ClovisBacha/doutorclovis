import { Image } from "expo-image";
import { memo, useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import type { BlocoDoCasal } from "@/lib/sessao-do-casal";
import { CASAL } from "~/componentes/jornada/artes-das-poses";
import { corNoite } from "~/componentes/jornada/cores";
import { useMovimentoReduzido } from "~/componentes/movimento";

/**
 * AS FIGURAS DO "PARA VOCÊS DOIS" (refeitas em 23/12/2026, no desenho da Casa):
 * a mãe e quem está com ela, na posição do gesto. Quem acompanha é desenhado sem
 * marca de quem é: pode ser o pai, a companheira, a mãe dela, uma amiga.
 *
 * Eram dois círculos, dois balões de fala e uma figurinha de vetor: dava para
 * ouvir o que fazer, mas não para VER onde a mão vai.
 */

/**
 * O clarão atrás dos dois. Na respiração ele é a guia (3,15 s abrindo, 3,85 s
 * fechando, o ritmo de sempre), e por isso não descansa enquanto o bloco está na
 * tela; para na pausa e com "reduzir movimento". Nos outros gestos fica quieto.
 */
function Clarao({ lado, respira }: { lado: number; respira: boolean }) {
  const v = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    if (!respira) {
      v.setValue(0.5);
      return;
    }
    v.setValue(0);
    const vai = (toValue: number, duration: number) =>
      Animated.timing(v, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const laco = Animated.loop(Animated.sequence([vai(1, 3150), vai(0, 3850)]));
    laco.start();
    return () => laco.stop();
  }, [respira, v]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.14] }) }],
      }}
    >
      <Svg width={lado * 1.3} height={lado * 1.3} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient
            id="clarao-do-casal"
            cx="50"
            cy="50"
            r="50"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor={corNoite.lilas} stopOpacity="0.75" />
            <Stop offset="0.62" stopColor={corNoite.lilas} stopOpacity="0.28" />
            <Stop offset="1" stopColor={corNoite.lilas} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#clarao-do-casal)" />
      </Svg>
    </Animated.View>
  );
}

export const FiguraDoCasal = memo(function FiguraDoCasal({
  tipo,
  parado,
  lado = 244,
}: {
  tipo: BlocoDoCasal["figura"];
  parado: boolean;
  lado?: number;
}) {
  const reduzido = useMovimentoReduzido();
  if (!tipo) return null;
  return (
    <View
      style={{ width: lado, height: lado, alignItems: "center", justifyContent: "center" }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Clarao lado={lado} respira={tipo === "respirar" && !parado && !reduzido} />
      <Image
        source={CASAL[tipo]}
        style={{ width: lado, height: lado }}
        contentFit="contain"
        transition={reduzido ? 0 : 300}
      />
    </View>
  );
});
