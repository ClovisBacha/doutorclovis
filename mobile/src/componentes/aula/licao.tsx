import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { PainelDaBolha } from "~/componentes/bolha/conversa";
import { sombraDoTexto, type Ceu } from "~/componentes/ceu-vivo";
import { FIGURA_DO_ASSUNTO, FIGURA_DO_SABIA } from "~/componentes/figuras-dos-exercicios";
import { Faiscas } from "~/componentes/jornada/efeitos";
import { BolhaDeSabao } from "~/componentes/jornada/flor-de-bolhas";
import { Bolha } from "~/componentes/jornada/pecas";
import {
  Entrada,
  useMovimentoReduzido,
  useParalaxe,
  vaivemQueDescansa,
} from "~/componentes/movimento";
import { falaDaLicao } from "~/lib/bolha/falas-do-jogo";
import { assuntoDaAula, type Cartao } from "~/lib/jornada/licao-em-cartoes";
import { escala, espaco, florDoRespiro, folha, fonte } from "~/tema";

/**
 * A LIÇÃO, CARTÃO A CARTÃO (17/12/2026, o dono: "mais claras [...] mais
 * interativo [...] mais imersivo, um pouco mais tecnológico"). Era um artigo
 * num cartão branco. Agora a Bolha conta uma ideia de cada vez, num balão que
 * sai dela, e o objeto do assunto (o mesmo desenho da Casa) gira e muda de
 * lugar conforme o dedo passa de um cartão para o outro. No fim, o "Você
 * sabia?" vem dentro de uma bolha de sabão, que ela estoura.
 *
 * Passa-se por três caminhos: o botão do pé, um toque no cartão ou o arrasto.
 * A Bolha e o objeto são UM par só, atrás das páginas, e andam pelo valor da
 * rolagem (no fio nativo): nada troca de lugar aos pulos.
 */

const LADO_DA_FIGURA = 186;
const LADO_DA_BOLHA = 136;
/** Onde a Bolha fica em relação ao meio da tela, e de onde sai o bico do balão. */
const LUGAR_DA_BOLHA = -62;
const LADO_DO_SABAO = 232;
/** Na capa o par chega mais perto do título, só na folga que o palco tem em cima. */
const PALCO_JUSTO = 232;

