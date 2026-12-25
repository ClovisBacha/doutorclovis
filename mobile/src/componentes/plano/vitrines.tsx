import Check from "lucide-react-native/icons/check";
import { Image } from "expo-image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { sucesso } from "~/componentes/base";
import { FIGURA_DA_PECA } from "~/componentes/figuras-do-plano";
import { BolhaViva, Entrada, useMovimentoReduzido } from "~/componentes/movimento";
import {
  IconeDoPlano,
  Sobretitulo,
  Superficie,
  useNumeroQueCorre,
} from "~/componentes/plano/pecas";
import { NOME_CURTO, NOME_DO_PLANO } from "~/lib/assinatura/plano";
import { rotuloDoTempo, type LinhaDoTempo } from "~/lib/plano/numeros";
import type { Minutos } from "~/lib/plano/respostas";
import type { LinhaDoResumo, PecaDoPlano } from "~/lib/plano/vitrine";
import {
  cor,
  curva,
  escala,
  espaco,
  folgaDoNumero,
  fonte,
  fonteDoNumero,
  ouro,
  raio,
  veu,
} from "~/tema";

/**
 * AS VITRINES DO FUNIL (20/11/2026): os passos que não perguntam — mostram.
 * A referência do dono vendia por acúmulo: "o aplicativo demonstra
 * informações ali, validando que o aplicativo é bom". Aqui cada vitrine mostra
 * o que é DELA (a semana, o tempo que escolheu, o que a preocupa) e o que o
 * app TEM, contado; nenhuma promete efeito, nenhuma inventa número.
 *
 * O DESENHO (21/11/2026, o dono: "mais clean [...] numa avaliação de um outro
 * nível"): o céu inteiro, uma SUPERFÍCIE só e discreta para agrupar (nunca
 * mais o bloco branco, que cortava o céu em retângulos), o pêssego para o
 * número e o nome que importam, a framboesa só para agir e marcar, e a
 * serifada só no título. Uma ideia por tela, com ar em volta.
 */

const PESSEGO = veu.destaqueNoVeu;
const LINHA = "rgba(255,255,255,0.1)";

