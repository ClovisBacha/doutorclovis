import {
  CANTINHO_BY_ID,
  CANTINHO_COMPLETION_MIN,
  CANTINHO_COMPLETIONIST_ID,
  CANTINHO_ITEMS,
  cantinhoCategoriasCompletas,
  isCantinhoCollectionComplete,
} from "@/lib/cantinho";
import { CONJUNTOS, bonusDoConjunto } from "@/lib/conjuntos";
import { BONUS_INFLUENCIADORA } from "@/lib/economia-sementinhas";
import { faltamTrofeus } from "@/lib/trofeus";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import {
  comprarDoCantinho,
  lerCantinho,
  type CompraDoCantinho,
  type LeituraDoCantinho,
} from "~/servidor/cantinho";
import { lerCarteira } from "~/servidor/economia";
import {
  comprarNaLojaPorFase,
  lerMinhasSementinhas,
  lerTabelaDaLojaPorFase,
} from "~/servidor/loja-por-fase";
import { linhasDaTabela, type ItemPorFase } from "~/lib/jornada/loja-por-fase";
import { linhasDosRaros, raroDaLoja, type SementinhasDela } from "~/lib/quartinho/raros";
import {
  aplicarCodigoDeQuemIndicou,
  enviarDepoimento,
  lerIndicacao,
  lerMeuDepoimento,
  type StatusDoDepoimento,
} from "~/servidor/ganhos";

/**
 * O Cantinho visto pelo app: as funções do servidor com as duas regras da
 * economia da Jornada — NUNCA lançam (falha vira `null`, que a tela mostra como
 * falha, e nunca como saldo zero), e na bancada não chamam o servidor.
 *
 *   ?bancada=1        os seis primeiros itens sem Premium, 420 🌱, 12 🏆 — os
 *                     mesmos números da bancada do site (/preview-cantinho)
 *   &vazio=1          só o que o servidor dá a todas (os itens grátis)
 *   &itens=a,b  &clima=c   itens a mais (bichos, luzes, o ar da trilha)
 *   &saldo=N  &trofeus=N  &fundo=<id do cenário em uso>
 *   &semfase=1        o banco ainda sem APLICAR_LOJA_POR_FASE.sql (a vitrine de antes)
 *   &itens=raro-cabaninha,…  os raros da Casa, pelo id do banco
 */

export type CantinhoOk = Extract<LeituraDoCantinho, { ok: true }> & {
  /** O saldo do banco e o ritmo dela, quando o banco já sabe contar. */
  dela?: SementinhasDela | null;
};

const espera = (ms = 250) => new Promise((r) => setTimeout(r, ms));

/** O que o servidor dá a todas sem compra (`FREE_ITEM_IDS` de cantinho.functions.ts). */
const GRATIS = CANTINHO_ITEMS.filter((i) => i.price <= 0 && i.id !== CANTINHO_COMPLETIONIST_ID).map(
  (i) => i.id,
);

/** A posse como o servidor a devolve: grátis sempre, e a Coroa assim que a coleção fecha. */
function comoOServidor(
  owned: Iterable<string>,
): Pick<CantinhoOk, "owned" | "collectionComplete" | "collectionOwned" | "collectionTotal"> {
  const ids = new Set([...owned, ...GRATIS]);
  const completa = isCantinhoCollectionComplete(ids);
  if (completa) ids.add(CANTINHO_COMPLETIONIST_ID);
  return {
    owned: [...ids],
    collectionComplete: completa,
    collectionOwned: cantinhoCategoriasCompletas(ids),
    collectionTotal: CANTINHO_COMPLETION_MIN,
  };
}

/* A bancada guarda o que "comprou" em memória: a tela troca de estado como na
   produção, sem servidor nenhum. */
let bancada: CantinhoOk | null = null;

