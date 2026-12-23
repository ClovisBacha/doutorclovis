/**
 * O RECIBO DA APPLE, CONFERIDO (22/12/2026). A App Store assina cada compra num
 * JWS (`header.payload.assinatura`, ES256) com a cadeia de certificados dentro do
 * cabeçalho (`x5c`). Aqui se confere tudo, sem confiar em nada do que o app diz:
 *
 *   1. a cadeia é folha → intermediário → raiz, cada um assinado pelo seguinte;
 *   2. a raiz é a Apple Root CA - G3 (pela impressão digital, escrita abaixo);
 *   3. a folha e o intermediário são os da App Store (os OIDs da Apple);
 *   4. todos valiam na data em que o recibo foi assinado;
 *   5. a assinatura do recibo bate com a chave da folha.
 *
 * Só TypeScript e WebCrypto: roda igual no Deno (a função) e no bun (os testes).
 */

/** SHA-256 da Apple Root CA - G3 (https://www.apple.com/certificateauthority/). */
export const RAIZ_DA_APPLE = "63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179";

const OID_DA_FOLHA = "1.2.840.113635.100.6.11.1";
const OID_DO_INTERMEDIARIO = "1.2.840.113635.100.6.2.1";
const CURVAS: Record<string, { nome: "P-256" | "P-384"; bytes: number }> = {
  "1.2.840.10045.3.1.7": { nome: "P-256", bytes: 32 },
  "1.3.132.0.34": { nome: "P-384", bytes: 48 },
};
const RESUMOS: Record<string, "SHA-256" | "SHA-384" | "SHA-512"> = {
  "1.2.840.10045.4.3.2": "SHA-256",
  "1.2.840.10045.4.3.3": "SHA-384",
  "1.2.840.10045.4.3.4": "SHA-512",
};
const ECDSA = "1.2.840.10045.2.1";

export class ReciboInvalido extends Error {}
const recusar = (porque: string): never => {
  throw new ReciboInvalido(porque);
};

type Bytes = Uint8Array<ArrayBuffer>;

/* ── Base64 ───────────────────────────────────────────────────────────── */

function deBase64(texto: string): Bytes {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(texto)) recusar("base64");
  try {
    const s = atob(texto);
    const b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  } catch {
    return recusar("base64");
  }
}

function deBase64Url(texto: string): Bytes {
  if (!/^[A-Za-z0-9_-]+$/.test(texto)) recusar("base64url");
  const t = texto.replace(/-/g, "+").replace(/_/g, "/");
  return deBase64(t + "=".repeat((4 - (t.length % 4)) % 4));
}

/* ── DER: só o que um certificado usa ─────────────────────────────────── */

type No = { tag: number; valor: Bytes; inteiro: Bytes };

function lerNo(b: Bytes, de: number): { no: No; fim: number } {
  if (de + 2 > b.length) recusar("der curto");
  const tag = b[de]!;
  let n = b[de + 1]!;
  let corpo = de + 2;
  if (n & 0x80) {
    const quantos = n & 0x7f;
    if (quantos === 0 || quantos > 3 || corpo + quantos > b.length) recusar("der tamanho");
    n = 0;
    for (let i = 0; i < quantos; i++) n = n * 256 + b[corpo + i]!;
    corpo += quantos;
  }
  const fim = corpo + n;
  if (fim > b.length) recusar("der passa do fim");
  return { no: { tag, valor: b.slice(corpo, fim), inteiro: b.slice(de, fim) }, fim };
}

function filhos(no: No): No[] {
  const lista: No[] = [];
  let i = 0;
  while (i < no.valor.length) {
    const r = lerNo(no.valor, i);
    lista.push(r.no);
    i = r.fim;
  }
  return lista;
}

function um(lista: readonly No[], i: number, tag: number): No {
  const n = lista[i];
  if (!n || n.tag !== tag) return recusar("der inesperado");
  return n;
}

