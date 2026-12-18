import { trimesterForWeek } from "@/lib/gestacao";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import CalendarCheck from "lucide-react-native/icons/calendar-check";
import CalendarHeart from "lucide-react-native/icons/calendar-heart";
import HeartHandshake from "lucide-react-native/icons/heart-handshake";
import Ruler from "lucide-react-native/icons/ruler";
import Weight from "lucide-react-native/icons/weight";
import { memo, type ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Sobrelinha, TituloDaSecao } from "~/componentes/base";
import { frutaDaSemana } from "~/componentes/figuras";
import { FichaDoAtalho, GrupoDeAtalhos, LinhaDoAtalho } from "~/componentes/jornada/atalhos";
import { RAIO_DENTRO_DO_PAINEL } from "~/componentes/painel";
import { bebeDaSemana, retaFinalNoApp, rotuloDoTamanho } from "~/lib/bebe-da-semana";
import { clarear, comAlfa } from "~/lib/cor";
import { ferramentasDaGestacao, NOME_DOS_MOVIMENTOS } from "~/lib/ferramentas";
import { dataCurta, dataProvavel } from "~/lib/inicio";
import { semGeneroDoBebe } from "~/lib/nutricao/frase-do-topo";
import { canto, cor, curva, escala, fonte, fonteDoNumero, luz, sombra, vidro } from "~/tema";

/**
 * O BEBÊ NESTA SEMANA — o acompanhamento, na tela do bebê (a aba do meio, que
 * abre o app; decisão do dono, 13/11/2026: "o bebê é o centro [...] esse
 * acompanhamento que é a alma do aplicativo").
 *
 * O céu do topo diz o nome, a semana e quantos dias faltam; aqui ficam os
 * dados: o tamanho, o peso, a fruta e a frase da semana, a data provável, a
 * reta final, o semana a semana e os movimentos. Nada se repete entre os dois
 * (18/11/2026, a vistoria).
 *
 * O desenho é um MOSAICO (16/11/2026): a fruta numa faixa larga, o tamanho e o
 * peso lado a lado, a data provável numa linha. O anel "61% da gestação" saiu
 * em 16/12/2026: o céu já conta o tempo duas vezes (a semana e "faltam N
 * dias"), e o único anel da tela é o do cuidado de hoje. O semana a semana
 * (`app/bebe.tsx`) usa este mesmo painel para a semana que a régua mostra.
 *
 * 19/11/2026 (o app é de bem-estar materno, e a Bolha é a guia): aqui ficam
 * só os DADOS da semana, sem ilustração do bebê; quem conversa é a Bolha, no
 * painel de cima (`ConversaComABolha`). A voz é a de quem acompanha, nunca a
 * de quem mede: as mexidinhas se contam quando ela quiser (a mesma frase da
 * tela dos movimentos), e a reta final é carinho, sem prazo
 * (`retaFinalNoApp`).
 */
