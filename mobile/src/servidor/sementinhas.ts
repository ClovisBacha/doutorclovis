import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "~/config";
import { supabase } from "~/servidor/supabase";

/**
 * A ENTREGA DE UM PACOTE: o app manda à função `sementinhas` (Supabase, o fonte
 * em `mobile/supabase/functions/sementinhas/`) o recibo ASSINADO PELA APPLE, e é
 * ela que confere a assinatura e põe as sementinhas na conta. O app nunca diz
 * quantas: quem altera o app não ganha nada.
 *
 * Mandar o mesmo recibo duas vezes é seguro (o número da compra é único no banco).
 */

/** O teto de uma tentativa: a compra já foi cobrada, e ela está olhando. */
const TETO_MS = 15_000;

export type Entrega =
  /** Está na conta (agora, ou já estava). */
  | { ok: true; sementinhas: number }
  /** `tentar`: vale tentar de novo sozinho (rede, servidor fora do ar). */
  | { ok: false; tentar: boolean };

export async function entregarPacote(recibo: string): Promise<Entrega> {
  const corte = new AbortController();
  const t = setTimeout(() => corte.abort(), TETO_MS);
  try {
    const { data } = await supabase.auth.getSession();
    const r = await fetch(`${SUPABASE_URL}/functions/v1/sementinhas`, {
      method: "POST",
      signal: corte.signal,
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
        ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : null),
      },
      body: JSON.stringify({ recibo }),
    });
    const corpo = (await r.json().catch(() => null)) as {
      ok?: unknown;
      sementinhas?: unknown;
    } | null;
    if (r.ok && corpo?.ok === true && typeof corpo.sementinhas === "number")
      return { ok: true, sementinhas: corpo.sementinhas };
    /* 4xx é uma recusa que não muda sozinha; o resto é passageiro. */
    return { ok: false, tentar: r.status >= 500 || r.status === 429 || r.status === 404 };
  } catch {
    return { ok: false, tentar: true };
  } finally {
    clearTimeout(t);
  }
}
