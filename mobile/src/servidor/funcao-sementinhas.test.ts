import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  lerReciboDaApple,
  RAIZ_DA_APPLE,
  ReciboInvalido,
} from "../../supabase/functions/sementinhas/apple";
import { atender, PACOTE_DO_APP } from "../../supabase/functions/sementinhas/atender";

/**
 * A função que credita os pacotes, provada com uma cadeia de certificados de
 * mentira do mesmo feitio da Apple (`cadeia-de-teste.sh`, pelo openssl).
 */

const AQUI = join(import.meta.dir, "..", "..", "supabase", "functions", "sementinhas");
const pasta = mkdtempSync(join(tmpdir(), "cadeia-"));
const der = (n: string) => new Uint8Array(readFileSync(join(pasta, `${n}.der`)));
const b64 = (b: Uint8Array) => Buffer.from(b).toString("base64");
const url = (b: Uint8Array | string) => Buffer.from(b).toString("base64url");
let raiz = "";
let chaves: Record<"folha" | "comum", CryptoKey>;

beforeAll(async () => {
  const r = Bun.spawnSync(["bash", join(AQUI, "cadeia-de-teste.sh"), pasta]);
  if (r.exitCode !== 0) throw new Error(r.stderr.toString());
  raiz = new Bun.CryptoHasher("sha256").update(der("raiz")).digest("hex");
  const abrir = (n: string) =>
    crypto.subtle.importKey(
      "pkcs8",
      new Uint8Array(readFileSync(join(pasta, `${n}.p8`))),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign"],
    );
  chaves = { folha: await abrir("folha"), comum: await abrir("comum") };
});
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

const CONTA = "11111111-2222-4333-8444-555555555555";
const transacao = (mais: Record<string, unknown> = {}) => ({
  transactionId: "2000000123456789",
  bundleId: PACOTE_DO_APP,
  productId: "br.com.obstetrica.app.sementinhas.3000",
  type: "Consumable",
  quantity: 1,
  environment: "Production",
  purchaseDate: Date.now(),
  signedDate: Date.now() + 60_000,
  appAccountToken: CONTA,
  ...mais,
});

async function assinar(
  corpo: unknown,
  op: { folha?: "folha" | "comum"; alg?: string; cadeia?: string[] } = {},
) {
  const folha = op.folha ?? "folha";
  const x5c = op.cadeia ?? [folha, "meio", "raiz"].map((n) => b64(der(n)));
  const t = `${url(JSON.stringify({ alg: op.alg ?? "ES256", x5c }))}.${url(JSON.stringify(corpo))}`;
  const s = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    chaves[folha],
    new TextEncoder().encode(t),
  );
  return `${t}.${url(new Uint8Array(s))}`;
}

