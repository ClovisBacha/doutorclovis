import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { selecao } from "~/componentes/base";
import { useMolaDeToque, useMovimentoReduzido } from "~/componentes/movimento";
import { ARTE, ARTE_ACESA } from "~/componentes/quartinho/artes";
import { ARTE_DO_PACOTE, Semente } from "~/componentes/sementinhas/artes";
import type { EmVista } from "~/componentes/sementinhas/palco";
import { emMilhares, RARIDADES_DA_CASA, RARO_POR_ID } from "~/lib/quartinho/raros";
import type { IdDoItem } from "~/lib/quartinho/quarto";
import {
  aMaisQueOMenor,
  leituraDoPacote,
  melhorPreco,
  PACOTE_POR_ID,
  pacotesEmOrdem,
  type IdDoPacote,
  type PacoteDaLoja,
} from "~/lib/sementinhas/pacotes";
import { canto, cor, curva, escala, espaco, fonte, fonteDoNumero, ouro, veu } from "~/tema";

/**
 * OS TRÊS PACOTES, lado a lado (22/12/2026): a comparação se faz de relance, sem
 * rolar. A arte cresce com o pacote e monta por cima do cartão; o "+49%" é o selo
 * dourado; o preço é o do StoreKit e fica no pé de cada um.
 */

/** Quanto a arte sobe acima do cartão. */
export const SOBE = 26;
const VAO = espaco.sm;

/** O fundo do cartão escolhido: o violeta que acende, com a borda de ouro. */
const ACESO = ["rgba(150,112,255,0.62)", "rgba(92,58,190,0.62)"] as const;
const TINTA_DO_OURO = "#4a2a00";

export function OsPacotes({
  loja,
  escolhido,
  completa,
  largura,
  aoEscolher,
}: {
  loja: readonly PacoteDaLoja[];
  escolhido: IdDoPacote | null;
  /** O pacote que fecha a conta do item em vista (o menor que basta). */
  completa: IdDoPacote | null;
  /** A largura útil da fileira. */
  largura: number;
  aoEscolher: (id: IdDoPacote) => void;
}) {
  const ordem = pacotesEmOrdem(loja);
  const aMais = aMaisQueOMenor(loja);
  const melhor = melhorPreco(loja);
  const cada = (largura - VAO * (ordem.length - 1)) / ordem.length;
  return (
    <View
      accessibilityRole="radiogroup"
      style={{ flexDirection: "row", gap: VAO, paddingTop: SOBE }}
    >
      {ordem.map((p) => (
        <Cartao
          key={p.id}
          pacote={p}
          aMais={aMais[p.id]}
          selo={p.id === completa ? "É o que falta" : p.id === melhor ? "Melhor preço" : null}
          largura={cada}
          marcado={p.id === escolhido}
          aoEscolher={() => aoEscolher(p.id)}
        />
      ))}
    </View>
  );
}

/** A arte cresce com o pacote: o tamanho também conta quanto vem dentro. */
const TAMANHO: Record<IdDoPacote, number> = { saquinho: 0.72, cesta: 0.84, carroca: 0.98 };

function Cartao({
  pacote,
  aMais,
  selo,
  largura,
  marcado,
  aoEscolher,
}: {
  pacote: PacoteDaLoja;
  aMais?: number;
  selo: string | null;
  largura: number;
  marcado: boolean;
  aoEscolher: () => void;
}) {
  const { nome, sementinhas } = PACOTE_POR_ID[pacote.id];
  const mola = useMolaDeToque(0.96);
  const reduzido = useMovimentoReduzido();
  /* Escolhida, a arte dá um pulinho: é o "peguei" de um jogo. */
  const pulo = useRef(new Animated.Value(1)).current;
  const antes = useRef(marcado);
  useEffect(() => {
    const acendeu = marcado && !antes.current;
    antes.current = marcado;
    if (!acendeu || reduzido) return;
    pulo.setValue(0.86);
    Animated.spring(pulo, {
      toValue: 1,
      useNativeDriver: true,
      speed: 14,
      bounciness: 16,
    }).start();
  }, [marcado, pulo, reduzido]);
  const arte = Math.min(largura, 124);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: marcado }}
      accessibilityLabel={leituraDoPacote(pacote, aMais, selo)}
      onPressIn={mola.aoPressionar}
      onPressOut={mola.aoSoltar}
      onPress={() => {
        selecao();
        aoEscolher();
      }}
      style={{ width: largura }}
    >
      <Animated.View style={{ transform: [{ scale: mola.escala }] }}>
        <View
          style={{
            borderRadius: canto.dentro,
            ...curva,
            borderWidth: 2,
            borderColor: marcado ? ouro.claro : "rgba(255,255,255,0.16)",
            backgroundColor: veu.superficie,
            paddingTop: arte - SOBE + 4,
            paddingBottom: 6,
            paddingHorizontal: 6,
            alignItems: "center",
          }}
        >
          {marcado ? (
            <LinearGradient
              colors={[...ACESO]}
              style={[StyleSheet.absoluteFill, { borderRadius: canto.dentro - 2, ...curva }]}
            />
          ) : null}
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.15}
            adjustsFontSizeToFit
            style={{ ...fonte.media, ...escala.nota, color: veu.textoNoVeu }}
          >
            {nome}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Semente tamanho={18} />
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
              style={{
                ...fonteDoNumero,
                fontSize: 24,
                lineHeight: 30,
                letterSpacing: -0.4,
                paddingRight: 1,
                color: cor.branco,
                fontVariant: ["tabular-nums"],
              }}
            >
              {emMilhares(sementinhas)}
            </Text>
          </View>
          <View
            style={{
              alignSelf: "stretch",
              marginTop: 6,
              minHeight: 34,
              borderRadius: canto.campo,
              ...curva,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: marcado ? cor.branco : "rgba(255,255,255,0.14)",
            }}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              adjustsFontSizeToFit
              style={{
                ...fonte.forte,
                ...escala.chamada,
                color: marcado ? cor.texto : cor.branco,
                fontVariant: ["tabular-nums"],
              }}
            >
              {pacote.precoTexto}
            </Text>
          </View>
        </View>
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -SOBE,
            left: (largura - arte) / 2,
            width: arte,
            height: arte,
            alignItems: "center",
            justifyContent: "flex-end",
            transform: [{ scale: pulo }],
          }}
        >
          <Image
            source={ARTE_DO_PACOTE[pacote.id]}
            style={{ width: arte * TAMANHO[pacote.id], height: arte * TAMANHO[pacote.id] }}
            contentFit="contain"
            contentPosition="bottom"
            accessible={false}
          />
        </Animated.View>
        {aMais ? <SeloDoAMais pct={aMais} topo={arte - SOBE - 26} /> : null}
        {selo ? <Etiqueta texto={selo} /> : null}
      </Animated.View>
    </Pressable>
  );
}

