import { beforeEach, describe, expect, mock, test } from "bun:test";
import { PRESENTE_DO_PLUS } from "~/config";
import type { Entrega } from "~/servidor/sementinhas";

/**
 * O CAMINHO DO DINHEIRO, com uma App Store e um servidor de mentira: a compra só
 * termina quando as sementinhas estão na conta, e o que ficou no caminho chega
 * depois, uma vez só.
 */

type Compra = {
  id: string;
  productId: string;
  purchaseToken: string;
  purchaseState: string;
  revocationDateIOS?: number;
};
const CESTA = "br.com.obstetrica.app.sementinhas.3000";
const compra = (id: string, mais: Partial<Compra> = {}): Compra => ({
  id,
  productId: CESTA,
  purchaseToken: `recibo-${id}`,
  purchaseState: "purchased",
  ...mais,
});

let ouvinte: (c: Compra) => void = () => {};
let ouvinteDeErro: (e: { code: string }) => void = () => {};
let pendentes: Compra[] = [];
let terminadas: { id: string; consumivel: boolean }[] = [];
let recibos: string[] = [];
let pedidos: unknown[] = [];
let aoPedir: () => unknown = () => null;
let servidor: () => Promise<Entrega> = async () => ({ ok: true, sementinhas: 3000 });

let valendo: Compra[] = [];
let guardado: Record<string, string> = {};

mock.module("react-native", () => ({ Platform: { OS: "ios" } }));
mock.module("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: async (k: string) => guardado[k] ?? null,
    setItem: async (k: string, v: string) => {
      guardado[k] = v;
    },
  },
}));
mock.module("expo-iap", () => ({
  initConnection: async () => true,
  purchaseUpdatedListener: (f: typeof ouvinte) => (ouvinte = f),
  purchaseErrorListener: (f: typeof ouvinteDeErro) => (ouvinteDeErro = f),
  requestPurchase: async (p: unknown) => {
    pedidos.push(p);
    return aoPedir();
  },
  getPendingTransactionsIOS: async () => pendentes,
  getAvailablePurchases: async () => valendo,
  finishTransaction: async (t: { purchase: Compra; isConsumable: boolean }) => {
    terminadas.push({ id: t.purchase.id, consumivel: t.isConsumable });
    pendentes = pendentes.filter((c) => c.id !== t.purchase.id);
  },
  fetchProducts: async () => [
    { id: CESTA, displayPrice: "R$ 29,90", price: 29.9, currency: "BRL" },
    { id: "br.com.obstetrica.app.plano.vitalicio", displayPrice: "R$ 249,90", price: 249.9 },
  ],
}));
mock.module("~/servidor/sementinhas", () => ({
  entregarPacote: async (recibo: string) => {
    recibos.push(recibo);
    return await servidor();
  },
}));

const loja = await import("~/lib/assinatura/loja");
const { ouvirSementinhas } = await import("~/lib/sementinhas/saldo");

beforeEach(() => {
  pendentes = [];
  valendo = [];
  guardado = {};
  terminadas = [];
  recibos = [];
  pedidos = [];
  aoPedir = () => null;
  servidor = async () => ({ ok: true, sementinhas: 3000 });
});

describe("comprar um pacote", () => {
  test("pago e na conta: termina como consumível, avisa a Casa e responde", async () => {
    let avisos = 0;
    const parar = ouvirSementinhas(() => (avisos += 1));
    aoPedir = () => {
      /* O iPhone entrega pelo ouvinte E pela volta do pedido. */
      ouvinte(compra("1"));
      return compra("1");
    };
    expect(await loja.comprarPacote("cesta", "conta-dela")).toEqual({ tipo: "comprou" });
    parar();
    expect(recibos).toEqual(["recibo-1"]);
    expect(terminadas[0]).toEqual({ id: "1", consumivel: true });
    expect(avisos).toBe(1);
    expect(pedidos).toEqual([
      { request: { apple: { sku: CESTA, appAccountToken: "conta-dela" } }, type: "in-app" },
    ]);
  });

  test("a internet caiu: a compra NÃO termina, e chega sozinha depois, uma vez", async () => {
    servidor = async () => ({ ok: false, tentar: true });
    aoPedir = () => {
      pendentes = [compra("2")];
      return compra("2");
    };
    expect(await loja.comprarPacote("cesta", "u")).toEqual({ tipo: "a-caminho" });
    expect(terminadas).toEqual([]);

    expect(await loja.entregarPendentes()).toEqual({ entregues: 0, faltam: 1 });
    expect(terminadas).toEqual([]);

    servidor = async () => ({ ok: true, sementinhas: 3000 });
    expect(await loja.entregarPendentes()).toEqual({ entregues: 1, faltam: 0 });
    expect(terminadas).toEqual([{ id: "2", consumivel: true }]);
    expect(await loja.entregarPendentes()).toEqual({ entregues: 0, faltam: 0 });
  });

  test("um erro inesperado do servidor também não perde a compra", async () => {
    servidor = () => Promise.reject(new Error("caiu"));
    aoPedir = () => compra("3");
    expect(await loja.comprarPacote("cesta", "u")).toEqual({ tipo: "a-caminho" });
    expect(terminadas).toEqual([]);
  });

  test("Pedir para Comprar: espera, sem recibo mandado nem compra terminada", async () => {
    aoPedir = () => compra("4", { purchaseState: "pending" });
    expect(await loja.comprarPacote("cesta", "u")).toEqual({ tipo: "esperando" });
    expect(recibos).toEqual([]);
    expect(terminadas).toEqual([]);
    /* A aprovação chega pelo ouvinte, mais tarde. */
    ouvinte(compra("4"));
    await new Promise((r) => setTimeout(r, 5));
    expect(terminadas).toEqual([{ id: "4", consumivel: true }]);
  });

  test("cancelar não é erro", async () => {
    aoPedir = () => {
      ouvinteDeErro({ code: "user-cancelled" });
      return null;
    };
    expect(await loja.comprarPacote("cesta", "u")).toEqual({ tipo: "cancelou" });
  });

  test("devolvida pela Apple: termina sem creditar", async () => {
    pendentes = [compra("5", { revocationDateIOS: 1 })];
    expect(await loja.entregarPendentes()).toEqual({ entregues: 0, faltam: 0 });
    expect(recibos).toEqual([]);
    expect(terminadas).toEqual([{ id: "5", consumivel: true }]);
  });

  test("só os pacotes entram na página, com o preço que a loja deu", async () => {
    expect(await loja.buscarPacotes()).toEqual([
      { id: "cesta", precoTexto: "R$ 29,90", preco: 29.9, moeda: "BRL" },
    ]);
  });
});

