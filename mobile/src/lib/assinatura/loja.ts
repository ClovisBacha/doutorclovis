import { Platform } from "react-native";
import { PRESENTE_DO_PLUS } from "~/config";
import { gravarJson, lerJson } from "~/lib/armazem";
import type * as ExpoIap from "expo-iap";
import type { Product, ProductSubscription, Purchase } from "expo-iap";
import {
  codigoDoErro,
  estaEsperandoAprovacao,
  foiCancelado,
  fraseDoErro,
} from "~/lib/assinatura/erros";
import {
  ASSINATURAS,
  PRODUTOS,
  planoDoProduto,
  planoAtual,
  type Plano,
} from "~/lib/assinatura/plano";
import { numeroDoPreco, ofertaIntrodutoria, type ProdutoDaLoja } from "~/lib/assinatura/precos";
import {
  PACOTE_POR_ID,
  pacoteDoProduto,
  PRODUTOS_DOS_PACOTES,
  type IdDoPacote,
  type PacoteDaLoja,
} from "~/lib/sementinhas/pacotes";
import { avisarSementinhas } from "~/lib/sementinhas/saldo";
import { entregarPacote } from "~/servidor/sementinhas";

/**
 * A LOJA DA APPLE (StoreKit 2, pelo `expo-iap` 6.4.3) — o único arquivo do app
 * que fala com ela.
 *
 * - o módulo nativo só é carregado aqui, por `import()`, e só no iPhone: com a
 *   chave desligada (`ASSINATURA_NO_APP`) ninguém chama nada daqui, e a web
 *   (a bancada) nunca o carrega;
 * - o DIREITO (ela tem o Plus, e qual?) vem do StoreKit NO APARELHO: uma
 *   assinatura nossa ativa, ou o vitalício. O servidor do app é o do site,
 *   congelado. PRÓXIMO PASSO (quando houver servidor do app): validar a
 *   compra na App Store Server API e ligar a compra à conta com o
 *   `appAccountToken`, para o plano seguir a conta e não só o Apple ID;
 * - toda compra entregue é TERMINADA (`finishTransaction`) depois de lida: sem
 *   isso o iPhone a entrega de novo a cada abertura;
 * - todo erro vira uma frase calma (`erros.ts`); cancelar não é erro;
 * - os PACOTES DE SEMENTINHAS (22/12/2026) são consumíveis, e a regra deles é a
 *   contrária da do plano: só se termina a compra DEPOIS que o servidor disse
 *   que as sementinhas estão na conta. Sem isso, a internet que cai na hora
 *   errada come o dinheiro dela;
 * - o PRESENTE DE QUEM ASSINA (23/12/2026, a chave `PRESENTE_DO_PLUS`) vai pelo
 *   mesmo servidor, com o recibo do próprio plano. Nunca segura a compra: o Plus
 *   abre na hora, e as sementinhas que não chegarem vão na próxima abertura.
 */

type Modulo = typeof ExpoIap;

let modulo: Promise<Modulo> | null = null;
function iap(): Promise<Modulo> {
  if (Platform.OS !== "ios") return Promise.reject(new Error("sem StoreKit fora do iPhone"));
  if (!modulo) modulo = import("expo-iap");
  return modulo;
}

export type ResultadoDaCompra =
  | { tipo: "comprou" }
  | { tipo: "cancelou" }
  | { tipo: "esperando" }
  | { tipo: "erro"; frase: string }
  /** Só dos pacotes: a Apple cobrou, e as sementinhas ainda não chegaram à conta. */
  | { tipo: "a-caminho" };

export type ResultadoDaRestauracao =
  | { tipo: "restaurou"; plano: Plano }
  | { tipo: "nada" }
  | { tipo: "erro"; frase: string };

/* ── O que acontece quando a Apple entrega ou recusa uma compra ───────── */

/** Quem está esperando a compra que está na folha da Apple agora. */
let esperando: { sku: string; responder: (r: ResultadoDaCompra) => void } | null = null;

/** Quem quer saber que o direito mudou (o `usar-plano`). */
const aoMudarDireito = new Set<(plano: Plano | null) => void>();
export function ouvirDireito(f: (plano: Plano | null) => void): () => void {
  aoMudarDireito.add(f);
  return () => aoMudarDireito.delete(f);
}

