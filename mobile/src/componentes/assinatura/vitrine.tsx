import { Image } from "expo-image";
import Lock from "lucide-react-native/icons/lock";
import Play from "lucide-react-native/icons/play";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from "react-native";
import { selecao, toque } from "~/componentes/base";
import { Cena, type DadosDaCena } from "~/componentes/assinatura/cenas";
import { TituloNoVeu } from "~/componentes/entrada";
import { FIGURA_DO_EXERCICIO } from "~/componentes/figuras-dos-exercicios";
import { Entrada, useMovimentoReduzido } from "~/componentes/movimento";
import { NOME_CURTO } from "~/lib/assinatura/plano";
import type { CenaDaVitrine, IdDaCena } from "~/lib/assinatura/vitrine";
import { ALVO_MINIMO, canto, cor, curva, escala, espaco, fonte, margem, ouro, veu } from "~/tema";

/**
 * O CARROSSEL DO PLUS: um iPhone de cada vez, com a atividade VIVA dentro.
 *
 * A referência é o plano do Marca Ponto (o dono, 20/12/2026: "funcionou muito
 * bem"). Lá dentro do iPhone há uma tela parada; aqui a tela anda: a flor
 * respira, os sons acendem, a personagem se mexe. Tocar abre a amostra, em
 * tela cheia.
 *
 * - Passa sozinho uma volta, devagar, e descansa na primeira. Encostou o dedo,
 *   quem passa é ela. Com "reduzir movimento", nunca passa sozinho.
 * - Quem veio do cadeado de uma atividade (`fica`) quer ver aquela: ele abre
 *   nela e espera.
 * - Só a cena da frente anda, e só as vizinhas dela estão montadas: as outras
 *   são o corpo do aparelho, sem nada dentro.
 * - Embaixo, uma figura por atividade (23/12/2026): ela escolhe por onde olhar, e
 *   vê de uma vez o que o Plus abre. Antes eram cinco pontinhos.
 * - A cena é desenhada na largura de um iPhone de verdade (`TELA_VIRTUAL`) e
 *   reduzida inteira: a letra e os toques ficam na proporção que têm no app.
 */

const TELA_VIRTUAL = 372;
/** A altura da tela do aparelho, em larguras. */
const PROPORCAO = 1.86;
const VAO = espaco.lg + 2;
const PASSA_SOZINHO_MS = 6800;
/** A figura e o nome curto de cada atividade, na fileira de escolher. */
const NA_FILEIRA: Readonly<Record<IdDaCena, { figura: number; nome: string }>> = {
  meditar: { figura: FIGURA_DO_EXERCICIO.meditar, nome: "Meditar" },
  sons: { figura: FIGURA_DO_EXERCICIO.sons, nome: "Sons" },
  mexer: { figura: FIGURA_DO_EXERCICIO.mexer, nome: "Mexer" },
  ler: { figura: FIGURA_DO_EXERCICIO.carta, nome: "Ler" },
  casal: { figura: FIGURA_DO_EXERCICIO.casal, nome: "A dois" },
};
/** Mais que isto, o dedo arrastou: não foi um toque. */
const FOLGA_DO_TOQUE = 10;