function cantinhoDaBancada(): CantinhoOk {
  if (bancada) return bancada;
  const vazio = parametroDaBancada("vazio") === "1";
  /* Os MESMOS seis da bancada do site: os primeiros itens sem Premium. */
  const comprados = vazio
    ? []
    : CANTINHO_ITEMS.filter((i) => !i.premium)
        .slice(0, 6)
        .map((i) => i.id);
  /* `&itens=` e `&clima=`: o que mais ela "tem", para fotografar o que não
     está nos seis (os bichos que andam, as luzes, o ar da trilha). */
  for (const nome of ["itens", "clima"]) {
    for (const id of (parametroDaBancada(nome) ?? "").split(","))
      if (CANTINHO_BY_ID[id.trim()] || raroDaLoja(id.trim())) comprados.push(id.trim());
  }
  bancada = {
    ok: true,
    balance: Number(parametroDaBancada("saldo") ?? 420),
    premium: false,
    equippedFundo: parametroDaBancada("fundo") ?? null,
    trofeus: Number(parametroDaBancada("trofeus") ?? 12),
    ...comoOServidor(comprados),
  };
  /* O ritmo de exemplo: uma mãe que faz a aula e um ou dois cuidados por dia. */
  bancada.dela = { saldo: bancada.balance, ganhou: 420, dias: 14 };
  return bancada;
}

export async function lerOCantinho(): Promise<CantinhoOk | null> {
  if (ehBancada()) {
    await espera();
    return { ...cantinhoDaBancada() };
  }
  try {
    const r = await lerCantinho();
    if (!r || !r.ok) return null;
    /* Depois da leitura do servidor, e não junto: ela pode pagar algo na hora. */
    const dela = await lerMinhasSementinhas();
    return { ...r, balance: dela?.saldo ?? r.balance, dela };
  } catch {
    return null;
  }
}

/** Na bancada, um pacote "comprado" (`/sementinhas?bancada=1`) cai no saldo de exemplo. */
export function somarNaBancada(n: number): void {
  if (!ehBancada()) return;
  const b = cantinhoDaBancada();
  b.balance += n;
  if (b.dela) b.dela = { ...b.dela, saldo: b.balance };
}

/**
 * O saldo e o ritmo dela, direto do banco (o fim de um exercício mostra a meta
 * com ele). `null`: o banco ainda não sabe contar, ou a leitura falhou.
 */
export async function lerASementeira(): Promise<SementinhasDela | null> {
  if (ehBancada()) {
    await espera();
    return cantinhoDaBancada().dela ?? null;
  }
  return lerMinhasSementinhas();
}

/**
 * A loja por fase (`~/lib/jornada/loja-por-fase`): o que abre em cada semana,
 * lido do banco. `null` = o banco ainda não tem a tabela (ou a leitura falhou):
 * a vitrine fica a de antes, sem itens que ela não conseguiria comprar.
 */
export async function lerALojaPorFase(): Promise<Map<string, ItemPorFase> | null> {
  if (ehBancada()) {
    if (parametroDaBancada("semfase") === "1") return null;
    return new Map(
      [...linhasDaTabela(), ...linhasDosRaros()].map((l) => [
        l.item_id,
        { preco: l.preco, semana: l.semana_minima },
      ]),
    );
  }
  try {
    return await lerTabelaDaLojaPorFase();
  } catch {
    return null;
  }
}

/**
 * Compra um item. Na bancada, as mesmas recusas do servidor (já possui, saldo,
 * troféus) e o mesmo bônus de conjunto, para a tela passar pelos mesmos
 * caminhos que a produção. `daFase` = um item da loja por fase, vendido pela
 * função do banco (a compra do servidor do site recusa todo Premium).
 */
export async function comprarItem(
  itemId: string,
  daFase = false,
): Promise<CompraDoCantinho | null> {
  if (ehBancada()) {
    await espera(500);
    const b = cantinhoDaBancada();
    const preco = raroDaLoja(itemId)?.preco ?? CANTINHO_BY_ID[itemId]?.price;
    if (preco == null) return { ok: false, error: "Item inexistente" };
    if (b.owned.includes(itemId))
      return {
        ok: false,
        error: "Você já tem este item 💛",
        motivo: "ja_possui",
        balance: b.balance,
      };
    if (faltamTrofeus(itemId, b.trofeus) > 0)
      return { ok: false, error: "Ainda faltam troféus para este item 🏆" };
    if (b.balance < preco)
      return {
        ok: false,
        error: "Sementinhas insuficientes 🌱",
        motivo: "saldo_insuficiente",
        balance: b.balance,
      };
    const antes = new Set(b.owned);
    Object.assign(b, comoOServidor([...b.owned, itemId]));
    const novos = CONJUNTOS.filter(
      (c) => c.itens.every((id) => b.owned.includes(id)) && !c.itens.every((id) => antes.has(id)),
    );
    const bonusNovo = novos.reduce((s, c) => s + bonusDoConjunto(c), 0);
    b.balance = b.balance - preco + bonusNovo;
    return {
      ok: true,
      balance: b.balance,
      itemId,
      conjuntosNovos: novos.map((c) => c.id),
      bonusNovo,
    };
  }
  try {
    return daFase ? await comprarNaLojaPorFase(itemId) : await comprarDoCantinho({ itemId });
  } catch {
    return null;
  }
}