/** As transações já tratadas nesta abertura (o iOS pode entregar duas vezes). */
const tratadas = new Set<string>();

function responder(r: ResultadoDaCompra, sku?: string) {
  if (!esperando || (sku && esperando.sku !== sku)) return;
  const quem = esperando;
  esperando = null;
  quem.responder(r);
}

/** A Apple devolveu o dinheiro desta compra. */
const foiDevolvida = (c: Purchase): boolean =>
  "revocationDateIOS" in c && (c.revocationDateIOS ?? 0) > 0;

async function aoReceberCompra(compra: Purchase) {
  if (pacoteDoProduto(compra.productId)) {
    await aoReceberPacote(compra);
    return;
  }
  const comprado = planoDoProduto(compra.productId);
  if (!comprado) return;
  if (compra.purchaseState === "pending") {
    responder({ tipo: "esperando" }, compra.productId);
    return;
  }
  const chave = compra.id || ("transactionId" in compra ? compra.transactionId : "");
  if (chave && tratadas.has(chave)) {
    responder({ tipo: "comprou" }, compra.productId);
    return;
  }
  if (chave) tratadas.add(chave);
  try {
    const m = await iap();
    await m.finishTransaction({ purchase: compra, isConsumable: false });
  } catch {
    /* Terminar falhou: o iPhone a entrega de novo na próxima abertura, e ela
       é tratada de novo. O direito vale do mesmo jeito. */
    if (chave) tratadas.delete(chave);
  }
  const revogada = foiDevolvida(compra);
  const direito = await lerDireito();
  /* A compra que ela ACABOU de fazer vale na hora (mesmo que o StoreKit ainda
     não a liste); uma entregue depois (renovação, aprovação, reembolso) vale
     pelo que o StoreKit diz agora. */
  const acabouDeComprar = esperando?.sku === compra.productId && !revogada;
  const vale = acabouDeComprar
    ? direito?.plano === "vitalicio"
      ? "vitalicio"
      : comprado
    : direito
      ? direito.plano
      : revogada
        ? null
        : comprado;
  for (const f of aoMudarDireito) f(vale);
  responder({ tipo: "comprou" }, compra.productId);
  if (PRESENTE_DO_PLUS && !revogada) void entregarPresente([compra]);
}

/* ── O presente de quem assina ────────────────────────────────────────── */

/** Os pagamentos cujo presente o servidor já resolveu (só os números, no aparelho). */
const CHAVE_DO_PRESENTE = "dc-presente-do-plus";
/** Os que ele recusou nesta abertura: não se insiste a cada volta ao app. */
const recusados = new Set<string>();
let levando: Promise<number> = Promise.resolve(0);

/**
 * Leva ao servidor o recibo do plano dela, e é ele que decide quanto falta do
 * presente (nada, nos dias grátis e nas renovações). Sem `compras`, pergunta à
 * Apple o que está valendo: é a segunda chance de quem estava sem internet, e o
 * caminho de quem já assinava. Devolve quantas sementinhas chegaram agora.
 *
 * Um de cada vez: a compra e a abertura do app podem pedir juntas.
 */
export function entregarPresente(compras?: readonly Purchase[]): Promise<number> {
  levando = levando.then(async () => {
    try {
      const lista = compras ?? (await planosValendo());
      const guardados = await lerJson<unknown>(CHAVE_DO_PRESENTE, []);
      const prontos = new Set(Array.isArray(guardados) ? guardados.map(String) : []);
      let chegaram = 0;
      for (const c of lista) {
        if (!planoDoProduto(c.productId) || c.purchaseState === "pending" || foiDevolvida(c))
          continue;
        if (!c.id || !c.purchaseToken || prontos.has(c.id) || recusados.has(c.id)) continue;
        const r = await entregarPacote(c.purchaseToken);
        if (!r.ok) {
          if (!r.tentar) recusados.add(c.id);
          continue;
        }
        prontos.add(c.id);
        await gravarJson(CHAVE_DO_PRESENTE, [...prontos].slice(-20));
        chegaram += r.sementinhas;
      }
      if (chegaram) avisarSementinhas();
      return chegaram;
    } catch {
      return 0;
    }
  });
  return levando;
}

