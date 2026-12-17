import { memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import type { ReactNode } from "react";
import { Image } from "expo-image";
import { CARINHA } from "~/componentes/artes";
import { selecao, Tocavel } from "~/componentes/base";
import { useCeuDasAbas } from "~/componentes/ceu-vivo";
import Svg, { Path } from "react-native-svg";
import { useMovimentoReduzido } from "~/componentes/movimento";
import type { LembrarDaBolha } from "~/componentes/bolha/caderninho";
import { PalcoDaBolha } from "~/componentes/bolha/palco";
import {
  abrirConversa,
  anotarFala,
  lembrarDaResposta,
  outroAssunto,
  responder,
  type ContextoDaBolha,
  type Destino,
  type Fala,
  type HumorDela,
  type Resposta,
} from "~/lib/bolha/conversa";
import { LIMITE_DA_RESPOSTA } from "~/lib/bolha/perguntas";
import { brilhoDe, canto, cor, curva, escala, espaco, fonte, veu } from "~/tema";

/**
 * A CONVERSA COM A BOLHA (19/11/2026) — a Bolha guia na tela.
 *
 * O dono: "o bebê bolha vai ser aquele personagem que vai conversar com a
 * mãe". Ela diz o que `lib/bolha/conversa.ts` escolhe para o momento, e as
 * respostas da mãe viram botões: o humor do dia (o mesmo check-in da trilha),
 * um cuidado ("Respirar comigo"), "Outra coisa", "Agora não". A Bolha "digita"
 * um instante antes de responder.
 *
 * ⚠️ O PAINEL É O BALÃO DELA (16/12/2026, "chegar no nível 10"): a fala sai da
 * Bolha grande do céu, logo acima, por um bico (`PainelDaBolha`), em texto
 * branco direto no vidro. Saíram a Bolha pequena, que repetia a de cima, a
 * caixa da fala dentro da caixa do painel e o eco da resposta da mãe. A Bolha do
 * céu veste a pose da fala, e tocar nela muda de assunto (`bolha/palco.ts`).
 *
 * Movimento: os três pontinhos uma vez por fala, e nada com "reduzir movimento".
 *
 * ELA LEMBRA (16/12/2026): com `lembrar`, cada fala que fica na tela e cada
 * resposta dela vão para o caderninho (`lib/bolha/memoria.ts`, só no aparelho),
 * e a próxima fala já nasce sabendo. A pergunta que pede palavras abre um campo
 * de uma linha. Enquanto o caderninho não abre (`pronto`), ela está escrevendo:
 * abrir antes seria dizer uma frase e trocá-la na frente dela.
 *
 * O DESENHO (23/11/2026, o dono: "o chat do bebê bolha deve ficar mais clean
 * [...] manter esse design mais moderno que estamos fazendo; esse fundo branco
 * ficou ruim no chat"): a conversa é o funil "Montar o meu plano" continuando,
 * o vidro de ameixa-noite solto sobre o céu, com as respostas em pílulas de
 * contorno. O convite principal é a framboesa, a única cor cheia. Nada de bloco
 * branco. De dia o vidro é violeta (`useConversaDeDia`), e o humor se responde
 * numa FILEIRA de carinhas.
 */
export const ConversaComABolha = memo(function ConversaComABolha({
  contexto,
  aoAbrir,
  aoMarcarHumor,
  lembrar,
  pronto = true,
}: {
  contexto: ContextoDaBolha;
  /** Uma resposta que leva a uma tela (a aula, respirar, os sons…). */
  aoAbrir: (d: Destino) => void;
  /** O humor que ela contou (grava o check-in do dia, o mesmo da trilha). */
  aoMarcarHumor: (humor: HumorDela) => void;
  /** Muda o caderninho da Bolha e o devolve novo. */
  lembrar?: LembrarDaBolha;
  /** O que ela lembra já foi lido do aparelho. */
  pronto?: boolean;
}) {
  const reduzido = useMovimentoReduzido();
  /* A conversa abre com o contexto da montagem; o que ela responde guia o
     resto. Um contexto novo (outro dia, outra hora) recomeça. */
  const chave = `${contexto.D}-${contexto.hora}-${contexto.humor ?? ""}-${contexto.feitos.length}`;
  const [fala, setFala] = useState<Fala | null>(() => (pronto ? abrirConversa(contexto) : null));
  /* Ela já respondeu alguma coisa nesta conversa. */
  const [respondeu, setRespondeu] = useState(false);
  const [digitando, setDigitando] = useState(false);
  const ctx = useRef(contexto);
  ctx.current = contexto;
  const ultimaChave = useRef(pronto ? chave : null);
  useEffect(() => {
    if (!pronto || ultimaChave.current === chave) return;
    ultimaChave.current = chave;
    /* O dia mudou por fora (fez um cuidado, marcou o humor na trilha): a Bolha
       retoma do ponto certo, sem repetir a pergunta que já foi respondida. */
    if (!respondeu) setFala(abrirConversa(contexto));
  }, [chave, contexto, respondeu, pronto]);

  /* A fala que ficou na tela foi dita. A abertura espera um instante: passar
     por esta aba a caminho de outra não é uma conversa. */
  useEffect(() => {
    const { hoje } = ctx.current;
    if (!fala || !lembrar || !hoje) return;
    const t = setTimeout(
      () => lembrar((m) => anotarFala(m, fala, hoje)),
      respondeu ? 0 : TEMPO_DE_LER_MS,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fala, lembrar]);

  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (espera.current) clearTimeout(espera.current);
    },
    [],
  );

  const falar = useCallback(
    (proxima: Fala) => {
      if (espera.current) clearTimeout(espera.current);
      if (reduzido) {
        setFala(proxima);
        return;
      }
      setDigitando(true);
      espera.current = setTimeout(() => {
        setDigitando(false);
        setFala(proxima);
        if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(proxima.texto);
      }, 650);
    },
    [reduzido],
  );

  const aoResponder = useCallback(
    (r: Resposta) => {
      selecao();
      if (lembrar && fala) {
        const c = ctx.current;
        ctx.current = { ...c, memoria: lembrar((m) => lembrarDaResposta(m, fala, r, c)) };
      }
      if (r.tipo === "abrir") {
        aoAbrir(r.destino);
        return;
      }
      setRespondeu(true);
      if (r.tipo === "humor") aoMarcarHumor(r.humor);
      const proxima = responder(ctx.current, r);
      if (proxima) falar(proxima);
    },
    [aoAbrir, aoMarcarHumor, falar, fala, lembrar],
  );

  const mudarDeAssunto = useCallback(() => {
    const { hoje } = ctx.current;
    if (!fala || !pronto) return;
    /* A que estava na tela conta como dita, mesmo tocada depressa. */
    if (lembrar && hoje)
      ctx.current = { ...ctx.current, memoria: lembrar((m) => anotarFala(m, fala, hoje)) };
    setRespondeu(false);
    falar(outroAssunto(ctx.current));
  }, [falar, fala, lembrar, pronto]);

  const aoEnviar = useCallback(
    (texto: string) => {
      const p = fala?.escrever;
      if (!p) return;
      aoResponder({
        id: "escrita",
        rotulo: texto,
        tipo: "contar",
        pergunta: p.pergunta,
        valor: texto,
        seguir: p.seguir,
      });
    },
    [fala, aoResponder],
  );

  /* Quem fala é a Bolha do céu: a pose da fala é dela, e o toque nela volta
     para cá. */
  const palco = useContext(PalcoDaBolha);
  const pose = fala?.pose ?? "feliz";
  useEffect(() => palco?.mostrar(pose), [palco, pose]);
  useEffect(() => {
    if (!palco) return;
    const { aoTocar } = palco;
    aoTocar.current = mudarDeAssunto;
    return () => {
      aoTocar.current = null;
    };
  }, [palco, mudarDeAssunto]);

  /* Enquanto ela escreve, o balão guarda o tamanho da fala de antes: encolher e
     crescer de novo fazia a tela inteira de baixo pular. */
  const [alto, setAlto] = useState(0);
  const escrevendo = digitando || !fala;

  return (
    <View
      onLayout={(e) => {
        if (!escrevendo) setAlto(Math.round(e.nativeEvent.layout.height));
      }}
      style={{ gap: espaco.md, justifyContent: "center", minHeight: escrevendo ? alto : undefined }}
    >
      <View
        accessibilityLiveRegion="polite"
        style={{ minHeight: 2 * escala.corpo.lineHeight, justifyContent: "center" }}
      >
        {escrevendo ? (
          <Digitando />
        ) : (
          <Text
            style={{
              ...fonte.media,
              ...escala.corpo,
              paddingHorizontal: espaco.xs,
              textAlign: "center",
              color: cor.branco,
            }}
          >
            {fala.texto}
          </Text>
        )}
      </View>
      {!escrevendo && fala.escrever ? (
        <Escrever key={fala.escrever.pergunta} dica={fala.escrever.dica} aoEnviar={aoEnviar} />
      ) : null}
      {!escrevendo && fala.respostas.length ? (
        soHumor(fala.respostas) ? (
          <Carinhas respostas={fala.respostas} aoResponder={aoResponder} />
        ) : (
          <Respostas respostas={fala.respostas} aoResponder={aoResponder} />
        )
      ) : null}
    </View>
  );
});

