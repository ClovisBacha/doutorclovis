import { Image } from "expo-image";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { luz } from "~/tema";

/**
 * O FUNDO DAS TELAS DE DENTRO (o Perfil, as Amigas, as Conquistas, o Álbum…).
 *
 * Era um quase branco com três brilhos fracos, "a luz de estúdio de uma página
 * da Apple", e ao lado das telas que moram no céu ele parecia desbotado (o dono,
 * 23/12/2026: "algumas páginas estão com esse visual um pouco muito apagado").
 * Agora é o MESMO céu do dia, desfocado e lavado: a tela de dentro é do lugar de
 * onde ela veio, e o cartão branco salta. Fica PARADO atrás da rolagem.
 *
 * É imagem, e não SVG nem o céu vivo (18/11/2026, "o app está travado"): três
 * degradês de tela cheia, pintados a cada tela que montava, travavam a entrada.
 * A arte é pequena, a GPU a estica, e fica no cache de memória.
 *
 * ⚠️ Mudou o céu do dia? `node scripts/gerar-luz.mjs` refaz a imagem e imprime o
 * contraste do ponto mais escuro: o texto apagado precisa de 4,5:1 nele.
 */
const LUZ = require("../../assets/luz.webp");

export const FundoDeLuz = memo(function FundoDeLuz() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: luz.base }]}>
      <Image
        source={LUZ}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        cachePolicy="memory"
        transition={0}
        accessible={false}
      />
    </View>
  );
});
