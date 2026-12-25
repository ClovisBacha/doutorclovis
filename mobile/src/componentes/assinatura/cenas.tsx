import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextStyle,
} from "react-native";
import { duracaoAproximada } from "@/lib/historias-para-dormir";
import { MOVIMENTOS } from "@/lib/exercicios";
import type { SomKey } from "@/lib/som-receitas";
import { toque } from "~/componentes/base";
import { FIGURA_DA_HISTORIA } from "~/componentes/figuras-dos-exercicios";
import {
  BolhaComBalao,
  FundoDaAtividade,
  FundoDaNoite,
  Segmentos,
  SobrelinhaDaAtividade,
  useCeuDaAtividade,
} from "~/componentes/jornada/atividade";
import { ArteDaNoite, CartaoDeSom } from "~/componentes/jornada/cartao-de-som";
import { corDaAtividade, corNoite } from "~/componentes/jornada/cores";
import { FiguraDoCasal } from "~/componentes/jornada/figura-do-casal";
import { FlorDeBolhas } from "~/componentes/jornada/flor-de-bolhas";
import { CoracoesSubindo, LinhaQueTroca } from "~/componentes/jornada/leitura-da-carta";
import { PalcoDoMovimento } from "~/componentes/jornada/palco-do-movimento";
import { useMovimentoReduzido } from "~/componentes/movimento";
import type { IdDaCena } from "~/lib/assinatura/vitrine";
import { MOVIMENTOS_DA_VITRINE, SONS_DA_VITRINE } from "~/lib/assinatura/vitrine";
import { tocarAmostra } from "~/lib/audio/som-de-fundo";
import { falaDaLeitura } from "~/lib/jornada/bolha-nos-cuidados";
import { GESTOS_DO_CASAL } from "~/lib/jornada/casal";
import { ESCALA_RESPIRO } from "~/lib/jornada/meditacao";
import { movimentoNoApp } from "~/lib/jornada/mexer";
import {
  CICLO,
  DURACAO_DA_FASE,
  ROTULO_DA_FASE,
  toquesDaFase,
  type Fase,
  type ForcaDoToque,
} from "~/lib/jornada/respiracao";
import { HISTORIAS_NO_APP } from "~/lib/jornada/sons";
import { canto, cor, curva, escala, espaco, florDoRespiro, fonte, margem } from "~/tema";

/**
 * AS CENAS DA VITRINE DO PLUS (20/12/2026, o dono: "ainda mais interativo,
 * mostrando ainda mais as funções").
 *
 * Nenhuma é um print nem um desenho de propaganda: cada cena é feita das
 * MESMAS peças da tela que ela abre (a flor que respira, o cartão de som, a
 * personagem no anel, a linha da carta, a figura dos dois). Mudou a atividade,
 * mudou a vitrine, e o que se mostra é o que se entrega (Apple 2.3.1).
 *
 * Dois modos:
 * - `vitrine`: dentro do iPhone do carrossel. Anda sozinha, SEM som e sem
 *   vibrar, só enquanto está na frente (`viva`), e descansa depois de algumas
 *   voltas. Um toque nela abre a amostra;
 * - `provar`: em tela cheia. Ela faz: respira uma vez com a vibração no ritmo,
 *   toca num som e ouve cinco segundos, troca de movimento, vira as linhas.
 *
 * Com "reduzir movimento" tudo fica parado no quadro mais bonito.
 */

export type DadosDaCena = {
  /** A carta de hoje, já com o nome do bebê. */
  carta: { titulo: string; linhas: readonly string[] };
  /** O dia da jornada (os corações da carta mudam de lugar com ele). */
  dia: number;
};

type PropsDaCena = {
  modo: "vitrine" | "provar";
  viva: boolean;
  dados: DadosDaCena;
  /** A folga do alto: a ilha do iPhone desenhado, ou a área segura de verdade. */
  topo: number;
  /** A folga de baixo: o pé do iPhone, ou o painel da amostra. */
  pe: number;
  largura: number;
};

export const Cena = memo(function Cena({ id, ...p }: PropsDaCena & { id: IdDaCena }) {
  switch (id) {
    case "meditar":
      return <CenaDoRespiro {...p} />;
    case "sons":
      return <CenaDosSons {...p} />;
    case "mexer":
      return <CenaDoMovimento {...p} />;
    case "ler":
      return <CenaDaCarta {...p} />;
    case "casal":
      return <CenaDoCasal {...p} />;
  }
});

