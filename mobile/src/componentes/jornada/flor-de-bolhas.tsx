import { Image } from "expo-image";
import { memo, useMemo } from "react";
import { Animated, StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { BOLHA } from "~/componentes/artes";
import { useMovimentoReduzido, useParalaxe } from "~/componentes/movimento";
import { ESCALA_RESPIRO } from "~/lib/jornada/meditacao";
import { florDoRespiro } from "~/tema";

/**
 * A FLOR QUE RESPIRA (23/11/2026; refeita em 23/12/2026, o dono: "deixe mais paz
 * e melhor, algo parecido com o do iOS"). Fechada, é uma luz pequena e acesa.
 * Quando ela inspira, a luz se abre em seis pétalas que saem do centro, crescem
 * e giram devagar; onde duas se cruzam a luz soma (`mixBlendMode: "screen"`), e
 * por trás abre um eco bem fraco delas. Quando ela solta, tudo volta ao centro.
 *
 * Tudo anda pelo MESMO valor da respiração (`respiro`, de 0,9 a 1,16, no fio
 * nativo): a flor nunca sai do compasso da voz. Com "reduzir movimento" ela ainda
 * respira — é ela que guia —, só sem inclinar com o celular.
 *
 * A Bolha dorme no meio ANTES de começar (`bolha`, de 1 a 0) e vira a luz: com
 * ela ali o tempo todo, a flor não tinha centro e o olho não tinha onde parar.
 */

const ABERTA = ESCALA_RESPIRO.inspire;
const FECHADA = ESCALA_RESPIRO.solte;

/**
 * A BOLHA DE SABÃO desenhada uma vez (o movimento é da vista): a do "Você
 * sabia?", na aula. O `id` não se repete na mesma tela (é o
 * nome do degradê no SVG).
 */
export const BolhaDeSabao = memo(function BolhaDeSabao({
  id,
  lado,
  tom,
  brilho,
}: {
  id: number;
  lado: number;
  tom: string;
  brilho: string;
}) {
  const r = lado / 2;
  return (
    <Svg width={lado} height={lado}>
      <Defs>
        <RadialGradient id={`petala-corpo-${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={brilho} stopOpacity={0.2} />
          <Stop offset="0.55" stopColor={tom} stopOpacity={0.3} />
          <Stop offset="0.86" stopColor={tom} stopOpacity={0.62} />
          <Stop offset="0.96" stopColor={brilho} stopOpacity={0.9} />
          <Stop offset="1" stopColor={brilho} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`petala-luz-${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={r} cy={r} r={r} fill={`url(#petala-corpo-${id})`} />
      {/* O brilho de cima (a janela que a bolha reflete) e o de baixo, menor. */}
      <Ellipse
        cx={r * 0.62}
        cy={r * 0.56}
        rx={r * 0.3}
        ry={r * 0.17}
        fill={`url(#petala-luz-${id})`}
        transform={`rotate(-38 ${r * 0.62} ${r * 0.56})`}
      />
      <Ellipse
        cx={r * 1.42}
        cy={r * 1.44}
        rx={r * 0.13}
        ry={r * 0.07}
        fill={`url(#petala-luz-${id})`}
        opacity={0.55}
        transform={`rotate(-38 ${r * 1.42} ${r * 1.44})`}
      />
    </Svg>
  );
});

/** Uma pétala: um disco de luz, de borda macia. */
const PetalaDeLuz = memo(function PetalaDeLuz({
  id,
  lado,
  tom,
}: {
  id: number;
  lado: number;
  tom: string;
}) {
  return (
    <Svg width={lado} height={lado}>
      <Defs>
        <RadialGradient id={`respiro-petala-${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={tom} stopOpacity={0.4} />
          <Stop offset="0.62" stopColor={tom} stopOpacity={0.44} />
          <Stop offset="0.9" stopColor={tom} stopOpacity={0.5} />
          <Stop offset="1" stopColor={tom} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={lado / 2} cy={lado / 2} r={lado / 2} fill={`url(#respiro-petala-${id})`} />
    </Svg>
  );
});

/** O eco: as seis de novo, maiores e quase apagadas, num desenho só. */
const EcoDaFlor = memo(function EcoDaFlor({ lado }: { lado: number }) {
  const r = lado / 4;
  return (
    <Svg width={lado} height={lado}>
      <Defs>
        <RadialGradient id="respiro-eco" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={florDoRespiro.halo} stopOpacity={0.1} />
          <Stop offset="0.7" stopColor={florDoRespiro.halo} stopOpacity={0.2} />
          <Stop offset="1" stopColor={florDoRespiro.halo} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {florDoRespiro.petalas.map((_, i) => {
        const a = ((i * 60 + 30) * Math.PI) / 180;
        return (
          <Circle
            key={i}
            cx={lado / 2 + Math.cos(a) * r}
            cy={lado / 2 + Math.sin(a) * r}
            r={r}
            fill="url(#respiro-eco)"
          />
        );
      })}
    </Svg>
  );
});

/** Uma luz redonda que some antes da borda: o halo, atrás, e o miolo, na frente. */
const Clarao = memo(function Clarao({
  id,
  lado,
  tom,
  forca,
}: {
  id: string;
  lado: number;
  tom: string;
  forca: number;
}) {
  return (
    <Svg width={lado} height={lado}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={tom} stopOpacity={forca} />
          <Stop offset="0.3" stopColor={tom} stopOpacity={forca * 0.55} />
          <Stop offset="0.6" stopColor={tom} stopOpacity={forca * 0.18} />
          <Stop offset="1" stopColor={tom} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={lado / 2} cy={lado / 2} r={lado / 2} fill={`url(#${id})`} />
    </Svg>
  );
});

export const FlorDeBolhas = memo(function FlorDeBolhas({
  respiro,
  lado = 300,
  bolha,
  apagada = false,
}: {
  /** O valor da respiração da sessão (`ESCALA_RESPIRO`: 0,9 solta, 1,16 cheia). */
  respiro: Animated.Value;
  lado?: number;
  /** 1: a Bolha dorme no meio, e a flor ainda não acendeu. 0: a flor. */
  bolha?: Animated.Value;
  /** Pausada: a flor inteira some (a Bolha vai para o véu da pausa). */
  apagada?: boolean;
}) {
  const reduzido = useMovimentoReduzido();
  const { x, y } = useParalaxe();
  const petala = Math.round(lado * 0.52);
  const eco = Math.round(lado * 1.16);
  const halo = Math.round(lado * 2);
  const miolo = Math.round(lado * 0.5);
  const dorminhoca = Math.round(lado * 0.46);

  const vistas = useMemo(() => {
    const abre = respiro.interpolate({
      inputRange: [FECHADA, ABERTA],
      outputRange: [0, 1],
      extrapolate: "clamp",
    });
    const de = (a: number, b: number) =>
      abre.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
    const gira = (a: number, b: number) =>
      abre.interpolate({ inputRange: [0, 1], outputRange: [`${a}deg`, `${b}deg`] });
    return {
      petalas: florDoRespiro.petalas.map((_, i) => ({
        transform: [
          { rotate: `${i * 60}deg` },
          { translateY: de(0, -lado * 0.24) },
          { scale: de(0.36, 1) },
        ],
      })),
      flor: { transform: [{ rotate: gira(-45, 30) }] },
      eco: { opacity: de(0, 1), transform: [{ rotate: gira(30, 0) }, { scale: de(0.34, 1) }] },
      halo: { opacity: de(0.35, 0.9), transform: [{ scale: de(0.5, 1) }] },
      miolo: { opacity: de(0.95, 0.4), transform: [{ scale: de(0.62, 1.1) }] },
      inclina: {
        transform: [
          { perspective: 900 },
          { rotateY: x.interpolate({ inputRange: [-1, 1], outputRange: ["-7deg", "7deg"] }) },
          { rotateX: y.interpolate({ inputRange: [-1, 1], outputRange: ["6deg", "-6deg"] }) },
        ],
      },
    };
  }, [respiro, lado, x, y]);
  const acende = useMemo(
    () => bolha?.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) ?? 1,
    [bolha],
  );

  const noMeio = (tamanho: number) =>
    ({
      position: "absolute",
      left: (lado - tamanho) / 2,
      top: (lado - tamanho) / 2,
      width: tamanho,
      height: tamanho,
    }) as const;
  return (
    <View
      accessible={false}
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ width: lado, height: lado, opacity: apagada ? 0 : 1 }}
    >
      {/* O halo fica de pé mesmo na chegada: é a luz de onde a Bolha dorme. */}
      <Animated.View style={[noMeio(halo), vistas.halo]}>
        <Clarao id="respiro-halo" lado={halo} tom={florDoRespiro.halo} forca={0.5} />
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: acende }]}>
        <Animated.View style={[noMeio(eco), vistas.eco]}>
          <EcoDaFlor lado={eco} />
        </Animated.View>
        {/* As pétalas, num grupo isolado: a luz soma entre elas, e não com o fundo. */}
        <Animated.View
          style={[
            { width: lado, height: lado, isolation: "isolate" },
            reduzido ? null : vistas.inclina,
          ]}
        >
          <Animated.View style={[{ width: lado, height: lado }, vistas.flor]}>
            {florDoRespiro.petalas.map((tom, i) => (
              <Animated.View
                key={i}
                style={[noMeio(petala), { mixBlendMode: "screen" }, vistas.petalas[i]]}
              >
                <PetalaDeLuz id={i} lado={petala} tom={tom} />
              </Animated.View>
            ))}
          </Animated.View>
        </Animated.View>
        <Animated.View style={[noMeio(miolo), vistas.miolo]}>
          <Clarao id="respiro-miolo" lado={miolo} tom="#ffffff" forca={0.7} />
        </Animated.View>
      </Animated.View>

      {bolha ? (
        <Animated.View style={[noMeio(dorminhoca), { opacity: bolha }]}>
          <Image
            source={BOLHA.dormindo}
            style={{ width: dorminhoca, height: dorminhoca }}
            contentFit="contain"
            accessible={false}
          />
        </Animated.View>
      ) : null}
    </View>
  );
});
