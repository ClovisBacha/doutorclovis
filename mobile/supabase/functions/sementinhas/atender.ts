import { lerReciboDaApple, MAIOR_RECIBO, RAIZ_DA_APPLE, ReciboInvalido } from "./apple.ts";

/**
 * A FUNÇÃO `sementinhas` (22/12/2026): põe na conta os pacotes comprados na App
 * Store e, desde 23/12/2026, o presente de quem assina o Mãe Esperta Plus. Recebe
 * duas coisas, e as duas assinadas pela Apple:
 *
 *   { recibo }          o app, logo depois da compra (o JWS da transação);
 *   { signedPayload }   a própria App Store (Server Notifications V2): a compra
 *                       que o celular não chegou a avisar, e a devolução.
 *
 * Nada do que o app DIZ conta: o produto, a quantidade e a conta saem do recibo
 * (`appAccountToken`, o id dela posto na hora da compra). O número da compra é
 * único no banco, então o mesmo recibo mandado cem vezes credita uma.
 *
 * O presente do Plus só sai de um PAGAMENTO: nos dias grátis e no plano que veio
 * pela família, nada. Quanto falta receber quem decide é o banco.
 *
 * Quem escreve no banco são funções do Postgres que só a chave de serviço chama
 * (`APLICAR_PACOTES_DE_SEMENTINHAS.sql` e `APLICAR_PRESENTE_DO_PLUS.sql`).
 */

export const PACOTE_DO_APP = "br.com.obstetrica.app";

export type Ambiente = {
  url: string;
  chave: string;
  /** Só nos testes: a raiz de uma cadeia de mentira. */
  raiz?: string;
  buscar?: (url: string, init: RequestInit) => Promise<Response>;
};

const responder = (status: number, corpo: Record<string, unknown>) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

/** O banco não respondeu: quem chamou (o app, ou a Apple) tenta de novo. */
class ForaDoAr extends Error {}
/** O banco ainda não tem a função: o SQL dela não foi aplicado. */
class SemAFuncao extends Error {}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function atender(req: Request, amb: Ambiente): Promise<Response> {
  if (req.method !== "POST") return responder(405, { ok: false });
  const texto = await req.text();
  if (texto.length > MAIOR_RECIBO + 1000) return responder(413, { ok: false });
  let corpo: { recibo?: unknown; signedPayload?: unknown } | null;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return responder(400, { ok: false });
  }
  try {
    if (typeof corpo?.recibo === "string") return await creditar(corpo.recibo, req, amb);
    if (typeof corpo?.signedPayload === "string") return await notificar(corpo.signedPayload, amb);
    return responder(400, { ok: false });
  } catch (e) {
    if (e instanceof ReciboInvalido) return responder(400, { ok: false, motivo: "recibo" });
    /* Sem o recibo nem a conta no registro: só o que ajuda a consertar. */
    console.error(
      "sementinhas",
      e instanceof ForaDoAr || e instanceof SemAFuncao ? e.message : "erro inesperado",
    );
    return responder(503, { ok: false });
  }
}

type Compra = {
  /** O que ela comprou: um pacote de sementinhas, ou o Plus (que vem com um presente). */
  especie: "pacote" | "plus";
  transacao: string;
  /** O número da assinatura: o mesmo em todas as renovações e trocas de plano. */
  original: string;
  /** Houve cobrança: nos dias grátis, ainda não. */
  paga: boolean;
  /** O plano é de outra pessoa da família. */
  daFamilia: boolean;
  produto: string;
  quantidade: number;
  ambiente: string;
  compradaEm: string;
  conta: string | null;
  devolvida: boolean;
};

/** Os três planos (`lib/assinatura/plano.ts`), e o tipo de cada um na Apple. */
const PLANOS: Readonly<Record<string, string>> = {
  [`${PACOTE_DO_APP}.plano.anual`]: "Auto-Renewable Subscription",
  [`${PACOTE_DO_APP}.plano.mensal`]: "Auto-Renewable Subscription",
  [`${PACOTE_DO_APP}.plano.vitalicio`]: "Non-Consumable",
};

/** O que interessa de uma transação, ou nulo se não é nossa. */
function compraDe(t: Record<string, unknown>): Compra | null {
  const { transactionId, productId, quantity, environment, purchaseDate, appAccountToken } = t;
  if (t.bundleId !== PACOTE_DO_APP || typeof productId !== "string") return null;
  const doPlus = Object.hasOwn(PLANOS, productId);
  if (t.type !== (doPlus ? PLANOS[productId] : "Consumable")) return null;
  if (typeof transactionId !== "string" || !/^\d{1,40}$/.test(transactionId)) return null;
  if (typeof purchaseDate !== "number") return null;
  /* O Sandbox entra de propósito: é nele que a revisão da Apple e o TestFlight
     compram. Quem não é testador do dono não tem como comprar por ele. */
  if (environment !== "Production" && environment !== "Sandbox") return null;
  const { originalTransactionId } = t;
  return {
    especie: doPlus ? "plus" : "pacote",
    transacao: transactionId,
    original:
      typeof originalTransactionId === "string" && /^\d{1,40}$/.test(originalTransactionId)
        ? originalTransactionId
        : transactionId,
    paga: t.offerDiscountType !== "FREE_TRIAL" && t.price !== 0,
    daFamilia: t.inAppOwnershipType === "FAMILY_SHARED",
    produto: productId,
    quantidade: typeof quantity === "number" ? quantity : 1,
    ambiente: environment,
    compradaEm: new Date(purchaseDate).toISOString(),
    conta:
      typeof appAccountToken === "string" && UUID.test(appAccountToken) ? appAccountToken : null,
    devolvida: typeof t.revocationDate === "number",
  };
}