function oid(no: No): string {
  const b = no.valor;
  if (no.tag !== 0x06 || !b.length) return recusar("oid");
  const partes: number[] = [];
  let v = 0;
  for (const x of b) {
    v = v * 128 + (x & 0x7f);
    if (!(x & 0x80)) {
      partes.push(v);
      v = 0;
    }
  }
  const a = partes[0]!;
  const primeiro = a < 40 ? 0 : a < 80 ? 1 : 2;
  return [primeiro, a - primeiro * 40, ...partes.slice(1)].join(".");
}

/** UTCTime (AAMMDDHHMMSSZ) ou GeneralizedTime (AAAAMMDDHHMMSSZ). */
function instante(no: No): number {
  const t = new TextDecoder().decode(no.valor);
  const m =
    no.tag === 0x17
      ? /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(t)
      : no.tag === 0x18
        ? /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(t)
        : null;
  if (!m) return recusar("data");
  const a = Number(m[1]);
  const ano = no.tag === 0x18 ? a : a >= 50 ? 1900 + a : 2000 + a;
  return Date.UTC(ano, Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6]));
}

/* ── O certificado ────────────────────────────────────────────────────── */

type Certificado = {
  corpo: Bytes;
  resumo: "SHA-256" | "SHA-384" | "SHA-512";
  assinatura: Bytes;
  emissor: Bytes;
  sujeito: Bytes;
  de: number;
  ate: number;
  curva: { nome: "P-256" | "P-384"; bytes: number };
  spki: Bytes;
  extensoes: Set<string>;
  ehAutoridade: boolean;
};

/** Um BIT STRING sem bits sobrando. */
function bits(no: No): Bytes {
  if (no.tag !== 0x03 || no.valor[0] !== 0) return recusar("bit string");
  return no.valor.slice(1);
}

function lerCertificado(der: Bytes): Certificado {
  const { no, fim } = lerNo(der, 0);
  if (no.tag !== 0x30 || fim !== der.length) recusar("certificado");
  const partes = filhos(no);
  const corpo = um(partes, 0, 0x30);
  const resumo = RESUMOS[oid(um(filhos(um(partes, 1, 0x30)), 0, 0x06))];
  if (!resumo) return recusar("algoritmo do certificado");
  const c = filhos(corpo);
  /* [0] versão (só na v3), número, algoritmo, emissor, validade, sujeito, chave, … */
  const i = c[0]?.tag === 0xa0 ? 1 : 0;
  const validade = filhos(um(c, i + 3, 0x30));
  const spki = um(c, i + 5, 0x30);
  const algoritmo = filhos(um(filhos(spki), 0, 0x30));
  if (oid(um(algoritmo, 0, 0x06)) !== ECDSA) recusar("chave que não é EC");
  const curva = CURVAS[oid(um(algoritmo, 1, 0x06))];
  if (!curva) return recusar("curva");
  const extensoes = new Set<string>();
  let ehAutoridade = false;
  const ext = c.slice(i + 6).find((n) => n.tag === 0xa3);
  if (ext)
    for (const e of filhos(um(filhos(ext), 0, 0x30))) {
      const f = filhos(e);
      const id = oid(um(f, 0, 0x06));
      extensoes.add(id);
      if (id === "2.5.29.19") {
        /* basicConstraints: SEQUENCE { cA BOOLEAN, … } dentro do OCTET STRING. */
        const dentro = filhos(lerNo(um(f, f.length - 1, 0x04).valor, 0).no);
        ehAutoridade = dentro[0]?.tag === 0x01 && dentro[0].valor[0] === 0xff;
      }
    }
  return {
    corpo: corpo.inteiro,
    resumo,
    assinatura: bits(um(partes, 2, 0x03)),
    emissor: um(c, i + 2, 0x30).inteiro,
    sujeito: um(c, i + 4, 0x30).inteiro,
    de: instante(validade[0]!),
    ate: instante(validade[1]!),
    curva,
    spki: spki.inteiro,
    extensoes,
    ehAutoridade,
  };
}