async function planosValendo(): Promise<Purchase[]> {
  if (!(await abrirConexao())) return [];
  const m = await iap();
  return m.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true });
}

/* ── Os pacotes de sementinhas ────────────────────────────────────────── */

/** As entregas em curso, pelo número da compra: o iOS pode mandar a mesma duas vezes. */
const entregando = new Map<string, Promise<boolean>>();
/** As que já chegaram à conta nesta abertura. */
const entregues = new Set<string>();

/**
 * Um pacote pago: leva o recibo da Apple ao servidor e, com as sementinhas na
 * conta, termina a compra. Não chegou lá? A compra fica por terminar, o iPhone a
 * guarda, e `entregarPendentes` tenta de novo. Devolve se está na conta.
 */
function aoReceberPacote(compra: Purchase): Promise<boolean> {
  if (compra.purchaseState === "pending") {
    responder({ tipo: "esperando" }, compra.productId);
    return Promise.resolve(false);
  }
  const chave = compra.id || compra.productId;
  if (entregues.has(chave)) {
    /* Já está na conta, e o iPhone a mandou de novo: só falta terminar. */
    void iap()
      .then((m) => m.finishTransaction({ purchase: compra, isConsumable: true }))
      .catch(() => {});
    return Promise.resolve(true);
  }
  const emCurso = entregando.get(chave);
  if (emCurso) return emCurso;
  const entrega = (async () => {
    const m = await iap();
    if (foiDevolvida(compra)) {
      /* A Apple já devolveu o dinheiro: não há o que entregar, só terminar. */
      await m.finishTransaction({ purchase: compra, isConsumable: true }).catch(() => {});
      return false;
    }
    const r = compra.purchaseToken
      ? await entregarPacote(compra.purchaseToken)
      : ({ ok: false } as const);
    if (!r.ok) {
      responder({ tipo: "a-caminho" }, compra.productId);
      return false;
    }
    try {
      await m.finishTransaction({ purchase: compra, isConsumable: true });
    } catch {
      /* O iPhone a entrega de novo, e o servidor responde "já está na conta". */
    }
    if (compra.id) entregues.add(chave);
    avisarSementinhas();
    responder({ tipo: "comprou" }, compra.productId);
    return true;
  })()
    .catch(() => {
      responder({ tipo: "a-caminho" }, compra.productId);
      return false;
    })
    .finally(() => entregando.delete(chave));
  entregando.set(chave, entrega);
  return entrega;
}

/**
 * Os pacotes pagos que ainda não chegaram à conta (a internet caiu, o servidor
 * estava fora do ar). `entregues`: quantos chegaram agora; `faltam`: quantos
 * continuam a caminho. Nulo: não deu para perguntar à Apple.
 */
export async function entregarPendentes(): Promise<{ entregues: number; faltam: number } | null> {
  try {
    if (!(await abrirConexao())) return null;
    const m = await iap();
    const pagos = ((await m.getPendingTransactionsIOS()) ?? []).filter(
      (c) => pacoteDoProduto(c.productId) && c.purchaseState !== "pending",
    );
    let chegaram = 0;
    let faltam = 0;
    for (const c of pagos) {
      if (await aoReceberPacote(c)) chegaram += 1;
      else if (!foiDevolvida(c)) faltam += 1;
    }
    return { entregues: chegaram, faltam };
  } catch {
    return null;
  }
}

/** Os pacotes com o preço da loja dela. Lista vazia: a App Store não devolveu nenhum. */
export async function buscarPacotes(): Promise<PacoteDaLoja[]> {
  if (!(await abrirConexao())) return [];
  const m = await iap();
  const lidos = ((await m.fetchProducts({ skus: [...PRODUTOS_DOS_PACOTES], type: "in-app" })) ??
    []) as Product[];
  const fora: PacoteDaLoja[] = [];
  for (const p of lidos) {
    const pacote = pacoteDoProduto(p.id);
    if (!pacote || !p.displayPrice) continue;
    fora.push({
      id: pacote.id,
      precoTexto: p.displayPrice,
      preco: numeroDoPreco(p.displayPrice, p.price),
      moeda: p.currency || null,
    });
  }
  return fora;
}

