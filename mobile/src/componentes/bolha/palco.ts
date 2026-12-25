import { createContext, useMemo, useRef, useState, type RefObject } from "react";
import type { PoseDaBolha } from "~/lib/bolha/conversa";

/**
 * O PALCO DA BOLHA (16/12/2026): quem fala é a Bolha GRANDE do céu, e o painel
 * da conversa é o balão dela (antes, uma Bolha pequena repetia a de cima, e a
 * fala era uma caixa dentro da caixa). A conversa e o céu são dois blocos da
 * tela; o palco liga os dois: a conversa diz a pose, e tocar na Bolha do céu
 * muda de assunto.
 */
export type Palco = {
  /** A pose que a fala pede (a Bolha do céu a veste). */
  mostrar: (pose: PoseDaBolha) => void;
  /** O que acontece quando a mãe toca nela: a conversa põe aqui. */
  aoTocar: RefObject<(() => void) | null>;
};

export const PalcoDaBolha = createContext<Palco | null>(null);

/** Para a tela que tem a Bolha no céu: a pose dela e o palco, estável. */
export function usePalcoDaBolha(): { pose: PoseDaBolha; palco: Palco; tocar: () => void } {
  const [pose, setPose] = useState<PoseDaBolha>("feliz");
  const aoTocar = useRef<(() => void) | null>(null);
  const palco = useMemo<Palco>(() => ({ mostrar: setPose, aoTocar }), []);
  const tocar = useMemo(() => () => aoTocar.current?.(), []);
  return { pose, palco, tocar };
}