describe("o presente de quem assina", () => {
  const ANUAL = "br.com.obstetrica.app.plano.anual";
  const anual = (id: string, mais: Partial<Compra> = {}) =>
    compra(id, { productId: ANUAL, ...mais });

  test("leva o recibo do plano uma vez por pagamento, e a renovação é outro", async () => {
    let avisos = 0;
    const parar = ouvirSementinhas(() => (avisos += 1));
    servidor = async () => ({ ok: true, sementinhas: 1500 });
    expect(await loja.entregarPresente([anual("p1")])).toBe(1500);
    expect(await loja.entregarPresente([anual("p1")])).toBe(0);
    expect(recibos).toEqual(["recibo-p1"]);
    expect(avisos).toBe(1);

    /* A renovação: o servidor diz que não falta nada, e ninguém é avisado. */
    servidor = async () => ({ ok: true, sementinhas: 0 });
    valendo = [anual("p2")];
    expect(await loja.entregarPresente()).toBe(0);
    expect(recibos).toEqual(["recibo-p1", "recibo-p2"]);
    expect(avisos).toBe(1);
    parar();
  });

  test("a compra e a abertura do app pedindo juntas mandam um recibo só", async () => {
    valendo = [anual("p3")];
    servidor = async () => ({ ok: true, sementinhas: 1500 });
    const [a, b] = await Promise.all([
      loja.entregarPresente([anual("p3")]),
      loja.entregarPresente(),
    ]);
    expect([a, b]).toEqual([1500, 0]);
    expect(recibos).toEqual(["recibo-p3"]);
  });

  test("sem internet, tenta de novo; recusado, só na próxima abertura", async () => {
    servidor = async () => ({ ok: false, tentar: true });
    expect(await loja.entregarPresente([anual("p4")])).toBe(0);
    servidor = () => Promise.reject(new Error("caiu"));
    expect(await loja.entregarPresente([anual("p4")])).toBe(0);
    servidor = async () => ({ ok: false, tentar: false });
    expect(await loja.entregarPresente([anual("p4")])).toBe(0);
    expect(recibos).toHaveLength(3);
    expect(await loja.entregarPresente([anual("p4")])).toBe(0);
    expect(recibos).toHaveLength(3);
  });

  test("nada sai do aparelho por um pacote, uma compra esperando ou devolvida", async () => {
    await loja.entregarPresente([
      compra("p5"),
      anual("p6", { purchaseState: "pending" }),
      anual("p7", { revocationDateIOS: 1 }),
    ]);
    expect(recibos).toEqual([]);
  });

  test("a conta entra no recibo só quando a tela a passa (o presente ligado)", async () => {
    aoPedir = () => {
      ouvinteDeErro({ code: "user-cancelled" });
      return null;
    };
    await loja.comprar("anual");
    await loja.comprar("anual", "conta-dela");
    await loja.comprar("vitalicio", "conta-dela");
    expect(pedidos).toEqual([
      { request: { apple: { sku: ANUAL } }, type: "subs" },
      { request: { apple: { sku: ANUAL, appAccountToken: "conta-dela" } }, type: "subs" },
      {
        request: {
          apple: {
            sku: "br.com.obstetrica.app.plano.vitalicio",
            appAccountToken: "conta-dela",
          },
        },
        type: "in-app",
      },
    ]);
  });

  test("a compra do plano só manda o recibo com a chave ligada", async () => {
    servidor = async () => ({ ok: true, sementinhas: 1500 });
    aoPedir = () => anual("p8");
    expect(await loja.comprar("anual")).toEqual({ tipo: "comprou" });
    await new Promise((r) => setTimeout(r, 5));
    expect(terminadas).toEqual([{ id: "p8", consumivel: false }]);
    expect(recibos).toEqual(PRESENTE_DO_PLUS ? ["recibo-p8"] : []);
  });
});
