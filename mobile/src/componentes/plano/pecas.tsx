import Calendar from "lucide-react-native/icons/calendar";
import Check from "lucide-react-native/icons/check";
import Clock from "lucide-react-native/icons/clock";
import GraduationCap from "lucide-react-native/icons/graduation-cap";
import Heart from "lucide-react-native/icons/heart";
import type { LucideIcon } from "lucide-react-native";
import { Image } from "expo-image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Pressable,
  Switch,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { selecao } from "~/componentes/base";
import {
  ArteDaBolha,
  Entrada,
  useMolaDeToque,
  useMovimentoReduzido,
  type HumorDaArte,
} from "~/componentes/movimento";
import { cor, curva, escala, espaco, fonte, fonteDoNumero, raio, veu } from "~/tema";

/**
 * AS PEÇAS DO FUNIL "MONTAR O MEU PLANO" (20/11/2026): os cartões com figura,
 * as pílulas, a barra de progresso contínua e os ícones por nome. Tudo sobre o
 * véu da entrada (o céu da hora escurecido), como o ritual.
 */

const ICONES = {
  calendar: Calendar,
  clock: Clock,
  "graduation-cap": GraduationCap,
  heart: Heart,
} as const satisfies Record<string, LucideIcon>;

export type NomeDoIcone = keyof typeof ICONES;

export function IconeDoPlano({
  nome,
  tamanho = 22,
  corDoIcone,
}: {
  nome: NomeDoIcone;
  tamanho?: number;
  corDoIcone: string;
}) {
  const Icone = ICONES[nome];
  return <Icone size={tamanho} color={corDoIcone} strokeWidth={2} />;
}

/**
 * A SUPERFÍCIE do funil (21/11/2026): uma só, discreta, para tudo o que agrupa
 * conteúdo sobre o véu — as opções, as listas, o gráfico, o plano. No lugar
 * dos blocos brancos de antes, que cortavam o céu em retângulos.
 */
