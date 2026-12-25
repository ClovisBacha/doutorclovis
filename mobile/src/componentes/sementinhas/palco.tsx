import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { Entrada, Flutuar, rajada, useMovimentoReduzido } from "~/componentes/movimento";
import { ARTE, ARTE_ACESA } from "~/componentes/quartinho/artes";
import { EtiquetaDaRaridade } from "~/componentes/quartinho/compra";
import type { LuzNaPele } from "~/componentes/quartinho/pele";
import { ehVivo, RaroVivo, VagaLumesDaFloresta } from "~/componentes/quartinho/raros";
import {
  BOLHA_JARDINEIRA,
  PROPORCAO_DA_JARDINEIRA,
  RAIOS,
  Semente,
} from "~/componentes/sementinhas/artes";
import { TextoNoVeu, TituloNoVeu } from "~/componentes/entrada";
import type { ItemDoQuarto } from "~/lib/quartinho/quarto";
import { emMilhares, RARO_POR_ID } from "~/lib/quartinho/raros";
import {
  depoisDoPacote,
  fraseDoPacote,
  fraseDoQueCabe,
  type IdDoPacote,
} from "~/lib/sementinhas/pacotes";
import { cor, escala, espaco, fonte, ouro } from "~/tema";

/**
 * O PALCO da página das sementinhas: o item que ela quer, VIVO (a roda-gigante
 * gira ali mesmo, a mesma peça da Casa), com a barra que enche conforme o pacote
 * escolhido. Sem item em vista, a Bolha jardineira.
 */

export type EmVista = { item: ItemDoQuarto; preco: number };

export const ALTURA_DA_BARRA = 14;

/** Os raios dourados girando devagar atrás de quem está no palco. */
export function RaiosDourados({ lado }: { lado: number }) {
  const reduzido = useMovimentoReduzido();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido) return;
    const a = rajada(
      Animated.timing(t, {
        toValue: 1,
        duration: 26_000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      1,
      2500,
    );
    a.start();
    return () => a.stop();
  }, [reduzido, t]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: lado,
        height: lado,
        transform: [
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) },
        ],
      }}
    >
      <Image source={RAIOS} style={{ flex: 1 }} contentFit="contain" accessible={false} />
    </Animated.View>
  );
}

/** O item aceso, em pleno dia: nada de noite nem de luz de fora no palco. */
function useLuzCheia(): LuzNaPele {
  const [luz] = useState<LuzNaPele>(() => ({
    noite: false,
    escuro: 0,
    claro: new Animated.Value(0),
    tom: cor.branco,
    jaClareou: false,
    aceso: new Animated.Value(1),
  }));
  return luz;
}

/** A largura do item numa altura: o muito largo (a floresta, a nuvem) fica mais baixo. */
export const larguraNoPalco = (item: ItemDoQuarto, altura: number): number =>
  Math.min(altura / item.proporcao, altura * 1.35);

/** Um item da Casa fora dela, aceso e se mexendo: aqui e no presente de quem assina. */
export function ItemNoPalco({ item, altura }: { item: ItemDoQuarto; altura: number }) {
  const luz = useLuzCheia();
  const largura = larguraNoPalco(item, altura);
  const h = largura * item.proporcao;
  return (
    <View style={{ width: largura, height: h }} accessible={false}>
      {ehVivo(item.id) ? (
        <RaroVivo
          id={item.id}
          largura={largura}
          altura={h}
          acesa
          viva
          luz={luz}
          arte={ARTE[item.id]}
          arteAcesa={ARTE_ACESA[item.id]}
        />
      ) : item.mural ? (
        /* A floresta é uma parede, e não um objeto recortado: ganha canto. E vem a
           do dia, com os vaga-lumes: a da noite sumia no céu escuro da página. */
        <View style={{ flex: 1, borderRadius: 22, overflow: "hidden" }}>
          <Image source={ARTE[item.id]} style={{ flex: 1 }} contentFit="cover" accessible={false} />
          <VagaLumesDaFloresta vez={1} viva largura={largura} altura={h} />
        </View>
      ) : (
        <Image
          source={ARTE_ACESA[item.id] ?? ARTE[item.id]}
          style={{ flex: 1 }}
          contentFit="contain"
          accessible={false}
        />
      )}
    </View>
  );
}

