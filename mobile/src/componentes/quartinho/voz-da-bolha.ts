import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ehBancada } from "~/lib/bancada";
import { gravarJson, lerJson } from "~/lib/armazem";
import {
  lerDitas,
  POCO_AO_MEXER,
  proximaDoPoco,
  proximaFala,
  TEMPO_ATE_VOLTAR,
  TEMPO_DA_FALA,
  TEMPO_DO_SONO,
  VOLTAS_SOZINHA,
  type Ditas,
  type JeitoDeMexer,
  type MomentoDaCasa,
} from "~/lib/quartinho/falas-da-casa";

/** As frases que ela já ouviu, no aparelho, por conta (só os ids; `dc-`: apagadas no sair). */
const chaveDasFalas = (uid: string) => `dc-quartinho-falas:${uid}`;

/**
 * A VOZ DA BOLHA NA CASA (17/12/2026, o dono: "ele deveria falar e depois de uns
 * 5 segundos ali sair [...] e aí sempre quando ele voltasse com uma frase
 * nova"): o que ela diz, se está à vista, e quando vai embora e volta.
 *
 * Chegou (`nova`), disse uma frase que a mãe ainda não ouviu, e sai sozinha
 * depois de `TEMPO_DA_FALA`. Volta quando a mãe troca de cômodo, toca nela ou
 * mexe em algo, e sozinha de tempos em tempos (`VOLTAS_SOZINHA` vezes no
 * máximo: depois disso, a casa fica quieta). Com a aba fora da vista, nada anda.
 */
export function useVozDaBolha({
  uid,
  momento,
  aVista,
  quieta,
  dormindo,
  fica,
}: {
  uid: string | null;
  momento: MomentoDaCasa;
  /** A aba da Casa está na tela. */
  aVista: boolean;
  /** A mãe está ocupada (a bandeja, uma folha): ela não volta sozinha. */
  quieta: boolean;
  dormindo: boolean;
  /** Na bancada (`&fica=1`): ela não sai, para a foto. */
  fica: boolean;
}) {
  const [voz, setVoz] = useState<{ texto: string; tempo: number; vez: number } | null>(null);
  const [presente, setPresente] = useState(false);
  const agora = useRef(momento);
  agora.current = momento;
  const ditas = useRef<Ditas>([]);
  const [lidas, setLidas] = useState(false);
  useEffect(() => {
    if (!uid || ehBancada()) return setLidas(true);
    let vivo = true;
    void lerJson<unknown>(chaveDasFalas(uid), []).then((b) => {
      if (!vivo) return;
      ditas.current = lerDitas([...lerDitas(b), ...ditas.current]);
      setLidas(true);
    });
    return () => {
      vivo = false;
    };
  }, [uid]);

  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const daqui = useCallback((ms: number, f: () => void) => {
    if (espera.current) clearTimeout(espera.current);
    espera.current = null;
    if (ms <= 0) return f();
    espera.current = setTimeout(f, ms);
  }, []);
  useEffect(() => () => daqui(0, () => {}), [daqui]);
  const voltas = useRef(0);
  const mostrar = useCallback((texto: string, tempo = TEMPO_DA_FALA) => {
    setVoz((v) => ({ texto, tempo, vez: (v?.vez ?? 0) + 1 }));
    setPresente(true);
  }, []);
  const escolher = useCallback(
    (jeito?: JeitoDeMexer) => {
      const semente = uid ?? "casa";
      const r = jeito
        ? proximaDoPoco(POCO_AO_MEXER[jeito], agora.current, ditas.current, semente)
        : proximaFala(agora.current, ditas.current, semente);
      ditas.current = r.ditas;
      if (uid && !ehBancada()) void gravarJson(chaveDasFalas(uid), r.ditas);
      return r.texto;
    },
    [uid],
  );

  /** Uma frase do que acabou de acontecer (a luz, a compra, a missão). */
  const dizer = useCallback(
    (texto: string, tempo?: number, atraso = 0) => {
      voltas.current = 0;
      daqui(atraso, () => mostrar(texto, tempo));
    },
    [daqui, mostrar],
  );
  /** Uma frase nova do cômodo em que a mãe está. */
  const nova = useCallback(
    (atraso = 0) => {
      voltas.current = 0;
      daqui(atraso, () => mostrar(escolher()));
    },
    [daqui, mostrar, escolher],
  );
  /** Pôs, moveu ou tirou um item. */
  const mexeu = useCallback(
    (jeito: JeitoDeMexer) => {
      voltas.current = 0;
      daqui(0, () => mostrar(escolher(jeito)));
    },
    [daqui, mostrar, escolher],
  );
  /** Aparece sem falar (dormindo, à noite). */
  const aparecer = useCallback((atraso = 0) => daqui(atraso, () => setPresente(true)), [daqui]);
  const sair = useCallback(() => daqui(0, () => setPresente(false)), [daqui]);

  /* "Depois de uns 5 segundos ali sair". */
  useEffect(() => {
    if (!presente || !aVista || fica) return;
    const t = setTimeout(
      () => setPresente(false),
      dormindo ? TEMPO_DO_SONO : (voz?.tempo ?? TEMPO_DA_FALA),
    );
    return () => clearTimeout(t);
  }, [presente, aVista, dormindo, voz, fica]);
  /* E volta sozinha, com outra frase. */
  const jaFalou = voz != null;
  useEffect(() => {
    if (presente || !jaFalou || !aVista || quieta || dormindo) return;
    if (voltas.current >= VOLTAS_SOZINHA) return;
    const t = setTimeout(() => {
      voltas.current += 1;
      mostrar(escolher());
    }, TEMPO_ATE_VOLTAR);
    return () => clearTimeout(t);
  }, [presente, jaFalou, aVista, quieta, dormindo, mostrar, escolher]);

  return useMemo(
    () => ({ fala: voz?.texto ?? null, presente, lidas, dizer, nova, mexeu, aparecer, sair }),
    [voz, presente, lidas, dizer, nova, mexeu, aparecer, sair],
  );
}
