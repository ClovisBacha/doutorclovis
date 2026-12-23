import { router } from "expo-router";
import { useCallback, useEffect } from "react";
import { View } from "react-native";
import { TelaDasSementinhas } from "~/componentes/sementinhas/tela";
import { paginaAberta } from "~/lib/sementinhas/bancada";
import { useSessao } from "~/lib/sessao";
import { veu } from "~/tema";

/**
 * OS PACOTES DE SEMENTINHAS, vendidos pela Apple. O desenho e as regras moram em
 * `componentes/sementinhas/tela.tsx`.
 *
 * Quem abre: a folha de compra da Casa quando falta (`params: { item }`, e a
 * página nasce com ele no palco), o saldo da Casa e o "Ganhe mais".
 *
 * Com a chave desligada (`SEMENTINHAS_A_VENDA`) ela não aparece: volta na hora.
 * No Modo Cuidado (luto), também: nunca há venda.
 *
 * Bancada: ver `lib/sementinhas/bancada.ts`.
 */
export default function Sementinhas() {
  const { perfil } = useSessao();
  const sair = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/quartinho");
  }, []);
  const semVenda = !paginaAberta() || perfil?.care_mode === true;
  useEffect(() => {
    if (semVenda) sair();
  }, [semVenda, sair]);
  if (semVenda) return <View style={{ flex: 1, backgroundColor: veu.fundoDoVeu }} />;
  return <TelaDasSementinhas aoSair={sair} />;
}