export function Superficie({
  children,
  acesa,
  estilo,
}: {
  children: ReactNode;
  acesa?: boolean;
  estilo?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          borderRadius: 22,
          ...curva,
          borderWidth: acesa ? 1.5 : 1,
          borderColor: acesa ? "rgba(255,255,255,0.82)" : veu.superficieBorda,
          backgroundColor: acesa ? veu.superficieAcesa : veu.superficie,
        },
        estilo,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * A PERGUNTA de um passo (21/11/2026, "mais clean, de outro nível"): a Bolha
 * pequena com a reação dela (uma linha ou duas, quando há), e a pergunta
 * grande, na serifada, como o título da tela. Uma coisa de cada vez, com ar.
 */
export function PerguntaDoPlano({
  pose,
  reacao,
  pergunta,
  apoio,
}: {
  pose: HumorDaArte;
  reacao: string | null;
  pergunta: string;
  apoio?: string;
}) {
  return (
    <View style={{ gap: espaco.md, paddingTop: espaco.md, paddingBottom: espaco.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.md, minHeight: 63 }}>
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          <ArteDaBolha humor={pose} tamanho={56} />
        </View>
        {reacao ? (
          /* A pose muda quando ela responde: a fala nova entra de novo. */
          <Entrada key={pose} atraso={60} deslocamento={8} estilo={{ flex: 1 }}>
            <Text
              accessibilityLiveRegion="polite"
              style={{ ...fonte.media, ...escala.chamada, color: veu.textoNoVeu }}
            >
              {reacao}
            </Text>
          </Entrada>
        ) : null}
      </View>
      <Entrada atraso={reacao ? 200 : 60} deslocamento={10}>
        <Text
          accessibilityRole="header"
          style={{ ...fonte.display, ...escala.titulo1, letterSpacing: -0.3, color: cor.branco }}
        >
          {pergunta}
        </Text>
      </Entrada>
      {apoio ? (
        <Text style={{ ...fonte.normal, ...escala.legenda, color: veu.textoNoVeu }}>{apoio}</Text>
      ) : null}
    </View>
  );
}

/* ── As respostas que se tocam (23/12/2026) ───────────────────────────── */

/** O visto do que ela escolheu: some enquanto não escolheu nada. */
function VistoDaEscolha({ marcada }: { marcada: boolean }) {
  if (!marcada) return null;
  return (
    <View
      style={{
        position: "absolute",
        top: 10,
        right: 10,
        width: 22,
        height: 22,
        borderRadius: raio.pilula,
        backgroundColor: cor.primaria,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Check size={13} color={cor.branco} strokeWidth={3} />
    </View>
  );
}

/** O toque de toda resposta: a mola, a vibração leve e o estado para o leitor de tela. */
function Tocavel({
  rotulo,
  dica,
  marcada,
  varias,
  aoTocar,
  estilo,
  children,
}: {
  rotulo: string;
  dica?: string;
  marcada: boolean;
  varias?: boolean;
  aoTocar: () => void;
  estilo?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { escala: mola, aoPressionar, aoSoltar } = useMolaDeToque(0.965);
  return (
    <Pressable
      accessibilityRole={varias ? "checkbox" : "radio"}
      accessibilityLabel={rotulo}
      accessibilityHint={dica}
      accessibilityState={{ checked: marcada }}
      onPressIn={aoPressionar}
      onPressOut={aoSoltar}
      onPress={() => {
        selecao();
        aoTocar();
      }}
      style={estilo}
    >
      <Animated.View style={{ flexGrow: 1, transform: [{ scale: mola }] }}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

function Figura({ fonte: arte, lado }: { fonte: number; lado: number }) {
  return (
    <Image
      source={arte}
      style={{ width: lado, height: lado }}
      contentFit="contain"
      accessible={false}
    />
  );
}

/**
 * O CARTÃO COM FIGURA: a resposta é uma coisa que se toca, e não uma linha de
 * lista. Dois por fileira; `largo` ocupa a fileira inteira, com a figura do lado
 * (o quinto de cinco, para nunca sobrar um buraco).
 */
export function CartaoDaResposta({
  rotulo,
  figura,
  marcada,
  varias,
  largo,
  dica,
  aoTocar,
}: {
  rotulo: string;
  figura: number;
  marcada: boolean;
  varias?: boolean;
  largo?: boolean;
  dica?: string;
  aoTocar: () => void;
}) {
  return (
    <Tocavel
      rotulo={rotulo}
      dica={dica}
      marcada={marcada}
      varias={varias}
      aoTocar={aoTocar}
      estilo={largo ? { flexBasis: "100%" } : { flexBasis: "46%", flexGrow: 1 }}
    >
      <Superficie
        acesa={marcada}
        estilo={{
          flexGrow: 1,
          minHeight: largo ? 76 : 126,
          flexDirection: largo ? "row" : "column",
          alignItems: "center",
          justifyContent: largo ? "flex-start" : "center",
          gap: largo ? espaco.md : espaco.sm,
          paddingVertical: espaco.md,
          paddingHorizontal: largo ? espaco.lg : espaco.md,
        }}
      >
        <Figura fonte={figura} lado={largo ? 52 : 64} />
        <Text
          style={{
            ...fonte.forte,
            ...escala.chamada,
            color: cor.branco,
            textAlign: largo ? "left" : "center",
            flexShrink: 1,
          }}
        >
          {rotulo}
        </Text>
        <VistoDaEscolha marcada={marcada} />
      </Superficie>
    </Tocavel>
  );
}

/** Os cartões em duas colunas. */
export function GradeDeRespostas({ children }: { children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espaco.sm + 2 }}>{children}</View>
  );
}

/** A PÍLULA COM FIGURA, para as perguntas de várias respostas curtas. */
export function PilulaDaResposta({
  rotulo,
  figura,
  marcada,
  aoTocar,
}: {
  rotulo: string;
  figura?: number;
  marcada: boolean;
  aoTocar: () => void;
}) {
  return (
    <Tocavel rotulo={rotulo} marcada={marcada} varias aoTocar={aoTocar}>
      <Superficie
        acesa={marcada}
        estilo={{
          borderRadius: raio.pilula,
          minHeight: figura ? 52 : 44,
          flexDirection: "row",
          alignItems: "center",
          gap: espaco.sm + 2,
          paddingLeft: figura ? espaco.md : espaco.lg,
          paddingRight: espaco.lg,
          paddingVertical: espaco.sm,
        }}
      >
        {figura ? <Figura fonte={figura} lado={30} /> : null}
        <Text style={{ ...fonte.forte, ...escala.legenda, color: cor.branco, flexShrink: 1 }}>
          {rotulo}
        </Text>
        {marcada ? <Check size={15} color={cor.branco} strokeWidth={3} /> : null}
      </Superficie>
    </Tocavel>
  );
}

/** Um dos quatro ladrilhos de uma fileira: o número grande dos minutos, ou a figura do momento. */
export function LadrilhoDaResposta({
  numero,
  figura,
  rotulo,
  sub,
  falado,
  marcada,
  aoTocar,
}: {
  numero?: string;
  figura?: number;
  rotulo: string;
  sub?: string;
  falado: string;
  marcada: boolean;
  aoTocar: () => void;
}) {
  return (
    <Tocavel rotulo={falado} marcada={marcada} aoTocar={aoTocar} estilo={{ flex: 1 }}>
      <Superficie
        acesa={marcada}
        estilo={{
          flexGrow: 1,
          borderRadius: 18,
          alignItems: "center",
          justifyContent: numero ? "center" : "flex-start",
          paddingVertical: espaco.md,
          paddingHorizontal: 4,
          gap: numero ? 0 : 6,
          backgroundColor: marcada ? "rgba(255,255,255,0.24)" : veu.superficie,
        }}
      >
        {numero ? (
          <Text
            style={{
              ...fonteDoNumero,
              fontSize: 30,
              lineHeight: 34,
              color: marcada ? cor.branco : veu.destaqueNoVeu,
            }}
          >
            {numero}
          </Text>
        ) : null}
        {figura ? <Figura fonte={figura} lado={38} /> : null}
        <Text
          style={{ ...fonte.forte, ...escala.nota, color: cor.branco, textAlign: "center" }}
          maxFontSizeMultiplier={1.25}
        >
          {rotulo}
        </Text>
        {sub ? (
          <Text
            style={{ ...fonte.media, ...escala.nota, color: veu.textoNoVeu, textAlign: "center" }}
            maxFontSizeMultiplier={1.25}
          >
            {sub}
          </Text>
        ) : null}
      </Superficie>
    </Tocavel>
  );
}

/** As duas datas que ela pode ter: uma escolha pequena, em cima do campo. */
export function SegmentosDaResposta<T extends string>({
  opcoes,
  valor,
  aoEscolher,
}: {
  opcoes: readonly { valor: T; rotulo: string }[];
  valor: T;
  aoEscolher: (v: T) => void;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        padding: 4,
        gap: 4,
        borderRadius: 16,
        ...curva,
        backgroundColor: veu.superficie,
        borderWidth: 1,
        borderColor: veu.superficieBorda,
      }}
    >
      {opcoes.map((o) => {
        const acesa = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ checked: acesa }}
            onPress={() => {
              if (!acesa) selecao();
              aoEscolher(o.valor);
            }}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 12,
              ...curva,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: espaco.sm,
              backgroundColor: acesa ? cor.branco : "transparent",
            }}
          >
            <Text
              style={{
                ...fonte.forte,
                ...escala.legenda,
                color: acesa ? cor.texto : cor.branco,
                textAlign: "center",
              }}
            >
              {o.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** "Me lembrar às 21h": a chave do lembrete, na mesma tela em que ela escolhe a hora. */
export function ChaveDoLembrete({
  rotulo,
  sub,
  ligada,
  aoMudar,
}: {
  rotulo: string;
  sub: string;
  ligada: boolean;
  aoMudar: (v: boolean) => void;
}) {
  return (
    <Superficie
      estilo={{
        flexDirection: "row",
        alignItems: "center",
        gap: espaco.md,
        minHeight: 64,
        paddingVertical: espaco.sm + 2,
        paddingHorizontal: espaco.lg,
      }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={{ ...fonte.forte, ...escala.chamada, color: cor.branco }}>{rotulo}</Text>
        <Text style={{ ...fonte.media, ...escala.nota, color: veu.textoNoVeu }}>{sub}</Text>
      </View>
      <Switch
        accessibilityLabel={rotulo}
        value={ligada}
        onValueChange={(v) => {
          selecao();
          aoMudar(v);
        }}
        trackColor={{ true: cor.primaria, false: "rgba(255,255,255,0.24)" }}
        thumbColor={cor.branco}
        ios_backgroundColor="rgba(255,255,255,0.24)"
      />
    </Superficie>
  );
}

/**
 * Um número que CORRE até o alvo (de onde estava, e não do zero a cada toque).
 * Com "reduzir movimento", já no alvo.
 */
export function useNumeroQueCorre(alvo: number, ms = 700, inicio = alvo): number {
  const reduzido = useMovimentoReduzido();
  const [n, setN] = useState(inicio);
  const agora = useRef(inicio);
  useEffect(() => {
    if (reduzido) {
      agora.current = alvo;
      setN(alvo);
      return;
    }
    const de = agora.current;
    if (de === alvo) return;
    const t0 = Date.now();
    const relogio = setInterval(() => {
      const f = Math.min(1, (Date.now() - t0) / ms);
      const v = Math.round(de + (alvo - de) * (1 - Math.pow(1 - f, 3)));
      if (v !== agora.current) {
        agora.current = v;
        setN(v);
      }
      if (f >= 1) clearInterval(relogio);
    }, 32);
    return () => clearInterval(relogio);
  }, [alvo, ms, reduzido]);
  return n;
}

/**
 * A barra do alto: uma linha contínua que enche (a referência usa uma barra só,
 * e com onze passos os tracinhos do ritual ficariam finos demais).
 */
export function BarraDoPlano({ fracao }: { fracao: number }) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(fracao)).current;
  useEffect(() => {
    if (reduzido) {
      v.setValue(fracao);
      return;
    }
    Animated.timing(v, {
      toValue: fracao,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [fracao, reduzido, v]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Montando o seu plano"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fracao * 100) }}
      style={{
        flex: 1,
        height: 6,
        borderRadius: 3,
        backgroundColor: "rgba(255,255,255,0.22)",
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={{
          height: 6,
          borderRadius: 3,
          backgroundColor: cor.branco,
          width: v.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
        }}
      />
    </View>
  );
}

/** A etiqueta pequena em caixa alta, espaçada ("SEMANA", "MONTADO COM AS SUAS RESPOSTAS"). */
export function Sobretitulo({ children, centro }: { children: string; centro?: boolean }) {
  return (
    <Text
      style={{
        ...fonte.forte,
        ...escala.nota,
        letterSpacing: 2.2,
        textTransform: "uppercase",
        color: veu.destaqueNoVeu,
        textAlign: centro ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}
