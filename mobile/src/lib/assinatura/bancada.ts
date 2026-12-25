import { ASSINATURA_NO_APP, PRESENTE_DO_PLUS } from "~/config";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import { PRODUTOS, type Plano } from "~/lib/assinatura/plano";
import type { ProdutoDaLoja } from "~/lib/assinatura/precos";

/**
 * A BANCADA DA ASSINATURA — os produtos de exemplo, FORA das telas (a catraca
 * da loja proíbe preço escrito à mão em `app/` e `componentes/`). Eles entram
 * nos MESMOS estados que o StoreKit preencheria; nada aqui chama a Apple.
 *
 *   /assinatura?bancada=1                 os três planos (R$ 99,90 · 34,90 · 249,90)
 *   /assinatura?bancada=1&gratis=1        o anual com 7 dias grátis
 *   /assinatura?bancada=1&semprodutos=1   a App Store não devolveu os planos
 *   /assinatura?bancada=1&carregando=1    o esqueleto, parado
 *   /assinatura?bancada=1&plano=1         quem já tem o Plus (o anual)
 *   /assinatura?bancada=1&plano=vitalicio quem já tem o vitalício
 *   /assinatura?bancada=1&foco=sons       o carrossel aberto numa atividade
 *   /assinatura?bancada=1&cena=mexer      a amostra de tela cheia, aberta
 *   /assinatura?bancada=1&parte=planos    já rolada até os planos (ou `tabela`, `presente`)
 *   /assinatura?bancada=1&bonus=1         com o presente de sementinhas (a chave desligada)
 *   /assinatura?bancada=1&escolhe=vitalicio  abre com outro plano escolhido
 *   /assinatura?bancada=1&pilares=mexer,calma  o que ela escolheu no funil
 *   /assinatura?bancada=1&fim=comprou     a festa da compra, parada
 *   /assinatura?bancada=1&bebe=Theo       outro nome (o perfil de exemplo)
 *   /jornada/meditar?bancada=1&portao=1   o portão de uma atividade
 *
 * A DECISÃO DA BANCADA: na tela `/assinatura`, a bancada conta a chave como
 * LIGADA (senão a tela seguiria direto para o destino e não haveria o que
 * fotografar). Nos PORTÕES, só com `&portao=1`: as outras bancadas (as
 * atividades, a varredura da CI) continuam abrindo como hoje.
 */

const ANUAL: ProdutoDaLoja = {
  plano: "anual",
  id: PRODUTOS.anual,
  precoTexto: "R$ 99,90",
  preco: 99.9,
  moeda: "BRL",
  oferta: null,
};

const MENSAL: ProdutoDaLoja = {
  plano: "mensal",
  id: PRODUTOS.mensal,
  precoTexto: "R$ 34,90",
  preco: 34.9,
  moeda: "BRL",
  oferta: null,
};

const VITALICIO: ProdutoDaLoja = {
  plano: "vitalicio",
  id: PRODUTOS.vitalicio,
  precoTexto: "R$ 249,90",
  preco: 249.9,
  moeda: "BRL",
  oferta: null,
};

/** Os produtos da bancada: `null` é "ainda carregando" (o esqueleto). */
export function produtosDaBancada(): ProdutoDaLoja[] | null {
  if (parametroDaBancada("carregando") === "1") return null;
  if (parametroDaBancada("semprodutos") === "1") return [];
  const anual: ProdutoDaLoja =
    parametroDaBancada("gratis") === "1"
      ? {
          ...ANUAL,
          oferta: {
            modo: "gratis",
            precoTexto: "",
            periodo: { unidade: "dia", quantidade: 7 },
            repeticoes: 1,
          },
        }
      : ANUAL;
  return [anual, MENSAL, VITALICIO];
}

/** Na bancada, o plano que ela já tem (`&plano=1` é o anual). */
export function planoDaBancada(): Plano | null {
  const p = parametroDaBancada("plano");
  if (p === "1" || p === "anual") return "anual";
  return p === "mensal" || p === "vitalicio" ? p : null;
}

/** A tela de venda aparece: a chave ligada, ou a bancada (que a conta como ligada). */
export function vendaLigada(): boolean {
  return ASSINATURA_NO_APP || ehBancada();
}

/** Os portões funcionam: a chave ligada, ou a bancada com `&portao=1`. */
export function portaoLigado(): boolean {
  return ASSINATURA_NO_APP || parametroDaBancada("portao") === "1";
}

/** O presente de sementinhas aparece e se entrega: a chave ligada, ou a bancada com `&bonus=1`. */
export function presenteLigado(): boolean {
  return PRESENTE_DO_PLUS || parametroDaBancada("bonus") === "1";
}
