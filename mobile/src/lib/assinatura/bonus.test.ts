import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { PRESENTE_DO_PLUS } from "~/config";
import { VERSAO_DOS_TERMOS } from "~/lib/juridico/aceite";
import { PRIVACIDADE } from "~/lib/juridico/privacidade";
import { PRESENTE_NA_PRIVACIDADE, PRESENTE_NOS_TERMOS } from "~/lib/juridico/sementinhas";
import { TERMOS } from "~/lib/juridico/termos";
import {
  etiquetaDoPresente,
  fraseDaFesta,
  FRASE_DA_DIFERENCA,
  ITENS_SIMPLES,
  NO_PALCO,
  NO_VITALICIO,
  oQueOPresenteCompra,
  PLANOS_DO_PRESENTE,
  PRESENTE_DO_PLANO,
  presenteAReceber,
  quandoOPresenteChega,
  simplesQueCabem,
  TEXTO_DO_PRESENTE,
} from "~/lib/assinatura/bonus";
import { PLANOS, PRODUTOS } from "~/lib/assinatura/plano";
import type { ProdutoDaLoja } from "~/lib/assinatura/precos";
import { ITEM_POR_ID } from "~/lib/quartinho/quarto";
import { RARO_POR_ID, RAROS } from "~/lib/quartinho/raros";

const produto = (plano: ProdutoDaLoja["plano"], oferta: ProdutoDaLoja["oferta"] = null) =>
  ({ plano, id: PRODUTOS[plano], precoTexto: "x", preco: 1, moeda: "BRL", oferta }) as const;

describe("o presente de quem assina", () => {
  test("cresce com o plano, e o vitalício é de longe o maior (o dono, 23/12/2026)", () => {
    const n = PLANOS_DO_PRESENTE.map((p) => PRESENTE_DO_PLANO[p]);
    expect([...n].sort((a, b) => a - b)).toEqual(n);
    expect([...PLANOS_DO_PRESENTE].sort()).toEqual([...PLANOS].sort());
    expect(PRESENTE_DO_PLANO.vitalicio).toBeGreaterThanOrEqual(5 * PRESENTE_DO_PLANO.anual);
  });

  test("⚠️ o que a frase promete, o presente compra", () => {
    const soma = (r: "epico" | "lendario") =>
      RAROS.filter((x) => x.raridade === r).map((x) => x.preco);
    const lendarios = soma("lendario").reduce((a, b) => a + b, 0);
    expect(soma("lendario")).toHaveLength(3);
    expect(oQueOPresenteCompra("vitalicio")).toBe(
      "Dá para estes três, os mais raros da Casa, e ainda um épico.",
    );
    expect(PRESENTE_DO_PLANO.vitalicio).toBeGreaterThanOrEqual(
      lendarios + Math.min(...soma("epico")),
    );
    expect(oQueOPresenteCompra("anual")).toBe("Dá para qualquer item épico da Casa, como este.");
    expect(PRESENTE_DO_PLANO.anual).toBeGreaterThanOrEqual(Math.max(...soma("epico")));
    const n = simplesQueCabem(PRESENTE_DO_PLANO.mensal);
    expect(n).toBeGreaterThanOrEqual(5);
    expect(oQueOPresenteCompra("mensal")).toBe(`Dá para ${n} itens simples da Casa, como estes.`);
    expect(ITENS_SIMPLES.slice(0, n).reduce((s, i) => s + i.preco, 0)).toBeLessThanOrEqual(
      PRESENTE_DO_PLANO.mensal,
    );
  });

  test("o que está no palco cabe no presente daquele plano, tudo junto", () => {
    for (const plano of PLANOS_DO_PRESENTE) {
      const total = NO_PALCO[plano].reduce((s, id) => {
        expect(ITEM_POR_ID[id]).toBeDefined();
        const preco = RARO_POR_ID[id]?.preco ?? ITENS_SIMPLES.find((i) => i.id === id)?.preco;
        expect({ id, preco: typeof preco }).toEqual({ id, preco: "number" });
        return s + preco!;
      }, 0);
      expect({ plano, cabe: total <= PRESENTE_DO_PLANO[plano] }).toEqual({ plano, cabe: true });
    }
  });

  test("os três do vitalício são mesmo os mais caros da Casa, e o do anual é um épico", () => {
    const tres = [...RAROS]
      .sort((a, b) => b.preco - a.preco)
      .slice(0, 3)
      .map((r) => r.id as string);
    expect([...NO_PALCO.vitalicio].sort()).toEqual(tres.sort());
    for (const id of NO_PALCO.anual) expect(RARO_POR_ID[id]?.raridade).toBe("epico");
    const simples = ITENS_SIMPLES.slice(0, simplesQueCabem(PRESENTE_DO_PLANO.mensal));
    for (const id of NO_PALCO.mensal) expect(simples.map((i) => i.id)).toContain(id);
  });

  test("quem troca de plano recebe só a diferença, e nunca devolve", () => {
    expect(presenteAReceber("anual", 0)).toBe(1500);
    expect(presenteAReceber("anual", 300)).toBe(1200);
    expect(presenteAReceber("vitalicio", 1500)).toBe(8500);
    expect(presenteAReceber("mensal", 1500)).toBe(0);
    expect(presenteAReceber("mensal", -5)).toBe(300);
  });

  test("nos dias grátis, a tela diz que chega só no primeiro pagamento", () => {
    const gratis = produto("anual", {
      modo: "gratis",
      precoTexto: "",
      periodo: { unidade: "semana", quantidade: 1 },
      repeticoes: 1,
    });
    expect(quandoOPresenteChega(gratis)).toContain("depois dos 7 dias grátis");
    expect(quandoOPresenteChega(produto("vitalicio"))).toContain("uma vez");
    for (const p of PLANOS) expect(quandoOPresenteChega(produto(p))).toContain("não vencem");
  });

  test("a festa não diz que chegou o que ainda não chegou", () => {
    const f = (gratis: boolean, trocou: boolean) =>
      fraseDaFesta({ plano: "anual", gratis, trocou });
    expect(f(true, false)).toContain("no primeiro pagamento");
    expect(f(true, false)).not.toContain("instantes");
    /* Quem trocou recebe menos que o total: o número cheio seria mentira. */
    expect(f(false, true)).not.toMatch(/\d/);
    expect(f(false, false)).toContain("1.500");
  });

  test("explica para que serve, sem pressa inventada nem promessa", () => {
    const textos = [
      ...Object.values(TEXTO_DO_PRESENTE),
      FRASE_DA_DIFERENCA,
      NO_VITALICIO,
      ...PLANOS.flatMap((p) => [
        oQueOPresenteCompra(p),
        etiquetaDoPresente(p),
        fraseDaFesta({ plano: p, gratis: false, trocou: false }),
        fraseDaFesta({ plano: p, gratis: true, trocou: false }),
        fraseDaFesta({ plano: p, gratis: false, trocou: true }),
        quandoOPresenteChega(produto(p)),
      ]),
    ];
    expect(TEXTO_DO_PRESENTE.explica).toMatch(/moeda do app/);
    expect(TEXTO_DO_PRESENTE.explica).toMatch(/Casa/);
    for (const t of textos) {
      expect({ t, mau: /só hoje|últim|corra|aproveite|sorte|grátis para sempre/i.test(t) }).toEqual(
        { t, mau: false },
      );
      expect({ t, voz: /—|–|\p{Extended_Pictographic}|R\$/u.test(t) }).toEqual({ t, voz: false });
    }
  });
});

