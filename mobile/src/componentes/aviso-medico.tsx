import { router } from "expo-router";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import { Pressable, Text, View } from "react-native";
import { AVISO_MEDICO } from "~/lib/aviso-medico";
import { ALVO_MINIMO, cor, escala, espaco, fonte } from "~/tema";

/**
 * O aviso médico, nas duas medidas: a NOTA do pé do Perfil (o título e o texto
 * completo, centrados, sem cartão: é aviso, e não um item da lista) e a LINHA
 * miúda no pé das telas de conteúdo (Bebê, Aula). O texto é o de
 * `~/lib/aviso-medico`, e não muda aqui.
 *
 * `fontes` (02/12/2026, a diretriz 1.4.1): a linha leva às fontes, onde ler
 * mais sobre o que a tela conta (`/fontes`).
 */
export function AvisoMedico({
  curto = false,
  fontes = false,
  tinta = cor.textoApagado,
}: {
  curto?: boolean;
  fontes?: boolean;
  /** A cor da linha curta, para quem a escreve direto sobre o céu (a aula). */
  tinta?: string;
}) {
  if (curto) {
    const linha = (
      <Text
        style={{
          ...fonte.normal,
          ...escala.nota,
          color: tinta,
          textAlign: "center",
          paddingHorizontal: espaco.sm,
        }}
      >
        {AVISO_MEDICO.curto}
      </Text>
    );
    if (!fontes) return linha;
    return (
      <View style={{ alignItems: "center" }}>
        {linha}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Fontes do conteúdo"
          accessibilityHint="Onde ler mais sobre a gestação"
          hitSlop={8}
          onPress={() => router.push("/fontes")}
          style={{ minHeight: ALVO_MINIMO, justifyContent: "center", paddingHorizontal: espaco.md }}
        >
          <Text
            style={{
              ...fonte.forte,
              ...escala.nota,
              color: tinta,
              textDecorationLine: "underline",
            }}
          >
            Fontes do conteúdo
          </Text>
        </Pressable>
      </View>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={`${AVISO_MEDICO.titulo}. ${AVISO_MEDICO.completo}`}
      style={{ alignItems: "center", gap: espaco.xs, paddingHorizontal: espaco.lg }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <ShieldCheck size={15} strokeWidth={2.2} color={cor.textoApagado} />
        <Text style={{ ...fonte.forte, ...escala.nota, color: cor.textoApagado }}>
          {AVISO_MEDICO.titulo}
        </Text>
      </View>
      <Text
        style={{ ...fonte.normal, ...escala.nota, color: cor.textoApagado, textAlign: "center" }}
      >
        {AVISO_MEDICO.completo}
      </Text>
    </View>
  );
}