/** O céu das abas está claro? (Fora delas, a conversa é sempre a da noite.) */
const useConversaDeDia = () => useCeuDasAbas()?.fase === "amanhecer";

const soHumor = (respostas: readonly Resposta[]) => respostas.every((r) => r.tipo === "humor");

/** Quanto tempo a abertura fica na tela para contar como dita. */
const TEMPO_DE_LER_MS = 1200;

/** O campo de uma linha da pergunta do dia, no mesmo vidro da conversa. */
function Escrever({ dica, aoEnviar }: { dica: string; aoEnviar: (texto: string) => void }) {
  const [texto, setTexto] = useState("");
  const [foco, setFoco] = useState(false);
  const limpo = texto.trim();
  const vale = limpo.length >= 2;
  const enviar = () => {
    if (vale) aoEnviar(limpo);
  };
  return (
    <View
      style={{
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: espaco.sm,
        borderRadius: canto.dentro,
        ...curva,
        paddingLeft: 15,
        paddingRight: 5,
        backgroundColor: veu.superficie,
        borderWidth: 1,
        borderColor: foco ? cor.destaque : "rgba(255,255,255,0.3)",
      }}
    >
      <TextInput
        value={texto}
        onChangeText={setTexto}
        onFocus={() => setFoco(true)}
        onBlur={() => setFoco(false)}
        onSubmitEditing={enviar}
        placeholder={dica}
        placeholderTextColor="rgba(255,255,255,0.66)"
        selectionColor={cor.destaque}
        keyboardAppearance="dark"
        maxLength={LIMITE_DA_RESPOSTA}
        returnKeyType="send"
        enablesReturnKeyAutomatically
        accessibilityLabel="A sua resposta para a Bolha"
        style={{
          flex: 1,
          minWidth: 0,
          paddingVertical: 12,
          ...fonte.normal,
          fontSize: escala.corpo.fontSize,
          color: cor.branco,
        }}
      />
      <Tocavel
        aoTocar={enviar}
        rotulo="Enviar a resposta"
        desabilitado={!vale}
        folga={6}
        estilo={{
          minHeight: 38,
          justifyContent: "center",
          paddingHorizontal: 14,
          borderRadius: canto.pilula,
          ...curva,
          backgroundColor: vale ? cor.primaria : veu.superficieAcesa,
        }}
      >
        <Text
          style={{
            ...fonte.forte,
            ...escala.legenda,
            color: vale ? cor.branco : "rgba(255,255,255,0.66)",
          }}
        >
          Enviar
        </Text>
      </Tocavel>
    </View>
  );
}