/**
 * O texto SOLTO sobre o céu da cena: a tinta é a do céu da hora. Presa na escura,
 * ela sumia das 19h às 5h (23/12/2026). Só dentro de um `FundoDaAtividade`.
 */
function TextoNoCeu({
  apoio = false,
  style,
  children,
}: {
  apoio?: boolean;
  style: TextStyle;
  children: ReactNode;
}) {
  const ceu = useCeuDaAtividade();
  const tinta = apoio ? (ceu?.sec ?? cor.textoCorpo) : (ceu?.tinta ?? cor.texto);
  return <Text style={[style, { color: tinta }]}>{children}</Text>;
}

/** A noite (a barra de status clara) ou o dia. */
export function cenaEscura(id: IdDaCena): boolean {
  return id === "meditar" || id === "sons" || id === "casal";
}

/** Avança um passo de cada vez enquanto a cena está na frente, e para no fim da volta. */
function usePassos(total: number, ms: number, viva: boolean, voltas = 2): number {
  const reduzido = useMovimentoReduzido();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!viva) return setN(0);
    if (reduzido || n >= total * voltas - 1) return;
    const id = setTimeout(() => setN((x) => x + 1), ms);
    return () => clearTimeout(id);
  }, [viva, reduzido, n, total, ms, voltas]);
  return n % total;
}

/* ── Respirar ─────────────────────────────────────────────────────────── */

const FASES: readonly Exclude<Fase, "livre">[] = ["inspire", "segure", "solte"];
const COMECO = {
  inspire: 0,
  segure: DURACAO_DA_FASE.inspire,
  solte: DURACAO_DA_FASE.inspire + DURACAO_DA_FASE.segure,
} as const;

const ESTILO_DO_TOQUE: Record<ForcaDoToque, Haptics.ImpactFeedbackStyle> = {
  macio: Haptics.ImpactFeedbackStyle.Soft,
  leve: Haptics.ImpactFeedbackStyle.Light,
  medio: Haptics.ImpactFeedbackStyle.Medium,
};

/** Uma respiração 4-4-8 inteira: a flor e as palavras, as duas no motor nativo. */
function umaRespiracao(respiro: Animated.Value, ciclo: Animated.Value) {
  const ir = (para: number, segundos: number) =>
    Animated.timing(respiro, {
      toValue: para,
      duration: segundos * 1000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });
  return Animated.parallel([
    Animated.timing(ciclo, {
      toValue: CICLO,
      duration: CICLO * 1000,
      easing: Easing.linear,
      useNativeDriver: true,
    }),
    Animated.sequence([
      ir(ESCALA_RESPIRO.inspire, DURACAO_DA_FASE.inspire),
      ir(ESCALA_RESPIRO.segure, DURACAO_DA_FASE.segure),
      ir(ESCALA_RESPIRO.solte, DURACAO_DA_FASE.solte),
    ]),
  ]);
}