describe("a chave do presente", () => {
  const ler = (f: string) =>
    semComentarios(readFileSync(join(import.meta.dir, "../..", f), "utf8"));

  test("tela, recibo e documentos mudam juntos, por ela", () => {
    const documentos = JSON.stringify([TERMOS, PRIVACIDADE]);
    for (const t of [PRESENTE_NOS_TERMOS, ...Object.values(PRESENTE_NA_PRIVACIDADE)])
      expect(documentos.includes(t)).toBe(PRESENTE_DO_PLUS);
    const tela = ler("componentes/assinatura/tela.tsx");
    expect(tela).toContain("const comPresente = presenteLigado();");
    expect(tela).toContain("comPresente && produto ? (");
    expect(tela).toContain("loja.comprar(produto.plano, comPresente ? sessao?.user.id : null)");
    expect(ler("lib/assinatura/bancada.ts")).toContain(
      'PRESENTE_DO_PLUS || parametroDaBancada("bonus") === "1"',
    );
    /* Fora da tela, todo pedido ao servidor passa pela chave. */
    for (const f of ["lib/assinatura/loja.ts", "lib/assinatura/usar-plano.ts"])
      for (const linha of ler(f).split("\n"))
        if (/void (loja\.)?entregarPresente\(/.test(linha))
          expect(linha).toContain("if (PRESENTE_DO_PLUS");
  });

  test("os documentos dizem quando chega, a diferença, a devolução e o que se guarda", () => {
    for (const dito of ["depois do primeiro pagamento", "dias grátis", "diferença", "não vencem"])
      expect(PRESENTE_NOS_TERMOS).toContain(dito);
    expect(PRESENTE_NOS_TERMOS).toContain("saem do saldo");
    expect(PRESENTE_NA_PRIVACIDADE.guarda).toContain("não recebe os dados do seu cartão");
    expect(PRESENTE_NA_PRIVACIDADE.vaiParaAApple).toContain("sem o seu nome nem o seu e-mail");
  });

  test.skipIf(!PRESENTE_DO_PLUS)("ligada, pede o aceite de uma versão nova dos Termos", () => {
    expect(VERSAO_DOS_TERMOS > "2026-12-22").toBe(true);
  });
});