/* ── O "Ganhe mais Sementinhas" ─────────────────────────────────────────── */

export type Indicacao = { codigo: string | null; amigas: number };

export async function lerAIndicacao(): Promise<Indicacao | null> {
  if (ehBancada()) {
    await espera();
    return { codigo: "MARIA7", amigas: 2 };
  }
  try {
    const r = await lerIndicacao();
    return r && r.ok ? { codigo: r.code, amigas: r.count } : null;
  } catch {
    return null;
  }
}

export type Depoimento = {
  texto: string;
  nome: string | null;
  status: StatusDoDepoimento;
} | null;

/** `undefined` = não consegui ler (o cartão se esconde); `null` = ela ainda não escreveu. */
export async function lerODepoimento(): Promise<Depoimento | undefined> {
  if (ehBancada()) {
    await espera();
    const s = parametroDaBancada("depoimento");
    if (s === "pendente" || s === "aprovado" || s === "recusado")
      return {
        texto: "O app me acalmou nas noites em que eu achava que tinha algo errado. 💛",
        nome: "Mariana, mamãe da Alice",
        status: s === "pendente" ? "pending" : s === "aprovado" ? "approved" : "rejected",
      };
    return null;
  }
  try {
    const r = await lerMeuDepoimento();
    if (!r || !r.ok) return undefined;
    return r.testimonial
      ? { texto: r.testimonial.body, nome: r.testimonial.displayName, status: r.testimonial.status }
      : null;
  } catch {
    return undefined;
  }
}

/** `true` = foi para a análise do médico; o texto de erro, quando não foi. */
export async function mandarDepoimento(texto: string, nome: string): Promise<true | string> {
  if (ehBancada()) {
    await espera(400);
    return true;
  }
  try {
    const r = await enviarDepoimento({ body: texto, displayName: nome || undefined });
    if (r && r.ok) return true;
    return (r && !r.ok && r.error) || "Não foi possível enviar";
  } catch {
    return "Sem conexão agora — tente de novo em instantes.";
  }
}

export type CodigoAplicado =
  | { tipo: "aplicado"; bonus: number }
  | { tipo: "invalido" }
  | { tipo: "ja-tinha" }
  | { tipo: "falhou" };

export async function aplicarOCodigo(codigo: string): Promise<CodigoAplicado> {
  if (ehBancada()) {
    await espera(400);
    return codigo.trim().toUpperCase() === "ERRADO"
      ? { tipo: "invalido" }
      : { tipo: "aplicado", bonus: BONUS_INFLUENCIADORA };
  }
  try {
    const r = await aplicarCodigoDeQuemIndicou({ codigo });
    if (!r || !r.ok) return { tipo: "falhou" };
    if (r.atribuido) return { tipo: "aplicado", bonus: r.bonus };
    if (r.invalido) return { tipo: "invalido" };
    if (r.jaTinha) return { tipo: "ja-tinha" };
    return { tipo: "falhou" };
  } catch {
    return { tipo: "falhou" };
  }
}

export type Lancamento = { quantidade: number; motivo: string | null; quando: string };

/** As últimas movimentações (o extrato da Loja de Sementinhas do site). */
export async function lerExtrato(): Promise<Lancamento[] | null> {
  if (ehBancada()) {
    await espera();
    return [
      { quantidade: 5, motivo: "Check-in diário", quando: "2026-10-14T09:12:00-03:00" },
      { quantidade: -22, motivo: "Compra: Joaninha", quando: "2026-10-13T20:40:00-03:00" },
      { quantidade: 20, motivo: "Dia de cinco estrelas", quando: "2026-10-13T19:02:00-03:00" },
      { quantidade: 14, motivo: "Aula do dia", quando: "2026-10-13T08:30:00-03:00" },
    ];
  }
  try {
    const r = await lerCarteira();
    if (!r || !r.ok) return null;
    return (r.recent ?? []).map((l) => ({
      quantidade: l.amount,
      motivo: l.reason ?? null,
      quando: l.created_at,
    }));
  } catch {
    return null;
  }
}
