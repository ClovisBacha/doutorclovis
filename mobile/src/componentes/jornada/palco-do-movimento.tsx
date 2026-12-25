import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Text, View } from "react-native";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import type { Movimento } from "@/lib/exercicios";
import { sombraDe } from "~/componentes/jornada/atividade";
import { arteDaPose, FRESTA, type ArteDaPose } from "~/componentes/jornada/artes-das-poses";
import { corDaAtividade, palcoDoMexer } from "~/componentes/jornada/cores";
import { useMovimentoReduzido } from "~/componentes/movimento";
import { comAlfa } from "~/lib/cor";
import {
  DEMONSTRACOES,
  demonstracaoNoTempo,
  FOLEGO_MS,
  tempoDeChegar,
  TROQUE_DE_LADO,
  type Corpo,
  type Demonstracao,
  type Momento,
  type Seta,
} from "~/lib/jornada/poses-do-mexer";
import { canto, cor, curva, escala, espaco, fonte } from "~/tema";

/**
 * O PALCO DO MOVIMENTO (refeito em 23/12/2026, o dono: "melhore a questão das
 * posições, deixe mais claro visualmente, e a arte também").
 *
 * Era uma figurinha num disco, com o anel do tempo em volta. Agora é uma sala
 * de cor (`palcoDoMexer`) com a personagem GRANDE: ela vai do começo ao fim do movimento no ritmo
 * de quem faz, uma seta mostra para onde, um brilho mostra o que trabalha por
 * dentro, e embaixo as duas instruções se acendem junto com a figura. No alto,
 * onde o corpo se apoia e o tempo que falta; na base da sala, a barra do tempo.
 *
 * Com "reduzir movimento", nada se mexe: o começo e o fim ficam lado a lado.
 *
 * É o mesmo na sessão do Mexer e na amostra da tela do plano. O que cada
 * movimento mostra mora em `~/lib/jornada/poses-do-mexer`.
 */

const PALETA = corDaAtividade.mexer;
const PINGO = 28;

/* ── O tempo da demonstração ──────────────────────────────────────────── */

/** O momento que está na tela. A pausa o segura onde está, e continuar o retoma. */
function useMomento(momentos: readonly Momento[], parado: boolean): Momento {
  const [k, setK] = useState(0);
  const resta = useRef<number | null>(null);
  useEffect(() => {
    if (parado) return;
    const ms = resta.current ?? momentos[k]!.ms;
    const desde = Date.now();
    let acabou = false;
    const id = setTimeout(() => {
      acabou = true;
      resta.current = null;
      setK((x) => (x + 1) % momentos.length);
    }, ms);
    return () => {
      clearTimeout(id);
      if (!acabou) resta.current = Math.max(200, ms - (Date.now() - desde));
    };
  }, [k, parado, momentos]);
  return momentos[k]!;
}

/* ── A seta e o brilho ────────────────────────────────────────────────── */

const FOLGA_DA_SETA = 40;