function CenaDoRespiro({ modo, viva, topo, pe, largura }: PropsDaCena) {
  const reduzido = useMovimentoReduzido();
  const respiro = useRef(new Animated.Value(reduzido ? 1.06 : ESCALA_RESPIRO.solte)).current;
  const ciclo = useRef(new Animated.Value(0)).current;
  const [voltas, setVoltas] = useState(0);
  const [fim, setFim] = useState(false);

  /* Na vitrine: três respirações, e descansa. */
  useEffect(() => {
    if (modo !== "vitrine" || !viva || reduzido) return;
    ciclo.setValue(0);
    respiro.setValue(ESCALA_RESPIRO.solte);
    const laco = Animated.loop(umaRespiracao(respiro, ciclo), { iterations: 3 });
    laco.start();
    return () => {
      laco.stop();
      ciclo.setValue(0);
      respiro.setValue(ESCALA_RESPIRO.solte);
    };
  }, [modo, viva, reduzido, respiro, ciclo]);

  /* Na amostra: UMA respiração de verdade, com a vibração no ritmo. */
  useEffect(() => {
    if (modo !== "provar" || !viva) return;
    setFim(false);
    const relogios: ReturnType<typeof setTimeout>[] = [];
    const PREPARO_MS = 700;
    ciclo.setValue(0);
    if (!reduzido) respiro.setValue(ESCALA_RESPIRO.solte);
    const a = umaRespiracao(reduzido ? new Animated.Value(1) : respiro, ciclo);
    relogios.push(setTimeout(() => a.start(), PREPARO_MS));
    if (Platform.OS !== "web") {
      for (const f of FASES)
        for (const t of toquesDaFase(f))
          relogios.push(
            setTimeout(
              () => void Haptics.impactAsync(ESTILO_DO_TOQUE[t.forca]).catch(() => {}),
              PREPARO_MS + COMECO[f] * 1000 + t.ms,
            ),
          );
    }
    relogios.push(setTimeout(() => setFim(true), PREPARO_MS + CICLO * 1000));
    return () => {
      a.stop();
      relogios.forEach(clearTimeout);
    };
  }, [modo, viva, reduzido, respiro, ciclo, voltas]);

  const lado = Math.min(340, largura * 0.84);
  return (
    /* O mesmo azul-noite da sessão (`FundoDaSessao`, em meditar.tsx). */
    <LinearGradient
      colors={[...florDoRespiro.fundo]}
      locations={[0, 0.34, 0.66, 1]}
      style={{ flex: 1 }}
    >
      <View
        style={{
          flex: 1,
          paddingTop: topo,
          paddingBottom: pe,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FlorDeBolhas respiro={respiro} lado={lado} />
        <View style={{ height: 96, marginTop: espaco.sm, alignSelf: "stretch" }}>
          {fim ? (
            <View style={{ alignItems: "center", gap: 2 }}>
              <Text style={{ ...fonte.display, ...escala.titulo1, color: corNoite.texto }}>
                Uma respiração inteira
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  toque();
                  setVoltas((v) => v + 1);
                }}
                style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: espaco.lg }}
              >
                <Text style={{ ...fonte.forte, ...escala.chamada, color: corNoite.onda }}>
                  De novo
                </Text>
              </Pressable>
            </View>
          ) : (
            FASES.map((f) => {
              const de = COMECO[f];
              const ate = de + DURACAO_DA_FASE[f];
              return (
                <Animated.View
                  key={f}
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      alignItems: "center",
                      opacity:
                        f === "inspire"
                          ? ciclo.interpolate({
                              inputRange: [0, ate - 0.35, ate, CICLO],
                              outputRange: [1, 1, 0, 0],
                            })
                          : ciclo.interpolate({
                              inputRange: [0, de, de + 0.35, ate - 0.35, Math.min(ate, CICLO)],
                              outputRange: [0, 0, 1, 1, 0],
                            }),
                    },
                  ]}
                >
                  <Text style={{ ...fonte.display, ...escala.grande, color: corNoite.texto }}>
                    {ROTULO_DA_FASE[f]}
                  </Text>
                  <Text style={{ ...fonte.normal, ...escala.corpo, color: corNoite.textoCorpo }}>
                    {DURACAO_DA_FASE[f]} segundos
                  </Text>
                </Animated.View>
              );
            })
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

/* ── Os sons da noite ─────────────────────────────────────────────────── */

function CenaDosSons({ modo, viva, topo, pe, largura }: PropsDaCena) {
  const vitrine = modo === "vitrine";
  const passo = usePassos(SONS_DA_VITRINE.length, 2200, vitrine && viva, 2);
  const [ouvindo, setOuvindo] = useState<SomKey | null>(null);
  const parar = useRef<(() => void) | null>(null);
  useEffect(() => () => parar.current?.(), []);

  const escolher = useCallback(
    (k: SomKey) => {
      if (vitrine) return;
      parar.current?.();
      parar.current = null;
      setOuvindo((atual) => {
        if (atual === k) return null;
        parar.current = tocarAmostra(k, () => {
          parar.current = null;
          setOuvindo((a) => (a === k ? null : a));
        });
        return k;
      });
    },
    [vitrine],
  );

  const som = vitrine ? (viva ? SONS_DA_VITRINE[passo]! : null) : ouvindo;
  const recuo = margem.tela + 4;
  const coluna = Math.floor((largura - recuo * 2 - espaco.md) / 2);
  const historia = HISTORIAS_NO_APP[0]!;
  return (
    <FundoDaNoite bordas={[]}>
      <View style={{ flex: 1, paddingTop: topo, paddingBottom: pe, paddingHorizontal: recuo }}>
        <Text
          style={{
            ...fonte.display,
            ...escala.titulo1,
            letterSpacing: -0.2,
            color: corNoite.texto,
          }}
        >
          Para dormir
        </Text>
        <View
          style={{
            marginTop: espaco.md,
            flexDirection: "row",
            alignItems: "center",
            gap: espaco.md,
            minHeight: 68,
            paddingHorizontal: espaco.lg,
            borderRadius: canto.dentro + 2,
            ...curva,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: corNoite.cartaoBorda,
            backgroundColor: corNoite.cartao,
          }}
        >
          <ArteDaNoite
            fonte={FIGURA_DA_HISTORIA[historia.chave]}
            emoji={historia.emoji}
            tamanho={44}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ ...fonte.forte, ...escala.legenda, color: corNoite.texto }}>
              {historia.titulo}
            </Text>
            <Text style={{ ...fonte.normal, ...escala.nota, color: corNoite.textoApagado }}>
              História contada, {duracaoAproximada(historia)} min
            </Text>
          </View>
        </View>
        <View
          style={{
            marginTop: espaco.md,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: espaco.md,
          }}
        >
          {SONS_DA_VITRINE.map((k) => (
            <CartaoDeSom
              key={k}
              som={k}
              largura={coluna}
              ativo={som === k}
              tocando={som === k}
              aoEscolher={escolher}
            />
          ))}
        </View>
      </View>
    </FundoDaNoite>
  );
}

