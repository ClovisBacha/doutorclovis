import Check from "lucide-react-native/icons/check";
import X from "lucide-react-native/icons/x";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, PanResponder, Pressable, Text, View } from "react-native";
import type { QuizQuestion } from "@/lib/daily-quizzes";
import { PainelDaBolha } from "~/componentes/bolha/conversa";
import { sombraDoTexto, type Ceu } from "~/componentes/ceu-vivo";
import { selecao } from "~/componentes/base";
import { corJornada } from "~/componentes/jornada/cores";
import { useBalanco, useQuique } from "~/componentes/jornada/efeitos";
import { Bolha } from "~/componentes/jornada/pecas";
import { Entrada, useMolaDeToque, useMovimentoReduzido } from "~/componentes/movimento";
import { estadoDaOpcao, type EstadoDaAula } from "~/lib/jornada/aula";
import { afirmacao } from "~/lib/jornada/licao-em-cartoes";
import { clarear, comAlfa } from "~/lib/cor";
import { ALVO_MINIMO, canto, cor, curva, escala, espaco, folha, fonte, sombra } from "~/tema";

/**
 * A PERGUNTA (17/12/2026): a Bolha pergunta (o balão sai dela, como na
 * conversa), as respostas são cartões claros que mudam de cara inteiros quando
 * ela escolhe, e cada tipo diz o que fazer: "Escolha uma", "Marque todas as
 * certas · 2 marcadas" ou "Arraste o cartão". O verdadeiro ou falso é um
 * cartão que ela leva para um dos lados (ou toca no botão: quem usa o leitor
 * de tela, ou não quer arrastar, responde igual).
 */

const LADO_DA_BOLHA = 92;

/** Quem pergunta: a Bolha, o que fazer e, embaixo, o balão. */
export function CabecaDaPergunta({
  contagem,
  instrucao,
  ceu,
  escolheu,
  saiu,
  children,
}: {
  contagem: string;
  instrucao: string;
  ceu: Ceu;
  /** Já há uma resposta marcada: ela dá um pulinho de curiosidade. */
  escolheu: boolean;
  /** O veredito subiu: ela mergulha (e aparece na folha). Nunca duas Bolhas. */
  saiu: boolean;
  children: ReactNode;
}) {
  const reduzido = useMovimentoReduzido();
  const pulo = useRef(new Animated.Value(0)).current;
  const some = useRef(new Animated.Value(saiu ? 1 : 0)).current;
  useEffect(() => {
    if (!escolheu || reduzido || saiu) return;
    const a = Animated.sequence([
      Animated.timing(pulo, {
        toValue: 1,
        duration: 150,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(pulo, { toValue: 0, speed: 18, bounciness: 14, useNativeDriver: true }),
    ]);
    a.start();
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [escolheu, reduzido, pulo]);
  useEffect(() => {
    Animated.timing(some, {
      toValue: saiu ? 1 : 0,
      duration: reduzido ? 1 : 180,
      useNativeDriver: true,
    }).start();
  }, [saiu, reduzido, some]);
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
        <Animated.View
          style={{
            opacity: some.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
              {
                translateY: Animated.add(
                  pulo.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }),
                  some.interpolate({ inputRange: [0, 1], outputRange: [0, 24] }),
                ),
              },
            ],
          }}
        >
          <Bolha humor="estudiosa" tamanho={LADO_DA_BOLHA} />
        </Animated.View>
        {/* A Bolha mergulhou: o que estava ao lado dela ocupa o lugar. */}
        <Animated.View
          style={{
            flex: 1,
            transform: [
              {
                translateX: some.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, espaco.sm - LADO_DA_BOLHA],
                }),
              },
            ],
          }}
        >
          <Text
            style={{ ...fonte.forte, ...escala.manchete, color: ceu.tinta, ...sombraDoTexto(ceu) }}
          >
            {contagem}
          </Text>
          <Text
            style={{ ...fonte.media, ...escala.legenda, color: ceu.sec, ...sombraDoTexto(ceu) }}
          >
            {instrucao}
          </Text>
        </Animated.View>
      </View>
      {children}
    </View>
  );
}