/** O selo dourado do "+49%", no canto de baixo da arte. */
function SeloDoAMais({ pct, topo }: { pct: number; topo: number }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: topo,
        right: -3,
        borderRadius: 999,
        paddingHorizontal: 7,
        height: 24,
        justifyContent: "center",
        overflow: "hidden",
        transform: [{ rotate: "-6deg" }],
        boxShadow: "0px 4px 10px -4px rgba(20,10,60,0.7)",
      }}
    >
      <LinearGradient colors={["#fff0b8", ouro.medio]} style={StyleSheet.absoluteFill} />
      <Text
        maxFontSizeMultiplier={1.1}
        style={{ ...fonteDoNumero, fontSize: 15, lineHeight: 19, color: TINTA_DO_OURO }}
      >
        +{pct}%
      </Text>
    </View>
  );
}

/** A etiqueta em cima do pacote: "É o que falta", "Melhor preço". */
function Etiqueta({ texto }: { texto: string }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top: -SOBE - 16, left: -4, right: -4, alignItems: "center" }}
    >
      <View
        style={{
          height: 22,
          paddingHorizontal: 9,
          borderRadius: 999,
          justifyContent: "center",
          backgroundColor: cor.branco,
        }}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.05}
          style={{ ...fonte.forte, fontSize: 13, lineHeight: 17, color: cor.primariaEscura }}
        >
          {texto}
        </Text>
      </View>
    </View>
  );
}

/** Três cartões apagados, enquanto a App Store responde. */
export function EsqueletoDosPacotes({ largura }: { largura: number }) {
  const cada = (largura - VAO * 2) / 3;
  return (
    <View
      accessible
      accessibilityLabel="Carregando os pacotes"
      style={{ flexDirection: "row", gap: VAO, paddingTop: SOBE }}
    >
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            width: cada,
            height: Math.min(cada, 124) - SOBE + 4 + 18 + 30 + 6 + 34 + 10,
            borderRadius: canto.dentro,
            ...curva,
            backgroundColor: veu.superficie,
          }}
        />
      ))}
    </View>
  );
}

/* ── A fileira dos itens ──────────────────────────────────────────────── */

const LADO = 62;

/**
 * O QUE DÁ PARA LEVAR: os raros que ela ainda não tem. Com o pacote escolhido,
 * os que cabem ficam acesos. Tocar num deles o põe no palco.
 */
export function Vitrine({
  itens,
  emVista,
  alcance,
  aoTocar,
}: {
  itens: readonly EmVista[];
  emVista: IdDoItem | null;
  /** Até quanto ela chega com o pacote escolhido (o saldo mais ele). */
  alcance: number;
  aoTocar: (id: IdDoItem) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      /* Vai de ponta a ponta da tela, e começa na margem. */
      style={{ marginHorizontal: -espaco.lg }}
      contentContainerStyle={{ paddingHorizontal: espaco.lg, paddingVertical: 4, gap: espaco.sm }}
    >
      {itens.map(({ item, preco }) => {
        const raro = RARO_POR_ID[item.id];
        const r = raro ? RARIDADES_DA_CASA[raro.raridade] : null;
        const cabe = preco <= alcance;
        const aqui = item.id === emVista;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: aqui }}
            accessibilityLabel={`${item.nome}, ${emMilhares(preco)} sementinhas${cabe ? ", dá para levar com este pacote" : ""}`}
            onPress={() => {
              selecao();
              aoTocar(item.id);
            }}
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}
          >
            <LinearGradient
              colors={r ? [...r.fundo] : ["#ffffff", "#efe6ff"]}
              style={{
                width: LADO,
                height: LADO,
                borderRadius: canto.campo + 4,
                ...curva,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                borderWidth: aqui ? 3 : 1.5,
                borderColor: aqui ? ouro.medio : (r?.borda ?? "rgba(255,255,255,0.9)"),
                opacity: cabe || aqui ? 1 : 0.42,
              }}
            >
              <Image
                /* A floresta acesa é a da noite: neste tamanho, um quadrado escuro. */
                source={item.mural ? ARTE[item.id] : (ARTE_ACESA[item.id] ?? ARTE[item.id])}
                style={
                  item.mural ? StyleSheet.absoluteFill : { width: LADO - 14, height: LADO - 14 }
                }
                contentFit={item.mural ? "cover" : "contain"}
                accessible={false}
              />
            </LinearGradient>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