export function VitrineDoPlus({
  cenas,
  dados,
  inicio,
  fica,
  pausada,
  sobre,
  aoExperimentar,
}: {
  cenas: readonly CenaDaVitrine[];
  dados: DadosDaCena;
  inicio: number;
  /** Ela veio do cadeado desta atividade: o carrossel não passa sozinho. */
  fica: boolean;
  /** A amostra está aberta, ou o carrossel saiu da tela. */
  pausada: boolean;
  /** A linha em cima do título: por que esta atividade está ali, para ela. */
  sobre: (id: IdDaCena) => string;
  aoExperimentar: (id: IdDaCena) => void;
}) {
  const { width: L, height: A } = useWindowDimensions();
  const reduzido = useMovimentoReduzido();
  const altura = Math.round(Math.max(300, Math.min(A * 0.46, 440)));
  const largura = Math.round(altura / PROPORCAO);
  const passo = largura + VAO;
  const lado = Math.max(0, (L - largura) / 2);

  const x = useRef(new Animated.Value(inicio * passo)).current;
  const lista = useRef<ScrollView>(null);
  const [atual, setAtual] = useState(inicio);
  const [dela, setDela] = useState(false);

  const ir = useCallback(
    (i: number, animado = true) => lista.current?.scrollTo({ x: i * passo, animated: animado }),
    [passo],
  );

  /* Uma volta sozinha, e volta para a primeira. */
  const [volta, setVolta] = useState(false);
  useEffect(() => {
    if (fica || pausada || dela || volta || reduzido || cenas.length < 2) return;
    const t = setTimeout(() => {
      const proxima = (atual + 1) % cenas.length;
      if (proxima === inicio) setVolta(true);
      ir(proxima);
    }, PASSA_SOZINHO_MS);
    return () => clearTimeout(t);
  }, [fica, pausada, dela, volta, reduzido, atual, inicio, cenas.length, ir]);

  const aoRolar = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
        useNativeDriver: Platform.OS !== "web",
        listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / passo);
          setAtual((a) => (i === a || i < 0 || i >= cenas.length ? a : i));
        },
      }),
    [x, passo, cenas.length],
  );

  const cena = cenas[atual] ?? cenas[0]!;
  const escolherPonto = (i: number) => {
    selecao();
    setDela(true);
    ir(Math.max(0, Math.min(cenas.length - 1, i)), !reduzido);
  };

  /* Um peteleco muito rápido acaba antes de a rolagem do iPhone começar, e
     chegava aqui como um toque: em vez de passar a cena, abria a amostra
     (medido no simulador, 20/12/2026). O dedo andou, então passa. Para cima ou
     para baixo, ela queria rolar a tela: não abre nada (22/12/2026). O leitor
     de tela toca sem encostar antes (`null`): é sempre um toque. */
  const ondeEncostou = useRef<{ x: number; y: number } | null>(null);
  const tocarNoAparelho = (i: number, soltou: { x: number; y: number }) => {
    const encostou = ondeEncostou.current ?? soltou;
    const andou = soltou.x - encostou.x;
    const subiu = Math.abs(soltou.y - encostou.y);
    ondeEncostou.current = null;
    if (subiu > FOLGA_DO_TOQUE && subiu > Math.abs(andou)) return;
    if (Math.abs(andou) > FOLGA_DO_TOQUE) return escolherPonto(atual + (andou < 0 ? 1 : -1));
    if (i !== atual) return escolherPonto(i);
    toque();
    setDela(true);
    aoExperimentar(cena.id);
  };

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={`O que o ${NOME_CURTO} abre`}
      accessibilityValue={{ text: `${cena.titulo}. ${cena.etiqueta}` }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        const d = e.nativeEvent.actionName === "increment" ? 1 : -1;
        escolherPonto(atual + d);
      }}
    >
      {/* Ao lado do fechar: uma linha só, na altura dele. */}
      <View
        style={{
          minHeight: ALVO_MINIMO,
          justifyContent: "center",
          paddingHorizontal: margem.foco + 52,
        }}
      >
        <Entrada key={sobre(cena.id)} deslocamento={4}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
            style={{
              ...fonte.forte,
              ...escala.nota,
              textAlign: "center",
              color: veu.destaqueNoVeu,
            }}
          >
            {sobre(cena.id)}
          </Text>
        </Entrada>
      </View>
      {/* O título é o da cena da frente: duas linhas reservadas, para nada pular. */}
      <View
        style={{
          minHeight: escala.titulo1.lineHeight * 2,
          justifyContent: "center",
          paddingHorizontal: margem.foco,
        }}
      >
        <Entrada key={cena.id} deslocamento={8}>
          <TituloNoVeu centro nivel="titulo1">
            {cena.titulo}
          </TituloNoVeu>
        </Entrada>
      </View>

      <Animated.ScrollView
        ref={lista}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={passo}
        disableIntervalMomentum
        scrollEventThrottle={16}
        contentOffset={{ x: inicio * passo, y: 0 }}
        onLayout={() => {
          /* A web ignora o `contentOffset` da abertura. */
          if (Platform.OS === "web" && inicio > 0) ir(inicio, false);
        }}
        onScroll={aoRolar}
        onScrollBeginDrag={() => setDela(true)}
        style={{ marginTop: espaco.lg }}
        contentContainerStyle={{
          paddingHorizontal: lado,
          /* A sombra e a etiqueta que passa do pé do aparelho. */
          paddingTop: espaco.sm,
          paddingBottom: espaco.xl + 4,
          gap: VAO,
        }}
      >
        {cenas.map((c, i) => {
          const faixa = [(i - 1) * passo, i * passo, (i + 1) * passo];
          const perto = Math.abs(i - atual) <= 1;
          return (
            <Animated.View
              key={c.id}
              style={{
                width: largura,
                height: altura,
                transform: reduzido
                  ? []
                  : [
                      {
                        scale: x.interpolate({
                          inputRange: faixa,
                          outputRange: [0.86, 1, 0.86],
                          extrapolate: "clamp",
                        }),
                      },
                    ],
              }}
            >
              <Aparelho largura={largura} altura={altura}>
                {perto ? (
                  <Cena
                    id={c.id}
                    modo="vitrine"
                    viva={i === atual && !pausada}
                    dados={dados}
                    largura={TELA_VIRTUAL}
                    topo={58}
                    pe={34}
                  />
                ) : null}
              </Aparelho>
              {/* O aparelho do lado fica na sombra: um véu por cima, e não a
                    opacidade da cena inteira (que custa uma passada fora da tela). */}
              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  {
                    borderRadius: largura * 0.17,
                    ...curva,
                    backgroundColor: veu.fundoDoVeu,
                    opacity: x.interpolate({
                      inputRange: faixa,
                      outputRange: [0.55, 0, 0.55],
                      extrapolate: "clamp",
                    }),
                  },
                ]}
              />
              <Etiqueta texto={c.etiqueta} />
              {/* O toque é uma folha por cima: a cena tem botões dela (os sons), e
                    aqui tudo é uma coisa só, a porta da amostra. */}
              <Pressable
                accessible={i === atual}
                accessibilityRole="button"
                accessibilityLabel={c.convite}
                onPressIn={(e) => {
                  ondeEncostou.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
                }}
                onPress={(e) =>
                  tocarNoAparelho(i, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })
                }
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          );
        })}
      </Animated.ScrollView>

      <View style={{ alignItems: "center", gap: espaco.xs }}>
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          {cenas.map((c, i) => (
            <Escolha key={c.id} id={c.id} marcada={i === atual} aoTocar={() => escolherPonto(i)} />
          ))}
        </View>
        {/* O convite: a mesma coisa que tocar no aparelho, em palavras. */}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            toque();
            setDela(true);
            aoExperimentar(cena.id);
          }}
          style={({ pressed }) => ({
            minHeight: ALVO_MINIMO,
            flexDirection: "row",
            alignItems: "center",
            gap: espaco.sm,
            paddingHorizontal: espaco.lg + 2,
            borderRadius: canto.pilula,
            borderWidth: 1,
            borderColor: veu.campoBorda,
            backgroundColor: pressed ? veu.superficieAcesa : veu.campo,
          })}
        >
          <Play size={14} color={cor.branco} fill={cor.branco} strokeWidth={2} />
          <Text style={{ ...fonte.forte, ...escala.legenda, color: cor.branco }}>
            {cena.convite}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Uma atividade na fileira: a figura dela, e o aro em quem está na frente. */
