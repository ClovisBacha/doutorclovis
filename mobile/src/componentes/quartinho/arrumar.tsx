import { LinearGradient } from "expo-linear-gradient";
import BringToFront from "lucide-react-native/icons/bring-to-front";
import Minus from "lucide-react-native/icons/minus";
import MoveDiagonal2 from "lucide-react-native/icons/move-diagonal-2";
import Plus from "lucide-react-native/icons/plus";
import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import RotateCw from "lucide-react-native/icons/rotate-cw";
import SendToBack from "lucide-react-native/icons/send-to-back";
import Virar from "lucide-react-native/icons/square-centerline-dashed-horizontal";
import Trash from "lucide-react-native/icons/trash";
import Undo2 from "lucide-react-native/icons/undo-2";
import X from "lucide-react-native/icons/x";
import { useMemo, useRef, type ReactNode } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { selecao, toque } from "~/componentes/base";
import { corJornada } from "~/componentes/jornada/cores";
import { acompanharPinca, gestoDaAlca } from "~/lib/quartinho/gesto";
import {
  caixaNaPintura,
  ESCALA,
  limitarEscala,
  podeGirar,
  type IdDoItem,
  type ItemDoQuarto,
} from "~/lib/quartinho/quarto";
import { ALVO_MINIMO, cor, espaco, fonte } from "~/tema";
import { useGestoDoItem, type ControleDasPaginas, type MaoNoItem } from "./gesto-do-item";

/**
 * ARRUMAR UM ITEM (15/12/2026, o dono: "eu gostaria de poder fazer como eu
 * estava fazendo na hora de colar [...] aumentar os itens [...] mudava a
 * profundidade dele, o tamanho dele [...] colocar atrás"). É o jeito do
 * "Arrumar" da trilha antiga, no quartinho: um toque no item o escolhe, a
 * moldura tracejada aparece com o X e as alças, a bandeja dá lugar ao painel
 * dele, e o dedo o leva aonde ela quiser.
 */

const TINTA = corJornada.roxoEscuro;
const FOLGA_DA_MOLDURA = 8;
const LADO_DA_ALCA = 30;

/**
 * O CHÃO DA ARRUMAÇÃO: por baixo dos itens e por cima das coisas do cômodo
 * (a geladeira não abre enquanto ela arruma). Tocar no vazio termina; dois
 * dedos em qualquer lugar mudam o tamanho do escolhido e o giram.
 */
export function FundoDaArrumacao({
  id,
  mao,
  aoTerminar,
}: {
  id: IdDoItem;
  mao: MaoNoItem;
  aoTerminar: () => void;
}) {
  const atual = useRef({ id, mao, aoTerminar });
  atual.current = { id, mao, aoTerminar };
  const gesto = useMemo(() => {
    let pinca = acompanharPinca();
    let dedos = { fator: 1, giro: 0 };
    let quem: IdDoItem | null = null;
    let andou = false;
    const acabar = (fica: boolean) => {
      if (quem) atual.current.mao.soltar(quem, 0, 0, fica ? dedos.fator : 1, fica ? dedos.giro : 0);
      quem = null;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        pinca = acompanharPinca();
        dedos = { fator: 1, giro: 0 };
        andou = false;
      },
      onPanResponderMove: (e, g) => {
        dedos = pinca(e.nativeEvent.touches);
        if (Math.hypot(g.dx, g.dy) > 8) andou = true;
        if (!quem && e.nativeEvent.touches.length > 1) {
          quem = atual.current.id;
          atual.current.mao.comecar(quem);
        }
        if (quem) atual.current.mao.seguir(quem, 0, 0, dedos.fator, dedos.giro);
      },
      onPanResponderRelease: () => {
        if (quem) acabar(true);
        else if (!andou) atual.current.aoTerminar();
      },
      onPanResponderTerminate: () => acabar(false),
    });
  }, []);
  return (
    <View
      {...gesto.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel="Terminar de arrumar"
      onAccessibilityTap={aoTerminar}
      style={StyleSheet.absoluteFill}
    />
  );
}

/** Uma alça da moldura: arrastar muda o tamanho ou gira, em volta do meio do item. */
function useAlca(
  alca: "tamanho" | "giro",
  id: IdDoItem,
  meio: readonly [number, number],
  mao: MaoNoItem,
) {
  const atual = useRef({ id, meio, mao });
  atual.current = { id, meio, mao };
  return useMemo(() => {
    let centro: readonly [number, number] = [0, 0];
    let g = { fator: 1, giro: 0 };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        centro = atual.current.meio;
        g = { fator: 1, giro: 0 };
        atual.current.mao.comecar(atual.current.id);
      },
      onPanResponderMove: (_, s) => {
        g = gestoDaAlca(alca, centro, [s.x0, s.y0], [s.moveX, s.moveY]);
        atual.current.mao.seguir(atual.current.id, 0, 0, g.fator, g.giro);
      },
      onPanResponderRelease: () =>
        atual.current.mao.soltar(atual.current.id, 0, 0, g.fator, g.giro),
      onPanResponderTerminate: () => atual.current.mao.soltar(atual.current.id, 0, 0, 1, 0),
    });
  }, [alca]).panHandlers;
}

