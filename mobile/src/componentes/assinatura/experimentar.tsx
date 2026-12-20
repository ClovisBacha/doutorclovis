import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { Modal, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Cena, cenaEscura, type DadosDaCena } from "~/componentes/assinatura/cenas";
import { FecharDeVidro } from "~/componentes/assinatura/fechar";
import { Botao } from "~/componentes/base";
import { corNoite } from "~/componentes/jornada/cores";
import type { CenaDaVitrine } from "~/lib/assinatura/vitrine";
import { cor, escala, espaco, fonte, luz, margem } from "~/tema";

/**
 * A AMOSTRA EM TELA CHEIA: a mesma cena do carrossel, agora na mão dela. Uma
 * respiração com a vibração no ritmo, cinco segundos de um som, um movimento,
 * quatro linhas da carta. Nada disso conta no dia nem acende a chama: é para
 * sentir como é, e voltar.
 */
export function Experimentar({
  cena,
  dados,
  aoFechar,
}: {
  cena: CenaDaVitrine | null;
  dados: DadosDaCena;
  aoFechar: () => void;
}) {
  const fora = useSafeAreaInsets();
  const { width: L } = useWindowDimensions();
  const escura = cena ? cenaEscura(cena.id) : true;
  /* O pé fecha na cor do fundo da própria cena. */
  const pe = escura ? corNoite.historia : luz.base;
  const tinta = escura ? corNoite.texto : cor.texto;
  const apoio = escura ? corNoite.textoCorpo : cor.textoApagado;
  return (
    <Modal visible={cena != null} animationType="slide" onRequestClose={aoFechar}>
      {cena ? (
        <View style={{ flex: 1, backgroundColor: pe }}>
          <StatusBar style={escura ? "light" : "dark"} animated />
          <View style={{ flex: 1 }}>
            <Cena
              id={cena.id}
              modo="provar"
              viva
              dados={dados}
              largura={L}
              topo={fora.top + 44 + espaco.xl}
              pe={espaco.lg}
            />
          </View>
          <View>
            <LinearGradient
              pointerEvents="none"
              colors={[`${pe}00`, pe]}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: -espaco.xl,
                height: espaco.xl,
              }}
            />
            <View
              style={{
                alignSelf: "center",
                width: "100%",
                maxWidth: 480 + margem.foco * 2,
                paddingHorizontal: margem.foco,
                paddingTop: espaco.sm,
                paddingBottom: Math.max(fora.bottom, espaco.lg),
                gap: espaco.md,
              }}
            >
              <View style={{ alignItems: "center", gap: 2 }}>
                <Text
                  accessibilityRole="header"
                  style={{ ...fonte.forte, ...escala.manchete, color: tinta, textAlign: "center" }}
                >
                  {cena.convite}
                </Text>
                <Text
                  style={{ ...fonte.normal, ...escala.legenda, color: apoio, textAlign: "center" }}
                >
                  {cena.etiqueta}
                </Text>
              </View>
              <Botao rotulo="Voltar aos planos" tamanho="grande" aoTocar={aoFechar} />
            </View>
          </View>
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              top: fora.top + espaco.sm,
              left: margem.foco,
              right: margem.foco,
            }}
          >
            <FecharDeVidro aoTocar={aoFechar} />
          </View>
        </View>
      ) : null}
    </Modal>
  );
}