/* ── Mexer ────────────────────────────────────────────────────────────── */

const DO_MOVIMENTO = MOVIMENTOS_DA_VITRINE.map((id) => MOVIMENTOS.find((m) => m.id === id)!).map(
  movimentoNoApp,
);
const PASSO_DO_MOVIMENTO_MS = { vitrine: 6000, provar: 12_000 } as const;

function CenaDoMovimento({ modo, viva, topo, pe, largura }: PropsDaCena) {
  const paleta = corDaAtividade.mexer;
  const reduzido = useMovimentoReduzido();
  const passo = usePassos(DO_MOVIMENTO.length, PASSO_DO_MOVIMENTO_MS[modo], viva, 2);
  const [pulos, setPulos] = useState(0);
  const i = (passo + pulos) % DO_MOVIMENTO.length;
  const m = DO_MOVIMENTO[i]!;
  const anel = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    anel.setValue(reduzido ? 0.7 : 1);
    if (!viva || reduzido) return;
    const a = Animated.timing(anel, {
      toValue: 0,
      duration: PASSO_DO_MOVIMENTO_MS[modo],
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [anel, i, modo, viva, reduzido]);
  return (
    <FundoDaAtividade paleta={paleta} bordas={[]}>
      <View
        style={{
          flex: 1,
          paddingTop: topo,
          paddingBottom: pe,
          paddingHorizontal: margem.foco,
          alignItems: "center",
        }}
      >
        <View style={{ alignSelf: "stretch" }}>
          <Segmentos paleta={paleta} total={DO_MOVIMENTO.length} atual={i} />
        </View>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <PalcoDoMovimento
            key={m.id}
            resta={anel}
            movimento={m}
            parado={!viva}
            largura={Math.min(384, largura - 2 * margem.foco)}
            altura={modo === "vitrine" ? 320 : 250}
          >
            <Text style={{ ...fonte.titulo, ...escala.manchete, color: cor.branco }}>
              {m.secs} s
            </Text>
          </PalcoDoMovimento>
          <View style={{ marginTop: espaco.xl }}>
            <SobrelinhaDaAtividade paleta={paleta}>
              {`Movimento ${i + 1} de ${DO_MOVIMENTO.length}`}
            </SobrelinhaDaAtividade>
          </View>
          <TextoNoCeu
            style={{
              marginTop: 6,
              textAlign: "center",
              ...fonte.display,
              ...escala.titulo1,
              letterSpacing: -0.2,
            }}
          >
            {m.name}
          </TextoNoCeu>
          <TextoNoCeu
            apoio
            style={{
              marginTop: 6,
              maxWidth: 330,
              minHeight: escala.corpo.lineHeight * 2,
              textAlign: "center",
              ...fonte.normal,
              ...escala.corpo,
            }}
          >
            {m.cue}
          </TextoNoCeu>
          {modo === "provar" ? (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                toque();
                setPulos((x) => x + 1);
              }}
              style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: espaco.lg }}
            >
              <TextoNoCeu style={{ ...fonte.forte, ...escala.chamada }}>
                Próximo movimento
              </TextoNoCeu>
            </Pressable>
          ) : null}
        </View>
      </View>
    </FundoDaAtividade>
  );
}

/* ── A carta ──────────────────────────────────────────────────────────── */

/** Quantas linhas a amostra mostra: o bastante para sentir, sem ler a carta toda. */
const LINHAS_DA_AMOSTRA = 4;