describe("o recibo da Apple", () => {
  test("um recibo assinado pela cadeia certa é lido", async () => {
    const lido = await lerReciboDaApple(await assinar(transacao()), raiz);
    expect(lido.productId).toBe("br.com.obstetrica.app.sementinhas.3000");
  });

  test("a mesma cadeia NÃO passa pela raiz de verdade da Apple", async () => {
    expect(RAIZ_DA_APPLE).toMatch(/^[0-9a-f]{64}$/);
    const recibo = await assinar(transacao());
    await expect(lerReciboDaApple(recibo)).rejects.toBeInstanceOf(ReciboInvalido);
  });

  test("mudar qualquer coisa do recibo o invalida", async () => {
    const [h, , a] = (await assinar(transacao())).split(".");
    const trocado = url(
      JSON.stringify(transacao({ productId: "br.com.obstetrica.app.sementinhas.7000" })),
    );
    await expect(lerReciboDaApple(`${h}.${trocado}.${a}`, raiz)).rejects.toThrow(
      "assinatura do recibo",
    );
  });

  test("recusa outro algoritmo, folha sem o sinal da App Store e cadeia fora de ordem", async () => {
    const casos: [string, string][] = [
      [await assinar(transacao(), { alg: "none" }), "algoritmo"],
      [await assinar(transacao(), { alg: "HS256" }), "algoritmo"],
      [await assinar(transacao(), { folha: "comum" }), "não é da App Store"],
      [
        await assinar(transacao(), { cadeia: ["meio", "folha", "raiz"].map((n) => b64(der(n))) }),
        "não é da App Store",
      ],
      [await assinar(transacao(), { cadeia: ["folha", "raiz"].map((n) => b64(der(n))) }), "cadeia"],
      [
        await assinar(transacao(), { cadeia: ["folha", "raiz", "raiz"].map((n) => b64(der(n))) }),
        "não é da App Store",
      ],
    ];
    for (const [recibo, porque] of casos)
      await expect(lerReciboDaApple(recibo, raiz)).rejects.toThrow(porque);
  });

  test("recusa o que foi assinado fora da validade dos certificados", async () => {
    const velho = await assinar(transacao({ signedDate: Date.UTC(2001, 0, 1) }));
    await expect(lerReciboDaApple(velho, raiz)).rejects.toThrow("vencido");
    const semData = await assinar(transacao({ signedDate: undefined }));
    await expect(lerReciboDaApple(semData, raiz)).rejects.toThrow("sem data");
  });

  test("lixo é recusado, nunca um erro solto", async () => {
    for (const lixo of ["", "a.b", "a.b.c", "....", "x".repeat(70_000), "é.ã.ç"])
      await expect(lerReciboDaApple(lixo, raiz)).rejects.toBeInstanceOf(ReciboInvalido);
    const torto = await assinar(transacao(), {
      cadeia: [b64(der("folha").slice(0, 200)), b64(der("meio")), b64(der("raiz"))],
    });
    await expect(lerReciboDaApple(torto, raiz)).rejects.toBeInstanceOf(ReciboInvalido);
  });
});