export function Palco({
  emVista,
  saldo,
  pacote,
  arte,
}: {
  emVista: EmVista | null;
  saldo: number | null;
  pacote: IdDoPacote | null;
  /** A altura do que está no palco. */
  arte: number;
}) {
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ height: arte, alignItems: "center", justifyContent: "center" }}>
        <RaiosDourados lado={arte * 2.1} />
        {emVista ? (
          <Entrada key={emVista.item.id} deslocamento={10}>
            <ItemNoPalco item={emVista.item} altura={arte} />
          </Entrada>
        ) : (
          <Flutuar amplitude={4}>
            <Image
              source={BOLHA_JARDINEIRA}
              style={{ height: arte, width: arte / PROPORCAO_DA_JARDINEIRA }}
              contentFit="contain"
              accessible={false}
            />
          </Flutuar>
        )}
      </View>
      {emVista ? (
        <SobreOItem emVista={emVista} saldo={saldo} pacote={pacote} />
      ) : (
        <View style={{ marginTop: espaco.md, gap: 6 }}>
          <TituloNoVeu centro nivel="titulo1">
            Mais sementinhas
          </TituloNoVeu>
          <TextoNoVeu centro nivel="legenda">
            {pacote ? fraseDoQueCabe(pacote) : "Escolha um pacote e leve o que ainda falta."}
          </TextoNoVeu>
        </View>
      )}
    </View>
  );
}

function SobreOItem({
  emVista,
  saldo,
  pacote,
}: {
  emVista: EmVista;
  saldo: number | null;
  pacote: IdDoPacote | null;
}) {
  const { item, preco } = emVista;
  const raro = RARO_POR_ID[item.id];
  const depois = pacote && saldo != null ? depoisDoPacote(saldo, pacote, preco) : null;
  const jaDa = saldo != null && saldo >= preco;
  const frase =
    saldo == null || !pacote
      ? null
      : jaDa
        ? "Você já pode levar este, sem pacote nenhum."
        : fraseDoPacote(saldo, pacote, preco);
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", marginTop: espaco.md, gap: 6 }}>
      <TituloNoVeu centro nivel="titulo1">
        {item.nome}
      </TituloNoVeu>
      <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
        {raro ? <EtiquetaDaRaridade raridade={raro.raridade} /> : null}
        <View
          accessible
          accessibilityLabel={`Custa ${emMilhares(preco)} sementinhas`}
          style={{ flexDirection: "row", alignItems: "center", gap: 3 }}
        >
          <Semente tamanho={20} />
          <Text style={{ ...fonte.titulo, ...escala.manchete, color: cor.branco }}>
            {emMilhares(preco)}
          </Text>
        </View>
      </View>
      {saldo != null ? (
        <View style={{ alignSelf: "stretch", marginTop: espaco.xs, gap: 6 }}>
          <Barra parte={saldo / preco} depois={(depois?.novo ?? saldo) / preco} />
          {frase ? (
            <Text
              accessibilityLiveRegion="polite"
              style={{
                ...fonte.forte,
                ...escala.legenda,
                textAlign: "center",
                color: depois?.completa || jaDa ? ouro.claro : cor.branco,
              }}
            >
              {frase}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const entre0e1 = (n: number) => Math.max(0, Math.min(1, n));

/** O que ela já tem (ouro cheio) e até onde o pacote leva (ouro claro, que anda). */
function Barra({ parte, depois }: { parte: number; depois: number }) {
  const [largura, setLargura] = useState(0);
  return (
    <View
      accessible={false}
      onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
      style={{
        height: ALTURA_DA_BARRA,
        borderRadius: 999,
        overflow: "hidden",
        backgroundColor: "rgba(255,255,255,0.16)",
      }}
    >
      {largura ? (
        <>
          <Enche ate={entre0e1(depois)} largura={largura}>
            <View style={{ flex: 1, backgroundColor: "rgba(255,224,138,0.5)" }} />
          </Enche>
          <Enche ate={entre0e1(parte)} largura={largura}>
            <LinearGradient
              colors={[ouro.claro, ouro.medio]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{ flex: 1, borderRadius: 999 }}
            />
          </Enche>
        </>
      ) : null}
    </View>
  );
}

function Enche({ ate, largura, children }: { ate: number; largura: number; children: ReactNode }) {
  const reduzido = useMovimentoReduzido();
  const x = useRef(new Animated.Value(-largura)).current;
  useEffect(() => {
    const para = -largura * (1 - ate);
    if (reduzido) {
      x.setValue(para);
      return;
    }
    const a = Animated.spring(x, {
      toValue: para,
      useNativeDriver: true,
      speed: 7,
      bounciness: 3,
    });
    a.start();
    return () => a.stop();
  }, [ate, largura, reduzido, x]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: x }] }]}>
      {children}
    </Animated.View>
  );
}
