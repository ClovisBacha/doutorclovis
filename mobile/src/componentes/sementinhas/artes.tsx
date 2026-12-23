import { Image } from "expo-image";
import type { IdDoPacote } from "~/lib/sementinhas/pacotes";

/**
 * AS ARTES DAS SEMENTINHAS (22/12/2026, Higgsfield): a semente dourada, os três
 * pacotes e a Bolha jardineira. Saem de `scripts/preparar-figuras.mjs`; os raios,
 * de `scripts/gerar-raios-das-sementinhas.mjs`.
 */
export const ARTE_DO_PACOTE: Record<IdDoPacote, number> = {
  saquinho: require("../../../assets/sementinhas/saquinho.webp"),
  cesta: require("../../../assets/sementinhas/cesta.webp"),
  carroca: require("../../../assets/sementinhas/carroca.webp"),
};

export const RAIOS: number = require("../../../assets/sementinhas/raios.webp");
export const BOLHA_JARDINEIRA: number = require("../../../assets/sementinhas/bolha-jardineira.webp");
/** A altura da Bolha jardineira sobre a largura. */
export const PROPORCAO_DA_JARDINEIRA = 1.163;

const SEMENTE: number = require("../../../assets/sementinhas/semente.webp");

/** A semente dourada, do tamanho de um ícone. */
export function Semente({ tamanho }: { tamanho: number }) {
  return (
    <Image
      source={SEMENTE}
      style={{ width: tamanho, height: tamanho }}
      contentFit="contain"
      accessible={false}
    />
  );
}