describe("a função", () => {
  type Chamada = { url: string; corpo: Record<string, unknown> };
  function banco(respostas: (c: Chamada) => unknown, status = 200) {
    const chamadas: Chamada[] = [];
    return {
      chamadas,
      buscar: async (url: string, init: RequestInit) => {
        const c = { url, corpo: init.body ? JSON.parse(String(init.body)) : {} };
        chamadas.push(c);
        return new Response(JSON.stringify(respostas(c)), { status });
      },
    };
  }
  const pedir = (corpo: unknown, b: ReturnType<typeof banco>, headers: HeadersInit = {}) =>
    atender(
      new Request("https://x/functions/v1/sementinhas", {
        method: "POST",
        headers,
        body: typeof corpo === "string" ? corpo : JSON.stringify(corpo),
      }),
      { url: "https://banco", chave: "servico", raiz, buscar: b.buscar },
    );
  const credita = () => banco(() => ({ ok: true, novo: true, sementinhas: 3000 }));

  test("credita na conta escrita no RECIBO, e não na de quem mandou", async () => {
    const b = credita();
    const r = await pedir({ recibo: await assinar(transacao()), user: "outra" }, b, {
      Authorization: "Bearer sessao-de-outra",
    });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, sementinhas: 3000, novo: true });
    expect(b.chamadas).toHaveLength(1);
    expect(b.chamadas[0]!.url).toEndWith("/rpc/creditar_sementinhas_compradas");
    expect(b.chamadas[0]!.corpo).toMatchObject({ p_user: CONTA, p_quantidade: 1 });
  });

  test("recibo de outro app, de assinatura ou devolvido não credita", async () => {
    const casos: [Record<string, unknown>, number][] = [
      [{ bundleId: "br.com.outro" }, 400],
      [{ type: "Auto-Renewable Subscription" }, 400],
      [{ environment: "Xcode" }, 400],
      [{ transactionId: "1; drop table" }, 400],
      [{ revocationDate: Date.now() }, 410],
    ];
    for (const [mais, status] of casos) {
      const b = credita();
      expect((await pedir({ recibo: await assinar(transacao(mais)) }, b)).status).toBe(status);
      expect(b.chamadas).toHaveLength(0);
    }
  });

  test("um recibo falso é recusado sem tocar no banco", async () => {
    const b = credita();
    const r = await pedir({ recibo: await assinar(transacao(), { folha: "comum" }) }, b);
    expect(r.status).toBe(400);
    expect(b.chamadas).toHaveLength(0);
  });

  test("sem a conta no recibo, vale a sessão conferida no servidor", async () => {
    const outra = "99999999-2222-4333-8444-555555555555";
    const b = banco((c) =>
      c.url.endsWith("/auth/v1/user") ? { id: outra } : { ok: true, novo: true, sementinhas: 3000 },
    );
    const recibo = await assinar(transacao({ appAccountToken: undefined }));
    expect((await pedir({ recibo }, b, { Authorization: "Bearer x" })).status).toBe(200);
    expect(b.chamadas[1]!.corpo.p_user).toBe(outra);
    /* Sem sessão nenhuma: não há em quem creditar. */
    expect((await pedir({ recibo }, credita())).status).toBe(422);
  });

  test("com o banco fora do ar, responde 503 (o app guarda a compra e tenta de novo)", async () => {
    const b = banco(() => ({}), 500);
    expect((await pedir({ recibo: await assinar(transacao()) }, b)).status).toBe(503);
  });

  test("os avisos da Apple: a devolução tira, a desfeita devolve, o resto não faz nada", async () => {
    const aviso = async (tipo: string, t = transacao()) => {
      const b = banco(() => ({ ok: true }));
      const r = await pedir(
        {
          signedPayload: await assinar({
            notificationType: tipo,
            signedDate: Date.now() + 60_000,
            data: { signedTransactionInfo: await assinar(t) },
          }),
        },
        b,
      );
      expect(r.status).toBe(200);
      return b.chamadas.map((c) => c.url.split("/").pop());
    };
    expect(await aviso("REFUND")).toEqual(["devolver_sementinhas_compradas"]);
    expect(await aviso("REVOKE")).toEqual(["devolver_sementinhas_compradas"]);
    expect(await aviso("REFUND_REVERSED")).toEqual(["refazer_sementinhas_compradas"]);
    expect(await aviso("ONE_TIME_CHARGE")).toEqual(["creditar_sementinhas_compradas"]);
    expect(await aviso("DID_RENEW")).toEqual([]);
    /* O vitalício também é uma compra única, e não é um pacote. */
    expect(await aviso("ONE_TIME_CHARGE", transacao({ type: "Non-Consumable" }))).toEqual([]);
  });

  describe("o presente de quem assina", () => {
    const plus = (mais: Record<string, unknown> = {}) =>
      transacao({
        productId: `${PACOTE_DO_APP}.plano.anual`,
        type: "Auto-Renewable Subscription",
        originalTransactionId: "2000000100000000",
        price: 99900,
        ...mais,
      });
    const presente = () => banco(() => ({ ok: true, novo: true, sementinhas: 1500 }));
    const avisar = async (tipo: string, t: Record<string, unknown>, b = presente()) => {
      const signedPayload = await assinar({
        notificationType: tipo,
        signedDate: Date.now() + 60_000,
        data: { signedTransactionInfo: await assinar(t) },
      });
      const r = await pedir({ signedPayload }, b);
      return { status: r.status, chamadas: b.chamadas.map((c) => c.url.split("/").pop()) };
    };

    test("o recibo pago credita pelo número da assinatura, na conta do recibo", async () => {
      const b = presente();
      const r = await pedir({ recibo: await assinar(plus()) }, b);
      expect(await r.json()).toEqual({ ok: true, sementinhas: 1500, novo: true });
      expect(b.chamadas).toHaveLength(1);
      expect(b.chamadas[0]!.url).toEndWith("/rpc/creditar_presente_do_plus");
      expect(b.chamadas[0]!.corpo).toMatchObject({
        p_transacao: "2000000123456789",
        p_original: "2000000100000000",
        p_user: CONTA,
        p_produto: `${PACOTE_DO_APP}.plano.anual`,
      });
    });

    test("nos dias grátis, ou pela família, nada: e o app não insiste", async () => {
      for (const mais of [
        { offerDiscountType: "FREE_TRIAL", price: 0 },
        { price: 0 },
        { inAppOwnershipType: "FAMILY_SHARED" },
      ]) {
        const b = presente();
        const r = await pedir({ recibo: await assinar(plus(mais)) }, b);
        expect(r.status).toBe(200);
        expect(await r.json()).toEqual({ ok: true, sementinhas: 0, novo: false });
        expect(b.chamadas).toEqual([]);
        expect((await avisar("SUBSCRIBED", plus(mais))).chamadas).toEqual([]);
      }
    });

    test("cada produto no seu tipo: o vitalício é compra única, e um plano estranho não vale", async () => {
      const casos: [Record<string, unknown>, number][] = [
        [{ productId: `${PACOTE_DO_APP}.plano.vitalicio`, type: "Non-Consumable" }, 200],
        [{ productId: `${PACOTE_DO_APP}.plano.vitalicio` }, 400],
        [{ type: "Consumable" }, 400],
        [{ productId: `${PACOTE_DO_APP}.plano.semanal` }, 400],
        [{ productId: "toString" }, 400],
        [{ bundleId: "br.com.outro" }, 400],
      ];
      for (const [mais, status] of casos)
        expect({
          mais,
          status: (await pedir({ recibo: await assinar(plus(mais)) }, presente())).status,
        }).toEqual({ mais, status });
    });

    test("os avisos da Apple: a cobrança credita, a devolução tira", async () => {
      for (const tipo of ["SUBSCRIBED", "DID_RENEW", "DID_CHANGE_RENEWAL_PREF", "OFFER_REDEEMED"])
        expect((await avisar(tipo, plus())).chamadas).toEqual(["creditar_presente_do_plus"]);
      expect((await avisar("REFUND", plus())).chamadas).toEqual(["devolver_presente_do_plus"]);
      expect((await avisar("REFUND_REVERSED", plus())).chamadas).toEqual([
        "refazer_presente_do_plus",
      ]);
      for (const tipo of ["EXPIRED", "DID_FAIL_TO_RENEW", "TEST"])
        expect((await avisar(tipo, plus())).chamadas).toEqual([]);
      /* Sem a conta no recibo, quem entrega é o app, com a sessão dela. */
      expect((await avisar("DID_RENEW", plus({ appAccountToken: undefined }))).chamadas).toEqual(
        [],
      );
    });

    test("sem o SQL do presente no banco: a Apple não insiste, e o app tenta mais tarde", async () => {
      const semSql = () => banco(() => ({ code: "PGRST202" }), 404);
      expect((await avisar("DID_RENEW", plus(), semSql())).status).toBe(200);
      expect((await pedir({ recibo: await assinar(plus()) }, semSql())).status).toBe(503);
      /* Um pacote pago é outra coisa: ali a Apple tem de insistir. */
      expect((await avisar("ONE_TIME_CHARGE", transacao(), semSql())).status).toBe(503);
      expect(
        (
          await avisar(
            "DID_RENEW",
            plus(),
            banco(() => ({}), 500),
          )
        ).status,
      ).toBe(503);
    });
  });

  test("um aviso falso não devolve nada", async () => {
    const b = banco(() => ({ ok: true }));
    const falso = await assinar(
      { notificationType: "REFUND", signedDate: Date.now() + 60_000, data: {} },
      { folha: "comum" },
    );
    expect((await pedir({ signedPayload: falso }, b)).status).toBe(400);
    expect(b.chamadas).toHaveLength(0);
  });

  test("o que não é um pedido: 400, 405 e 413", async () => {
    expect((await pedir("nada", credita())).status).toBe(400);
    expect((await pedir({}, credita())).status).toBe(400);
    expect((await pedir("null", credita())).status).toBe(400);
    expect((await pedir("x".repeat(90_000), credita())).status).toBe(413);
    const get = await atender(new Request("https://x"), { url: "", chave: "" });
    expect(get.status).toBe(405);
  });
});