/**
 * O HUMOR NUMA FILEIRA (16/12/2026): as carinhas da Bolha lado a lado, na
 * largura do painel, cada uma com o nome embaixo. Sem moldura: a carinha é o
 * botão. Um toque responde.
 */
const Carinhas = memo(function Carinhas({
  respostas,
  aoResponder,
}: {
  respostas: readonly Resposta[];
  aoResponder: (r: Resposta) => void;
}) {
  return (
    <View style={{ flexDirection: "row", marginHorizontal: -6 }}>
      {respostas.map((r) => (
        <View key={r.id} style={{ flex: 1 }}>
          <Tocavel
            aoTocar={() => aoResponder(r)}
            rotulo={r.rotulo}
            profundidade={0.9}
            estilo={{ minHeight: 76, alignItems: "center", justifyContent: "center", gap: 3 }}
          >
            <Image
              source={r.tipo === "humor" ? CARINHA[r.humor] : null}
              accessible={false}
              contentFit="contain"
              style={{ width: LADO_DA_CARINHA, height: LADO_DA_CARINHA }}
            />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={{ ...fonte.media, ...escala.nota, letterSpacing: -0.2, color: cor.branco }}
            >
              {r.rotulo}
            </Text>
          </Tocavel>
        </View>
      ))}
    </View>
  );
});

/** A carinha da Bolha em cada botão do humor. */
const LADO_DA_CARINHA = 50;