/**
 * Compra um pacote PARA A CONTA `uid`: ela vai dentro do recibo que a Apple
 * assina (`appAccountToken`), e é nela que o servidor credita, mesmo que outra
 * pessoa entre no app neste iPhone antes de a compra terminar.
 */
export async function comprarPacote(id: IdDoPacote, uid: string): Promise<ResultadoDaCompra> {
  if (!(await abrirConexao())) return { tipo: "erro", frase: fraseDoErro("init-connection")! };
  const m = await iap();
  const sku = PACOTE_POR_ID[id].produto;
  return pedir(sku, () =>
    m.requestPurchase({ request: { apple: { sku, appAccountToken: uid } }, type: "in-app" }),
  );
}

function aoReceberErro(erro: { code?: unknown }) {
  const codigo = codigoDoErro(erro);
  if (foiCancelado(codigo)) return responder({ tipo: "cancelou" });
  if (estaEsperandoAprovacao(codigo)) return responder({ tipo: "esperando" });
  responder({ tipo: "erro", frase: fraseDoErro(codigo) ?? "" });
}

/* ── A conexão ────────────────────────────────────────────────────────── */

let conexao: Promise<boolean> | null = null;

/**
 * Abre a conexão com a App Store UMA vez por abertura do app e passa a ouvir as
 * compras (as novas, as aprovadas depois e as que ficaram por terminar).
 */
export function abrirConexao(): Promise<boolean> {
  if (!conexao) {
    conexao = (async () => {
      const m = await iap();
      const ok = await m.initConnection();
      if (!ok) throw new Error("conexão recusada");
      m.purchaseUpdatedListener((c) => void aoReceberCompra(c));
      m.purchaseErrorListener(aoReceberErro);
      return true;
    })().catch(() => {
      conexao = null;
      return false;
    });
  }
  return conexao;
}

/* ── O direito ────────────────────────────────────────────────────────── */

/**
 * O plano dela NESTE aparelho (na conta da Apple dele), ou `plano: null` se
 * não tem. Nulo: não deu para perguntar (sem StoreKit) — quem chama fica com o
 * que sabia.
 */
export async function lerDireito(): Promise<{ plano: Plano | null } | null> {
  try {
    if (!(await abrirConexao())) return null;
    const m = await iap();
    const compras = await m.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true });
    const plano = planoAtual(
      compras.map((c) => ({
        produto: c.productId,
        expiraEm: "expirationDateIOS" in c ? (c.expirationDateIOS ?? null) : null,
        revogadaEm: "revocationDateIOS" in c ? (c.revocationDateIOS ?? null) : null,
      })),
      Date.now(),
    );
    return { plano };
  } catch {
    return null;
  }
}

/* ── Os produtos ──────────────────────────────────────────────────────── */

async function comDireitoAOferta(
  m: Modulo,
  p: ProductSubscription,
): Promise<ProdutoDaLoja["oferta"]> {
  const oferta = ofertaIntrodutoria(p);
  if (!oferta) return null;
  /* Quem já usou a oferta do grupo não tem direito a ela de novo: a tela não
     promete o que a Apple não vai dar. Sem como perguntar, sem oferta. */
  const grupo = "subscriptionGroupIdIOS" in p ? p.subscriptionGroupIdIOS : null;
  if (!grupo) return null;
  try {
    return (await m.isEligibleForIntroOfferIOS(grupo)) ? oferta : null;
  } catch {
    return null;
  }
}

/**
 * Os três produtos, com o preço e a oferta da loja dela. Lista vazia: a App
 * Store não devolveu nenhum (sem internet, ou os produtos ainda não existem no
 * App Store Connect). Nunca um preço inventado.
 */
