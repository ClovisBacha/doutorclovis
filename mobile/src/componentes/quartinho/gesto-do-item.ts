import { useEffect, useMemo, useRef } from "react";
import { PanResponder, type Animated, type GestureResponderHandlers } from "react-native";
import {
  acompanharPinca,
  ANDOU_ARRUMANDO,
  intencaoDoDedo,
  SEGURAR_PARA_MOVER_MS,
  TRAVAR_PAGINAS_MS,
} from "~/lib/quartinho/gesto";
import type { IdDoItem } from "~/lib/quartinho/quarto";

/**
 * O que um item faz com as páginas dos cômodos (07/12/2026; o porquê está em
 * `lib/quartinho/gesto.ts`).
 */
export type ControleDasPaginas = {
  /** O dedo segura um item: a rolagem para (um toque a mais, ou a menos). */
  travar: (sim: boolean) => void;
  /** A trava já chegou ao iPhone (o item só levanta depois disso). */
  travadas: () => boolean;
  /** Arrastou de lado sem levantar o item: as páginas andam com o dedo. */
  arrastar: (dx: number) => void;
  /** Soltou: vai para a página mais perto (ou a do lado, num gesto rápido). */
  soltar: (dx: number, vx: number) => void;
};

/** O que anda com o dedo: relativo ao lugar, ao tamanho e ao giro de agora. */
export type ArrastoDoItem = {
  pan: Animated.ValueXY;
  escala: Animated.Value;
  giro: Animated.Value;
};
/** De um valor em graus para o `rotate`. */
export const GRAUS: { inputRange: [number, number]; outputRange: [string, string] } = {
  inputRange: [-360, 360],
  outputRange: ["-360deg", "360deg"],
};

/** O que a cena faz com o dedo (em pt; a cena sabe o tamanho da pintura). */
export type MaoNoItem = {
  /** Levantou: passa a ser o escolhido e anda com o dedo. */
  comecar: (id: IdDoItem) => void;
  seguir: (id: IdDoItem, dx: number, dy: number, fator: number, giro: number) => void;
  soltar: (id: IdDoItem, dx: number, dy: number, fator: number, giro: number) => void;
  /** Um toque, sem arrastar (em que ponto da tela). */
  tocar: (id: IdDoItem, x: number, y: number) => void;
  /** Abre a arrumação deste item, sem arrastar. */
  escolher: (id: IdDoItem) => void;
};

/**
 * O TOQUE E O ARRASTO de um item do quartinho (27/11/2026; refeito em
 * 07/12/2026, o dono: "tem vezes que eu movo para a esquerda e passa para a
 * tela esquerda"; e em 15/12/2026, com o tamanho e o giro nos dois dedos).
 *
 * - Um toque rápido o escolhe (ou acende o que acende).
 * - SEGURAR parado trava as páginas dos cômodos (`TRAVAR_PAGINAS_MS`) e, com a
 *   trava já posta, levanta o item, que anda com o dedo.
 * - Arrastar de lado sem levantar troca de cômodo: antes da trava, pela
 *   rolagem do iPhone; depois dela, as páginas andam com o dedo aqui.
 * - ARRUMANDO (algum item já escolhido), as páginas estão travadas e o item
 *   vai com o dedo na hora, sem esperar.
 * - O segundo dedo, em qualquer lugar da tela, muda o tamanho e gira.
 *
 * O gesto lê tudo por uma ref: a tela pode se redesenhar no meio dele (o item
 * levantou, a luz mudou) sem perder o estado do dedo nem a trava.
 */
export function useGestoDoItem(
  id: IdDoItem,
  movel: boolean,
  arrumando: boolean,
  mao: MaoNoItem,
  paginas: ControleDasPaginas,
): GestureResponderHandlers {
  const atual = useRef({ movel, arrumando, mao, paginas });
  atual.current = { movel, arrumando, mao, paginas };
  const gesto = useMemo(() => {
    let trava: ReturnType<typeof setTimeout> | null = null;
    let espera: ReturnType<typeof setTimeout> | null = null;
    let modo: "nada" | "esperando" | "arrastando" | "paginas" = "nada";
    let travou = false;
    let pinca = acompanharPinca();
    let dedos = { fator: 1, giro: 0 };
    const parar = () => {
      if (trava) clearTimeout(trava);
      if (espera) clearTimeout(espera);
      trava = espera = null;
    };
    const destravar = () => {
      if (travou) atual.current.paginas.travar(false);
      travou = false;
    };
    const travar = () => {
      if (!travou) atual.current.paginas.travar(true);
      travou = true;
    };
    const levantar = () => {
      /* O item só levanta com a trava já no iPhone: senão a rolagem
         ficaria com o dedo. */
      if (!atual.current.paginas.travadas()) {
        espera = setTimeout(levantar, 32);
        return;
      }
      espera = null;
      modo = "arrastando";
      atual.current.mao.comecar(id);
    };
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => modo === "esperando" || modo === "nada",
      onPanResponderGrant: () => {
        modo = "esperando";
        pinca = acompanharPinca();
        dedos = { fator: 1, giro: 0 };
        if (atual.current.arrumando) return;
        trava = setTimeout(() => {
          trava = null;
          travar();
        }, TRAVAR_PAGINAS_MS);
        if (atual.current.movel) espera = setTimeout(levantar, SEGURAR_PARA_MOVER_MS);
      },
      onPanResponderMove: (e, g) => {
        dedos = pinca(e.nativeEvent.touches);
        if (modo === "arrastando")
          return atual.current.mao.seguir(id, g.dx, g.dy, dedos.fator, dedos.giro);
        if (modo === "paginas") return atual.current.paginas.arrastar(g.dx);
        if (modo !== "esperando") return;
        if (atual.current.arrumando) {
          const andou = Math.hypot(g.dx, g.dy) > ANDOU_ARRUMANDO;
          if (atual.current.movel && (andou || e.nativeEvent.touches.length > 1)) levantar();
          return;
        }
        const quer = intencaoDoDedo(g.dx, g.dy, travou);
        if (quer === "esperando") return;
        parar();
        if (quer === "paginas") {
          modo = "paginas";
          atual.current.paginas.arrastar(g.dx);
        } else {
          modo = "nada";
          destravar();
        }
      },
      onPanResponderRelease: (_, g) => {
        parar();
        const { mao: m, paginas: p } = atual.current;
        if (modo === "arrastando") m.soltar(id, g.dx, g.dy, dedos.fator, dedos.giro);
        else if (modo === "esperando") m.tocar(id, g.x0, g.y0);
        else if (modo === "paginas") p.soltar(g.dx, g.vx);
        destravar();
        modo = "nada";
      },
      onPanResponderTerminate: () => {
        parar();
        if (modo === "arrastando") atual.current.mao.soltar(id, 0, 0, 1, 0);
        else if (modo === "paginas") atual.current.paginas.soltar(0, 0);
        destravar();
        modo = "nada";
      },
    });
    /* Se o item sai da tela no meio do gesto, a trava não fica presa. */
    const limpar = () => {
      parar();
      destravar();
      modo = "nada";
    };
    return { responder, limpar };
  }, [id]);
  useEffect(() => gesto.limpar, [gesto]);
  return gesto.responder.panHandlers;
}