function caminhoDaSeta(s: Seta, l: number, a: number): { linha: string; ponta: string } {
  const px = ([x, y]: readonly [number, number]) =>
    [(x / 100) * l + FOLGA_DA_SETA, (y / 100) * a + FOLGA_DA_SETA] as const;
  const n = (v: number) => v.toFixed(1);
  let linha: string;
  let fim: readonly [number, number];
  let rumo: number;
  if ("volta" in s) {
    const [cx, cy] = px(s.volta);
    const [rx, ry] = [(s.raios[0] / 100) * l, (s.raios[1] / 100) * a];
    const em = (g: number) =>
      [cx + rx * Math.cos((g * Math.PI) / 180), cy + ry * Math.sin((g * Math.PI) / 180)] as const;
    const de = em(-60);
    fim = em(215);
    const antes = em(205);
    rumo = Math.atan2(fim[1] - antes[1], fim[0] - antes[0]);
    linha = `M${n(de[0])} ${n(de[1])}A${n(rx)} ${n(ry)} 0 1 1 ${n(fim[0])} ${n(fim[1])}`;
  } else {
    const [de, ate] = [px(s.de), px(s.ate)];
    const por = s.por ? px(s.por) : ([(de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2] as const);
    fim = ate;
    rumo = Math.atan2(ate[1] - por[1], ate[0] - por[0]);
    linha = `M${n(de[0])} ${n(de[1])}Q${n(por[0])} ${n(por[1])} ${n(ate[0])} ${n(ate[1])}`;
  }
  const asa = (g: number) =>
    [fim[0] - 13 * Math.cos(rumo + g), fim[1] - 13 * Math.sin(rumo + g)].map(n).join(" ");
  return { linha, ponta: `M${asa(0.62)}L${n(fim[0])} ${n(fim[1])}L${asa(-0.62)}` };
}

const Setas = memo(function Setas({
  setas,
  l,
  a,
}: {
  setas: readonly Seta[];
  l: number;
  a: number;
}) {
  const caminhos = setas.map((s) => caminhoDaSeta(s, l, a));
  const traco = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Svg
      width={l + 2 * FOLGA_DA_SETA}
      height={a + 2 * FOLGA_DA_SETA}
      style={{ position: "absolute", left: -FOLGA_DA_SETA, top: -FOLGA_DA_SETA }}
    >
      {/* O contorno branco por baixo: a seta passa por cima da figura e se lê. */}
      {[
        { c: cor.branco, w: 12 },
        { c: palcoDoMexer.seta, w: 5.5 },
      ].map(({ c, w }) =>
        caminhos.map((p, i) => (
          <Path
            key={`${w}-${i}`}
            d={`${p.linha}${p.ponta}`}
            stroke={c}
            strokeWidth={w}
            {...traco}
          />
        )),
      )}
    </Svg>
  );
});

function Brilho({
  d,
  quadro,
  l,
  a,
  quieto,
}: {
  d: Demonstracao;
  quadro: 0 | 1;
  l: number;
  a: number;
  quieto: boolean;
}) {
  const { em, jeito } = d.brilho!;
  const aberto = jeito === "abre" ? quadro === 0 : quadro === 1;
  const v = useRef(new Animated.Value(aberto ? 0 : 1)).current;
  useEffect(() => {
    if (quieto) return;
    const [r0, r1] = d.ritmo;
    const s = (quadro === 0 ? r0 : r1) as number;
    const anda = Animated.timing(v, {
      toValue: aberto ? 1 : 0,
      /* Fechar é um gesto curto, e segura; o ar entra e sai no tempo inteiro. */
      duration: jeito === "fecha" && !aberto ? 450 : Math.min(s * 1000, 6000),
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });
    anda.start();
    return () => anda.stop();
  }, [aberto, quieto, quadro, d, jeito, v]);
  const lado = Math.max(l, a) * 0.4;
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: (em[0] / 100) * l - lado / 2,
        top: (em[1] / 100) * a - lado / 2,
        width: lado,
        height: lado,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.72] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
      }}
    >
      <Svg width={lado} height={lado} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient
            id="brilho-do-corpo"
            cx="50"
            cy="50"
            r="50"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
            <Stop offset="0.5" stopColor="#ffc94d" stopOpacity="0.55" />
            <Stop offset="1" stopColor="#ffc94d" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#brilho-do-corpo)" />
        <Circle cx="50" cy="50" r="30" fill="none" stroke="#ffffff" strokeWidth="2.4" />
      </Svg>
    </Animated.View>
  );
}

/* ── A figura ─────────────────────────────────────────────────────────── */

/**
 * Como a mão humana vai de um lugar a outro: sai devagar, corre no meio e chega
 * devagar, sem tranco nenhum (o "mínimo solavanco" de Flash e Hogan, 1985).
 */
const COMO_O_CORPO = (t: number) => t * t * t * (10 + t * (6 * t - 15));

/**
 * OS QUADROS DO MOVIMENTO, num valor só (`p`, de 0 a `fim`, o número do quadro).
 *
 * Os pares ficam embaixo e os ímpares em cima: só o de cima acende e apaga, com o
 * de baixo inteiro, e por isso nunca se vê a parede através do corpo. O de baixo
 * troca de quadro escondido, quando o de cima o cobre. Tudo no fio nativo.
 */