export async function buscarProdutos(): Promise<ProdutoDaLoja[]> {
  if (!(await abrirConexao())) return [];
  const m = await iap();
  const fora: ProdutoDaLoja[] = [];
  try {
    const subs = ((await m.fetchProducts({ skus: [...ASSINATURAS], type: "subs" })) ??
      []) as ProductSubscription[];
    for (const p of subs) {
      const plano = planoDoProduto(p.id);
      if (!plano || plano === "vitalicio" || !p.displayPrice) continue;
      fora.push({
        plano,
        id: p.id,
        precoTexto: p.displayPrice,
        preco: numeroDoPreco(p.displayPrice, p.price),
        moeda: p.currency || null,
        oferta: await comDireitoAOferta(m, p),
      });
    }
  } catch {
    /* sem as assinaturas: o vitalício ainda pode vir */
  }
  try {
    const unicos = ((await m.fetchProducts({ skus: [PRODUTOS.vitalicio], type: "in-app" })) ??
      []) as Product[];
    for (const p of unicos) {
      if (p.id !== PRODUTOS.vitalicio || !p.displayPrice) continue;
      fora.push({
        plano: "vitalicio",
        id: p.id,
        precoTexto: p.displayPrice,
        preco: numeroDoPreco(p.displayPrice, p.price),
        moeda: p.currency || null,
        oferta: null,
      });
    }
  } catch {
    /* sem o vitalício */
  }
  return fora;
}

/* ── Comprar e restaurar ──────────────────────────────────────────────── */

/** O teto de uma compra sem resposta (a folha da Apple some sem avisar). */
const TETO_DA_COMPRA_MS = 5 * 60 * 1000;

/**
 * Abre a folha da Apple para o plano. A resposta vem pelos ouvintes (a compra
 * entregue, o cancelamento, o "Pedir para Comprar"); esta promessa resolve com
 * o que veio.
 *
 * `uid` só vai com o presente ligado: a conta entra no recibo que a Apple assina,
 * e é nela que as sementinhas caem.
 */
export async function comprar(plano: Plano, uid?: string | null): Promise<ResultadoDaCompra> {
  if (!(await abrirConexao())) return { tipo: "erro", frase: fraseDoErro("init-connection")! };
  const m = await iap();
  const sku = PRODUTOS[plano];
  const apple = uid ? { sku, appAccountToken: uid } : { sku };
  return pedir(sku, () =>
    plano === "vitalicio"
      ? m.requestPurchase({ request: { apple }, type: "in-app" })
      : m.requestPurchase({ request: { apple }, type: "subs" }),
  );
}

/** Uma compra na folha da Apple, e a resposta que vier pelos ouvintes. */
function pedir(sku: string, abrir: () => Promise<unknown>): Promise<ResultadoDaCompra> {
  /* Uma compra de cada vez: a anterior (se a folha sumiu sem resposta) acaba aqui. */
  responder({ tipo: "cancelou" });
  return new Promise<ResultadoDaCompra>((resolver) => {
    const teto = setTimeout(() => responder({ tipo: "cancelou" }, sku), TETO_DA_COMPRA_MS);
    esperando = {
      sku,
      responder: (r) => {
        clearTimeout(teto);
        resolver(r);
      },
    };
    void Promise.resolve(abrir())
      .then((volta) => {
        /* No iPhone a compra também volta aqui; o ouvinte já a trata, e uma
           transação só é tratada uma vez. */
        const lista = (Array.isArray(volta) ? volta : volta ? [volta] : []) as Purchase[];
        for (const c of lista) if (c && c.productId === sku) void aoReceberCompra(c);
      })
      .catch((e: unknown) => {
        const codigo = codigoDoErro(e);
        if (foiCancelado(codigo)) responder({ tipo: "cancelou" }, sku);
        else if (estaEsperandoAprovacao(codigo)) responder({ tipo: "esperando" }, sku);
        else responder({ tipo: "erro", frase: fraseDoErro(codigo) ?? "" }, sku);
      });
  });
}

/** "Restaurar compras": pergunta à Apple o que esta conta já comprou. */
export async function restaurar(): Promise<ResultadoDaRestauracao> {
  try {
    if (!(await abrirConexao())) return { tipo: "erro", frase: fraseDoErro("init-connection")! };
    const m = await iap();
    await m.restorePurchases();
  } catch (e) {
    const codigo = codigoDoErro(e);
    if (foiCancelado(codigo)) return { tipo: "nada" };
    return { tipo: "erro", frase: fraseDoErro(codigo) ?? "" };
  }
  const direito = await lerDireito();
  if (!direito) return { tipo: "erro", frase: fraseDoErro("network-error")! };
  for (const f of aoMudarDireito) f(direito.plano);
  if (PRESENTE_DO_PLUS && direito.plano) void entregarPresente();
  return direito.plano ? { tipo: "restaurou", plano: direito.plano } : { tipo: "nada" };
}
