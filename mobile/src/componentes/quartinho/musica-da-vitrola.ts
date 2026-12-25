import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { tocarSomDeFundo } from "~/lib/audio/som-de-fundo";
import { ehBancada } from "~/lib/bancada";

/** Quanto a vitrola toca antes de descansar sozinha. */
export const TEMPO_DA_VITROLA = 120_000;
/** Baixinho: é a música de um quarto, e não a de um concerto. */
const VOLUME = 0.26;

/**
 * A MÚSICA DA VITROLA (22/12/2026): o piano do próprio app, enquanto o disco
 * gira. Só começa com o dedo dela (nunca ao abrir a Casa), para sozinha em dois
 * minutos, ao sair da aba e quando o app vai para o fundo. Na bancada, muda.
 */
export function useMusicaDaVitrola(tocando: boolean, aoAcabar: () => void) {
  const acabar = useRef(aoAcabar);
  acabar.current = aoAcabar;
  useEffect(() => {
    if (!tocando) return;
    const som = ehBancada()
      ? null
      : tocarSomDeFundo("piano", { volume: VOLUME, entradaMs: 900, copias: 6 });
    const fim = setTimeout(() => acabar.current(), TEMPO_DA_VITROLA);
    const app = AppState.addEventListener("change", (estado) => {
      if (estado === "background") acabar.current();
    });
    return () => {
      clearTimeout(fim);
      app.remove();
      som?.parar(500);
    };
  }, [tocando]);
}