function CenaDaCarta({ modo, viva, dados, topo, pe }: PropsDaCena) {
  const paleta = corDaAtividade.carta;
  const linhas = useMemo(
    () => dados.carta.linhas.slice(0, LINHAS_DA_AMOSTRA),
    [dados.carta.linhas],
  );
  const total = Math.max(1, linhas.length);
  const passo = usePassos(total, 3400, modo === "vitrine" && viva, 2);
  const [lida, setLida] = useState(0);
  const i = modo === "vitrine" ? passo : lida;
  const avancar = () => {
    if (modo !== "provar") return;
    toque();
    setLida((x) => (x + 1) % total);
  };
  const miolo: ReactNode = (
    <View
      style={{
        flex: 1,
        paddingTop: topo,
        paddingBottom: pe,
        paddingHorizontal: margem.foco,
      }}
    >
      <Segmentos paleta={paleta} total={total} atual={i} altura={3} />
      <View style={{ marginTop: espaco.lg, alignItems: "center", gap: 2 }}>
        <SobrelinhaDaAtividade paleta={paleta}>Carta de hoje</SobrelinhaDaAtividade>
        <TextoNoCeu style={{ textAlign: "center", ...fonte.forte, ...escala.chamada }}>
          {dados.carta.titulo}
        </TextoNoCeu>
      </View>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <LinhaQueTroca chave={String(i)} texto={linhas[i] ?? ""} />
      </View>
      <BolhaComBalao
        lado
        humor="apaixonado"
        tamanho={60}
        fala={falaDaLeitura({ linha: i, total: dados.carta.linhas.length })}
      />
      {modo === "provar" ? (
        <TextoNoCeu
          apoio
          style={{
            marginTop: espaco.lg,
            textAlign: "center",
            ...fonte.media,
            ...escala.legenda,
          }}
        >
          Toque para virar a linha
        </TextoNoCeu>
      ) : null}
    </View>
  );
  return (
    <FundoDaAtividade paleta={paleta} bordas={[]}>
      {viva ? <CoracoesSubindo dia={dados.dia} parados={false} /> : null}
      {modo === "provar" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${linhas[i] ?? ""}. Próxima linha`}
          onPress={avancar}
          style={{ flex: 1 }}
        >
          {miolo}
        </Pressable>
      ) : (
        miolo
      )}
    </FundoDaAtividade>
  );
}

/* ── Para vocês dois ──────────────────────────────────────────────────── */

function CenaDoCasal({ modo, viva, topo, pe }: PropsDaCena) {
  const passo = usePassos(GESTOS_DO_CASAL.length, 4200, viva, modo === "vitrine" ? 2 : 1);
  const [pulos, setPulos] = useState(0);
  /* Começa pela mão nas costas: num aparelho pequeno, é o gesto que se entende
     de primeira. */
  const i = (passo + pulos + 1) % GESTOS_DO_CASAL.length;
  const gesto = GESTOS_DO_CASAL[i]!;
  return (
    <FundoDaNoite bordas={[]}>
      <View
        style={{
          flex: 1,
          paddingTop: topo,
          paddingBottom: pe,
          paddingHorizontal: margem.foco,
          alignItems: "center",
          justifyContent: "center",
          gap: espaco.xl,
        }}
      >
        <View
          style={{
            borderRadius: canto.pilula,
            ...curva,
            borderWidth: 1,
            borderColor: corNoite.dois.borda,
            backgroundColor: corNoite.dois.fundo,
            paddingHorizontal: espaco.md + 2,
            paddingVertical: 6,
          }}
        >
          <Text style={{ ...fonte.forte, ...escala.nota, color: corNoite.dois.texto }}>
            Vocês dois
          </Text>
        </View>
        <FiguraDoCasal tipo={gesto.figura} parado={!viva} lado={modo === "vitrine" ? 300 : 230} />
        <Text
          accessibilityLiveRegion="polite"
          style={{
            maxWidth: 330,
            minHeight: escala.titulo1.lineHeight * 2,
            textAlign: "center",
            ...fonte.display,
            ...escala.titulo1,
            letterSpacing: -0.2,
            color: corNoite.texto,
          }}
        >
          {gesto.texto}
        </Text>
        {modo === "provar" ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              toque();
              setPulos((x) => x + 1);
            }}
            style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: espaco.lg }}
          >
            <Text style={{ ...fonte.forte, ...escala.chamada, color: corNoite.onda }}>
              Próximo gesto
            </Text>
          </Pressable>
        ) : (
          <View style={{ flexDirection: "row", gap: 6 }}>
            {GESTOS_DO_CASAL.map((g, k) => (
              <View
                key={g.figura}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: k === i ? corNoite.texto : corNoite.trilho,
                }}
              />
            ))}
          </View>
        )}
      </View>
    </FundoDaNoite>
  );
}