/** O balão da pergunta: o bico fica embaixo da Bolha, à esquerda. */
export function BalaoDaPergunta({ texto }: { texto: string }) {
  const [largura, setLargura] = useState(0);
  return (
    <View onLayout={(ev) => setLargura(ev.nativeEvent.layout.width)}>
      <PainelDaBolha
        bico={largura ? LADO_DA_BOLHA / 2 + 8 - largura / 2 : 0}
        estilo={{ paddingHorizontal: 20, paddingVertical: 18 }}
      >
        <Text
          accessibilityRole="header"
          style={{ ...fonte.display, ...escala.titulo2, letterSpacing: -0.2, color: folha.texto }}
        >
          {texto}
        </Text>
      </PainelDaBolha>
    </View>
  );
}

/* ── As respostas ─────────────────────────────────────────────────────── */

type EstadoDaOpcao = ReturnType<typeof estadoDaOpcao>;

/** O aro da errada: o "quase" um tom mais claro (o X fica na cor cheia). */
const ARO_DO_QUASE = clarear(cor.quase, 0.2);

/**
 * A cara de cada estado. Escolher pinta o cartão INTEIRO de roxo (antes era um
 * contorno, e de relance não se via o que estava marcado).
 */
const VISUAL: Record<
  EstadoDaOpcao,
  { borda: string; fundo: string; texto: string; selo: string; marca: string }
> = {
  neutra: {
    borda: cor.branco,
    fundo: cor.branco,
    texto: cor.texto,
    selo: cor.apagado,
    marca: cor.textoApagado,
  },
  escolhida: {
    borda: corJornada.roxo,
    fundo: corJornada.roxo,
    texto: cor.branco,
    selo: cor.branco,
    marca: corJornada.roxo,
  },
  certa: {
    borda: cor.sementinha,
    fundo: cor.acertoFundo,
    texto: cor.texto,
    selo: cor.sementinha,
    marca: cor.branco,
  },
  /* A certa que ela não marcou: o aro cheio e o check, sem tracejado. */
  faltou: {
    borda: cor.sementinha,
    fundo: cor.branco,
    texto: cor.texto,
    selo: cor.acertoFundo,
    marca: cor.sementinha,
  },
  errada: {
    borda: ARO_DO_QUASE,
    fundo: cor.quaseFundo,
    texto: cor.texto,
    selo: cor.branco,
    marca: cor.quase,
  },
};

const ditaPeloLeitor = (texto: string, estado: EstadoDaOpcao) =>
  `${texto}${estado === "certa" || estado === "faltou" ? ", resposta certa" : estado === "errada" ? ", resposta errada" : ""}`;

/** A resposta reage ao veredito: a certa quica, a errada balança de leve. */
function useReacao(estado: EstadoDaOpcao) {
  const { estilo: estiloQuique, quicar } = useQuique();
  const { estilo: estiloBalanco, balancar } = useBalanco();
  const antes = useRef(estado);
  useEffect(() => {
    if (antes.current === estado) return;
    antes.current = estado;
    if (estado === "certa") quicar();
    else if (estado === "errada") balancar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);
  return [estiloQuique, estiloBalanco];
}

export function Opcao({
  letra,
  texto,
  multi,
  estado,
  travada,
  atraso,
  aoTocar,
}: {
  letra: string;
  texto: string;
  multi: boolean;
  estado: EstadoDaOpcao;
  travada: boolean;
  /** Elas chegam uma depois da outra (ms). */
  atraso: number;
  aoTocar: () => void;
}) {
  const visual = VISUAL[estado];
  const mola = useMolaDeToque(0.975);
  const reacao = useReacao(estado);
  const marcada = estado === "escolhida" || estado === "certa" || estado === "errada";
  return (
    <Entrada atraso={atraso} deslocamento={18}>
      <Animated.View style={reacao}>
        <Pressable
          accessibilityRole={multi ? "checkbox" : "radio"}
          accessibilityState={{ checked: marcada, disabled: travada }}
          accessibilityLabel={ditaPeloLeitor(texto, estado)}
          disabled={travada}
          onPressIn={mola.aoPressionar}
          onPressOut={mola.aoSoltar}
          onPress={() => {
            selecao();
            aoTocar();
          }}
        >
          {/* O aro tem SEMPRE 2 pt: escolher troca só a cor, nunca a medida —
              as de baixo não pulam. */}
          <Animated.View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: espaco.md,
              minHeight: ALVO_MINIMO + 18,
              paddingVertical: espaco.md,
              paddingHorizontal: 14,
              borderRadius: canto.dentro,
              ...curva,
              borderWidth: 2,
              borderColor: visual.borda,
              backgroundColor: visual.fundo,
              ...sombra,
              transform: [{ scale: mola.escala }],
            }}
          >
            <Selo multi={multi} estado={estado} letra={letra} visual={visual} />
            <Text style={{ flex: 1, ...fonte.media, ...escala.corpo, color: visual.texto }}>
              {texto}
            </Text>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Entrada>
  );
}