function Titulo({ children, centro }: { children: ReactNode; centro?: boolean }) {
  return (
    <Text
      accessibilityRole="header"
      style={{
        ...fonte.display,
        ...escala.titulo1,
        letterSpacing: -0.3,
        color: cor.branco,
        textAlign: centro ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}

function Apoio({ children, centro }: { children: ReactNode; centro?: boolean }) {
  return (
    <Text
      style={{
        ...fonte.normal,
        ...escala.chamada,
        color: veu.textoNoVeu,
        textAlign: centro ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}

/** O visto redondo das listas (framboesa, como o das opções). */
function Visto({ apagado }: { apagado?: boolean }) {
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: apagado ? 1.5 : 0,
        borderColor: "rgba(255,255,255,0.3)",
        backgroundColor: apagado ? "transparent" : cor.primaria,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {apagado ? null : <Check size={13} color={cor.branco} strokeWidth={3} />}
    </View>
  );
}

/* ── A semana revelada ─────────────────────────────────────────────────── */

/**
 * A SEMANA DELA, em letras grandes, cedo no funil: o "momento-WOW" da
 * referência ("SEMANA 38 · Parabéns, Clovis!"). O número na letra
 * arredondada, a Bolha comemorando ao lado (como no céu da aba do Bebê) e a
 * régua do tempo, com o trecho de agora aceso.
 */
export function VitrineDaSemana({ t, nome }: { t: LinhaDoTempo; nome: string }) {
  const reduzido = useMovimentoReduzido();
  const sobe = useRef(new Animated.Value(reduzido ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(sobe, {
      toValue: 1,
      duration: reduzido ? 0 : 700,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();
    /* A vibração é a chegada do número, e não a abertura da tela. */
    const t = setTimeout(sucesso, reduzido ? 0 : 1000);
    return () => clearTimeout(t);
  }, [reduzido, sobe]);
  const gravida = t.modo === "gravida";
  const numero = gravida ? t.semana : t.semanasDeVida;
  /* O número corre até a semana dela: as semanas que já passaram, num segundo. */
  const corre = useNumeroQueCorre(numero, 1100, reduzido ? numero : 0);
  const fracao = gravida ? t.fracao : Math.min(1, t.idadeDias / 84);
  const faltam = gravida ? t.diasAteADpp : t.diasAte12Semanas;
  const marcas = gravida
    ? [
        { rotulo: "1º TRI", em: 0 },
        { rotulo: "2º TRI", em: 14 / 40 },
        { rotulo: "3º TRI", em: 28 / 40 },
      ]
    : [
        { rotulo: "1º MÊS", em: 0 },
        { rotulo: "2º MÊS", em: 1 / 3 },
        { rotulo: "3º MÊS", em: 2 / 3 },
      ];
  return (
    <View style={{ alignItems: "center", gap: espaco.md, paddingTop: espaco.xl }}>
      <Sobretitulo centro>
        {gravida ? "Semana" : numero === 1 ? "Semana de vida" : "Semanas de vida"}
      </Sobretitulo>
      <Animated.View
        style={{
          alignItems: "center",
          opacity: sobe,
          transform: [
            { translateY: sobe.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
            { scale: sobe.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
          ],
        }}
      >
        <Text
          accessibilityLabel={gravida ? `Semana ${numero}` : `${numero} semanas de vida`}
          style={{
            ...fonteDoNumero,
            fontSize: 150,
            lineHeight: 160,
            letterSpacing: -6,
            ...folgaDoNumero(6),
            color: cor.branco,
          }}
        >
          {corre}
        </Text>
        {/* Com um algarismo só, a Bolha se afasta para o lado (como no céu da
            aba do Bebê): ela nunca cobre o número. */}
        <View style={{ position: "absolute", right: numero < 10 ? -80 : -40, bottom: -12 }}>
          <BolhaViva humor="comemorando" tamanho={96} />
        </View>
      </Animated.View>
      <View style={{ height: espaco.sm }} />
      <Titulo centro>
        {"Parabéns"}
        {nome ? (
          <>
            {", "}
            <Text style={{ color: PESSEGO }}>{nome}</Text>
          </>
        ) : null}
        {"!"}
      </Titulo>
      <Apoio centro>
        {gravida
          ? faltam > 0
            ? `Faltam ${faltam} ${faltam === 1 ? "dia" : "dias"} para a data provável. Vamos viver cada um deles com calma.`
            : "A data provável chegou. Vamos viver cada dia com calma."
          : faltam > 0
            ? "As primeiras semanas são um mundo novo para vocês dois. Eu vou junto."
            : "Que caminho vocês já fizeram juntos. Eu vou junto daqui para frente."}
      </Apoio>
      <ReguaDoTempo fracao={fracao} marcas={marcas} />
    </View>
  );
}

function ReguaDoTempo({
  fracao,
  marcas,
}: {
  fracao: number;
  marcas: { rotulo: string; em: number }[];
}) {
  const [largura, setLargura] = useState(0);
  const x = Math.max(12, Math.min(largura - 12, fracao * largura));
  const ETIQUETA = 150;
  const esquerda = Math.max(0, Math.min(largura - ETIQUETA, x - ETIQUETA / 2));
  /* O trecho de agora (o trimestre, ou o mês de vida) é o que a etiqueta aceso. */
  const atual = marcas.reduce((i, m, k) => (fracao >= m.em ? k : i), 0);
  return (
    <View
      style={{ width: "100%", paddingTop: 58, gap: espaco.sm, marginTop: espaco.md }}
      onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width)}
    >
      {largura > 0 ? (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: esquerda,
            width: ETIQUETA,
            alignItems: "center",
          }}
        >
          <View
            style={{
              borderRadius: raio.pilula,
              paddingHorizontal: espaco.md,
              paddingVertical: 7,
              backgroundColor: cor.branco,
            }}
          >
            <Text numberOfLines={1} style={{ ...fonte.forte, ...escala.legenda, color: cor.texto }}>
              Você está aqui
            </Text>
          </View>
          <View
            style={{
              width: 12,
              height: 12,
              marginTop: -6,
              backgroundColor: cor.branco,
              transform: [{ rotate: "45deg" }],
              /* A ponta segue o ponto quando a etiqueta encosta na borda. */
              marginLeft: 2 * (x - esquerda - ETIQUETA / 2),
            }}
          />
        </View>
      ) : null}
      <View style={{ height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.14)" }}>
        <View
          style={{
            width: `${Math.round(fracao * 100)}%`,
            height: 8,
            borderRadius: 4,
            backgroundColor: PESSEGO,
          }}
        />
        {largura > 0
          ? marcas.slice(1).map((m) => (
              <View
                key={m.rotulo}
                style={{
                  position: "absolute",
                  top: 0,
                  left: m.em * largura - 1,
                  width: 2,
                  height: 8,
                  backgroundColor: veu.fundoDoVeu,
                  opacity: 0.6,
                }}
              />
            ))
          : null}
        {largura > 0 ? (
          <View
            style={{
              position: "absolute",
              top: -7,
              left: x - 11,
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: cor.branco,
              borderWidth: 5,
              borderColor: cor.primaria,
            }}
          />
        ) : null}
      </View>
      <View style={{ height: 18 }}>
        {largura > 0
          ? marcas.map((m, i) => {
              const fimDoTrecho = marcas[i + 1]?.em ?? 1;
              const centro = ((m.em + fimDoTrecho) / 2) * largura;
              return (
                <Text
                  key={m.rotulo}
                  numberOfLines={1}
                  style={{
                    position: "absolute",
                    left: centro - 50,
                    width: 100,
                    textAlign: "center",
                    ...fonte.forte,
                    ...escala.nota,
                    letterSpacing: 1,
                    color: i === atual ? cor.branco : "rgba(221,214,247,0.6)",
                  }}
                >
                  {m.rotulo}
                </Text>
              );
            })
          : null}
      </View>
    </View>
  );
}

/* ── O acolhimento ─────────────────────────────────────────────────────── */

export function VitrineDoAcolhimento({ linhas }: { linhas: { de: string; app: string }[] }) {
  return (
    <View style={{ gap: espaco.lg, paddingTop: espaco.md }}>
      <View style={{ alignItems: "center" }}>
        <BolhaViva humor="apaixonado" tamanho={120} />
      </View>
      <Titulo centro>Você não está sozinha nisso</Titulo>
      <Apoio centro>Para cada coisa que você me contou, o seu plano tem um cuidado.</Apoio>
      <Superficie estilo={{ paddingHorizontal: espaco.lg }}>
        {linhas.map((l, i) => (
          <Entrada key={l.de} atraso={120 + i * 110}>
            <View
              style={{
                paddingVertical: espaco.lg,
                gap: 6,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: LINHA,
              }}
            >
              <Text style={{ ...fonte.media, ...escala.nota, color: veu.textoNoVeu }}>{l.de}</Text>
              <View style={{ flexDirection: "row", gap: espaco.md, alignItems: "flex-start" }}>
                <View style={{ marginTop: 1 }}>
                  <Visto />
                </View>
                <Text style={{ ...fonte.forte, ...escala.chamada, color: cor.branco, flex: 1 }}>
                  {l.app}
                </Text>
              </View>
            </View>
          </Entrada>
        ))}
      </Superficie>
    </View>
  );
}

/* ── A soma do tempo dela, ao vivo ─────────────────────────────────────── */

/**
 * "5 minutos por dia viram 8 horas de cuidado com você": a conta é dela (os
 * minutos que escolheu × os dias que faltam), e corre na hora em que ela toca
 * num tempo. Antes era uma tela só para o gráfico (até 23/12/2026).
 */
export function SomaDoTempo({
  minutos,
  total,
  fim,
}: {
  minutos: Minutos;
  /** Os minutos somados até o fim do plano; `null` quando o plano já está no fim. */
  total: number | null;
  fim: string;
}) {
  /* "8 horas" → o número grande e a palavra, da mesma conta do resto do app. */
  const [soma, unidade] = rotuloDoTempo(total ?? 0).split(" ") as [string, string];
  const n = useNumeroQueCorre(Number(soma), 650, 0);
  return (
    <Superficie
      estilo={{
        flexDirection: "row",
        alignItems: "center",
        gap: espaco.lg,
        paddingVertical: espaco.md + 2,
        paddingHorizontal: espaco.lg,
      }}
    >
      {total == null ? null : (
        <Text
          accessible={false}
          style={{
            ...fonteDoNumero,
            fontSize: 44,
            lineHeight: 50,
            letterSpacing: -1.5,
            fontVariant: ["tabular-nums"],
            color: PESSEGO,
          }}
        >
          {n}
        </Text>
      )}
      <Text
        accessibilityLiveRegion="polite"
        accessibilityLabel={
          total == null
            ? `${minutos} minutos por dia, só seus.`
            : `${minutos} minutos por dia viram ${soma} ${unidade} de cuidado com você até ${fim}.`
        }
        style={{ flex: 1, ...fonte.media, ...escala.legenda, color: cor.branco }}
      >
        {total == null
          ? `${minutos} minutos por dia, só seus. Um pouco por dia, sem pressa.`
          : `${unidade} de cuidado com você até ${fim}, em ${minutos} minutos por dia.`}
      </Text>
    </Superficie>
  );
}

/* ── O plano: a montagem que vira o plano pronto ───────────────────────── */

const FRASES_DA_MONTAGEM = [
  "Lendo as suas respostas",
  "Separando as aulas da sua semana",
  "Dando os últimos cuidados",
];

/** A montagem dura isto. Era 6,5 s numa tela só dela. */
const MONTAGEM_MS = 3600;

/**
 * O PLANO, MONTADO NA FRENTE DELA (23/12/2026: eram três telas, "montando", "a
 * diferença" e "pronto"). A porcentagem sobe, cada peça ganha o visto, e a
 * mesma lista vira o plano: o título troca, entram os números dela, e cada peça
 * diz se é grátis ou do Plus. Com "reduzir movimento", ou voltando a este passo,
 * já pronto.
 */
export function VitrineDoPlano({
  nome,
  pecas,
  grandes,
  jaPronto,
  comVenda,
  aoTerminar,
}: {
  nome: string;
  pecas: PecaDoPlano[];
  grandes: { numero: string; rotulo: string }[];
  jaPronto: boolean;
  /** O Plus existe no app de hoje: sem ele, nenhuma etiqueta. */
  comVenda: boolean;
  aoTerminar: () => void;
}) {
  const reduzido = useMovimentoReduzido();
  const [pct, setPct] = useState(jaPronto || reduzido ? 100 : 0);
  const barra = useRef(new Animated.Value(jaPronto || reduzido ? 1 : 0)).current;
  const terminou = useRef(jaPronto);
  useEffect(() => {
    if (terminou.current) return;
    const fechar = () => {
      terminou.current = true;
      setPct(100);
      barra.setValue(1);
      AccessibilityInfo.announceForAccessibility("O seu plano está pronto.");
      aoTerminar();
    };
    if (reduzido) return fechar();
    const inicio = Date.now();
    const relogio = setInterval(() => {
      const f = Math.min(1, (Date.now() - inicio) / MONTAGEM_MS);
      /* Começa ligeiro e desacelera no fim, como quem dá os últimos cuidados. */
      const suave = 1 - Math.pow(1 - f, 2);
      barra.setValue(suave);
      if (f < 1) return setPct(Math.min(99, Math.round(suave * 100)));
      clearInterval(relogio);
      sucesso();
      fechar();
    }, 60);
    return () => clearInterval(relogio);
    // A montagem roda uma vez, ao abrir o passo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduzido]);
  const pronto = pct >= 100;
  const frase = FRASES_DA_MONTAGEM[Math.min(FRASES_DA_MONTAGEM.length - 1, Math.floor(pct / 34))]!;
  return (
    <View style={{ gap: espaco.lg, paddingTop: espaco.sm }}>
      <View style={{ alignItems: "center", gap: espaco.sm }}>
        <BolhaViva humor={pronto ? "orgulhosa" : "estudiosa"} tamanho={104} />
        <Titulo centro>
          {pronto ? "O plano" : "Montando o plano"}
          {nome ? (
            <>
              {" de "}
              <Text style={{ color: PESSEGO }}>{nome}</Text>
            </>
          ) : pronto ? (
            " que é só seu"
          ) : null}
          {pronto && nome ? " está pronto" : null}
        </Titulo>
      </View>
      {pronto ? (
        <Entrada deslocamento={12}>
          <Superficie estilo={{ flexDirection: "row", paddingVertical: espaco.md }}>
            {grandes.map((g, i) => (
              <NumeroGrande key={g.rotulo} {...g} primeiro={i === 0} />
            ))}
          </Superficie>
        </Entrada>
      ) : (
        /* A mesma altura dos números que chegam: a lista não pula. */
        <View style={{ minHeight: 98, justifyContent: "center", gap: espaco.md }}>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: espaco.sm }}>
            <Text
              accessibilityLabel={`${pct} por cento`}
              style={{
                ...fonteDoNumero,
                fontSize: 34,
                lineHeight: 40,
                fontVariant: ["tabular-nums"],
                color: cor.branco,
              }}
            >
              {pct}
              <Text style={{ color: PESSEGO }}>%</Text>
            </Text>
            <Text style={{ flex: 1, ...fonte.normal, ...escala.legenda, color: veu.textoNoVeu }}>
              {`${frase}…`}
            </Text>
          </View>
          <View
            style={{
              height: 6,
              borderRadius: 3,
              backgroundColor: "rgba(255,255,255,0.14)",
              overflow: "hidden",
            }}
          >
            <Animated.View
              style={{
                height: 6,
                borderRadius: 3,
                backgroundColor: PESSEGO,
                width: barra.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
              }}
            />
          </View>
        </View>
      )}
      <Superficie estilo={{ paddingHorizontal: espaco.md + 2, paddingVertical: espaco.xs }}>
        {pecas.map((p, i) => (
          <LinhaDaPeca
            key={p.titulo}
            peca={p}
            primeira={i === 0}
            feita={pct >= ((i + 1) / (pecas.length + 1)) * 100}
            etiqueta={pronto && comVenda}
          />
        ))}
      </Superficie>
      {pronto && comVenda ? (
        <Text
          style={{
            ...fonte.normal,
            ...escala.nota,
            color: veu.textoNoVeu,
            textAlign: "center",
          }}
        >
          {`O que é grátis continua grátis. O ${NOME_DO_PLANO} abre o resto, se você quiser.`}
        </Text>
      ) : null}
    </View>
  );
}

function NumeroGrande({
  numero,
  rotulo,
  primeiro,
}: {
  numero: string;
  rotulo: string;
  primeiro: boolean;
}) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        gap: 2,
        paddingHorizontal: espaco.sm,
        borderLeftWidth: primeiro ? 0 : 1,
        borderLeftColor: LINHA,
      }}
    >
      <Text
        style={{
          ...fonteDoNumero,
          fontSize: 38,
          lineHeight: 44,
          letterSpacing: -1,
          color: primeiro ? PESSEGO : cor.branco,
        }}
      >
        {numero}
      </Text>
      <Text style={{ ...fonte.media, ...escala.nota, color: veu.textoNoVeu, textAlign: "center" }}>
        {rotulo}
      </Text>
    </View>
  );
}

function LinhaDaPeca({
  peca,
  primeira,
  feita,
  etiqueta,
}: {
  peca: PecaDoPlano;
  primeira: boolean;
  feita: boolean;
  etiqueta: boolean;
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${peca.titulo}. ${peca.quanto}.${etiqueta ? (peca.gratis ? " Grátis." : " Do Plus.") : ""}`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: espaco.md,
        paddingVertical: espaco.sm + 1,
        borderTopWidth: primeira ? 0 : 1,
        borderTopColor: LINHA,
      }}
    >
      <Image
        source={FIGURA_DA_PECA[peca.figura]}
        style={{ width: 38, height: 38, opacity: feita ? 1 : 0.4 }}
        contentFit="contain"
        accessible={false}
      />
      <View style={{ flex: 1 }}>
        <Text
          style={{
            ...fonte.forte,
            ...escala.chamada,
            color: feita ? cor.branco : "rgba(221,214,247,0.6)",
          }}
        >
          {peca.titulo}
        </Text>
        <Text
          style={{
            ...fonte.media,
            ...escala.nota,
            color: feita ? veu.textoNoVeu : "rgba(221,214,247,0.6)",
          }}
        >
          {peca.quanto}
        </Text>
      </View>
      {etiqueta ? (
        <View
          style={{
            borderRadius: raio.pilula,
            paddingHorizontal: 10,
            paddingVertical: 3,
            backgroundColor: peca.gratis ? "rgba(255,255,255,0.16)" : ouro.claro,
          }}
        >
          <Text
            style={{ ...fonte.forte, ...escala.nota, color: peca.gratis ? cor.branco : cor.texto }}
          >
            {peca.gratis ? "Grátis" : NOME_CURTO}
          </Text>
        </View>
      ) : (
        <Visto apagado={!feita} />
      )}
    </View>
  );
}

/* ── O resumo do plano, na hora de salvar ──────────────────────────────── */

export function ResumoDoPlano({ linhas }: { linhas: LinhaDoResumo[] }) {
  return (
    <Superficie estilo={{ paddingHorizontal: espaco.lg, paddingVertical: espaco.sm }}>
      {linhas.map((l, i) => (
        <View
          key={l.texto}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espaco.md,
            paddingVertical: espaco.md,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: LINHA,
          }}
        >
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              ...curva,
              backgroundColor: "rgba(255,255,255,0.07)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconeDoPlano nome={l.icone} corDoIcone={PESSEGO} tamanho={17} />
          </View>
          <Text style={{ ...fonte.media, ...escala.chamada, color: cor.branco, flex: 1 }}>
            {l.texto}
          </Text>
        </View>
      ))}
    </Superficie>
  );
}
