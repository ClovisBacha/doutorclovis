import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { ARTE, ARTE_ACESA } from "~/componentes/quartinho/artes";
import { Entrada } from "~/componentes/movimento";
import { lerALojaPorFase, lerASementeira } from "~/componentes/recompensas/economia-do-cantinho";
import { parametroDaBancada } from "~/lib/bancada";
import { useLoja } from "~/lib/jornada/loja";
import type { ItemPorFase } from "~/lib/jornada/loja-por-fase";
import {
  CHAVE_DO_QUARTINHO,
  lerQuartinho,
  metaDela,
  type IdDoItem,
  type ItemDoQuarto,
} from "~/lib/quartinho/quarto";
import { andamentoDaMeta, fraseDaMeta } from "~/lib/quartinho/raros";
import { cor, curva, escala, espaco, fonte } from "~/tema";

/**
 * A META (22/12/2026): o item que ela escolheu juntar para ter ("Quero este", na
 * folha de compra). Aparece em dois lugares, e só neles: no saldo da Casa (o
 * anel em volta do item) e no fim de cada exercício, depois que as sementinhas
 * caíram. É dela: ela põe, troca e tira. Nunca vira cobrança (não há prazo, nem
 * "você não veio"), e não existe no Modo Cuidado.
 */

const LADO_DA_LINHA = 48;

/** O item com o anel do quanto já foi. */
export function AnelDaMeta({
  item,
  preco,
  saldo,
  lado = 34,
}: {
  item: IdDoItem;
  preco: number;
  saldo: number;
  lado?: number;
}) {
  const { parte, jaDa } = andamentoDaMeta(preco, saldo);
  const traco = lado < 40 ? 3 : 4;
  const r = (lado - traco) / 2;
  const volta = 2 * Math.PI * r;
  return (
    <View style={{ width: lado, height: lado, alignItems: "center", justifyContent: "center" }}>
      <Svg
        width={lado}
        height={lado}
        style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={lado / 2}
          cy={lado / 2}
          r={r}
          fill="rgba(255,255,255,0.75)"
          stroke="rgba(109,63,209,0.2)"
          strokeWidth={traco}
        />
        <Circle
          cx={lado / 2}
          cy={lado / 2}
          r={r}
          fill="none"
          stroke={jaDa ? cor.sementinha : cor.primaria}
          strokeWidth={traco}
          strokeLinecap="round"
          strokeDasharray={`${volta * parte} ${volta}`}
        />
      </Svg>
      <Image
        source={ARTE_ACESA[item] ?? ARTE[item]}
        style={{ width: lado * 0.62, height: lado * 0.62 }}
        contentFit="contain"
        accessible={false}
      />
    </View>
  );
}

/**
 * A meta e o saldo de AGORA, para o fim de um exercício. `null` sem meta, com a
 * loja ou o saldo por ler (nunca um número que não veio do banco) e se ela já
 * tem o item. `quando` muda depois do pagamento: é aí que o saldo se lê.
 */
export function useMetaDaCasa(ligada: boolean): {
  /** Ela escolheu uma meta (sabe-se na hora, sem rede). */
  tem: boolean;
  pronta: { item: ItemDoQuarto; preco: number; saldo: number } | null;
} {
  const loja = useLoja();
  const guardado = loja.blob[CHAVE_DO_QUARTINHO];
  /* Na bancada, `&meta=casa-de-bonecas`. */
  const meta = useMemo(
    () => lerQuartinho({ meta: parametroDaBancada("meta"), ...Object(guardado) }).meta,
    [guardado],
  );
  const [lido, setLido] = useState<{
    porFase: ReadonlyMap<string, ItemPorFase> | null;
    saldo: number;
  } | null>(null);
  useEffect(() => {
    if (!ligada || !meta) return;
    let vivo = true;
    void Promise.all([lerALojaPorFase(), lerASementeira()]).then(([porFase, dela]) => {
      if (vivo && dela) setLido({ porFase, saldo: dela.saldo });
    });
    return () => {
      vivo = false;
    };
  }, [ligada, meta]);
  if (!ligada || !meta || !lido) return { tem: !!meta, pronta: null };
  /* A semana não segura a meta: ela só se escolhe com o item já à venda. */
  const m = metaDela({ meta }, { posse: null, porFase: lido.porFase, semana: 99 });
  return { tem: true, pronta: m ? { ...m, saldo: lido.saldo } : null };
}

/**
 * A linha da meta no fim de um exercício. `reservar`: há um pagamento a caminho,
 * e o lugar dela já fica guardado, para nada na tela pular quando ela chegar.
 */
export function LinhaDaMeta({ ligada, reservar }: { ligada: boolean; reservar: boolean }) {
  const { tem, pronta: m } = useMetaDaCasa(ligada);
  if (!m) return tem && reservar ? <View style={{ height: LADO_DA_LINHA + 12 }} /> : null;
  return (
    <Entrada atraso={500} deslocamento={8}>
      <View
        accessible
        accessibilityLabel={`${m.item.nome}, a sua meta na Casa. ${fraseDaMeta(m.preco, m.saldo)}`}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: espaco.sm,
          paddingVertical: 6,
          paddingLeft: 6,
          paddingRight: espaco.md,
          borderRadius: 999,
          ...curva,
          backgroundColor: "rgba(255,255,255,0.72)",
        }}
      >
        <AnelDaMeta item={m.item.id} preco={m.preco} saldo={m.saldo} lado={LADO_DA_LINHA} />
        <View style={{ flexShrink: 1 }}>
          <Text style={{ ...fonte.forte, ...escala.legenda, color: cor.texto }}>{m.item.nome}</Text>
          <Text style={{ ...fonte.media, ...escala.nota, color: cor.textoApagado }}>
            {fraseDaMeta(m.preco, m.saldo)}
          </Text>
        </View>
      </View>
    </Entrada>
  );
}