/**
 * O selo da opção. Escolha única: um círculo com a letra (o rádio). "Marque
 * todas": um quadrado de canto 9, vazio até ser marcado, e aí com o check (a
 * caixinha de marcar) — a forma já diz que dá para marcar várias.
 */
function Selo({
  multi,
  estado,
  letra,
  visual,
}: {
  multi: boolean;
  estado: EstadoDaOpcao;
  letra: string;
  visual: (typeof VISUAL)[EstadoDaOpcao];
}) {
  const caixaVazia = multi && estado === "neutra";
  const marca =
    estado === "certa" || estado === "faltou" || (multi && estado === "escolhida") ? (
      <Check size={18} color={visual.marca} strokeWidth={3} />
    ) : estado === "errada" ? (
      <X size={18} color={visual.marca} strokeWidth={3} />
    ) : multi ? null : (
      <Text style={{ ...fonte.titulo, ...escala.legenda, color: visual.marca }}>{letra}</Text>
    );
  return (
    <View
      style={{
        width: 34,
        height: 34,
        borderRadius: multi ? 9 : 17,
        ...curva,
        borderWidth: 2,
        borderColor: caixaVazia ? cor.chevron : estado === "errada" ? ARO_DO_QUASE : visual.selo,
        backgroundColor: caixaVazia ? cor.cartao : visual.selo,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {marca}
    </View>
  );
}

/* ── Verdadeiro ou falso: o cartão que se leva para um lado ───────────── */

/** Quanto ela arrasta até a resposta ficar marcada ao soltar. */
const VALE_A_PARTIR_DE = 64;
/** Quanto o cartão fica pendendo para o lado escolhido. */
const PENDE = 12;

export function VerdadeiroOuFalso({
  e,
  q,
  aoEscolher,
}: {
  e: EstadoDaAula;
  q: QuizQuestion;
  /** 0 é "Verdadeiro" e 1 é "Falso", como na pergunta. */
  aoEscolher: (opcao: number) => void;
}) {
  const reduzido = useMovimentoReduzido();
  const x = useRef(new Animated.Value(0)).current;
  const escolhida = e.escolha[0] ?? null;
  const repouso = escolhida == null ? 0 : escolhida === 0 ? PENDE : -PENDE;
  const [largura, setLargura] = useState(0);
  /* O que o dedo precisa saber, sem refazer o gesto a cada resposta. */
  const agora = useRef({ repouso, travado: e.verificada, escolher: aoEscolher });
  agora.current = { repouso, travado: e.verificada, escolher: aoEscolher };

  const pousar = useMemo(
    () => (em: number) =>
      Animated.spring(x, { toValue: em, speed: 14, bounciness: 8, useNativeDriver: true }).start(),
    [x],
  );
  useEffect(() => {
    if (reduzido) x.setValue(repouso);
    else pousar(repouso);
  }, [repouso, reduzido, pousar, x]);

  /* Ao chegar, o cartão pende uma vez para cada lado: mostra que se arrasta. */
  useEffect(() => {
    if (reduzido || agora.current.travado || agora.current.repouso !== 0) return;
    const ir = (para: number, ms: number) =>
      Animated.timing(x, {
        toValue: para,
        duration: ms,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const a = Animated.sequence([Animated.delay(700), ir(16, 240), ir(-16, 420), ir(0, 260)]);
    a.start();
    return () => a.stop();
  }, [reduzido, x]);

  const dedo = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !agora.current.travado && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, g) => x.setValue(agora.current.repouso + g.dx),
        onPanResponderRelease: (_, g) => {
          const foi = agora.current.repouso + g.dx;
          const lado = foi > VALE_A_PARTIR_DE ? 0 : foi < -VALE_A_PARTIR_DE ? 1 : null;
          if (lado == null) return pousar(agora.current.repouso);
          pousar(lado === 0 ? PENDE : -PENDE);
          selecao();
          agora.current.escolher(lado);
        },
        onPanResponderTerminate: () => pousar(agora.current.repouso),
      }),
    [pousar, x],
  );

  const carimbo = (lado: 1 | -1) =>
    x.interpolate({
      inputRange: lado === 1 ? [20, VALE_A_PARTIR_DE] : [-VALE_A_PARTIR_DE, -20],
      outputRange: lado === 1 ? [0, 1] : [1, 0],
      extrapolate: "clamp",
    });

  return (
    <View style={{ gap: espaco.md }}>
      <Animated.View
        {...dedo.panHandlers}
        onLayout={(ev) => setLargura(ev.nativeEvent.layout.width)}
        style={{
          transform: [
            { translateX: x },
            {
              rotate: x.interpolate({
                inputRange: [-200, 200],
                outputRange: ["-11deg", "11deg"],
                extrapolate: "clamp",
              }),
            },
          ],
        }}
      >
        <PainelDaBolha
          bico={largura ? LADO_DA_BOLHA / 2 + 8 - largura / 2 : 0}
          estilo={{ minHeight: 190, paddingHorizontal: 22, paddingVertical: 24 }}
        >
          <View style={{ flex: 1, justifyContent: "center" }}>
            <Text
              accessibilityRole="header"
              accessibilityLabel={`Verdadeiro ou falso? ${afirmacao(q)}`}
              style={{
                ...fonte.display,
                fontSize: 24,
                lineHeight: 31,
                letterSpacing: -0.2,
                textAlign: "center",
                color: folha.texto,
              }}
            >
              {afirmacao(q)}
            </Text>
          </View>
        </PainelDaBolha>
        <Carimbo texto="Verdadeiro" lado="left" forca={carimbo(1)} />
        <Carimbo texto="Falso" lado="right" forca={carimbo(-1)} />
      </Animated.View>
      <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: espaco.md }}>
        {/* O "sim" à direita, para onde o cartão vai. */}
        {[1, 0].map((i) => (
          <Lado
            key={i}
            texto={q.o[i]!}
            sim={i === 0}
            estado={estadoDaOpcao(e, q, i)}
            travada={e.verificada}
            aoTocar={() => aoEscolher(i)}
          />
        ))}
      </View>
    </View>
  );
}

