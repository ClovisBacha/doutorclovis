import X from "lucide-react-native/icons/x";
import { Pressable } from "react-native";
import { toque } from "~/componentes/base";
import { Vidro } from "~/componentes/vidro";
import { ALVO_MINIMO, cor } from "~/tema";

/**
 * O FECHAR: um botão de vidro solto no alto (Liquid Glass, a camada que
 * flutua), com o X — a tela sobe de baixo, e fecha como as folhas do iPhone.
 */
export function FecharDeVidro({ aoTocar }: { aoTocar: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Fechar"
      hitSlop={8}
      onPress={() => {
        toque();
        aoTocar();
      }}
      style={{ alignSelf: "flex-start" }}
    >
      <Vidro
        interativo
        estilo={{
          width: ALVO_MINIMO,
          height: ALVO_MINIMO,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <X size={22} color={cor.texto} strokeWidth={2.4} />
      </Vidro>
    </Pressable>
  );
}
