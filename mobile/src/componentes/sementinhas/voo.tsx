import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import { useMovimentoReduzido } from "~/componentes/movimento";
import { Semente } from "~/componentes/sementinhas/artes";

/**
 * AS SEMENTINHAS NO AR (22/12/2026): as que saltam do pacote escolhido até a
 * barra do item, e a chuva da festa. Cada uma roda UMA vez, no fio nativo; com
 * "reduzir movimento", nenhuma.
 */

type Ponto = { x: number; y: number };

const QUANTAS = 8;
const LADO = 24;

/** Um punhado que sai de `de` e chega em `ate`, em arco. */
export function VooDasSementes({ de, ate, espalha }: { de: Ponto; ate: Ponto; espalha: number }) {
  const reduzido = useMovimentoReduzido();
  const vs = useRef(Array.from({ length: QUANTAS }, () => new Animated.Value(0))).current;
  useEffect(() => {
    if (reduzido) return;
    const a = Animated.stagger(
      45,
      vs.map((v) =>
        Animated.timing(v, {
          toValue: 1,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ),
    );
    a.start();
    return () => a.stop();
  }, [reduzido, vs]);
  if (reduzido) return null;
  const meio = [0, 0.25, 0.5, 0.75, 1];
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0 }}>
      {vs.map((v, i) => {
        /* Espalhadas pela razão áurea: juntas sem ficar em fila. */
        const u = ((i * 0.618) % 1) - 0.5;
        const x1 = ate.x + u * espalha;
        const arco = 34 + ((i * 0.382) % 1) * 46;
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: de.x - LADO / 2 + u * 40,
              top: de.y - LADO / 2,
              opacity: v.interpolate({ inputRange: [0, 0.08, 0.86, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                {
                  translateX: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, x1 - de.x - u * 40],
                  }),
                },
                {
                  translateY: v.interpolate({
                    inputRange: meio,
                    outputRange: meio.map((k) => (ate.y - de.y) * k - arco * 4 * k * (1 - k)),
                  }),
                },
                { scale: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.5, 1.1, 0.7] }) },
                {
                  rotate: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0deg", i % 2 ? "160deg" : "-160deg"],
                  }),
                },
              ],
            }}
          >
            <Semente tamanho={LADO} />
          </Animated.View>
        );
      })}
    </View>
  );
}

const DA_CHUVA = 26;

/** A chuva da festa: caem uma vez, e pronto. */
export function ChuvaDeSementes({ largura, altura }: { largura: number; altura: number }) {
  const reduzido = useMovimentoReduzido();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido) return;
    const a = Animated.timing(t, {
      toValue: 1,
      duration: 3600,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [reduzido, t]);
  if (reduzido) return null;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: DA_CHUVA }, (_, i) => {
        const x = ((i * 0.7549) % 1) * largura;
        const de = ((i * 0.5698) % 1) * 0.5;
        const ate = de + 0.42 + ((i * 0.31) % 1) * 0.08;
        const lado = 20 + ((i * 7) % 5) * 5;
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: x - lado / 2,
              top: -lado * 1.5,
              transform: [
                {
                  translateY: t.interpolate({
                    inputRange: [de, ate],
                    outputRange: [0, altura + lado * 3],
                    extrapolate: "clamp",
                  }),
                },
                {
                  rotate: t.interpolate({
                    inputRange: [de, ate],
                    outputRange: ["0deg", i % 2 ? "280deg" : "-280deg"],
                    extrapolate: "clamp",
                  }),
                },
              ],
            }}
          >
            <Semente tamanho={lado} />
          </Animated.View>
        );
      })}
    </View>
  );
}