export function LicaoEmCartoes({
  cartoes,
  D,
  semana,
  total,
  indice,
  aoMudar,
  estourada,
  aoEstourar,
  ceu,
  rodape,
}: {
  cartoes: readonly Cartao[];
  D: number;
  semana: number | null;
  /** Quantas perguntas vêm depois (a Bolha avisa na capa). */
  total: number;
  indice: number;
  aoMudar: (indice: number) => void;
  /** A bolha do "Você sabia?" já estourou? (o botão do pé também a estoura) */
  estourada: boolean;
  aoEstourar: () => void;
  ceu: Ceu;
  /** O que fica no fim da lição: o aviso, as fontes e o "achei um erro". */
  rodape: ReactNode;
}) {
  const reduzido = useMovimentoReduzido();
  const { x: inclinaX, y: inclinaY } = useParalaxe();
  const [area, setArea] = useState({ largura: 0, altura: 0 });
  const [alturaDaCapa, setAlturaDaCapa] = useState(132);
  const rolagem = useRef<ScrollView>(null);
  const x = useRef(new Animated.Value(0)).current;
  const naPagina = useRef(0);
  const { largura, altura } = area;
  const palco = Math.round(Math.min(264, Math.max(176, altura * 0.4)));
  const sobe = Math.max(0, palco - PALCO_JUSTO);
  const assunto = assuntoDaAula(D);
  const ultimo = cartoes.length - 1;

  /* Só o DEDO muda a página pela rolagem. A que o botão pediu também avisa ao
     chegar (ou ao ser trocada pela seguinte), e ouvi-la voltava um cartão. */
  const arrastou = useRef(false);
  /* O botão do pé (ou o toque no cartão) mudou a página: a rolagem vai até
     ela. Um toque no meio do caminho para a rolagem do iPhone, então logo
     depois ela confere que chegou. */
  useEffect(() => {
    if (!largura || naPagina.current === indice) return;
    naPagina.current = indice;
    const ir = () => rolagem.current?.scrollTo({ x: indice * largura, animated: !reduzido });
    ir();
    const confere = setTimeout(() => !arrastou.current && ir(), 600);
    return () => clearTimeout(confere);
  }, [indice, largura, reduzido]);

  const parou = (px: number) => {
    if (!largura || !arrastou.current) return;
    arrastou.current = false;
    const i = Math.min(ultimo, Math.max(0, Math.round(px / largura)));
    if (i === naPagina.current) return;
    naPagina.current = i;
    aoMudar(i);
  };

  /* Cada ideia nova, um pulinho de quem está contando. */
  const pulo = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido || indice === 0) return;
    pulo.setValue(0);
    const a = Animated.sequence([
      Animated.delay(120),
      Animated.timing(pulo, {
        toValue: 1,
        duration: 190,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(pulo, { toValue: 0, speed: 16, bounciness: 14, useNativeDriver: true }),
    ]);
    a.start();
    return () => a.stop();
  }, [indice, reduzido, pulo]);

  /* O par, em cada página: na capa o objeto é o herói; na conversa, a Bolha. */
  const cena = useMemo(() => {
    const w = largura || 1;
    const entrada = cartoes.map((_, i) => i * w);
    const por = <T,>(f: (c: Cartao, i: number) => T) => cartoes.map(f);
    const num = (f: (c: Cartao, i: number) => number) =>
      x.interpolate({ inputRange: entrada, outputRange: por(f), extrapolate: "clamp" });
    return {
      descida: num((_, i) => (i === 0 ? alturaDaCapa - sobe : 0)),
      figura: {
        opacity: num((c) => (c.tipo === "sabia" ? 0 : 1)),
        transform: [
          {
            translateX: num((c, i) => (i === 0 ? 46 : c.tipo === "sabia" ? 150 : i % 2 ? 94 : 84)),
          },
          {
            translateY: num((c, i) => (i === 0 ? -4 : c.tipo === "sabia" ? -60 : i % 2 ? -18 : 2)),
          },
          {
            rotate: x.interpolate({
              inputRange: entrada,
              outputRange: por((c, i) =>
                i === 0 ? "0deg" : c.tipo === "sabia" ? "40deg" : i % 2 ? "8deg" : "-7deg",
              ),
              extrapolate: "clamp",
            }),
          },
          { scale: num((_, i) => (i === 0 ? 1 : 0.72)) },
        ],
      },
      bolha: num((_, i) => (i === 0 ? -86 : LUGAR_DA_BOLHA)),
    };
  }, [cartoes, largura, alturaDaCapa, sobe, x]);

  return (
    <View
      style={{ flex: 1 }}
      onLayout={(ev) => {
        const { width, height } = ev.nativeEvent.layout;
        setArea((a) =>
          Math.abs(a.largura - width) < 1 && Math.abs(a.altura - height) < 1
            ? a
            : { largura: width, altura: height },
        );
      }}
    >
      {largura > 0 ? (
        <>
          {/* O palco: o objeto do assunto e, na frente, a Bolha. */}
          <Animated.View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: palco,
              alignItems: "center",
              justifyContent: "flex-end",
              transform: [{ translateY: cena.descida }],
            }}
          >
            <Animated.View style={[{ position: "absolute", bottom: 14 }, cena.figura]}>
              <Animated.View
                style={{
                  transform: [
                    { translateX: Animated.multiply(inclinaX, 7) },
                    { translateY: Animated.multiply(inclinaY, 5) },
                  ],
                }}
              >
                <Image
                  source={FIGURA_DO_ASSUNTO[assunto.chave]}
                  style={{ width: LADO_DA_FIGURA, height: LADO_DA_FIGURA }}
                  contentFit="contain"
                  accessible={false}
                />
              </Animated.View>
            </Animated.View>
            <Animated.View
              style={{
                transform: [
                  { translateX: cena.bolha },
                  { translateY: pulo.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }) },
                ],
              }}
            >
              <Animated.View
                style={{ transform: [{ translateX: Animated.multiply(inclinaX, 14) }] }}
              >
                <Bolha humor="estudiosa" tamanho={LADO_DA_BOLHA} />
              </Animated.View>
            </Animated.View>
          </Animated.View>

          <Animated.ScrollView
            ref={rolagem as never}
            horizontal
            pagingEnabled
            scrollEventThrottle={16}
            showsHorizontalScrollIndicator={false}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
              useNativeDriver: true,
            })}
            onScrollBeginDrag={() => (arrastou.current = true)}
            onMomentumScrollEnd={(ev) => parou(ev.nativeEvent.contentOffset.x)}
            style={{ flex: 1 }}
          >
            {cartoes.map((c, i) => (
              <Pagina
                key={i}
                largura={largura}
                altura={altura}
                atual={i === indice}
                topo={i === 0 ? 0 : palco}
                aoTocar={
                  i < ultimo
                    ? () => {
                        toqueLeve();
                        aoMudar(i + 1);
                      }
                    : undefined
                }
              >
                {c.tipo === "capa" ? (
                  <>
                    <View
                      onLayout={(ev) => {
                        const h = Math.round(ev.nativeEvent.layout.height);
                        setAlturaDaCapa((a) => (Math.abs(a - h) < 1 ? a : h));
                      }}
                      style={{ gap: 6, paddingTop: espaco.sm, alignItems: "center" }}
                    >
                      <Text
                        style={{
                          ...fonte.forte,
                          ...escala.legenda,
                          color: ceu.sec,
                          textAlign: "center",
                          ...sombraDoTexto(ceu),
                        }}
                      >
                        {semana ? `Semana ${semana} · ${assunto.nome}` : assunto.nome}
                      </Text>
                      <Text
                        accessibilityRole="header"
                        style={{
                          ...fonte.display,
                          ...(c.titulo.length > 46 ? escala.titulo1 : escala.grande),
                          letterSpacing: -0.4,
                          color: ceu.tinta,
                          textAlign: "center",
                          ...sombraDoTexto(ceu),
                        }}
                      >
                        {c.titulo}
                      </Text>
                    </View>
                    <View style={{ height: palco - sobe }} />
                    <PainelDaBolha bico={-86} estilo={BALAO}>
                      <Text style={{ ...fonte.media, ...escala.corpo, color: folha.texto }}>
                        {falaDaLicao({ D, total, semana })}
                      </Text>
                    </PainelDaBolha>
                  </>
                ) : c.tipo === "texto" ? (
                  <PainelDaBolha bico={LUGAR_DA_BOLHA} estilo={BALAO}>
                    <Ideia texto={c.texto} />
                  </PainelDaBolha>
                ) : (
                  <VoceSabia
                    texto={c.texto}
                    estourada={estourada}
                    aoEstourar={aoEstourar}
                    ceu={ceu}
                    rodape={rodape}
                  />
                )}
              </Pagina>
            ))}
          </Animated.ScrollView>
        </>
      ) : null}
    </View>
  );
}

