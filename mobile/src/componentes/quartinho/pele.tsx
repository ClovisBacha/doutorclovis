import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Animated, StyleSheet } from "react-native";

/**
 * A PELE DE UM ITEM DO QUARTINHO: a arte apagada, a acesa por cima e, de noite,
 * a sombra e a luz que chega das outras lâmpadas, sempre na forma dele.
 *
 * Saiu de `ItemNoQuarto` em 22/12/2026, com os raros: a roda-gigante tem três
 * peças (a roda, as cabines, o pé), e cada uma precisa escurecer e clarear
 * sozinha, porque cada uma anda para um lado. O que vai DENTRO do item (o peixe
 * no aquário) entra em `children`, entre a luz dele e a noite.
 */

/** A sombra de cada item à noite: a forma dele, em azul-noite, por cima. */
export const SOMBRA_DA_NOITE = "#1c1466";

/** O que a hora e as lâmpadas em volta fazem com um item: igual em todas as peças dele. */
export type LuzNaPele = {
  noite: boolean;
  /** O quanto a noite o escurece (0 de dia). */
  escuro: number;
  /** A luz que chega das outras lâmpadas (0 a 1). */
  claro: Animated.Value;
  /** A cor dessa luz. */
  tom: string;
  /** Já chegou alguma luz: só então a camada dela existe. */
  jaClareou: boolean;
  /** O quanto a luz DELE está acesa (0 a 1), no esmaecer curto. */
  aceso: Animated.Value;
};

export function Pele({
  arte,
  arteAcesa,
  luz,
  acesaPorPartes,
  simples = false,
  children,
}: {
  arte: number;
  arteAcesa?: number;
  luz: LuzNaPele;
  /** No lugar da arte acesa inteira: a casa de bonecas, que acende um quartinho de cada vez. */
  acesaPorPartes?: ReactNode;
  /** Peça pequena (uma cabine): sem a camada da luz de fora, que mal se veria. */
  simples?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <Image source={arte} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      {acesaPorPartes ??
        (arteAcesa ? (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: luz.aceso }]}>
            <Image source={arteAcesa} style={{ flex: 1 }} contentFit="fill" accessible={false} />
          </Animated.View>
        ) : null)}
      {children}
      {luz.escuro ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              /* Menos escuro quanto mais luz chega de fora (o pufe ao lado do
                 lampião aceso). */
              opacity: luz.claro.interpolate({
                inputRange: [0, 1],
                outputRange: [luz.escuro, luz.escuro * 0.15],
                extrapolate: "clamp",
              }),
            },
          ]}
        >
          <Image
            source={arte}
            tintColor={SOMBRA_DA_NOITE}
            style={{ flex: 1 }}
            contentFit="fill"
            accessible={false}
          />
        </Animated.View>
      ) : null}
      {/* A LUZ QUE CAI NELE (07/12/2026): a mesma arte, na cor da luz que chega,
          por `soft-light` — esquenta e clareia a cor dele sem lavá-la. Somar
          (`screen`) deixava os itens claros de pastel quase brancos, medido no
          simulador com o lampião e as luzes do teto acesos. */}
      {luz.noite && luz.jaClareou && !simples ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              mixBlendMode: "soft-light",
              opacity: luz.claro.interpolate({
                inputRange: [0, 0.7, 1],
                outputRange: [0, 0.9, 0.9],
                extrapolate: "clamp",
              }),
            },
          ]}
        >
          <Image
            source={arte}
            tintColor={luz.tom}
            style={{ flex: 1 }}
            contentFit="fill"
            accessible={false}
          />
        </Animated.View>
      ) : null}
    </>
  );
}