/** A assinatura do certificado (DER: SEQUENCE { r, s }) no formato do WebCrypto (r || s). */
function assinaturaCrua(der: Bytes, bytes: number): Bytes {
  const { no } = lerNo(der, 0);
  const partes = filhos(no);
  const fora = new Uint8Array(bytes * 2);
  [0, 1].forEach((k) => {
    let v = um(partes, k, 0x02).valor;
    while (v.length > bytes && v[0] === 0) v = v.slice(1);
    if (v.length > bytes) recusar("assinatura");
    fora.set(v, bytes * (k + 1) - v.length);
  });
  return fora;
}

const chaveDe = (c: Certificado) =>
  crypto.subtle.importKey("spki", c.spki, { name: "ECDSA", namedCurve: c.curva.nome }, false, [
    "verify",
  ]);

async function assinou(quem: Certificado, filho: Certificado): Promise<boolean> {
  return await crypto.subtle.verify(
    { name: "ECDSA", hash: filho.resumo },
    await chaveDe(quem),
    assinaturaCrua(filho.assinatura, quem.curva.bytes),
    filho.corpo,
  );
}

const iguais = (a: Bytes, b: Bytes) => a.length === b.length && a.every((x, i) => x === b[i]);

async function digital(b: Bytes): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  return [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/* ── O recibo ─────────────────────────────────────────────────────────── */

/** O tamanho de um recibo de verdade fica perto de 6 KB; uma notificação, de 20. */
export const MAIOR_RECIBO = 60_000;

/**
 * Confere um JWS da App Store e devolve o que está escrito nele. Estoura
 * `ReciboInvalido` em qualquer dúvida. `raiz` só muda nos testes.
 */
export async function lerReciboDaApple(
  jws: string,
  raiz: string = RAIZ_DA_APPLE,
): Promise<Record<string, unknown>> {
  if (typeof jws !== "string" || jws.length > MAIOR_RECIBO) return recusar("tamanho");
  const [h, p, a, sobra] = jws.split(".");
  if (!h || !p || !a || sobra !== undefined) return recusar("formato");
  const texto = new TextDecoder();
  let cabeca: { alg?: unknown; x5c?: unknown };
  let corpo: Record<string, unknown>;
  try {
    cabeca = JSON.parse(texto.decode(deBase64Url(h)));
    corpo = JSON.parse(texto.decode(deBase64Url(p)));
  } catch {
    return recusar("json");
  }
  if (!cabeca || !corpo || typeof corpo !== "object") return recusar("json");
  if (cabeca.alg !== "ES256") return recusar("algoritmo");
  const x5c = cabeca.x5c;
  if (!Array.isArray(x5c) || x5c.length !== 3 || !x5c.every((c) => typeof c === "string"))
    return recusar("cadeia");
  const ders = (x5c as string[]).map(deBase64);
  if ((await digital(ders[2]!)) !== raiz) return recusar("raiz");
  const [folha, meio, topo] = ders.map(lerCertificado) as [Certificado, Certificado, Certificado];
  if (!folha.extensoes.has(OID_DA_FOLHA) || !meio.extensoes.has(OID_DO_INTERMEDIARIO))
    return recusar("não é da App Store");
  if (!meio.ehAutoridade || !topo.ehAutoridade || folha.ehAutoridade) return recusar("autoridade");
  if (!iguais(folha.emissor, meio.sujeito) || !iguais(meio.emissor, topo.sujeito))
    return recusar("emissor");
  /* A data assinada pela própria Apple: um recibo antigo continua valendo depois
     de o certificado vencer, e a assinatura abaixo garante que ela é verdadeira. */
  const quando = corpo.signedDate;
  if (typeof quando !== "number") return recusar("sem data");
  if ([folha, meio, topo].some((c) => quando < c.de || quando > c.ate)) return recusar("vencido");
  if (!(await assinou(topo, topo)) || !(await assinou(topo, meio)) || !(await assinou(meio, folha)))
    return recusar("assinatura da cadeia");
  if (folha.curva.nome !== "P-256") return recusar("curva da folha");
  const assinatura = deBase64Url(a);
  if (assinatura.length !== 64) return recusar("assinatura");
  const vale = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    await chaveDe(folha),
    assinatura,
    new TextEncoder().encode(`${h}.${p}`),
  );
  return vale ? corpo : recusar("assinatura do recibo");
}
