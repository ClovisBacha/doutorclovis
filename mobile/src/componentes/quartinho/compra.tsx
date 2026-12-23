import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import X from "lucide-react-native/icons/x";
import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { toque } from "~/componentes/base";
import { corCaminho } from "~/componentes/caminho/cores";
import { IconeSementinha } from "~/componentes/caminho/pecas";
import { useMovimentoReduzido } from "~/componentes/movimento";
import { VidroLilas } from "~/componentes/quartinho/vidro-lilas";
import { contaDaCompra } from "~/lib/quartinho/quarto";
import {
  emMilhares,
  fraseDoRitmo,
  RARIDADES_DA_CASA,
  type Raro,
  type SementinhasDela,
} from "~/lib/quartinho/raros";
import { ALVO_MINIMO, cor, curva, espaco, fonte } from "~/tema";

const TINTA = cor.texto;

/** A etiqueta da raridade: "Épico", "Lendário". */
export function EtiquetaDaRaridade({ raridade }: { raridade: Raro["raridade"] }) {
  const r = RARIDADES_DA_CASA[raridade];
  return (
    <View
      style={{
        alignSelf: "flex-start",
        height: 22,
        justifyContent: "center",
        paddingHorizontal: 9,
        borderRadius: 999,
        backgroundColor: r.cor,
      }}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={{ ...fonte.forte, fontSize: 13, lineHeight: 17, color: cor.branco }}
      >
        {r.nome}
      </Text>
    </View>
  );
}

/**
 * A FOLHA DE COMPRA (24/11/2026): tocar num item que ela ainda não tem abre
 * esta folha de vidro lilás sobre o quarto, com o item, o preço e a conta
 * (quanto fica, ou quanto falta). Comprar põe o item no quarto na hora. Antes
 * era um alerta que mandava à lojinha.
 *
 * 22/12/2026, com os raros: ela diz o que o item FAZ, deixa VER NO QUARTO antes
 * (a folha encolhe numa barra, e o item aparece lá, aceso e andando) e, sem
 * sementinhas para ele, oferece guardar como meta em vez de um botão apagado.
 * Só diz os dias que faltam quando o ritmo dela permite dizer (`fraseDoRitmo`).
 *
 * Com os pacotes à venda (`aoCompletar`), o que chama é completar agora; ver no
 * quarto e guardar como meta ficam na linha de baixo, do mesmo tamanho, e a
 * frase de que se ganha todo dia continua ali.
 */