function Escolha({
  id,
  marcada,
  aoTocar,
}: {
  id: IdDaCena;
  marcada: boolean;
  aoTocar: () => void;
}) {
  const { figura, nome } = NA_FILEIRA[id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver ${nome}`}
      accessibilityState={{ selected: marcada }}
      onPress={aoTocar}
      style={{ width: 64, alignItems: "center", gap: 2, paddingVertical: 2 }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 2,
          borderColor: marcada ? cor.branco : "transparent",
          backgroundColor: marcada ? veu.superficieAcesa : veu.campo,
        }}
      >
        <Image
          source={figura}
          style={{ width: 34, height: 34 }}
          contentFit="contain"
          accessible={false}
        />
      </View>
      <Text
        numberOfLines={1}
        style={{
          ...(marcada ? fonte.forte : fonte.media),
          ...escala.nota,
          color: marcada ? cor.branco : veu.textoNoVeu,
        }}
      >
        {nome}
      </Text>
    </Pressable>
  );
}

/** O corpo do iPhone: a moldura escura, o fio de luz na borda e a ilha. */
function Aparelho({
  largura,
  altura,
  children,
}: {
  largura: number;
  altura: number;
  children: ReactNode;
}) {
  const moldura = 5;
  const l = largura - moldura * 2;
  const a = altura - moldura * 2;
  const escalaDaTela = l / TELA_VIRTUAL;
  const raioDeFora = Math.round(largura * 0.17);
  return (
    <View
      style={{
        flex: 1,
        borderRadius: raioDeFora,
        ...curva,
        padding: moldura,
        backgroundColor: "#0b0820",
        boxShadow:
          "inset 0px 0px 0px 1px rgba(255,255,255,0.34), 0px 26px 44px -18px rgba(6,3,24,0.85)",
      }}
    >
      <View
        style={{
          width: l,
          height: a,
          borderRadius: raioDeFora - moldura,
          ...curva,
          overflow: "hidden",
          backgroundColor: "#1a1440",
        }}
      >
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: TELA_VIRTUAL,
            height: a / escalaDaTela,
            transform: [{ scale: escalaDaTela }],
            transformOrigin: "top left",
          }}
        >
          {children}
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: Math.round(largura * 0.035),
            alignSelf: "center",
            width: Math.round(largura * 0.28),
            height: Math.round(largura * 0.078),
            borderRadius: 99,
            backgroundColor: "#050310",
          }}
        />
      </View>
    </View>
  );
}

/** A etiqueta que monta no pé do aparelho: o cadeado e o tamanho do que se abre. */
function Etiqueta({ texto }: { texto: string }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: -10, right: -10, bottom: -16, alignItems: "center" }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          minHeight: 34,
          paddingHorizontal: espaco.md + 2,
          borderRadius: canto.pilula,
          ...curva,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.26)",
          backgroundColor: veu.balaoDaTrilha,
          boxShadow: "0px 8px 18px -8px rgba(6,3,24,0.9)",
        }}
      >
        <Lock size={13} color={ouro.claro} strokeWidth={2.6} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={{ ...fonte.forte, ...escala.nota, color: cor.branco, flexShrink: 1 }}
        >
          {texto}
        </Text>
      </View>
    </View>
  );
}
