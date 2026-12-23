import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Entrada } from "~/componentes/movimento";
import { useNumeroQueCorre } from "~/componentes/plano/pecas";
import { Semente } from "~/componentes/sementinhas/artes";
import { ItemNoPalco, larguraNoPalco, RaiosDourados } from "~/componentes/sementinhas/palco";
import {
  NO_PALCO,
  NO_VITALICIO,
  oQueOPresenteCompra,
  PRESENTE_DO_PLANO,
  quandoOPresenteChega,
  TEXTO_DO_PRESENTE,
} from "~/lib/assinatura/bonus";
import type { ProdutoDaLoja } from "~/lib/assinatura/precos";
import { ITEM_POR_ID } from "~/lib/quartinho/quarto";
import { emMilhares } from "~/lib/quartinho/raros";
import { canto, cor, curva, escala, espaco, fonte, fonteDoNumero, ouro, plus, veu } from "~/tema";

/**
 * O PRESENTE DE QUEM ASSINA (23/12/2026): as sementinhas do plano escolhido, com
 * o que elas compram VIVO no palco (a roda-gigante gira), e, embaixo, para que
 * servem. Trocou o plano, trocam o número e os itens: é a conta do vitalício
 * feita com os olhos.
 *
 * As regras e as frases moram em `lib/assinatura/bonus.ts`. Com a chave
 * `PRESENTE_DO_PLUS` desligada, nada daqui é montado.
 */

const ALTURA_DO_PALCO = 104;

export function PresenteDoPlano({ produto }: { produto: ProdutoDaLoja }) {
  const { plano } = produto;
  const quantas = useNumeroQueCorre(PRESENTE_DO_PLANO[plano], 800);
  return (
    <View
      style={{
        overflow: "hidden",
        borderRadius: canto.cartao,
        ...curva,
        borderWidth: 1,
        borderColor: veu.campoBorda,
        padding: espaco.lg,
        gap: espaco.md,
      }}
    >
      <LinearGradient
        colors={[...plus.fundo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Text
        style={{ ...fonte.forte, ...escala.manchete, textAlign: "center", color: cor.branco }}
        accessibilityRole="header"
      >
        {TEXTO_DO_PRESENTE.titulo}
      </Text>
      <ItensDoPlano key={plano} plano={plano} />
      <View
        accessible
        accessibilityLabel={`${emMilhares(PRESENTE_DO_PLANO[plano])} sementinhas. ${oQueOPresenteCompra(plano)}`}
        style={{ alignItems: "center", gap: 2 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Semente tamanho={30} />
          <Text
            style={{
              ...fonteDoNumero,
              ...escala.titulo1,
              fontVariant: ["tabular-nums"],
              color: ouro.claro,
            }}
          >
            {emMilhares(quantas)}
          </Text>
          <Text style={{ ...fonte.forte, ...escala.manchete, color: cor.branco }}>sementinhas</Text>
        </View>
        <Text style={{ ...fonte.forte, ...escala.legenda, textAlign: "center", color: cor.branco }}>
          {oQueOPresenteCompra(plano)}
        </Text>
      </View>
      {plano === "vitalicio" ? null : (
        <Text style={{ ...fonte.media, ...escala.nota, textAlign: "center", color: ouro.claro }}>
          {NO_VITALICIO}
        </Text>
      )}
      <View style={{ height: 1, backgroundColor: veu.superficieBorda }} />
      <Text style={{ ...fonte.normal, ...escala.nota, textAlign: "center", color: plus.apoio }}>
        {TEXTO_DO_PRESENTE.explica} {quandoOPresenteChega(produto)}
      </Text>
    </View>
  );
}

/** Um a três itens da Casa, lado a lado, no tamanho que cabe na largura do cartão. */
function ItensDoPlano({ plano }: { plano: ProdutoDaLoja["plano"] }) {
  const [largura, setLargura] = useState(0);
  const itens = NO_PALCO[plano].map((id) => ITEM_POR_ID[id]);
  const soma = itens.reduce((s, i) => s + larguraNoPalco(i, ALTURA_DO_PALCO), 0);
  const livre = largura - espaco.md * (itens.length - 1);
  const altura = Math.floor(ALTURA_DO_PALCO * Math.min(1, livre / soma));
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
      style={{ height: ALTURA_DO_PALCO, alignItems: "center", justifyContent: "center" }}
    >
      <RaiosDourados lado={ALTURA_DO_PALCO * 2.4} />
      {largura ? (
        <Entrada deslocamento={8}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.md }}>
            {itens.map((i) => (
              <ItemNoPalco key={i.id} item={i} altura={altura} />
            ))}
          </View>
        </Entrada>
      ) : null}
    </View>
  );
}

/** "+1.500", com a semente: no cartão de cada plano. Quem lê a tela ouve "sementinhas". */
export function EtiquetaDoPresente({
  plano,
  escuro,
  porExtenso,
}: {
  plano: ProdutoDaLoja["plano"];
  /** O cartão está claro (escolhido): a tinta escurece. */
  escuro?: boolean;
  porExtenso?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 4,
        marginTop: espaco.sm,
        paddingLeft: 5,
        paddingRight: espaco.sm + 2,
        paddingVertical: 3,
        borderRadius: canto.pilula,
        backgroundColor: escuro ? "#ffefc4" : "rgba(255,224,138,0.18)",
      }}
    >
      <Semente tamanho={18} />
      <Text
        numberOfLines={1}
        style={{
          ...fonteDoNumero,
          ...escala.nota,
          fontVariant: ["tabular-nums"],
          color: escuro ? cor.texto : ouro.claro,
        }}
      >
        +{emMilhares(PRESENTE_DO_PLANO[plano])}
        {porExtenso ? " sementinhas" : ""}
      </Text>
    </View>
  );
}
