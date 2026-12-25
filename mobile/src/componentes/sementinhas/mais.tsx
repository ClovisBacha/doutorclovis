import { router } from "expo-router";
import Plus from "lucide-react-native/icons/plus";
import { Pressable, View } from "react-native";
import { toque } from "~/componentes/base";
import { portasAbertas } from "~/lib/sementinhas/bancada";
import { useSessao } from "~/lib/sessao";
import { ALVO_MINIMO, cor } from "~/tema";

/**
 * O "+" DAS SEMENTINHAS (24/12/2026, o dono: "deve estar muito claro onde você
 * deve comprar as sementinhas [...] onde tiver o número [...] um sinalzinho ali de
 * mais"). Um só, igual em todo lugar que mostra o SALDO: a Casa, o placar da trilha
 * e as Recompensas. O toque é só dele: o resto da pílula continua levando aonde já
 * levava (a meta, as conquistas, o "Ganhe mais").
 *
 * ⚠️ Nunca no fim de um exercício (ali ela acabou de cuidar de si), nunca no Modo
 * Cuidado, e nada com a venda desligada (`SEMENTINHAS_A_VENDA`).
 */

/** A página dos pacotes, com o item que ela quer completar no palco. */
export const irAsSementinhas = (item?: string) =>
  router.push({ pathname: "/sementinhas", params: item ? { item } : {} });

/** Há venda para ela agora? */
export function useVendaDeSementinhas(): boolean {
  const { cuidado } = useSessao();
  return portasAbertas() && !cuidado;
}

/** O disco, sem toque: para a pílula que já é toda ela um botão. */
export function DiscoDoMais({ lado = 26 }: { lado?: number }) {
  return (
    <View
      style={{
        width: lado,
        height: lado,
        borderRadius: lado / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: cor.primaria,
      }}
    >
      <Plus size={Math.round(lado * 0.65)} color={cor.branco} strokeWidth={3} />
    </View>
  );
}

export function MaisSementinhas({ item, lado = 26 }: { item?: string; lado?: number }) {
  const aVenda = useVendaDeSementinhas();
  if (!aVenda) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Comprar sementinhas"
      hitSlop={{ right: ALVO_MINIMO - lado - 8 }}
      onPress={() => {
        toque();
        irAsSementinhas(item);
      }}
      style={({ pressed }) => ({
        minHeight: ALVO_MINIMO,
        width: lado + 8,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ scale: pressed ? 0.9 : 1 }],
      })}
    >
      <DiscoDoMais lado={lado} />
    </Pressable>
  );
}
