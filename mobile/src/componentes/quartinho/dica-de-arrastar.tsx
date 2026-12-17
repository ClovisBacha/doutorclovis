import Hand from "lucide-react-native/icons/hand";
import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import { cor } from "~/tema";

/**
 * A MÃOZINHA QUE ARRASTA (16/12/2026): a primeira vez que há um item no quarto,
 * ela mostra, em cima dele, que as coisas andam. Duas idas e voltas e vai
 * embora: nada de laço eterno (24/11). Só enfeite: não recebe toque, e o leitor
 * de tela tem as ações do próprio item.
 */
export function MaozinhaQueArrasta({
  x,
  y,
  aoTerminar,
}: {
  /** Onde ela pousa, em pontos da pintura. */
  x: number;
  y: number;
  aoTerminar: () => void;
}) {
  const aparece = useRef(new Animated.Value(0)).current;
  const aperta = useRef(new Animated.Value(0)).current;
  const anda = useRef(new Animated.Value(0)).current;
  const acabar = useRef(aoTerminar);
  acabar.current = aoTerminar;
  useEffect(() => {
    const ir = (v: Animated.Value, toValue: number, duration: number) =>
      Animated.timing(v, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      });
    const volta = () => [ir(anda, 1, 620), ir(anda, -1, 900), ir(anda, 0, 620)];
    const a = Animated.sequence([
      Animated.delay(500),
      ir(aparece, 1, 260),
      ir(aperta, 1, 200),
      ...volta(),
      ...volta(),
      ir(aperta, 0, 200),
      ir(aparece, 0, 320),
    ]);
    a.start(({ finished }) => {
      if (finished) acabar.current();
    });
    return () => a.stop();
  }, [anda, aparece, aperta]);
  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{
        position: "absolute",
        left: x - LADO / 2,
        top: y - LADO / 2,
        width: LADO,
        height: LADO,
        zIndex: 60,
        opacity: aparece,
        transform: [
          { translateX: anda.interpolate({ inputRange: [-1, 1], outputRange: [-38, 38] }) },
          { scale: aperta.interpolate({ inputRange: [0, 1], outputRange: [1.14, 1] }) },
        ],
      }}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: LADO,
          backgroundColor: cor.primaria,
          borderWidth: 3,
          borderColor: cor.branco,
          boxShadow: "0px 8px 18px -6px rgba(20,12,60,0.7)",
        }}
      >
        <Hand size={26} color={cor.branco} strokeWidth={2.3} />
      </View>
    </Animated.View>
  );
}

const LADO = 54;
