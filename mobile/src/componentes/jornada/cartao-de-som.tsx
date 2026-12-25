import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { SomKey } from "@/lib/som-receitas";
import { Cadeado } from "~/componentes/assinatura/cadeado";
import { toque } from "~/componentes/base";
import { corNoite } from "~/componentes/jornada/cores";
import { Onda } from "~/componentes/jornada/folha-de-sons";
import { ARTE_DO_SOM } from "~/lib/audio/sons-de-fundo";
import { ROTULO_DO_SOM_NO_APP } from "~/lib/jornada/sons";
import { canto, curva, escala, espaco, fonte } from "~/tema";

/**
 * O CARTÃO DE UM SOM DA NOITE, o mesmo em "Só sons, para dormir" e na amostra
 * da tela do plano: lá ela vê (e ouve) o que a tela tem, e não um desenho dela.
 */

/** Um som da grade: a arte, o nome e a legenda; o escolhido, mais claro e com a onda. */
export const CartaoDeSom = memo(function CartaoDeSom({
  som,
  largura,
  ativo,
  tocando,
  trancado,
  aoEscolher,
}: {
  som: SomKey;
  largura: number;
  ativo: boolean;
  tocando: boolean;
  /** É do Plus: o cadeado no canto, e quem chama leva à tela do plano. */
  trancado?: boolean;
  aoEscolher: (k: SomKey) => void;
}) {
  const r = ROTULO_DO_SOM_NO_APP[som];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
      accessibilityLabel={`${r.label}${ativo ? (tocando ? ", tocando" : ", pausado") : ""}${trancado ? ", do Plus" : ""}`}
      onPress={() => {
        toque();
        aoEscolher(som);
      }}
      style={({ pressed }) => ({
        width: largura || "47%",
        padding: espaco.lg,
        borderRadius: canto.dentro + 2,
        ...curva,
        borderWidth: ativo ? 1 : StyleSheet.hairlineWidth,
        borderColor: ativo ? corNoite.escolhidoBorda : corNoite.cartaoBorda,
        backgroundColor: ativo ? corNoite.escolhidoFundo : corNoite.cartaoCheio,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm, minHeight: 44 }}>
        <ArteDaNoite fonte={ARTE_DO_SOM[som]} emoji={r.emoji} tamanho={44} />
        {tocando ? <Onda tinta={corNoite.onda} altura={20} voltas={6} /> : null}
        {trancado ? (
          <View style={{ flex: 1, alignSelf: "flex-start", alignItems: "flex-end" }}>
            <Cadeado escuro />
          </View>
        ) : null}
      </View>
      <Text
        style={{ marginTop: espaco.sm, ...fonte.forte, ...escala.legenda, color: corNoite.texto }}
      >
        {r.label}
      </Text>
      <Text style={{ marginTop: 2, ...fonte.normal, ...escala.nota, color: corNoite.textoApagado }}>
        {r.sub}
      </Text>
    </Pressable>
  );
});

export function ArteDaNoite({
  fonte: arte,
  emoji,
  tamanho,
}: {
  fonte?: number;
  emoji: string;
  tamanho: number;
}) {
  if (arte)
    return (
      <Image
        source={arte}
        style={{ width: tamanho, height: tamanho }}
        contentFit="contain"
        accessible={false}
      />
    );
  return <Text style={{ fontSize: tamanho * 0.86 }}>{emoji}</Text>;
}
