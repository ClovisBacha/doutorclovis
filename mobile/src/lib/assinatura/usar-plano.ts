import { useEffect, useSyncExternalStore } from "react";
import { AppState, Platform } from "react-native";
import { PRESENTE_DO_PLUS, SEMENTINHAS_A_VENDA } from "~/config";
import { gravarJson, lerJson } from "~/lib/armazem";
import { ehBancada } from "~/lib/bancada";
import { planoDaBancada, portaoLigado, vendaLigada } from "~/lib/assinatura/bancada";
import { acessoCompleto, type Plano, type Recurso } from "~/lib/assinatura/plano";
import { useSessao } from "~/lib/sessao";

/**
 * ELA TEM O PLUS? (E QUAL PLANO?) — um estado só para o app inteiro.
 *
 * - Ao abrir: primeiro o que ficou guardado no aparelho (`dc-plano`), para o
 *   portão não piscar o convite para quem assina; logo depois o StoreKit, que
 *   VENCE. Ao voltar ao app (o iPhone a deixa dias em segundo plano; a
 *   assinatura pode ter vencido ou renovado), o StoreKit de novo.
 * - O guardado tem o prefixo `dc-`: sair da conta o apaga (`limparRastrosLocais`),
 *   e o StoreKit responde de novo na próxima abertura.
 * - Com a chave desligada nada daqui roda: ninguém monta o vigia nem um portão.
 *
 * ⚠️ O estado devolvido é o MESMO objeto até mudar (`useSyncExternalStore`
 * com um objeto novo a cada leitura já deixou este app sem abrir).
 */

export type EstadoDoPlano = {
  readonly conhecido: boolean;
  readonly temPlano: boolean;
  /** Qual deles (o vitalício não se renova, e a tela fala diferente com cada um). */
  readonly plano: Plano | null;
};

const DESCONHECIDO: EstadoDoPlano = Object.freeze({
  conhecido: false,
  temPlano: false,
  plano: null,
});
/** Fora da venda (a chave desligada): tudo liberado, e já se sabe. */
const FORA: EstadoDoPlano = Object.freeze({ conhecido: true, temPlano: false, plano: null });

let atual: EstadoDoPlano = DESCONHECIDO;
const ouvintes = new Set<() => void>();

function definir(plano: Plano | null) {
  if (atual.conhecido && atual.plano === plano) return;
  atual = Object.freeze({ conhecido: true, temPlano: plano != null, plano });
  for (const f of ouvintes) f();
}

const CHAVE = "dc-plano";

/** O direito que chegou da Apple: vale na tela e fica guardado no aparelho. */
export function guardarDireito(plano: Plano | null) {
  definir(plano);
  if (!ehBancada()) void gravarJson(CHAVE, { plano });
}

/** O teto para "ainda não sei": o portão não fica esperando para sempre. */
const TETO_DA_PRIMEIRA_LEITURA_MS = 4000;
/** Ao voltar ao app, relê no máximo a cada 15 s. */
const INTERVALO_DA_RELEITURA_MS = 15_000;

let iniciado = false;

async function comecar() {
  const guardado = await lerJson<{ plano?: unknown } | null>(CHAVE, null);
  if (!atual.conhecido && guardado && "plano" in guardado) {
    const p = guardado.plano;
    definir(p === "anual" || p === "mensal" || p === "vitalicio" ? p : null);
  }
  const loja = await import("~/lib/assinatura/loja");
  loja.ouvirDireito(guardarDireito);
  const reler = async () => {
    const direito = await loja.lerDireito();
    if (direito) guardarDireito(direito.plano);
    else if (!atual.conhecido) definir(null);
    /* Um pacote de sementinhas pago que não chegou à conta (a internet caiu):
       tenta de novo a cada abertura, sem ela precisar pedir. */
    if (SEMENTINHAS_A_VENDA) void loja.entregarPendentes();
    /* O presente do Plus que ainda não chegou (ou o de quem já assinava). */
    if (PRESENTE_DO_PLUS && direito?.plano) void loja.entregarPresente();
  };
  await reler();
  let ultima = Date.now();
  AppState.addEventListener("change", (s) => {
    if (s !== "active" || Date.now() - ultima < INTERVALO_DA_RELEITURA_MS) return;
    ultima = Date.now();
    void reler();
  });
}

/** Liga o estado (uma vez por abertura). Na bancada, o `&plano=1` decide. */
export function iniciarPlano() {
  if (iniciado) return;
  iniciado = true;
  if (ehBancada()) return definir(planoDaBancada());
  if (Platform.OS !== "ios") return definir(null);
  setTimeout(() => {
    if (!atual.conhecido) definir(null);
  }, TETO_DA_PRIMEIRA_LEITURA_MS);
  void comecar().catch(() => {
    if (!atual.conhecido) definir(null);
  });
}

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

const ler = () => atual;

/**
 * O estado do plano. Fora da venda (a chave desligada e sem bancada), sempre
 * "conhecido, sem plano" — e nada é ligado.
 */
export function usePlano(): EstadoDoPlano {
  const ligado = vendaLigada() || portaoLigado();
  useEffect(() => {
    if (ligado) iniciarPlano();
  }, [ligado]);
  const estado = useSyncExternalStore(assinar, ler, ler);
  return ligado ? estado : FORA;
}

/**
 * Ela tem esta atividade INTEIRA? `false` só com a venda ligada, fora do Modo
 * Cuidado e sabendo que ela não tem o Plus: aí a tela mostra a prova e os
 * cadeados (`plano.ts` diz o que fica de cada lado).
 */
export function useAcessoCompleto(recurso: Recurso): boolean {
  const { cuidado } = useSessao();
  const plano = usePlano();
  return acessoCompleto({
    chaveLigada: portaoLigado(),
    emCuidado: cuidado,
    recurso,
    conhecido: plano.conhecido,
    temPlano: plano.temPlano,
  });
}

/**
 * O VIGIA, na raiz do app (só com a chave ligada): abre a conexão com a App
 * Store na abertura, para as compras que ficaram por terminar (uma aprovação
 * do "Pedir para Comprar", uma renovação) serem lidas e terminadas logo.
 */
export function VigiaDoPlano() {
  useEffect(() => {
    iniciarPlano();
  }, []);
  return null;
}
