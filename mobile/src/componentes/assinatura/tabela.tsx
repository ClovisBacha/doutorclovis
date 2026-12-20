import Check from "lucide-react-native/icons/check";
import Minus from "lucide-react-native/icons/minus";
import { Text, View } from "react-native";
import { SELO_DO_PLANO } from "~/lib/assinatura/plano";
import { celulaFalada, type Celula, type LinhaDaTabela } from "~/lib/assinatura/vitrine";
import { canto, cor, curva, escala, espaco, fonte, fonteDoNumero, ouro, plus, veu } from "~/tema";

/**
 * GRÁTIS × PLUS: tudo o que o app tem, linha a linha, com o tamanho dos dois
 * lados. A coluna do Plus é uma só peça, do alto ao pé (uma faixa violeta atrás
 * das linhas), para o olho descer por ela.
 */

const COLUNA_GRATIS = 78;
const COLUNA_PLUS = 92;

export function TabelaDoPlano({ linhas }: { linhas: readonly LinhaDaTabela[] }) {
  return (
    <View
      style={{
        borderRadius: canto.cartao,
        ...curva,
        borderWidth: 1,
        borderColor: veu.campoBorda,
        backgroundColor: veu.campo,
        paddingVertical: espaco.sm,
        paddingLeft: espaco.lg,
        paddingRight: espaco.sm,
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: espaco.sm,
          bottom: espaco.sm,
          right: espaco.sm,
          width: COLUNA_PLUS,
          borderRadius: canto.dentro,
          ...curva,
          borderWidth: 1,
          borderColor: "rgba(255,224,138,0.4)",
          backgroundColor: plus.coluna,
        }}
      />
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}
      >
        <View style={{ flex: 1 }} />
        <Text
          style={{
            width: COLUNA_GRATIS,
            textAlign: "center",
            ...fonte.forte,
            ...escala.nota,
            color: veu.textoNoVeu,
          }}
        >
          Grátis
        </Text>
        <Text
          style={{
            width: COLUNA_PLUS,
            textAlign: "center",
            ...fonteDoNumero,
            ...escala.legenda,
            letterSpacing: 0.8,
            color: ouro.claro,
          }}
        >
          {SELO_DO_PLANO}
        </Text>
      </View>
      {linhas.map((l) => (
        <View
          key={l.nome}
          accessible
          accessibilityLabel={`${l.nome}. Grátis: ${celulaFalada(l.gratis)}. Plus: ${celulaFalada(l.plus)}.`}
          style={{
            flexDirection: "row",
            alignItems: "center",
            minHeight: 48,
            borderTopWidth: 1,
            borderTopColor: veu.superficieBorda,
          }}
        >
          <Text
            style={{
              flex: 1,
              paddingRight: espaco.sm,
              paddingVertical: espaco.sm,
              ...fonte.media,
              ...escala.legenda,
              color: cor.branco,
            }}
          >
            {l.nome}
          </Text>
          <Valor v={l.gratis} largura={COLUNA_GRATIS} />
          <Valor v={l.plus} largura={COLUNA_PLUS} doPlus />
        </View>
      ))}
    </View>
  );
}

function Valor({ v, largura, doPlus }: { v: Celula; largura: number; doPlus?: boolean }) {
  return (
    <View
      style={{
        width: largura,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 4,
      }}
    >
      {v === true ? (
        doPlus ? (
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: canto.pilula,
              backgroundColor: ouro.claro,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Check size={14} color={cor.texto} strokeWidth={3.2} />
          </View>
        ) : (
          <Check size={17} color={veu.textoNoVeu} strokeWidth={2.8} />
        )
      ) : v == null ? (
        <Minus size={16} color="rgba(221,214,247,0.6)" strokeWidth={2.4} />
      ) : (
        <Text
          style={{
            textAlign: "center",
            ...(doPlus ? fonte.forte : fonte.media),
            ...escala.nota,
            color: doPlus ? cor.branco : veu.textoNoVeu,
          }}
        >
          {v}
        </Text>
      )}
    </View>
  );
}
