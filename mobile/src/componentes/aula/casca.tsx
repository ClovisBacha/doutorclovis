import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState, type ReactNode, type RefObject } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CeuCompartilhado, CEUS, CeuVivo, useFaseDoCeu, type Ceu } from "~/componentes/ceu-vivo";
import { useParalaxe } from "~/componentes/movimento";
import type { Passo } from "~/lib/jornada/licao-em-cartoes";
import { comAlfa } from "~/lib/cor";
import { espaco, folha } from "~/tema";

/**
 * A SALA DA AULA (17/12/2026, o dono: "poderia ficar um pouco mais imersivo,
 * um pouco mais tecnológico"): a aula acontece no MESMO céu das abas, vivo, e
 * não mais numa folha clara. O topo e o pé ficam parados; só o miolo troca. O
 * que a Bolha diz vai no vidro da conversa (`PainelDaBolha`, que lê daqui se o
 * céu é o de dia), como na aba do Bebê.
 */

/** Quanto o miolo se desfaz antes do pé. */
const ESMAECER = 36;

export function CascaDaAula({
  topo,
  children,
  pe,
  camada,
  solta = false,
  refDaRolagem,
  aoMedirPe,
}: {
  /** Recebe o céu, para escrever na tinta dele. */
  topo: (ceu: Ceu) => ReactNode;
  children: ReactNode | ((ceu: Ceu) => ReactNode);
  pe?: ReactNode;
  /** A folha do veredito: entre o miolo e o pé, sobe por trás do botão. */
  camada?: ReactNode;
  /** O miolo cuida da própria rolagem (os cartões da lição). */
  solta?: boolean;
  refDaRolagem?: RefObject<ScrollView | null>;
  aoMedirPe?: (altura: number) => void;
}) {
  const area = useSafeAreaInsets();
  const fase = useFaseDoCeu();
  const { x, y } = useParalaxe();
  const ceu = CEUS[fase];
  const [alturaDoPe, setAlturaDoPe] = useState(0);
  const doCeu = useMemo(() => ({ fase, x, y }), [fase, x, y]);
  const miolo = typeof children === "function" ? children(ceu) : children;
  return (
    <CeuCompartilhado.Provider value={doCeu}>
      <View style={{ flex: 1, backgroundColor: ceu.chao, overflow: "hidden" }}>
        <CeuVivo fase={fase} />
        <View style={{ paddingTop: area.top + espaco.sm, paddingHorizontal: espaco.lg }}>
          {topo(ceu)}
        </View>
        {solta ? (
          <View style={{ flex: 1, paddingBottom: pe ? alturaDoPe : area.bottom }}>{miolo}</View>
        ) : (
          <ScrollView
            ref={refDaRolagem}
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: espaco.lg,
              paddingTop: espaco.md,
              gap: espaco.md,
              paddingBottom: (pe ? alturaDoPe : area.bottom) + espaco.xl,
            }}
            alwaysBounceVertical={false}
            showsVerticalScrollIndicator={false}
          >
            {miolo}
          </ScrollView>
        )}
        {pe ? (
          <LinearGradient
            pointerEvents="none"
            colors={[comAlfa(ceu.chao, 0), comAlfa(ceu.chao, 0.94)]}
            locations={[0, 0.7]}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: alturaDoPe + ESMAECER,
            }}
          />
        ) : null}
        {camada}
        {pe ? (
          <View
            onLayout={(ev) => {
              const h = ev.nativeEvent.layout.height;
              if (Math.abs(h - alturaDoPe) < 1) return;
              setAlturaDoPe(h);
              aoMedirPe?.(h);
            }}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              paddingHorizontal: espaco.lg,
              paddingTop: espaco.xs,
              paddingBottom: area.bottom + espaco.md,
            }}
          >
            {pe}
          </View>
        ) : null}
      </View>
    </CeuCompartilhado.Provider>
  );
}

/* ── Os passos, no alto ───────────────────────────────────────────────── */

const COR_DO_PASSO: Record<Exclude<Passo, "falta">, string> = {
  certo: "#22a652",
  quase: folha.destaque,
  agora: "#ffffff",
};

/**
 * Os passos no alto: na lição, um por cartão; nas perguntas, um por pergunta,
 * já na cor do que houve (verde a que ela acertou, pêssego a que escapou).
 */
export function PassosDaAula({
  passos,
  ceu,
  rotulo,
}: {
  passos: readonly Passo[];
  ceu: Ceu;
  rotulo: string;
}) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={rotulo}
      style={{ flexDirection: "row", gap: 5, alignItems: "center", height: 12 }}
    >
      {passos.map((p, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: p === "agora" ? 9 : 7,
            borderRadius: 5,
            backgroundColor: p === "falta" ? comAlfa(ceu.tinta, 0.24) : COR_DO_PASSO[p],
          }}
        />
      ))}
    </View>
  );
}