type Resposta = { ok?: boolean; motivo?: string; sementinhas?: number; novo?: boolean };

async function noBanco(
  amb: Ambiente,
  funcao: string,
  args: Record<string, unknown>,
): Promise<Resposta> {
  const r = await (amb.buscar ?? fetch)(`${amb.url}/rest/v1/rpc/${funcao}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: amb.chave,
      Authorization: `Bearer ${amb.chave}`,
    },
    body: JSON.stringify(args),
  });
  if (r.status === 404) throw new SemAFuncao(funcao);
  if (!r.ok) throw new ForaDoAr(`${funcao} ${r.status}`);
  return ((await r.json()) ?? {}) as Resposta;
}

const porNaConta = (amb: Ambiente, c: Compra, conta: string) =>
  c.especie === "plus"
    ? noBanco(amb, "creditar_presente_do_plus", {
        p_transacao: c.transacao,
        p_original: c.original,
        p_user: conta,
        p_produto: c.produto,
        p_ambiente: c.ambiente,
        p_comprada_em: c.compradaEm,
      })
    : noBanco(amb, "creditar_sementinhas_compradas", {
        p_transacao: c.transacao,
        p_user: conta,
        p_produto: c.produto,
        p_quantidade: c.quantidade,
        p_ambiente: c.ambiente,
        p_comprada_em: c.compradaEm,
      });

/** A devolução (ou a devolução desfeita), na tabela de quem é a compra. */
const mexerNaCompra = (amb: Ambiente, c: Compra, verbo: "devolver" | "refazer") =>
  c.especie === "plus"
    ? noBanco(amb, `${verbo}_presente_do_plus`, {
        p_transacao: c.transacao,
        p_original: c.original,
      })
    : noBanco(amb, `${verbo}_sementinhas_compradas`, { p_transacao: c.transacao });

/** De quem é a sessão que mandou o recibo (só quando o recibo não diz a conta). */
async function contaDaSessao(req: Request, amb: Ambiente): Promise<string | null> {
  const autorizacao = req.headers.get("authorization");
  if (!autorizacao) return null;
  const r = await (amb.buscar ?? fetch)(`${amb.url}/auth/v1/user`, {
    headers: { apikey: amb.chave, Authorization: autorizacao },
  });
  if (r.status >= 500) throw new ForaDoAr(`auth ${r.status}`);
  if (!r.ok) return null;
  const u = (await r.json()) as { id?: unknown } | null;
  return typeof u?.id === "string" && UUID.test(u.id) ? u.id : null;
}

async function creditar(recibo: string, req: Request, amb: Ambiente): Promise<Response> {
  const c = compraDe(await lerReciboDaApple(recibo, amb.raiz ?? RAIZ_DA_APPLE));
  if (!c) return responder(400, { ok: false, motivo: "recibo" });
  if (c.devolvida) return responder(410, { ok: false, motivo: "devolvida" });
  /* Nada a pôr na conta por ESTE recibo, e não adianta repetir: a primeira
     cobrança depois dos dias grátis tem outro número, e chega por ela. */
  if (c.especie === "plus" && (!c.paga || c.daFamilia))
    return responder(200, { ok: true, sementinhas: 0, novo: false });
  let r: Resposta = { ok: false, motivo: "sem_conta" };
  if (c.conta) r = await porNaConta(amb, c, c.conta);
  if (!r.ok && r.motivo === "sem_conta") {
    /* Comprou sem a conta no recibo, ou a conta não existe mais: vale a sessão. */
    const conta = await contaDaSessao(req, amb);
    if (conta && conta !== c.conta) r = await porNaConta(amb, c, conta);
  }
  if (r.ok) return responder(200, { ok: true, sementinhas: r.sementinhas ?? 0, novo: !!r.novo });
  return responder(r.motivo === "devolvida" ? 410 : 422, { ok: false, motivo: r.motivo });
}

/** As App Store Server Notifications V2. Tudo o que não é nosso responde 200, ou a Apple insiste. */
async function notificar(assinado: string, amb: Ambiente): Promise<Response> {
  const raiz = amb.raiz ?? RAIZ_DA_APPLE;
  const aviso = await lerReciboDaApple(assinado, raiz);
  const dados = aviso.data as { signedTransactionInfo?: unknown } | undefined;
  if (typeof dados?.signedTransactionInfo !== "string") return responder(200, { ok: true });
  const c = compraDe(await lerReciboDaApple(dados.signedTransactionInfo, raiz));
  if (!c) return responder(200, { ok: true });
  const tipo = String(aviso.notificationType);
  const cobrou =
    c.especie === "plus"
      ? COBRANCAS_DO_PLUS.has(tipo) && c.paga && !c.daFamilia
      : tipo === "ONE_TIME_CHARGE";
  try {
    if (cobrou && c.conta && !c.devolvida) await porNaConta(amb, c, c.conta);
    else if (tipo === "REFUND" || tipo === "REVOKE") await mexerNaCompra(amb, c, "devolver");
    else if (tipo === "REFUND_REVERSED") await mexerNaCompra(amb, c, "refazer");
  } catch (e) {
    /* O presente pode ainda não estar ligado no banco: a Apple não precisa insistir
       num aviso de assinatura que não nos interessa hoje. */
    if (!(e instanceof SemAFuncao) || c.especie !== "plus") throw e;
  }
  return responder(200, { ok: true });
}

/** Os avisos em que uma cobrança do Plus pode ter acontecido (a renovação paga a
    primeira cobrança depois dos dias grátis, e a troca de plano). */
const COBRANCAS_DO_PLUS: ReadonlySet<string> = new Set([
  "SUBSCRIBED",
  "DID_RENEW",
  "DID_CHANGE_RENEWAL_PREF",
  "OFFER_REDEEMED",
  "ONE_TIME_CHARGE",
]);