const Quadros = memo(function Quadros({
  arte,
  p,
  l,
  a,
  aoCarregar,
}: {
  arte: ArteDaPose;
  p: Animated.Value;
  l: number;
  a: number;
  aoCarregar: () => void;
}) {
  const { fonte: faixa, meios } = arte.faixa!;
  const fim = meios + 1;
  const deitada = arte.largura > arte.altura;
  const lado = deitada ? a : l;
  const k = lado / (deitada ? arte.altura : arte.largura);
  /* Cada quadro da faixa vem com uma fresta vazia em volta. */
  const [passo, fresta] = [lado + 2 * FRESTA * k, FRESTA * k];
  const inteiros = Array.from({ length: fim + 1 }, (_, i) => i);

  /** A luz do quadro `n` (ou da camada inteira), conforme é par ou ímpar. */
  const luz = (par: boolean, so?: (n: number) => boolean) => {
    const em = inteiros.flatMap((n) => (n === 0 ? [n] : par ? [n - 0.8, n - 0.2, n] : [n]));
    const vale = (x: number) => {
      const perto = Math.round(x);
      const meu = (n: number) => (n % 2 === 0) === par && (!so || so(n));
      if (Number.isInteger(x)) return meu(x) ? 1 : 0;
      /* O de baixo só se apaga quando o de cima já cobriu quase tudo. */
      const dono = (perto % 2 === 0) === par ? perto : x > perto ? perto + 1 : perto - 1;
      return meu(dono) ? 1 : 0;
    };
    return p.interpolate({ inputRange: em, outputRange: em.map(vale), extrapolate: "clamp" });
  };
  /** Onde a faixa está: troca de quadro de uma vez, no instante em que está apagada. */
  const onde = (par: boolean) => {
    const meus = inteiros.filter((n) => n > 0 && n < fim && (n % 2 === 0) === par);
    const vai = (n: number) => -((n - 1) * passo + fresta);
    if (meus.length < 2) return meus.length ? vai(meus[0]!) : 0;
    const [em, para] = [[] as number[], [] as number[]];
    meus.forEach((n, i) => {
      if (i) {
        em.push(n - 1 + 0.001);
        para.push(vai(n));
      }
      if (i < meus.length - 1) {
        em.push(n + 1 - 0.001);
        para.push(vai(n));
      }
    });
    return p.interpolate({ inputRange: em, outputRange: para, extrapolate: "clamp" });
  };
  const cheia = { position: "absolute", width: l, height: a } as const;
  const parada = (n: number) => (
    <Animated.View
      key={n}
      style={{
        ...cheia,
        opacity: luz(n % 2 === 0, (q) => q === n || (!!arte.ciclo && n === 0 && q === fim)),
      }}
    >
      <Image
        source={arte.quadros[n ? 1 : 0]}
        style={{ width: l, height: a }}
        contentFit="contain"
      />
    </Animated.View>
  );
  const camada = (par: boolean) => (
    <Animated.View
      key={par ? "pares" : "impares"}
      style={{ ...cheia, overflow: "hidden", opacity: luz(par, (n) => n > 0 && n < fim) }}
    >
      <Animated.View
        style={{
          position: "absolute",
          width: deitada ? l + 2 * fresta : passo * meios,
          height: deitada ? passo * meios : a + 2 * fresta,
          transform: deitada
            ? [{ translateX: -fresta }, { translateY: onde(par) }]
            : [{ translateX: onde(par) }, { translateY: -fresta }],
        }}
      >
        <Image
          source={faixa}
          style={{ width: "100%", height: "100%" }}
          contentFit="fill"
          allowDownscaling={false}
          onLoad={aoCarregar}
        />
      </Animated.View>
    </Animated.View>
  );
  /* No círculo, depois do último quadro vem o do começo. */
  const doFim = arte.ciclo ? [] : [fim];
  return (
    <>
      {parada(0)}
      {camada(true)}
      {doFim.filter((n) => n % 2 === 0).map(parada)}
      {camada(false)}
      {doFim.filter((n) => n % 2 !== 0).map(parada)}
    </>
  );
});