export const BebeNestaSemana = memo(function BebeNestaSemana({
  semana,
  totalDias,
  nomeDoBebe,
  titulo = "Nesta semana",
  mostrarDataProvavel = true,
  portas = true,
}: {
  semana: number;
  /** O dia da gestação HOJE (a data provável sai dele). */
  totalDias: number | null;
  nomeDoBebe: string | null;
  /** O título do painel (sem título no semana a semana, que tem o céu em cima). */
  titulo?: string | null;
  /** A data provável é de hoje: o semana a semana a esconde nas outras semanas. */
  mostrarDataProvavel?: boolean;
  /** As portas para o semana a semana e os movimentos (o semana a semana não abre a si mesmo). */
  portas?: boolean;
}) {
  const bebe = bebeDaSemana(semana);
  /* A reta final é da semana DELA: quem arrasta a régua até a 40 estando na
     20 não lê "Você chegou às 40 semanas". */
  const reta = mostrarDataProvavel ? retaFinalNoApp(semana) : null;
  const { movimentos } = ferramentasDaGestacao({ semanas: semana, cuidado: false, nasceu: false });
  const comData = mostrarDataProvavel && totalDias != null;
  const dpp = totalDias != null ? dataCurta(dataProvavel(totalDias)) : null;
  /* Nas semanas 4–7 o peso é "—": um travessão de 28 pt parece dado quebrado. */
  const temPeso = bebe.weight.trim() !== "—";

  const tamanho =
    bebe.size === "—" ? null : (
      <Medida
        titulo={rotuloDoTamanho(semana)}
        valor={bebe.size}
        icone={<Ruler size={16} color={cor.agenda} strokeWidth={2.3} />}
        ficha={cor.agendaFundo}
      />
    );
  const peso = temPeso ? (
    <Medida
      titulo="Peso"
      valor={bebe.weight}
      icone={<Weight size={16} color={cor.contracoes} strokeWidth={2.3} />}
      ficha={cor.contracoesFundo}
    />
  ) : null;

  return (
    <View style={{ gap: 10 }}>
      {titulo ? (
        <TituloDaSecao
          direita={
            <View
              style={{
                borderRadius: canto.pilula,
                backgroundColor: cor.destaque,
                paddingHorizontal: 11,
                paddingVertical: 5,
              }}
            >
              <Text style={{ ...fonte.forte, ...escala.nota, color: cor.textoDestaque }}>
                {trimesterForWeek(semana)}º trimestre
              </Text>
            </View>
          }
        >
          {titulo}
        </TituloDaSecao>
      ) : null}

      {/* A fruta e a frase da semana, numa faixa larga com a luz do amanhecer. */}
      <LinearGradient
        colors={[clarear(luz.pessego, 0.55), clarear(luz.rose, 0.55), clarear(luz.lilas, 0.55)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          borderRadius: RAIO_DENTRO_DO_PAINEL,
          ...curva,
          padding: 16,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: vidro.borda,
          ...sombra,
        }}
      >
        <FichaDaFruta semana={semana} />
        <View style={{ flex: 1 }}>
          {bebe.fruit ? (
            <>
              <Text style={{ ...fonte.media, ...escala.nota, color: cor.textoApagado }}>
                Do tamanho de
              </Text>
              <Text style={{ ...fonte.forte, ...escala.titulo3, color: cor.texto }}>
                {bebe.fruit}
              </Text>
            </>
          ) : null}
          <Text style={{ marginTop: 3, ...fonte.normal, ...escala.legenda, color: cor.textoCorpo }}>
            {semGeneroDoBebe(bebe.desc)}
          </Text>
        </View>
      </LinearGradient>

      {tamanho || peso ? (
        <View style={{ flexDirection: "row", gap: 10 }}>
          {tamanho}
          {peso}
        </View>
      ) : null}

      {comData && dpp ? (
        <Ladrilho
          estilo={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 56 }}
          rotulo={`Data provável: ${dpp}`}
        >
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: canto.icone,
              ...curva,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: cor.destaque,
            }}
          >
            <CalendarCheck size={16} color={cor.primaria} strokeWidth={2.3} />
          </View>
          <Text style={{ flex: 1, ...fonte.media, ...escala.legenda, color: cor.textoApagado }}>
            Data provável
          </Text>
          <Text style={{ ...fonte.forte, ...escala.chamada, color: cor.texto }}>{dpp}</Text>
        </Ladrilho>
      ) : null}

      {reta ? (
        <Ladrilho estilo={{ gap: 2 }}>
          <Sobrelinha tinta={cor.primariaEscura}>Reta final</Sobrelinha>
          <Text style={{ marginTop: 2, ...fonte.forte, ...escala.chamada, color: cor.texto }}>
            {reta.titulo}
          </Text>
          <Text style={{ ...fonte.normal, ...escala.legenda, color: cor.textoCorpo }}>
            {reta.corpo}
          </Text>
        </Ladrilho>
      ) : null}

      {portas ? (
        <GrupoDeAtalhos recuo={14 + 32 + 12}>
          <LinhaDoAtalho
            altura={52}
            ficha={
              <FichaDoAtalho lado={32} fundo={cor.agendaFundo}>
                <CalendarHeart size={17} color={cor.agenda} strokeWidth={2.2} />
              </FichaDoAtalho>
            }
            titulo="Semana a semana"
            rotulo={`Ver ${nomeDoBebe ?? "o bebê"} semana a semana`}
            aoTocar={() => router.push("/bebe")}
          />
          {movimentos ? (
            <LinhaDoAtalho
              altura={52}
              ficha={
                <FichaDoAtalho lado={32} fundo={cor.destaque}>
                  <HeartHandshake size={17} color={cor.primaria} strokeWidth={2.2} />
                </FichaDoAtalho>
              }
              titulo={NOME_DOS_MOVIMENTOS}
              rotulo={`${NOME_DOS_MOVIMENTOS}: conte as mexidinhas quando quiser`}
              aoTocar={() => router.push("/saude/chutes")}
            />
          ) : null}
        </GrupoDeAtalhos>
      ) : null}
    </View>
  );
});

/** A fruta da semana (`figuras.ts`), solta sobre a ficha clara. */
function FichaDaFruta({ semana }: { semana: number }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 72,
        height: 72,
        borderRadius: canto.dentro,
        ...curva,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: luz.cartao,
        boxShadow: `0px 8px 18px -8px ${comAlfa(cor.texto, 0.25)}`,
      }}
    >
      <Image
        source={frutaDaSemana(semana)}
        contentFit="contain"
        style={{ width: 56, height: 56 }}
      />
    </View>
  );
}

/** Uma peça do mosaico: branca, com o fio de luz e a sombra em camadas. */
function Ladrilho({
  children,
  estilo,
  rotulo,
}: {
  children: ReactNode;
  estilo?: StyleProp<ViewStyle>;
  rotulo?: string;
}) {
  return (
    <View
      accessible={!!rotulo}
      accessibilityLabel={rotulo}
      style={[
        {
          borderRadius: RAIO_DENTRO_DO_PAINEL,
          ...curva,
          padding: 14,
          backgroundColor: luz.cartao,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: vidro.borda,
          ...sombra,
        },
        estilo,
      ]}
    >
      {children}
    </View>
  );
}

function Medida({
  titulo,
  valor,
  icone,
  ficha,
}: {
  titulo: string;
  valor: string;
  icone: ReactNode;
  ficha: string;
}) {
  return (
    <Ladrilho
      estilo={{ flex: 1, justifyContent: "space-between", gap: 10 }}
      rotulo={`${titulo}: ${valor}`}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: canto.icone,
            ...curva,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: ficha,
          }}
        >
          {icone}
        </View>
        <Text style={{ ...fonte.media, ...escala.legenda, color: cor.textoApagado }}>{titulo}</Text>
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          ...fonteDoNumero,
          fontSize: 28,
          lineHeight: 32,
          letterSpacing: -0.6,
          color: cor.texto,
        }}
      >
        {valor}
      </Text>
    </Ladrilho>
  );
}
