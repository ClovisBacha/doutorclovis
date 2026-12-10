import { router } from "expo-router";
import Users from "lucide-react-native/icons/users";
import { Text, View } from "react-native";
import { BotaoDeVidro } from "~/componentes/cabecalho";
import { rota } from "~/componentes/jornada/bancada";
import { comAlfa } from "~/lib/cor";
import { rotuloDaAba, textoDoSelo, useSelos } from "~/lib/selos";
import { cor, fonte } from "~/tema";

/** Abre as Amigas: uma página empilhada sobre a trilha (fora da barra). */
export const abrirAsAmigas = () => router.push(rota("/amigas") as never);

/**
 * O BOTÃO DAS AMIGAS, no alto da trilha, ao lado da foto dela (09/12/2026, o
 * dono: "a aba de amigas fica um pouco inutilizada [...] a gente vai tentar
 * integrar ela dentro da aba do jogo"). As Amigas deixaram de ser aba e
 * moram na trilha: este botão e o número delas no placar abrem a página. O
 * selo é o mesmo da barra (os pedidos e o convite da dupla): aqui e na aba
 * da Trilha, e não no placar (ali era o terceiro selo da mesma coisa). Existe na gestação e no pós-parto (o 4º trimestre não tem o
 * placar).
 */
export function BotaoDasAmigas({ escuro }: { escuro: boolean }) {
  const n = useSelos().amigas;
  const selo = textoDoSelo(n);
  return (
    <View>
      <BotaoDeVidro
        rotulo={rotuloDaAba("Amigas", n)}
        tom={escuro ? "escuro" : "claro"}
        aoTocar={abrirAsAmigas}
      >
        <Users size={22} strokeWidth={2.3} color={escuro ? comAlfa(cor.branco, 0.92) : cor.texto} />
      </BotaoDeVidro>
      {selo ? <SeloDasAmigas texto={selo} /> : null}
    </View>
  );
}

/** O número vermelho em cima do botão (o mesmo desenho do selo da barra). */
function SeloDasAmigas({ texto }: { texto: string }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: -5,
        right: -5,
        minWidth: 22,
        height: 22,
        borderRadius: 11,
        paddingHorizontal: 5,
        backgroundColor: cor.urgente,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: cor.cartao,
      }}
    >
      <Text style={{ ...fonte.titulo, fontSize: 13, lineHeight: 16, color: cor.branco }}>
        {texto}
      </Text>
    </View>
  );
}