/** As respostas: o convite principal cheio, o resto em pílulas claras. */
const Respostas = memo(function Respostas({
  respostas,
  aoResponder,
}: {
  respostas: readonly Resposta[];
  aoResponder: (r: Resposta) => void;
}) {
  const deDia = useConversaDeDia();
  const pilula = deDia ? veu.superficieDeDia : veu.superficie;
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: espaco.sm,
      }}
    >
      {respostas.map((r, i) => {
        const cheio = r.tipo === "abrir" && i === 0;
        /* "Pular" não é uma das respostas: sem contorno, só o texto. */
        const quieto = r.tipo === "pular";
        const carinha = r.tipo === "humor" ? CARINHA[r.humor] : null;
        return (
          <Tocavel
            key={r.id}
            aoTocar={() => aoResponder(r)}
            rotulo={r.rotulo}
            folga={4}
            estilo={{
              minHeight: 42,
              paddingHorizontal: 15,
              borderRadius: canto.pilula,
              ...curva,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: cheio ? cor.primaria : quieto ? "transparent" : pilula,
              borderWidth: cheio || quieto ? 0 : 1,
              borderColor: "rgba(255,255,255,0.3)",
              ...(cheio ? brilhoDe(cor.primaria, 0.5) : null),
            }}
          >
            {carinha ? (
              <Image
                source={carinha}
                accessible={false}
                contentFit="contain"
                style={{ width: 26, height: 26, marginLeft: -5 }}
              />
            ) : null}
            <Text
              style={{
                ...fonte.forte,
                ...escala.legenda,
                color: cor.branco,
              }}
            >
              {r.rotulo}
            </Text>
          </Tocavel>
        );
      })}
    </View>
  );
});

/** Os três pontinhos de quem está digitando: uma vez, e param. */
function Digitando() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 650,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [v]);
  const pontos = useMemo(
    () =>
      [0, 1, 2].map((i) =>
        v.interpolate({
          inputRange: [0, 0.2 + i * 0.2, 0.4 + i * 0.2, 1],
          outputRange: [0.3, 1, 0.3, 0.3],
          extrapolate: "clamp",
        }),
      ),
    [v],
  );
  return (
    <View
      accessibilityLabel="A Bolha está escrevendo"
      style={{ flexDirection: "row", justifyContent: "center", gap: 6, paddingVertical: 8 }}
    >
      {pontos.map((o, i) => (
        <Animated.View
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: cor.branco,
            opacity: o,
          }}
        />
      ))}
    </View>
  );
}

/** O bico do balão: largo na base, redondo na ponta. */
const BICO = { largura: 38, altura: 15 } as const;

/**
 * O PAINEL DA BOLHA: o vidro de ameixa-noite da conversa, solto sobre o céu
 * (o mesmo desenho do funil). No lugar do `Painel` branco das outras seções.
 *
 * Com `bico`, ele é o BALÃO da Bolha do céu: o bico sai do alto, apontando para
 * ela (o número é o quanto ela está fora do meio da tela). Sem o fio de luz em
 * volta, que cortaria o bico do balão.
 */
export function PainelDaBolha({
  children,
  bico,
  estilo,
}: {
  children: ReactNode;
  bico?: number;
  estilo?: StyleProp<ViewStyle>;
}) {
  const vidro = useConversaDeDia() ? veu.vidroDaConversaDeDia : veu.vidroDaConversa;
  return (
    <View
      style={[
        {
          borderRadius: canto.painel,
          ...curva,
          paddingHorizontal: 14,
          paddingVertical: 16,
          gap: espaco.md,
          backgroundColor: vidro,
          boxShadow: "0px 22px 44px -22px rgba(20,12,60,0.6)",
          ...(bico == null
            ? { borderWidth: StyleSheet.hairlineWidth, borderColor: veu.vidroDaConversaBorda }
            : { marginTop: BICO.altura }),
        },
        estilo,
      ]}
    >
      {bico == null ? null : (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -BICO.altura,
            left: 0,
            right: 0,
            alignItems: "center",
            transform: [{ translateX: bico }],
          }}
        >
          <Svg width={BICO.largura} height={BICO.altura} viewBox="0 0 38 15">
            <Path
              d="M0 15C9 15 12.5 8.5 15.6 3.2Q19 -2.2 22.4 3.2C25.5 8.5 29 15 38 15Z"
              fill={vidro}
            />
          </Svg>
        </View>
      )}
      {children}
    </View>
  );
}