/** O que aparece no cartão enquanto ele vai para um lado. */
function Carimbo({
  texto,
  lado,
  forca,
}: {
  texto: string;
  lado: "left" | "right";
  forca: Animated.AnimatedInterpolation<number>;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: "absolute",
        top: 0,
        [lado]: 16,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: canto.pilula,
        backgroundColor: cor.branco,
        opacity: forca,
        transform: [{ scale: forca }, { rotate: lado === "left" ? "-6deg" : "6deg" }],
      }}
    >
      <Text style={{ ...fonte.forte, ...escala.legenda, color: corJornada.roxo }}>{texto}</Text>
    </Animated.View>
  );
}

/** Um dos dois lados: o botão grande, para quem prefere tocar. */
function Lado({
  texto,
  sim,
  estado,
  travada,
  aoTocar,
}: {
  texto: string;
  sim: boolean;
  estado: EstadoDaOpcao;
  travada: boolean;
  aoTocar: () => void;
}) {
  const visual = VISUAL[estado];
  const mola = useMolaDeToque(0.97);
  const reacao = useReacao(estado);
  const Icone = sim ? Check : X;
  return (
    <Animated.View style={[{ flex: 1 }, reacao]}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{
          checked: estado !== "neutra" && estado !== "faltou",
          disabled: travada,
        }}
        accessibilityLabel={ditaPeloLeitor(texto, estado)}
        disabled={travada}
        onPressIn={mola.aoPressionar}
        onPressOut={mola.aoSoltar}
        onPress={() => {
          selecao();
          aoTocar();
        }}
      >
        <Animated.View
          style={{
            alignItems: "center",
            gap: 6,
            paddingVertical: espaco.lg,
            borderRadius: canto.dentro,
            ...curva,
            borderWidth: 2,
            borderColor: visual.borda,
            backgroundColor: visual.fundo,
            ...sombra,
            transform: [{ scale: mola.escala }],
          }}
        >
          <Icone
            size={24}
            strokeWidth={3}
            color={estado === "neutra" ? corJornada.roxo : comAlfa(visual.texto, 1)}
          />
          <Text style={{ ...fonte.forte, ...escala.corpo, color: visual.texto }}>{texto}</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