/**
 * A MOLDURA do escolhido, por cima de tudo: arrasta o item mesmo quando ele
 * está atrás de outro. Enquanto o dedo anda ela some (o item é que se vê).
 */
export function Moldura({
  item,
  largura: L,
  altura: A,
  origem,
  andando,
  mao,
  paginas,
  aoTirar,
}: {
  item: ItemDoQuarto;
  largura: number;
  altura: number;
  /** Onde a pintura começa na tela (pt): as alças giram em volta do meio do item. */
  origem: readonly [number, number];
  andando: boolean;
  mao: MaoNoItem;
  paginas: ControleDasPaginas;
  aoTirar: (id: IdDoItem) => void;
}) {
  const [x0, y0, x1, y1] = caixaNaPintura(item);
  const gesto = useGestoDoItem(item.id, true, true, mao, paginas);
  const meio = [origem[0] + ((x0 + x1) / 2) * L, origem[1] + ((y0 + y1) / 2) * A] as const;
  const tamanho = useAlca("tamanho", item.id, meio, mao);
  const giro = useAlca("giro", item.id, meio, mao);
  /* O item pequeno ganha uma moldura em que o dedo cabe. */
  const w = Math.max((x1 - x0) * L, 36) + FOLGA_DA_MOLDURA * 2;
  const h = Math.max((y1 - y0) * A, 36) + FOLGA_DA_MOLDURA * 2;
  const canto = -LADO_DA_ALCA * 0.55;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: ((x0 + x1) / 2) * L - w / 2,
        top: ((y0 + y1) / 2) * A - h / 2,
        width: w,
        height: h,
        zIndex: 60,
        opacity: andando ? 0 : 1,
        transform: [{ rotate: `${item.lugar.giro ?? 0}deg` }],
      }}
    >
      <View
        {...gesto}
        accessible
        accessibilityLabel={`${item.nome}, escolhido`}
        accessibilityHint="Arraste para mudar de lugar"
        style={[StyleSheet.absoluteFill, estilo.moldura]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tirar ${item.nome}`}
        onPress={() => {
          toque();
          aoTirar(item.id);
        }}
        hitSlop={8}
        style={[estilo.alca, { left: canto, top: canto, backgroundColor: "#d6336c" }]}
      >
        <X size={17} color={cor.branco} strokeWidth={3} />
      </Pressable>
      {podeGirar(item) ? (
        <View
          {...giro}
          accessible={false}
          hitSlop={8}
          style={[estilo.alca, { right: canto, top: canto, backgroundColor: corJornada.roxo }]}
        >
          <RotateCw size={17} color={cor.branco} strokeWidth={2.8} />
        </View>
      ) : null}
      <View
        {...tamanho}
        accessible={false}
        hitSlop={8}
        style={[estilo.alca, { right: canto, bottom: canto, backgroundColor: corJornada.roxo }]}
      >
        <MoveDiagonal2 size={17} color={cor.branco} strokeWidth={2.8} />
      </View>
    </View>
  );
}

/** O que o painel pede à tela. */
export type AcaoDeArrumar =
  | "menor"
  | "maior"
  | "girar"
  | "virar"
  | "tras"
  | "frente"
  | "original"
  | "tirar";

/**
 * O PAINEL do escolhido, no lugar da bandeja: tudo o que as alças e os dois
 * dedos fazem, em botões (é também o caminho de quem usa o leitor de tela).
 */
export function PainelDoItem({
  item,
  escala,
  mexido,
  podeFrente,
  podeTras,
  podeDesfazer,
  aoAgir,
  aoDesfazer,
  aoTerminar,
}: {
  item: ItemDoQuarto;
  /** O tamanho de agora (1 é o de sempre). */
  escala: number;
  mexido: boolean;
  podeFrente: boolean;
  podeTras: boolean;
  podeDesfazer: boolean;
  aoAgir: (a: AcaoDeArrumar) => void;
  aoDesfazer: () => void;
  aoTerminar: () => void;
}) {
  const gira = podeGirar(item);
  return (
    <View style={{ gap: espaco.sm, paddingHorizontal: espaco.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text
          numberOfLines={2}
          accessibilityRole="header"
          style={{ flex: 1, ...fonte.forte, fontSize: 16, lineHeight: 19, color: TINTA }}
        >
          {item.nome}
        </Text>
        <Redondo rotulo="Desfazer" apagado={!podeDesfazer} aoTocar={aoDesfazer}>
          <Undo2 size={20} color={TINTA} strokeWidth={2.5} />
        </Redondo>
        <Redondo rotulo="Voltar ao original" apagado={!mexido} aoTocar={() => aoAgir("original")}>
          <RotateCcw size={20} color={TINTA} strokeWidth={2.5} />
        </Redondo>
        <Redondo rotulo={`Tirar ${item.nome}`} aoTocar={() => aoAgir("tirar")}>
          <Trash size={20} color="#b3204f" strokeWidth={2.4} />
        </Redondo>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pronto, terminar de arrumar"
          onPress={() => {
            toque();
            aoTerminar();
          }}
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
        >
          <LinearGradient
            colors={["#9b78f7", "#6d3fe0", "#5a2bc9"]}
            style={{
              height: ALVO_MINIMO,
              borderRadius: 999,
              paddingHorizontal: 16,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ ...fonte.forte, fontSize: 16, color: cor.branco }}>Pronto</Text>
          </LinearGradient>
        </Pressable>
      </View>
      <View style={{ flexDirection: "row", gap: 5 }}>
        <Ferramenta
          nome="Menor"
          rotulo="Diminuir"
          apagado={escala <= ESCALA.min + 0.01}
          aoTocar={() => aoAgir("menor")}
        >
          <Minus size={22} color={TINTA} strokeWidth={2.8} />
        </Ferramenta>
        <Ferramenta
          nome="Maior"
          rotulo="Aumentar"
          apagado={escala >= limitarEscala(item, ESCALA.max) - 0.01}
          aoTocar={() => aoAgir("maior")}
        >
          <Plus size={22} color={TINTA} strokeWidth={2.8} />
        </Ferramenta>
        <Ferramenta nome="Girar" apagado={!gira} aoTocar={() => aoAgir("girar")}>
          <RotateCw size={21} color={TINTA} strokeWidth={2.4} />
        </Ferramenta>
        <Ferramenta
          nome="Virar"
          rotulo="Virar para o outro lado"
          apagado={!gira}
          aoTocar={() => aoAgir("virar")}
        >
          <Virar size={21} color={TINTA} strokeWidth={2.4} />
        </Ferramenta>
        <Ferramenta
          nome="Atrás"
          rotulo="Pôr para trás"
          apagado={!podeTras}
          aoTocar={() => aoAgir("tras")}
        >
          <SendToBack size={21} color={TINTA} strokeWidth={2.2} />
        </Ferramenta>
        <Ferramenta
          nome="Frente"
          rotulo="Trazer para a frente"
          apagado={!podeFrente}
          aoTocar={() => aoAgir("frente")}
        >
          <BringToFront size={21} color={TINTA} strokeWidth={2.2} />
        </Ferramenta>
      </View>
    </View>
  );
}

function Redondo({
  rotulo,
  apagado,
  aoTocar,
  children,
}: {
  rotulo: string;
  apagado?: boolean;
  aoTocar: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: !!apagado }}
      disabled={apagado}
      onPress={() => {
        toque();
        aoTocar();
      }}
      style={({ pressed }) => [
        estilo.botao,
        {
          width: ALVO_MINIMO,
          height: ALVO_MINIMO,
          borderRadius: 999,
          opacity: apagado ? 0.4 : 1,
          transform: [{ scale: pressed ? 0.93 : 1 }],
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

function Ferramenta({
  nome,
  rotulo = nome,
  apagado,
  aoTocar,
  children,
}: {
  nome: string;
  rotulo?: string;
  apagado?: boolean;
  aoTocar: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: !!apagado }}
      disabled={apagado}
      onPress={() => {
        selecao();
        aoTocar();
      }}
      style={({ pressed }) => [
        estilo.botao,
        {
          flex: 1,
          minHeight: 58,
          borderRadius: 18,
          gap: 2,
          opacity: apagado ? 0.4 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      {children}
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.15}
        style={{ ...fonte.forte, fontSize: 13, color: TINTA }}
      >
        {nome}
      </Text>
    </Pressable>
  );
}

const estilo = StyleSheet.create({
  moldura: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#ffffff",
    borderRadius: 14,
    backgroundColor: "rgba(124,79,232,0.12)",
  } satisfies ViewStyle,
  alca: {
    position: "absolute",
    width: LADO_DA_ALCA,
    height: LADO_DA_ALCA,
    borderRadius: LADO_DA_ALCA,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
    boxShadow: "0px 3px 8px -2px rgba(40,16,100,0.6)",
  } satisfies ViewStyle,
  botao: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
  } satisfies ViewStyle,
});
