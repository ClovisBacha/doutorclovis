import { SEMENTINHAS_A_VENDA } from "~/config";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import type { PacoteDaLoja } from "~/lib/sementinhas/pacotes";

/**
 * A BANCADA DA PÁGINA DAS SEMENTINHAS — os preços de exemplo, FORA das telas (a
 * catraca `loja-da-apple.test.ts` proíbe preço escrito à mão nelas).
 *
 *   /sementinhas?bancada=1                      sem item em vista (a Bolha jardineira)
 *   /sementinhas?bancada=1&meta=roda-gigante    com a meta dela
 *   /sementinhas?bancada=1&saldo=1240           outro saldo
 *   /sementinhas?bancada=1&semprodutos=1        a App Store não devolveu os pacotes
 *   /sementinhas?bancada=1&carregando=1         o esqueleto, parado
 *   /sementinhas?bancada=1&fim=festa            comprou (ou `caminho`, `esperando`)
 *
 * Como na assinatura, a bancada conta a chave como LIGADA só na própria página;
 * as portas (a folha da Casa, o saldo) pedem `&pacotes=1`.
 */
const EXEMPLO: readonly PacoteDaLoja[] = [
  { id: "saquinho", precoTexto: "R$ 14,90", preco: 14.9, moeda: "BRL" },
  { id: "cesta", precoTexto: "R$ 29,90", preco: 29.9, moeda: "BRL" },
  { id: "carroca", precoTexto: "R$ 59,90", preco: 59.9, moeda: "BRL" },
];

/** Os pacotes da bancada: `null` é "ainda carregando". */
export function pacotesDaBancada(): PacoteDaLoja[] | null {
  if (parametroDaBancada("carregando") === "1") return null;
  if (parametroDaBancada("semprodutos") === "1") return [];
  return [...EXEMPLO];
}

/** A página abre: a chave ligada, ou a bancada. */
export const paginaAberta = (): boolean => SEMENTINHAS_A_VENDA || ehBancada();

/** As portas aparecem: a chave ligada, ou a bancada com `&pacotes=1`. */
export const portasAbertas = (): boolean =>
  SEMENTINHAS_A_VENDA || parametroDaBancada("pacotes") === "1";
