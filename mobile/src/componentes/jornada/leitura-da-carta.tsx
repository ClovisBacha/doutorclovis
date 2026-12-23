import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, AppState, Easing, StyleSheet, useWindowDimensions, View } from "react-native";
import { useCeuDaAtividade } from "~/componentes/jornada/atividade";
import { CORACOES_DA_CARTA } from "~/componentes/figuras-dos-exercicios";
import { lacoQueDescansa, useMovimentoReduzido } from "~/componentes/movimento";
import { cor, escala, fonte } from "~/tema";

/**
 * A LEITURA DA CARTA, as peças que se mexem: a linha que troca e os corações
 * que sobem. São as mesmas na leitura e na amostra da tela do plano.
 */

/**
 * A linha da carta: a velha sai (some e sobe um pouco), e só então a nova
 * entra (aparece e assenta). Antes a velha sumia seca.
 */
export function LinhaQueTroca({ texto, chave }: { texto: string; chave: string }) {
  const reduzido = useMovimentoReduzido();
  const ceu = useCeuDaAtividade();
  const [visivel, setVisivel] = useState({ texto, chave });
  const [saindo, setSaindo] = useState(false);
  const v = useRef(new Animated.Value(reduzido ? 1 : 0)).current;
  const pedida = useRef({ texto, chave });
  pedida.current = { texto, chave };

  useEffect(() => {
    if (chave === visivel.chave) return;
    if (reduzido) setVisivel({ texto, chave });
    else setSaindo(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  useEffect(() => {
    if (!saindo) return;
    const a = Animated.timing(v, {
      toValue: 0,
      duration: 110,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    a.start(() => {
      setVisivel(pedida.current);
      setSaindo(false);
    });
    return () => a.stop();
  }, [saindo, v]);

  useEffect(() => {
    if (reduzido) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [visivel.chave, reduzido, v]);

  return (
    <Animated.Text
      accessibilityLiveRegion="polite"
      style={{
        maxWidth: 384,
        textAlign: "center",
        ...fonte.display,
        ...escala.titulo1,
        lineHeight: 40,
        fontWeight: "500",
        letterSpacing: -0.2,
        /* A tinta é a do céu da hora: presa na escura, a carta sumia à noite. */
        color: ceu?.tinta ?? cor.texto,
        /* A linha passa por cima da lua: a sombra a separa do claro. */
        ...(ceu && !ceu.claro
          ? {
              textShadowColor: "rgba(18,10,66,0.85)",
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 10,
            }
          : null),
        opacity: v,
        transform: [
          {
            translateY: v.interpolate({
              inputRange: [0, 1],
              outputRange: [saindo ? -8 : 8, 0],
            }),
          },
        ],
      }}
    >
      {visivel.texto}
    </Animated.Text>
  );
}

/**
 * Os corações subindo (`dcHeartRise` do site): cinco, os do ar da Casa, em colunas
 * que mudam com o dia, cada um no seu tempo. Eles sobem algumas vezes e
 * descansam; param com a folha de sons aberta e com o app fora da tela. Com
 * "Reduzir movimento", nenhum.
 */
export function CoracoesSubindo({ dia, parados }: { dia: number; parados: boolean }) {
  const reduzido = useMovimentoReduzido();
  const [ativo, setAtivo] = useState(AppState.currentState === "active");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => setAtivo(s === "active"));
    return () => sub.remove();
  }, []);
  const { height } = useWindowDimensions();
  const coracoes = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        esquerda: 8 + ((i * 17 + dia * 7) % 84),
        atraso: ((i * 1.3) % 5) * 1000,
        duracao: (6 + (i % 3) * 2) * 1000,
        figura: CORACOES_DA_CARTA[i % CORACOES_DA_CARTA.length]!,
        tamanho: i % 2 === 0 ? 24 : 18,
      })),
    [dia],
  );
  if (reduzido) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false}>
      {coracoes.map((c, i) => (
        <Coracao key={i} {...c} subida={height * 0.64} parado={parados || !ativo} />
      ))}
    </View>
  );
}

function Coracao({
  esquerda,
  atraso,
  duracao,
  figura,
  tamanho,
  subida,
  parado,
}: {
  esquerda: number;
  atraso: number;
  duracao: number;
  figura: number;
  tamanho: number;
  subida: number;
  parado: boolean;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (parado) return;
    const anim = Animated.sequence([
      Animated.delay(atraso),
      lacoQueDescansa(
        Animated.timing(v, {
          toValue: 1,
          duration: duracao,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ),
    ]);
    anim.start();
    return () => {
      anim.stop();
      v.setValue(0);
    };
  }, [v, atraso, duracao, parado]);
  return (
    <Animated.Image
      source={figura}
      resizeMode="contain"
      style={{
        position: "absolute",
        left: `${esquerda}%`,
        bottom: "6%",
        width: tamanho,
        height: tamanho,
        opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.85, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [30, -subida] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.2] }) },
        ],
      }}
    />
  );
}
