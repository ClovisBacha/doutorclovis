import { router, useFocusEffect } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useCallback, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Tocavel } from "~/componentes/base";
import {
  cobrarOBonusDoDia,
  depoisDaTransicao,
  lerAmigas,
  lerPedidos,
  mudancasNasAmigas,
} from "~/componentes/amigas/economia";
import { IconeSementinha } from "~/componentes/caminho/pecas";
import { rota } from "~/componentes/jornada/bancada";
import { FichaDoAtalho } from "~/componentes/jornada/atalhos";
import { mudarSelos, seloDasAmigas } from "~/lib/selos";
import { clarear } from "~/lib/cor";
import { cor, fonte } from "~/tema";

/** Releitura no foco: no máximo uma por minuto (cada volta de uma atividade é um foco). */
const RELER_DEPOIS_DE_MS = 60_000;

/**
 * AS AMIGAS NO BEBÊ. Até 16/12/2026 era uma linha fixa ("Suas amigas", os
 * rostos e a dupla); saiu porque as Amigas moram na trilha, com o botão e o
 * selo lá, e a aba do Bebê é do bebê e do cuidado do dia. Ficou o trabalho que
 * ela fazia, sem desenhar nada:
 * - o selo dos pedidos na aba da Trilha (`mudarSelos`);
 * - o bônus da dupla (+10 sementinhas quando AS DUAS fecharam o dia), cobrado
 *   uma vez por dia, venha daqui ou da página das Amigas
 *   (`cobrarOBonusDoDia`). Quando ele ENTRA, aparece uma linha dizendo: ganho
 *   que ninguém vê é ganho que não existiu. (No pós-parto a dupla não acende.)
 *
 * As leituras esperam a transição (a volta de uma atividade anima primeiro) e
 * só se repetem depois de um minuto, ou quando algo mudou nas amigas. Leitura
 * que falhou não desenha nada: a página das Amigas diz "não consegui ler" no
 * lugar certo.
 */
export function AmigasNoHoje({ pos }: { pos: boolean }) {
  const [ganho, setGanho] = useState(0);
  const lidoEm = useRef(0);
  const versaoLida = useRef(-1);

  useFocusEffect(
    useCallback(() => {
      const recente = Date.now() - lidoEm.current < RELER_DEPOIS_DE_MS;
      if (recente && versaoLida.current === mudancasNasAmigas()) return;
      let vivo = true;
      const tarefa = depoisDaTransicao(() => {
        const versao = mudancasNasAmigas();
        void Promise.all([lerAmigas(), lerPedidos()]).then(([l, p]) => {
          if (!vivo || !l) return;
          lidoEm.current = Date.now();
          versaoLida.current = versao;
          mudarSelos({ amigas: l.careMode ? 0 : seloDasAmigas(p.length, l.dupla, pos) });
          if (!pos && !l.careMode && l.dupla?.estado === "ativa") {
            void cobrarOBonusDoDia().then((g) => {
              if (vivo && g > 0) setGanho((x) => x + g);
            });
          }
        });
      });
      return () => {
        vivo = false;
        tarefa.cancel();
      };
    }, [pos]),
  );

  if (ganho <= 0) return null;
  return (
    <Tocavel
      rotulo={`Você ganhou ${ganho} sementinhas da dupla. Abrir as Amigas`}
      aoTocar={() => router.push(rota("/amigas") as never)}
      estilo={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        minHeight: 64,
        paddingVertical: 10,
        paddingLeft: 12,
        paddingRight: 14,
      }}
    >
      <FichaDoAtalho fundo={clarear(cor.sementinha, 0.84)}>
        <IconeSementinha cor={cor.sementinha} tamanho={24} />
      </FichaDoAtalho>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ ...fonte.forte, fontSize: 16, lineHeight: 21, color: cor.texto }}>
          +{ganho} sementinhas da dupla
        </Text>
        <Text
          style={{
            marginTop: 1,
            ...fonte.media,
            fontSize: 14,
            lineHeight: 19,
            color: cor.textoApagado,
          }}
        >
          Vocês duas cuidaram do dia
        </Text>
      </View>
      <ChevronRight size={18} color={cor.chevron} strokeWidth={2.4} />
    </Tocavel>
  );
}