const BALAO = { paddingHorizontal: 20, paddingVertical: 20 } as const;

function toqueLeve() {
  if (Platform.OS === "web") return;
  void Haptics.selectionAsync().catch(() => {});
}

/** Uma página: rola por dentro só se a letra grande do iPhone não couber. */
function Pagina({
  largura,
  altura,
  atual,
  topo,
  aoTocar,
  children,
}: {
  largura: number;
  altura: number;
  atual: boolean;
  topo: number;
  aoTocar?: () => void;
  children: ReactNode;
}) {
  return (
    <View
      accessibilityElementsHidden={!atual}
      importantForAccessibility={atual ? "auto" : "no-hide-descendants"}
      style={{ width: largura, height: altura, paddingTop: topo }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessible={false}
          disabled={!aoTocar}
          onPress={aoTocar}
          style={{ flexGrow: 1, paddingHorizontal: espaco.lg, paddingBottom: espaco.lg }}
        >
          {children}
        </Pressable>
      </ScrollView>
    </View>
  );
}

/**
 * Uma ideia. A primeira frase é a manchete do cartão (quando há outras depois
 * dela): lendo só as manchetes, já se entende a aula.
 */
function Ideia({ texto }: { texto: string }) {
  const m = /^(.+?[.!?])\s+(.+)$/s.exec(texto);
  const manchete = m && m[1]!.length <= 120 ? m[1]! : null;
  return (
    <Text style={{ ...fonte.normal, fontSize: 19, lineHeight: 28, color: folha.texto }}>
      {manchete ? (
        <>
          <Text style={fonte.forte}>{manchete}</Text> {m![2]}
        </>
      ) : (
        texto
      )}
    </Text>
  );
}

/* ── O "Você sabia?", dentro da bolha ─────────────────────────────────── */

function VoceSabia({
  texto,
  estourada,
  aoEstourar,
  ceu,
  rodape,
}: {
  texto: string;
  estourada: boolean;
  aoEstourar: () => void;
  ceu: Ceu;
  rodape: ReactNode;
}) {
  const reduzido = useMovimentoReduzido();
  const [inteira, setInteira] = useState(!estourada);
  const [disparo, setDisparo] = useState(0);
  const boia = useRef(new Animated.Value(0.5)).current;
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido || !inteira) return;
    const a = vaivemQueDescansa(boia, 3200);
    a.start();
    return () => a.stop();
  }, [reduzido, inteira, boia]);
  useEffect(() => {
    if (!estourada || !inteira) return;
    if (Platform.OS !== "web")
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (reduzido) return setInteira(false);
    setDisparo(1);
    const a = Animated.timing(pop, {
      toValue: 1,
      duration: 170,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    a.start(() => setInteira(false));
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estourada]);

  return (
    <View style={{ flexGrow: 1 }}>
      {inteira ? (
        <View style={{ alignItems: "center", gap: espaco.md, paddingTop: espaco.md }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Você sabia? Estourar a bolha"
            onPress={aoEstourar}
            disabled={estourada}
          >
            <Animated.View
              style={{
                width: LADO_DO_SABAO,
                height: LADO_DO_SABAO,
                alignItems: "center",
                justifyContent: "center",
                opacity: pop.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.9, 0] }),
                transform: [
                  {
                    translateY: boia.interpolate({ inputRange: [0, 1], outputRange: [6, -6] }),
                  },
                  { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [1, 1.22] }) },
                ],
              }}
            >
              <View style={{ position: "absolute" }}>
                <BolhaDeSabao
                  id={77}
                  lado={LADO_DO_SABAO}
                  tom={florDoRespiro.petalas[1]!.tom}
                  brilho={florDoRespiro.petalas[1]!.brilho}
                />
              </View>
              <Image
                source={FIGURA_DO_SABIA}
                style={{ width: 118, height: 118 }}
                contentFit="contain"
                accessible={false}
              />
            </Animated.View>
          </Pressable>
          <Text
            accessible={false}
            style={{
              ...fonte.display,
              ...escala.titulo1,
              color: ceu.tinta,
              textAlign: "center",
              ...sombraDoTexto(ceu),
            }}
          >
            Você sabia?
          </Text>
        </View>
      ) : (
        <Entrada deslocamento={10} estilo={{ gap: espaco.lg }}>
          <PainelDaBolha bico={LUGAR_DA_BOLHA} estilo={BALAO}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
              <Image
                source={FIGURA_DO_SABIA}
                style={{ width: 44, height: 44 }}
                contentFit="contain"
                accessible={false}
              />
              <Text
                accessibilityRole="header"
                style={{ flex: 1, ...fonte.display, ...escala.titulo2, color: folha.texto }}
              >
                Você sabia?
              </Text>
            </View>
            <Text
              accessibilityLiveRegion="polite"
              style={{ ...fonte.normal, fontSize: 19, lineHeight: 28, color: folha.texto }}
            >
              {texto}
            </Text>
          </PainelDaBolha>
          <View>{rodape}</View>
        </Entrada>
      )}
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: LADO_DO_SABAO / 2, left: 0, right: 0, height: 0 }}
      >
        <Faiscas disparo={disparo} cor="#ffffff" raio={LADO_DO_SABAO * 0.62} pecas={14} />
      </View>
    </View>
  );
}
