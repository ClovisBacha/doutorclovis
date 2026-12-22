import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { TEM_VIDRO_DO_SISTEMA, Vidro } from "~/componentes/vidro";

/**
 * O VIDRO LILÁS dos mockups: o `Vidro` do app (o Liquid Glass do sistema,
 * quando há; só ele o chama, `vidro-e-luz.test.ts`) com um degradê lilás por
 * cima, o fio de luz na borda e o brilho no alto. Sem o
 * vidro do sistema, o degradê fica quase opaco, para o texto se ler igual.
 */
export function VidroLilas({
  children,
  estilo,
  raio = 999,
}: {
  children?: ReactNode;
  estilo?: StyleProp<ViewStyle>;
  raio?: number;
}) {
  return (
    <Vidro
      forma={raio}
      tinta="#d9ccff"
      flutua={false}
      estilo={[
        {
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.62)",
          /* Uma camada só: são sete vidros na tela, e cada camada de sombra é
             uma passada fora da tela (24/11/2026). */
          boxShadow: "0px 10px 24px -12px rgba(35,25,66,0.5)",
        },
        estilo,
      ]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={
          TEM_VIDRO_DO_SISTEMA
            ? ["rgba(250,246,255,0.76)", "rgba(236,228,254,0.66)", "rgba(219,206,250,0.68)"]
            : ["rgba(251,248,255,0.95)", "rgba(238,231,254,0.93)", "rgba(222,210,251,0.93)"]
        }
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </Vidro>
  );
}
