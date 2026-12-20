import { router } from "expo-router";
import Lock from "lucide-react-native/icons/lock";
import { View } from "react-native";
import { rota } from "~/componentes/jornada/bancada";
import { rotaDaOferta, type Recurso } from "~/lib/assinatura/plano";
import { canto, cor } from "~/tema";

/**
 * O CADEADO do que é do Plus, dentro de uma atividade que abre para todas
 * (20/12/2026): pequeno, no fim da linha, sem apagar o que ela está vendo. O
 * toque leva à tela do plano, já aberta nesta atividade (`irParaAOferta`).
 * Quem tem o Plus, quem está no Modo Cuidado e o app com a venda desligada
 * nunca o veem (`useAcessoCompleto`).
 */
export function Cadeado({ escuro }: { escuro?: boolean }) {
  return (
    <View
      accessible={false}
      style={{
        width: 28,
        height: 28,
        borderRadius: canto.pilula,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: escuro ? "rgba(255,255,255,0.14)" : "rgba(88,66,172,0.12)",
      }}
    >
      <Lock size={14} color={escuro ? cor.branco : "#5842ac"} strokeWidth={2.6} />
    </View>
  );
}

export function irParaAOferta(recurso: Recurso) {
  router.push(rota(rotaDaOferta(recurso)) as never);
}
