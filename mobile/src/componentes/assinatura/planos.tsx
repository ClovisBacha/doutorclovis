import { LinearGradient } from "expo-linear-gradient";
import Check from "lucide-react-native/icons/check";
import { useEffect, useRef, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Svg, { Defs, LinearGradient as DegradeSvg, Path, Stop } from "react-native-svg";
import { selecao } from "~/componentes/base";
import { EtiquetaDoPresente } from "~/componentes/assinatura/presente";
import { useMolaDeToque, useMovimentoReduzido } from "~/componentes/movimento";
import { etiquetaDoPresente } from "~/lib/assinatura/bonus";
import type { Plano } from "~/lib/assinatura/plano";
import {
  faixaDoAnual,
  nomeDoPlano,
  notaDoVitalicio,
  porPeriodo,
  subDoCartao,
  type ProdutoDaLoja,
} from "~/lib/assinatura/precos";
import {
  brilhoDe,
  canto,
  cor,
  curva,
  escala,
  espaco,
  fonte,
  fonteDoNumero,
  ouro,
  plus,
  veu,
} from "~/tema";

/**
 * OS TRÊS PLANOS (20/12/2026, no desenho do Marca Ponto): o mensal à esquerda,
 * o anual à direita, mais largo e já escolhido, e o VITALÍCIO na largura
 * inteira, com a cara dele: o violeta fundo e o laço do infinito na luz do
 * amanhecer.
 *
 * O PREÇO COBRADO é o elemento mais forte de cada cartão (Apple 3.1.2); o
 * "equivale a" é a linha miúda. Todo preço é o `displayPrice` do StoreKit.
 * Com a letra do sistema grande, o mensal e o anual descem um embaixo do outro.
 */

/** O branco do cartão aceso sobre o céu escuro (o `luz.cartao` fica cinza no escuro). */
const ACESO = "rgba(255,255,255,0.97)";

export function OsPlanos({
  produtos,
  escolhido,
  comPresente,
  aoEscolher,
}: {
  produtos: readonly ProdutoDaLoja[];
  escolhido: Plano | null;
  /** Cada cartão diz as sementinhas que vêm com ele. */
  comPresente: boolean;
  aoEscolher: (p: Plano) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const de = (p: Plano) => produtos.find((x) => x.plano === p);
  const mensal = de("mensal");
  const anual = de("anual");
  const vitalicio = de("vitalicio");
  const empilhar = fontScale > 1.25 || width < 340 || !!mensal?.oferta || !mensal || !anual;
  const faixa = faixaDoAnual(produtos);
  return (
    <View accessibilityRole="radiogroup" style={{ gap: espaco.md }}>
      <View
        style={{
          flexDirection: empilhar ? "column-reverse" : "row",
          alignItems: "stretch",
          gap: espaco.md,
          /* A faixa do anual monta 13 pontos acima do cartão. */
          paddingTop: faixa ? 13 : 0,
        }}
      >
        {mensal ? (
          <CartaoDaAssinatura
            produto={mensal}
            marcado={escolhido === "mensal"}
            comPresente={comPresente}
            aoEscolher={() => aoEscolher("mensal")}
            estilo={empilhar ? null : { flex: 1 }}
          />
        ) : null}
        {anual ? (
          <CartaoDaAssinatura
            produto={anual}
            marcado={escolhido === "anual"}
            comPresente={comPresente}
            faixa={faixa}
            aoEscolher={() => aoEscolher("anual")}
            estilo={empilhar ? null : { flex: 1.32 }}
          />
        ) : null}
      </View>
      {vitalicio ? (
        <CartaoVitalicio
          produto={vitalicio}
          nota={notaDoVitalicio(produtos)}
          marcado={escolhido === "vitalicio"}
          comPresente={comPresente}
          aoEscolher={() => aoEscolher("vitalicio")}
        />
      ) : null}
    </View>
  );
}

/** A mola do toque, e o respiro de quando o cartão acende. */
function useAcender(marcado: boolean) {
  const mola = useMolaDeToque(0.97);
  const reduzido = useMovimentoReduzido();
  const respiro = useRef(new Animated.Value(1)).current;
  const antes = useRef(marcado);
  useEffect(() => {
    const acendeu = marcado && !antes.current;
    antes.current = marcado;
    if (!acendeu || reduzido) return;
    respiro.setValue(0.97);
    Animated.spring(respiro, {
      toValue: 1,
      useNativeDriver: true,
      speed: 18,
      bounciness: 12,
    }).start();
  }, [marcado, reduzido, respiro]);
  return { mola, escala: Animated.multiply(mola.escala, respiro) };
}

function Escolha({
  produto,
  marcado,
  extra,
  aoEscolher,
  estilo,
  children,
}: {
  produto: ProdutoDaLoja;
  marcado: boolean;
  extra?: string | null;
  aoEscolher: () => void;
  estilo?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { mola, escala: tamanho } = useAcender(marcado);
  const rotulo = [
    `Plano ${nomeDoPlano(produto.plano).toLowerCase()}`,
    `${produto.precoTexto} ${porPeriodo(produto.plano)}`,
    subDoCartao(produto).replace("\n", ", "),
    extra,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={rotulo}
      accessibilityState={{ checked: marcado, selected: marcado }}
      onPressIn={mola.aoPressionar}
      onPressOut={mola.aoSoltar}
      onPress={() => {
        if (!marcado) selecao();
        aoEscolher();
      }}
      style={estilo}
    >
      <Animated.View style={{ flexGrow: 1, transform: [{ scale: tamanho }] }}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

function CartaoDaAssinatura({
  produto,
  marcado,
  faixa,
  comPresente,
  aoEscolher,
  estilo,
}: {
  produto: ProdutoDaLoja;
  marcado: boolean;
  comPresente: boolean;
  /** "ECONOMIZE 76%", só no anual e só com 10% ou mais. */
  faixa?: string | null;
  aoEscolher: () => void;
  estilo?: StyleProp<ViewStyle>;
}) {
  const tinta = marcado ? cor.texto : cor.branco;
  const apoio = marcado ? cor.textoApagado : veu.textoNoVeu;
  return (
    <Escolha
      produto={produto}
      marcado={marcado}
      extra={[faixa?.toLowerCase(), comPresente ? etiquetaDoPresente(produto.plano) : null]
        .filter(Boolean)
        .join(", ")}
      aoEscolher={aoEscolher}
      estilo={estilo}
    >
      <View
        style={[
          {
            flexGrow: 1,
            minHeight: 138,
            borderRadius: canto.cartao,
            ...curva,
            borderWidth: 2,
            borderColor: marcado ? cor.primaria : veu.campoBorda,
            backgroundColor: marcado ? ACESO : veu.campo,
            paddingHorizontal: espaco.lg - 2,
            paddingTop: faixa ? espaco.lg + 4 : espaco.lg,
            paddingBottom: espaco.md + 2,
          },
          marcado
            ? {
                boxShadow: `${brilhoDe(cor.primaria, 0.7).boxShadow}, 0px 20px 44px -20px rgba(10,6,40,0.6)`,
              }
            : null,
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
          <Text style={{ flex: 1, ...fonte.forte, ...escala.manchete, color: tinta }}>
            {nomeDoPlano(produto.plano)}
          </Text>
          <Radio marcado={marcado} />
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={{
            marginTop: espaco.sm,
            ...fonteDoNumero,
            ...escala.titulo2,
            fontVariant: ["tabular-nums"],
            color: tinta,
          }}
        >
          {produto.precoTexto}
        </Text>
        <Text style={{ ...fonte.forte, ...escala.nota, color: tinta }}>
          {porPeriodo(produto.plano)}
        </Text>
        <Text style={{ marginTop: 4, ...fonte.normal, ...escala.nota, color: apoio }}>
          {subDoCartao(produto)}
        </Text>
        {comPresente ? <EtiquetaDoPresente plano={produto.plano} escuro={marcado} /> : null}
      </View>
      {faixa ? <Faixa texto={faixa} /> : null}
    </Escolha>
  );
}

export function CartaoVitalicio({
  produto,
  nota,
  marcado,
  comPresente,
  aoEscolher,
}: {
  produto: ProdutoDaLoja;
  /** "O preço de 2 anos e meio do anual. Depois, é seu." (a conta dos preços da loja). */
  nota: string | null;
  marcado: boolean;
  comPresente: boolean;
  aoEscolher: () => void;
}) {
  return (
    <Escolha
      produto={produto}
      marcado={marcado}
      extra={[nota, comPresente ? etiquetaDoPresente("vitalicio") : null].filter(Boolean).join(" ")}
      aoEscolher={aoEscolher}
      estilo={{ alignSelf: "stretch" }}
    >
      <View
        style={{
          borderRadius: canto.cartao,
          ...curva,
          boxShadow: marcado
            ? `0px 0px 0px 3px rgba(255,224,138,0.28), 0px 22px 44px -18px rgba(90,40,190,0.9)`
            : "0px 18px 36px -20px rgba(10,6,40,0.8)",
        }}
      >
        <View
          style={{
            overflow: "hidden",
            borderRadius: canto.cartao,
            ...curva,
            borderWidth: 2,
            borderColor: marcado ? plus.bordaAcesa : plus.borda,
            paddingHorizontal: espaco.lg,
            paddingVertical: espaco.lg,
            gap: espaco.sm,
          }}
        >
          <LinearGradient
            colors={[...plus.fundo]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LacoDoInfinito />
          <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
            <Text style={{ ...fonte.forte, ...escala.manchete, color: cor.branco }}>
              {nomeDoPlano("vitalicio")}
            </Text>
            <View
              style={{
                borderRadius: canto.pilula,
                backgroundColor: ouro.claro,
                paddingHorizontal: espaco.sm + 2,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{ ...fonteDoNumero, ...escala.nota, letterSpacing: 0.6, color: cor.texto }}
              >
                PARA SEMPRE
              </Text>
            </View>
            <View style={{ flex: 1 }} />
            <Radio marcado={marcado} dourado />
          </View>
          {/* O texto mora à esquerda; o laço, no terço livre da direita. */}
          <View style={{ maxWidth: "64%", alignItems: "flex-start" }}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={{
                ...fonteDoNumero,
                ...escala.titulo1,
                fontVariant: ["tabular-nums"],
                color: cor.branco,
                flexShrink: 1,
              }}
            >
              {produto.precoTexto}
            </Text>
            <Text style={{ ...fonte.forte, ...escala.legenda, color: cor.branco }}>uma vez só</Text>
          </View>
          <Text style={{ maxWidth: "64%", ...fonte.media, ...escala.nota, color: plus.apoio }}>
            {nota ?? "Sem renovação. É seu."}
          </Text>
          {comPresente ? <EtiquetaDoPresente plano="vitalicio" porExtenso /> : null}
        </View>
      </View>
    </Escolha>
  );
}

/**
 * O LAÇO DO INFINITO: o traço largo na luz do amanhecer, com um fio de brilho
 * por cima. Desenhado por código (vetor), parado: o cartão já é o mais forte.
 */
function LacoDoInfinito() {
  const d = "M60 44C44 20 14 18 14 44s30 24 46 0 46-26 46 0-30 24-46 0Z";
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        right: -10,
        bottom: 2,
        width: 146,
        height: 107,
        opacity: 0.95,
      }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 120 88">
        <Defs>
          <DegradeSvg id="laco" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={plus.laco[0]} />
            <Stop offset="0.5" stopColor={plus.laco[1]} />
            <Stop offset="1" stopColor={plus.laco[2]} />
          </DegradeSvg>
        </Defs>
        <Path
          d={d}
          fill="none"
          stroke="url(#laco)"
          strokeWidth={11}
          strokeLinejoin="round"
          opacity={0.42}
        />
        <Path
          d={d}
          fill="none"
          stroke="#ffffff"
          strokeWidth={1.4}
          strokeLinejoin="round"
          opacity={0.5}
        />
      </Svg>
    </View>
  );
}

/** O círculo da escolha: vazio no escuro; aceso, cheio e com o visto. */
function Radio({ marcado, dourado }: { marcado: boolean; dourado?: boolean }) {
  return (
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: canto.pilula,
        borderWidth: marcado ? 0 : 2,
        borderColor: "rgba(255,255,255,0.6)",
        backgroundColor: marcado ? (dourado ? ouro.claro : cor.primaria) : "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {marcado ? (
        <Check size={14} color={dourado ? cor.texto : cor.branco} strokeWidth={3} />
      ) : null}
    </View>
  );
}

/** A faixa dourada que monta no alto do cartão do anual. */
function Faixa({ texto }: { texto: string }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top: -13, left: 0, right: 0, alignItems: "center" }}
    >
      <View
        style={{
          borderRadius: canto.pilula,
          ...curva,
          overflow: "hidden",
          paddingHorizontal: espaco.md + 2,
          paddingVertical: 5,
          boxShadow: "0px 6px 14px -6px rgba(140,90,0,0.7)",
        }}
      >
        <LinearGradient
          colors={[ouro.claro, ouro.medio]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Text style={{ ...fonteDoNumero, ...escala.nota, letterSpacing: 0.6, color: cor.texto }}>
          {texto}
        </Text>
      </View>
    </View>
  );
}

/* ── O esqueleto ──────────────────────────────────────────────────────── */

/**
 * O ESQUELETO CALMO enquanto a App Store responde: os três cartões apagados,
 * no lugar deles, respirando devagar (parados com "reduzir movimento"). Nenhum
 * número: o preço só aparece quando a Apple o diz.
 */
export function EsqueletoDosPlanos() {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    if (reduzido) return;
    const ir = (para: number) =>
      Animated.timing(v, {
        toValue: para,
        duration: 900,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const laco = Animated.loop(Animated.sequence([ir(1), ir(0.55)]));
    laco.start();
    return () => laco.stop();
  }, [reduzido, v]);
  return (
    <Animated.View
      accessible
      accessibilityLabel="Carregando os planos"
      style={{ gap: espaco.md, opacity: v }}
    >
      <View style={{ flexDirection: "row", gap: espaco.md }}>
        <Vulto estilo={{ flex: 1, height: 138 }} />
        <Vulto estilo={{ flex: 1.32, height: 138 }} />
      </View>
      <Vulto estilo={{ height: 128 }} />
    </Animated.View>
  );
}

function Vulto({ estilo }: { estilo: ViewStyle }) {
  return (
    <View
      style={[
        {
          borderRadius: canto.cartao,
          ...curva,
          borderWidth: 1,
          borderColor: veu.campoBorda,
          backgroundColor: veu.campo,
          padding: espaco.lg,
          gap: espaco.md,
        },
        estilo,
      ]}
    >
      <View
        style={{ width: "46%", height: 12, borderRadius: 6, backgroundColor: veu.campoBorda }}
      />
      <View
        style={{ width: "68%", height: 20, borderRadius: 8, backgroundColor: veu.campoBorda }}
      />
      <View style={{ width: "58%", height: 9, borderRadius: 5, backgroundColor: veu.campo }} />
    </View>
  );
}