export function FolhaDeCompra({
  nome,
  arte,
  raro,
  acao,
  verEm,
  aviso,
  preco,
  saldo,
  dela,
  ehMeta,
  provando,
  comprando,
  noite,
  aoComprar,
  aoProvar,
  aoVoltar,
  aoQuerer,
  aoCompletar,
  aoFechar,
  fundo,
}: {
  nome: string;
  arte: number;
  raro?: Raro;
  /** O botão: "Comprar e pôr no quarto", "Comprar e ligar" ou só "Comprar" (o que espera um móvel). */
  acao: string;
  /** "Ver no quarto", "Ver na cozinha": o cômodo do item. */
  verEm: string;
  /** O móvel que falta para o item aparecer ("Ele fica em cima da cômoda, …"). */
  aviso?: string | null;
  preco: number;
  saldo: number | null;
  dela: SementinhasDela | null;
  /** Já é a meta dela. */
  ehMeta: boolean;
  /** O item está no quarto, de prova. */
  provando: boolean;
  comprando: boolean;
  noite: boolean;
  aoComprar: () => void;
  /** Sem ele, não há como provar (o ar, o que pede um móvel que não está lá). */
  aoProvar?: () => void;
  aoVoltar: () => void;
  /** Põe ou tira a meta. Sem ele, não há meta (o ar do quarto). */
  aoQuerer?: () => void;
  /** Abre os pacotes de sementinhas com este item. Sem ele, não há venda. */
  aoCompletar?: () => void;
  aoFechar: () => void;
  fundo: number;
}) {
  const reduzido = useMovimentoReduzido();
  const sobe = useRef(new Animated.Value(reduzido ? 1 : 0)).current;
  useEffect(() => {
    if (reduzido) return;
    sobe.setValue(0);
    Animated.spring(sobe, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
  }, [sobe, reduzido, provando]);

  const conta = contaDaCompra(preco, saldo);
  const ritmo = conta.pode ? null : fraseDoRitmo(conta.faltam, dela);
  /* O botão de agir: comprar, quando dá; querer, quando ainda não. */
  const agir: { rotulo: string; acessivel: string; aoTocar?: () => void } = conta.pode
    ? {
        rotulo: comprando ? "Comprando…" : aoProvar || provando ? "Comprar" : acao,
        acessivel: `${comprando ? "Comprando" : acao}, ${preco} sementinhas`,
        aoTocar: comprando ? undefined : aoComprar,
      }
    : aoQuerer
      ? {
          rotulo: ehMeta ? "Tirar a meta" : "Quero este",
          acessivel: ehMeta ? `Tirar ${nome} da meta` : `Guardar ${nome} como a sua meta`,
          aoTocar: aoQuerer,
        }
      : { rotulo: "Comprar", acessivel: `Comprar, ${preco} sementinhas` };
  const completar = conta.pode ? undefined : aoCompletar;
  const estado = conta.pode
    ? conta.fica == null
      ? "É seu na hora."
      : `Você fica com ${emMilhares(conta.fica)}.`
    : `Faltam ${emMilhares(conta.faltam)} sementinhas.`;

  if (provando)
    return (
      <View style={StyleSheet.absoluteFill}>
        {/* Sem véu: ela está olhando o quarto. Tocar fora volta à folha. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar à compra"
          onPress={aoVoltar}
          style={StyleSheet.absoluteFill}
        />
        <Subindo sobe={sobe} fundo={fundo}>
          <VidroLilas raio={30} estilo={{ padding: espaco.md, gap: espaco.sm }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
              <Text
                numberOfLines={1}
                style={{ flex: 1, ...fonte.display, fontSize: 20, lineHeight: 25, color: TINTA }}
              >
                {nome}
              </Text>
              <Preco preco={preco} />
            </View>
            <View style={{ flexDirection: "row", gap: espaco.sm }}>
              {completar ? (
                <>
                  <BotaoClaro rotulo="Voltar" aoTocar={aoVoltar} />
                  <BotaoCheio
                    rotulo="Completar"
                    acessivel={`Completar as sementinhas para ${nome}`}
                    aoTocar={completar}
                  />
                </>
              ) : !conta.pode && ehMeta ? (
                <BotaoCheio rotulo="Voltar" acessivel="Voltar" aoTocar={aoVoltar} />
              ) : (
                <>
                  <BotaoClaro rotulo="Voltar" aoTocar={aoVoltar} />
                  <BotaoCheio {...agir} />
                </>
              )}
            </View>
          </VidroLilas>
        </Subindo>
      </View>
    );

  const r = raro ? RARIDADES_DA_CASA[raro.raridade] : null;
  const lado = raro ? 124 : 92;
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar a compra"
        onPress={aoFechar}
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: noite ? "rgba(10,6,30,0.45)" : "rgba(40,24,90,0.28)" },
        ]}
      />
      <Subindo sobe={sobe} fundo={fundo}>
        <VidroLilas raio={32} estilo={{ padding: espaco.md, gap: espaco.md }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.md }}>
            <LinearGradient
              colors={r ? [...r.fundo] : ["#ffffff", "#efe6ff"]}
              style={{
                width: lado,
                height: lado,
                borderRadius: 28,
                ...curva,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1.5,
                borderColor: r?.borda ?? "rgba(255,255,255,0.95)",
                boxShadow: "0px 8px 18px -8px rgba(76,29,149,0.45)",
              }}
            >
              <Image
                source={arte}
                style={{ width: lado - 18, height: lado - 18 }}
                contentFit="contain"
                accessible={false}
              />
            </LinearGradient>
            <View style={{ flex: 1, gap: 4 }}>
              {raro ? <EtiquetaDaRaridade raridade={raro.raridade} /> : null}
              <Text
                style={{
                  ...fonte.display,
                  fontSize: 22,
                  lineHeight: 26,
                  color: TINTA,
                  /* Sem etiqueta em cima, o nome divide a linha com o X. */
                  paddingRight: raro ? 0 : ALVO_MINIMO - espaco.sm,
                }}
              >
                {nome}
              </Text>
              <Preco preco={preco} />
              <Text style={{ ...fonte.media, fontSize: 15, lineHeight: 19, color: TINTA }}>
                {estado}
              </Text>
            </View>
          </View>
          {raro ? (
            <Text style={{ ...fonte.media, fontSize: 17, lineHeight: 23, color: TINTA }}>
              {raro.faz}
            </Text>
          ) : null}
          {aviso ? (
            <Text style={{ ...fonte.normal, fontSize: 15, lineHeight: 20, color: TINTA }}>
              {aviso}
            </Text>
          ) : null}
          {!conta.pode ? (
            <Text style={{ ...fonte.normal, fontSize: 15, lineHeight: 20, color: TINTA }}>
              {ritmo ? `${ritmo} ` : ""}Você ganha sementinhas nas aulas e nas atividades do dia.
            </Text>
          ) : null}
          {completar ? (
            <View style={{ flexDirection: "row" }}>
              <BotaoCheio
                rotulo="Completar agora"
                acessivel={`Completar as sementinhas para ${nome}`}
                aoTocar={completar}
              />
            </View>
          ) : null}
          <View style={{ flexDirection: "row", gap: espaco.sm }}>
            {completar ? (
              <>
                {aoProvar ? <BotaoClaro rotulo={verEm} aoTocar={aoProvar} /> : null}
                {agir.aoTocar ? <BotaoClaro {...agir} aoTocar={agir.aoTocar} /> : null}
              </>
            ) : !conta.pode && ehMeta && aoProvar && agir.aoTocar ? (
              /* Já é a meta: tirá-la nunca é o botão que chama. */
              <>
                <BotaoClaro {...agir} aoTocar={agir.aoTocar} />
                <BotaoCheio rotulo={verEm} acessivel={`${verEm}: ${nome}`} aoTocar={aoProvar} />
              </>
            ) : (
              <>
                {aoProvar ? <BotaoClaro rotulo={verEm} aoTocar={aoProvar} /> : null}
                <BotaoCheio {...agir} />
              </>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Agora não"
            disabled={comprando}
            hitSlop={6}
            onPress={() => {
              toque();
              aoFechar();
            }}
            style={({ pressed }) => ({
              position: "absolute",
              top: 6,
              right: 6,
              width: ALVO_MINIMO,
              height: ALVO_MINIMO,
              alignItems: "center",
              justifyContent: "center",
              opacity: comprando ? 0.4 : pressed ? 0.6 : 1,
            })}
          >
            <X size={20} color={TINTA} strokeWidth={2.4} />
          </Pressable>
        </VidroLilas>
      </Subindo>
    </View>
  );
}

function Subindo({
  sobe,
  fundo,
  children,
}: {
  sobe: Animated.Value;
  fundo: number;
  children: ReactNode;
}) {
  return (
    <Animated.View
      accessibilityViewIsModal
      style={{
        position: "absolute",
        left: espaco.sm,
        right: espaco.sm,
        bottom: fundo + espaco.sm,
        opacity: sobe,
        transform: [{ translateY: sobe.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function Preco({ preco }: { preco: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`${preco} sementinhas`}
      style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
    >
      <IconeSementinha cor={corCaminho.sementinhas} tamanho={22} />
      <Text style={{ ...fonte.titulo, fontSize: 20, color: TINTA, fontVariant: ["tabular-nums"] }}>
        {emMilhares(preco)}
      </Text>
    </View>
  );
}

function BotaoClaro({
  rotulo,
  acessivel,
  aoTocar,
}: {
  rotulo: string;
  acessivel?: string;
  aoTocar: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={acessivel ?? rotulo}
      onPress={() => {
        toque();
        aoTocar();
      }}
      style={({ pressed }) => ({ flex: 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}
    >
      <View
        style={{
          minHeight: ALVO_MINIMO + 8,
          paddingHorizontal: espaco.sm,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 999,
          ...curva,
          backgroundColor: "rgba(255,255,255,0.82)",
        }}
      >
        <Text style={{ ...fonte.forte, fontSize: 17, color: cor.primaria }}>{rotulo}</Text>
      </View>
    </Pressable>
  );
}

function BotaoCheio({
  rotulo,
  acessivel,
  aoTocar,
}: {
  rotulo: string;
  acessivel: string;
  aoTocar?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={acessivel}
      accessibilityState={{ disabled: !aoTocar }}
      disabled={!aoTocar}
      onPress={() => {
        toque(false);
        aoTocar?.();
      }}
      style={({ pressed }) => ({
        flex: 1,
        opacity: aoTocar ? 1 : 0.5,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <View
        style={{
          minHeight: ALVO_MINIMO + 8,
          paddingHorizontal: espaco.sm,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 999,
          ...curva,
          backgroundColor: cor.primaria,
        }}
      >
        <Text style={{ ...fonte.forte, fontSize: 17, color: cor.branco }}>{rotulo}</Text>
      </View>
    </Pressable>
  );
}