function Figura({
  d,
  corpo,
  quadro,
  l,
  a,
  quieto,
  parado = false,
  ms = 0,
}: {
  d: Demonstracao;
  corpo: Corpo;
  quadro: 0 | 1;
  l: number;
  a: number;
  /** Sem movimento: só a figura pedida, com a seta. */
  quieto: boolean;
  /** Ela pausou: a figura para onde está. */
  parado?: boolean;
  /** Quanto dura este passo: quem fica na posição respira até o fim dele. */
  ms?: number;
}) {
  const arte = arteDaPose(d.figura, corpo);
  const anda = !!arte.faixa && !d.parada && !quieto;
  const fim = anda ? arte.faixa!.meios + 1 : 1;
  const [pronta, setPronta] = useState(false);
  /* Quem respira começa vazia, para o primeiro passo encher as costelas. */
  const p = useRef(new Animated.Value(d.respira ? fim : 0)).current;
  const folego = useRef(new Animated.Value(0)).current;
  const chega = useRef(new Animated.Value(quieto ? 1 : 0)).current;
  /** Onde a pausa a deixou (`null`: não estava pausada). */
  const pausou = useRef<number | null>(null);
  useEffect(() => {
    if (quieto) return;
    Animated.timing(chega, { toValue: 1, duration: 320, useNativeDriver: true }).start();
  }, [chega, quieto]);
  useEffect(() => {
    if (!anda || parado || !pronta) return;
    const ate = arte.ciclo ? (quadro + 1) * (fim / 2) : quadro * fim;
    const de = pausou.current ?? (arte.ciclo ? quadro * (fim / 2) : fim - ate);
    pausou.current = null;
    if (arte.ciclo) p.setValue(de);
    const inteiro = arte.ciclo ? (d.ritmo[quadro] as number) * 1000 : tempoDeChegar(d, quadro);
    const falta = Math.min(1, Math.abs(ate - de) / (arte.ciclo ? fim / 2 : fim));
    const duration = arte.ciclo ? inteiro * falta : Math.max(500, inteiro * falta);
    const easing = arte.ciclo ? Easing.linear : COMO_O_CORPO;
    const t = Animated.timing(p, { toValue: ate, duration, easing, useNativeDriver: true });
    const desde = Date.now();
    t.start();
    return () => {
      t.stop();
      const foi = duration ? Math.min(1, (Date.now() - desde) / duration) : 1;
      pausou.current = de + (ate - de) * easing(foi);
    };
  }, [anda, pronta, parado, quadro, p, d, arte, fim]);
  /* Um passo novo começa do fim do anterior: só a pausa retoma do meio. */
  useEffect(() => () => void (pausou.current = null), [quadro]);
  /* Quem chega e fica continua respirando: fôlegos contados, até o passo acabar. */
  const fica = !!arte.cheio && !quieto && (d.passos.length === 1 || quadro === 1);
  useEffect(() => {
    if (!fica || parado) return;
    const [puxa, solta] = FOLEGO_MS;
    const antes = d.passos.length === 1 ? 600 : tempoDeChegar(d, 1) + 300;
    const vezes = Math.floor((ms - antes) / (puxa + solta));
    if (vezes < 1) return;
    const sopro = (toValue: number, duration: number) =>
      Animated.timing(folego, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const t = Animated.sequence([
      Animated.delay(antes),
      ...Array.from({ length: vezes }, () => [sopro(1, puxa), sopro(0, solta)]).flat(),
    ]);
    t.start();
    return () => {
      t.stop();
      sopro(0, 400).start();
    };
  }, [fica, parado, ms, d, folego]);
  const imagem = { position: "absolute", width: l, height: a } as const;
  const some = d.setas && anda && !arte.ciclo && !d.respira;
  return (
    <Animated.View style={{ width: l, height: a, opacity: chega }}>
      {anda ? (
        <Quadros arte={arte} p={p} l={l} a={a} aoCarregar={() => setPronta(true)} />
      ) : (
        <Image
          source={arte.quadros[d.parada ? 0 : quadro] ?? arte.quadros[0]}
          style={imagem}
          contentFit="contain"
        />
      )}
      {fica ? (
        <Animated.View style={{ ...imagem, opacity: folego }}>
          <Image source={arte.cheio} style={{ width: l, height: a }} contentFit="contain" />
        </Animated.View>
      ) : null}
      {d.brilho ? <Brilho d={d} quadro={quadro} l={l} a={a} quieto={quieto} /> : null}
      {d.setas ? (
        <Animated.View
          style={{
            /* ⚠️ O canto e o tamanho são os da figura (23/12/2026): sem eles, no
               iPhone a camada saía do lugar e as setas iam para a direita. */
            ...imagem,
            left: 0,
            top: 0,
            /* A seta diz para ONDE: some quando a figura já chegou lá. */
            opacity: some
              ? p.interpolate({ inputRange: [0, fim * 0.6, fim], outputRange: [1, 1, 0] })
              : 1,
          }}
        >
          <Setas setas={d.setas} l={l} a={a} />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

/** A maior figura que cabe na caixa, na proporção da arte. */
function caber(d: Demonstracao, corpo: Corpo, L: number, A: number) {
  const { largura, altura } = arteDaPose(d.figura, corpo);
  const k = Math.min(L / largura, A / altura);
  return { l: Math.round(largura * k), a: Math.round(altura * k) };
}

/* ── O palco ──────────────────────────────────────────────────────────── */

export function PalcoDoMovimento({
  resta,
  movimento,
  corpo = "gestante",
  parado = false,
  largura,
  altura = 300,
  aoTrocarDeLado,
  children,
}: {
  /** De 1 (cheio) a 0 (vazio), no motor nativo. */
  resta: Animated.Value;
  movimento: Pick<Movimento, "id" | "secs">;
  /** Sem barriga no pós-parto e no Modo Cuidado. */
  corpo?: Corpo;
  parado?: boolean;
  largura: number;
  /** A da sala (as instruções vêm embaixo dela). */
  altura?: number;
  /** A figura virou: quem está de olhos fechados precisa sentir. */
  aoTrocarDeLado?: () => void;
  /** O que o relógio diz. */
  children: ReactNode;
}) {
  const d = DEMONSTRACOES[movimento.id] ?? DEMONSTRACOES["respiracao-diafragma"]!;
  const quieto = useMovimentoReduzido();
  const momentos = useMemo(() => demonstracaoNoTempo(d, movimento.secs), [d, movimento.secs]);
  /* Com "reduzir movimento" o tempo ainda corre: é ele que manda trocar de lado. */
  const agora = useMomento(momentos, parado);
  const avisar = useRef(aoTrocarDeLado);
  avisar.current = aoTrocarDeLado;
  useEffect(() => {
    if (agora.troca) avisar.current?.();
  }, [agora]);
  const espelho = { transform: [{ scaleX: agora.espelhada ? -1 : 1 }] };
  const dois = quieto && !d.parada && !d.respira && arteDaPose(d.figura, corpo).quadros.length > 1;
  const deitada = arteDaPose(d.figura, corpo).largura > arteDaPose(d.figura, corpo).altura * 1.4;
  /* Em volta da figura, a folga das setas. */
  const [L, A] = [largura - (deitada ? 48 : 72), altura - (deitada ? 84 : 56)];
  const { l, a } = caber(d, corpo, dois && !deitada ? L / 2 - 6 : L, dois && deitada ? A / 2 : A);
  const base =
    20 + Math.max(0, (altura - (deitada ? 84 : 56) - (dois && deitada ? 2 * a : a)) * 0.42);
  return (
    <View
      style={{
        width: largura,
        borderRadius: canto.painel,
        ...curva,
        backgroundColor: cor.branco,
        ...sombraDe(PALETA.acao, 1.4),
      }}
    >
      {/* Onde o corpo se apoia e o tempo que falta, FORA da sala: por cima dela, a
          etiqueta tapava a cabeça de quem está sentada. */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: espaco.sm,
          paddingLeft: espaco.lg,
          paddingRight: espaco.sm + 2,
          paddingVertical: espaco.sm,
        }}
      >
        <Text style={{ flex: 1, ...fonte.forte, ...escala.legenda, color: PALETA.acao }}>
          {d.onde}
        </Text>
        <View
          style={{
            minWidth: 60,
            alignItems: "center",
            borderRadius: canto.pilula,
            ...curva,
            backgroundColor: PALETA.acao,
            paddingHorizontal: 12,
            paddingVertical: 4,
          }}
        >
          {children}
        </View>
      </View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${d.onde}. ${d.passos.join(". Depois: ")}.`}
        style={{
          height: altura,
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={palcoDoMexer.parede}
          style={{ position: "absolute", width: "100%", height: "100%" }}
        />
        {/* A luz da janela, e o chão. */}
        <View
          style={{
            position: "absolute",
            alignSelf: "center",
            top: altura * 0.08,
            width: altura * 0.86,
            height: altura * 0.86,
            borderRadius: altura * 0.43,
            backgroundColor: comAlfa(palcoDoMexer.janela, 0.62),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: base + 18,
            backgroundColor: palcoDoMexer.chao,
            borderTopWidth: 4,
            borderTopColor: palcoDoMexer.rodape,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: base,
            alignItems: "center",
          }}
        >
          {dois ? (
            <View style={{ flexDirection: deitada ? "column" : "row", gap: 12 }}>
              <View style={espelho}>
                <Figura d={d} corpo={corpo} quadro={0} l={l} a={a} quieto />
              </View>
              <View style={espelho}>
                <Figura
                  d={{ ...d, setas: undefined }}
                  corpo={corpo}
                  quadro={1}
                  l={l}
                  a={a}
                  quieto
                />
              </View>
            </View>
          ) : (
            <View style={espelho}>
              <Figura
                key={agora.espelhada ? "outro" : "um"}
                d={d}
                corpo={corpo}
                quadro={agora.quadro}
                l={l}
                a={a}
                quieto={quieto}
                parado={parado}
                ms={agora.ms}
              />
            </View>
          )}
        </View>
        {/* A barra do tempo: cheia no começo, vazia no fim. */}
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 7,
            backgroundColor: comAlfa(PALETA.acao, 0.22),
          }}
        >
          <Animated.View
            style={{
              width: largura,
              height: 7,
              backgroundColor: PALETA.acao,
              transform: [
                {
                  translateX: resta.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-largura, 0],
                  }),
                },
              ],
            }}
          />
        </View>
      </View>
      {/* As duas instruções, acesas junto com a figura. */}
      <View style={{ padding: espaco.sm, gap: 4 }}>
        {d.passos.map((p, i) => {
          const aceso = quieto || d.passos.length === 1 || agora.quadro === i;
          const troca = i === 0 && agora.troca;
          return (
            <View
              key={i}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: espaco.sm + 2,
                minHeight: 44,
                paddingHorizontal: espaco.sm + 2,
                paddingVertical: 6,
                borderRadius: canto.dentro,
                ...curva,
                backgroundColor: aceso ? PALETA.acao : "transparent",
              }}
            >
              {d.passos.length > 1 ? (
                <View
                  style={{
                    width: PINGO,
                    height: PINGO,
                    borderRadius: PINGO / 2,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: aceso ? cor.branco : PALETA.luz,
                  }}
                >
                  <Text
                    style={{
                      ...fonte.titulo,
                      ...escala.legenda,
                      color: PALETA.acao,
                    }}
                  >
                    {i + 1}
                  </Text>
                </View>
              ) : null}
              <Text
                style={{
                  flex: 1,
                  ...fonte.forte,
                  ...escala.chamada,
                  color: aceso ? cor.branco : cor.textoCorpo,
                }}
              >
                {troca ? TROQUE_DE_LADO : p}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
