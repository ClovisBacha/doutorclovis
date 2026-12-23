import BookOpen from "lucide-react-native/icons/book-open";
import { Text, View } from "react-native";
import { LinhaDeAjuste, SecaoDeAjustes } from "~/componentes/ajustes";
import { TelaDaPilha } from "~/componentes/cabecalho";
import { BolhaComBalao } from "~/componentes/jornada/atividade";
import { FONTES_DO_CONTEUDO } from "~/lib/fontes";
import { abrir } from "~/lib/links";
import { cor, escala, espaco, fonte } from "~/tema";

/**
 * /fontes — onde ler mais sobre o que as aulas e a semana a semana contam
 * (a diretriz 1.4.1 da App Store, 02/12/2026). Abre do pé da aula, da tela do
 * bebê e do Perfil. O texto mora em `lib/fontes.ts`.
 */
export default function Fontes() {
  const f = FONTES_DO_CONTEUDO;
  return (
    <TelaDaPilha titulo={f.titulo} grande fechar>
      <BolhaComBalao lado humor="estudiosa" tamanho={76} fala={f.abertura} />
      <SecaoDeAjustes titulo="Para ler mais">
        {f.fontes.map((x) => (
          <LinhaDeAjuste
            key={x.url}
            Icone={BookOpen}
            tinta={cor.agenda}
            titulo={x.nome}
            sub={x.quem}
            dica="Abre no navegador"
            aoTocar={() => abrir(x.url)}
          />
        ))}
      </SecaoDeAjustes>
      <View style={{ paddingHorizontal: espaco.sm }}>
        <Text
          style={{ ...fonte.normal, ...escala.nota, color: cor.textoApagado, textAlign: "center" }}
        >
          {f.pe}
        </Text>
      </View>
    </TelaDaPilha>
  );
}
