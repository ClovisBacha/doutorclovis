import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { type ReactNode } from "react";
import { Text, View } from "react-native";
import { BOLHA } from "~/componentes/artes";
import { comAlfa } from "~/lib/cor";
import { canto, cor, curva, escala, fonte, veu } from "~/tema";

/**
 * O CARTÃO DO QUARTINHO (15/12/2026, o dono: "pode programar para fazer todos
 * esses", a quarta ideia da lista): o cômodo que ela arrumou, pronto para os
 * Stories. É o quarto DELA de verdade — a mesma pintura e os mesmos itens, no
 * lugar, no tamanho e na luz em que estão (`children`, desenhado pela tela) —
 * e não um desenho à parte. Em volta, só o título no teto, a Bolha no pé e a
 * assinatura do app, como no cartão da semana.
 *
 * O cartão tem 9:16, e a pintura quase isso (0,558): sobram 4 pt na altura.
 */
export const LARGURA_DO_CARTAO = 300;
const ALTURA = Math.round((LARGURA_DO_CARTAO * 16) / 9);
const LADO_DA_BOLHA = 84;

export function CartaoDoQuartinho({
  titulo,
  sub,
  alturaDaPintura,
  fundo,
  children,
}: {
  titulo: string;
  /** "24 semanas", ou nada (no pós-parto). */
  sub: string | null;
  alturaDaPintura: number;
  fundo: string;
  /** O cômodo, com `LARGURA_DO_CARTAO` de largura. */
  children: ReactNode;
}) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Cartão para compartilhar: ${titulo}${sub ? `, ${sub}` : ""}`}
      style={{
        width: LARGURA_DO_CARTAO,
        height: ALTURA,
        borderRadius: canto.cartao,
        ...curva,
        overflow: "hidden",
        backgroundColor: fundo,
      }}
    >
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          position: "absolute",
          left: 0,
          top: (ALTURA - alturaDaPintura) / 2,
          width: LARGURA_DO_CARTAO,
          height: alturaDaPintura,
        }}
      >
        {children}
      </View>

      {/* Os véus do teto e do pé, onde moram as letras brancas. */}
      <LinearGradient
        pointerEvents="none"
        colors={[veu.tinta(0.62), veu.tinta(0.34), veu.tinta(0)]}
        locations={[0, 0.5, 1]}
        style={{ position: "absolute", left: 0, right: 0, top: 0, height: ALTURA * 0.27 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[veu.tinta(0), veu.tinta(0.42), veu.tinta(0.68)]}
        locations={[0, 0.5, 1]}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: ALTURA * 0.3 }}
      />

      <View style={{ position: "absolute", top: 26, left: 20, right: 20, alignItems: "center" }}>
        <Text
          numberOfLines={2}
          adjustsFontSizeToFit
          allowFontScaling={false}
          style={{
            textAlign: "center",
            ...fonte.display,
            ...escala.titulo1,
            color: cor.branco,
            textShadowColor: comAlfa(cor.texto, 0.45),
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 8,
          }}
        >
          {titulo}
        </Text>
        {sub ? (
          <Text
            allowFontScaling={false}
            style={{ marginTop: 2, ...fonte.forte, ...escala.legenda, color: cor.branco }}
          >
            {sub}
          </Text>
        ) : null}
      </View>

      <View
        style={{
          position: "absolute",
          left: 14,
          right: 14,
          bottom: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <Image
          source={BOLHA.apaixonado}
          style={{ width: LADO_DA_BOLHA, height: LADO_DA_BOLHA }}
          contentFit="contain"
          accessible={false}
        />
        <View style={{ gap: 1 }}>
          <Text
            allowFontScaling={false}
            style={{ ...fonte.display, ...escala.titulo3, letterSpacing: -0.2, color: cor.branco }}
          >
            Mãe Esperta
          </Text>
          <Text
            allowFontScaling={false}
            style={{ ...fonte.forte, ...escala.nota, color: veu.textoNoVeu }}
          >
            @maeesperta.app
          </Text>
        </View>
      </View>
    </View>
  );
}
