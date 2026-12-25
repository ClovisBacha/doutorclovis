import { describe, expect, test } from "bun:test";
import {
  acessoCompleto,
  decidirPortao,
  destinoDepois,
  ehDoPlano,
  emOrdemDaProva,
  minutosLiberados,
  minutosQueValem,
  NOME_DO_PLANO,
  origemValida,
  paraOBebe,
  planoAtual,
  planoDoProduto,
  PRODUTOS,
  RECURSOS,
  rotaDaOferta,
  SONS_DA_PROVA,
  somLiberado,
  temaLiberado,
  temaQueVale,
  TEMA_DA_PROVA,
  temProva,
  TEXTO_DO_CONVITE,
  tituloDoConvite,
  type Recurso,
} from "~/lib/assinatura/plano";
import { familiasDeSom } from "@/lib/som-receitas";
import { temasDisponiveis } from "~/lib/jornada/meditacao";

const TODOS = Object.keys(RECURSOS) as Recurso[];

describe("os produtos da Apple", () => {
  test("os três IDs do App Store Connect, no Bundle ID do app", () => {
    expect(PRODUTOS).toEqual({
      anual: "br.com.obstetrica.app.plano.anual",
      mensal: "br.com.obstetrica.app.plano.mensal",
      vitalicio: "br.com.obstetrica.app.plano.vitalicio",
    });
    for (const id of Object.values(PRODUTOS))
      expect(id.startsWith("br.com.obstetrica.app.")).toBe(true);
  });

  test("o produto diz o plano, e um produto de fora não é nosso", () => {
    expect(planoDoProduto(PRODUTOS.vitalicio)).toBe("vitalicio");
    expect(planoDoProduto("br.com.outro.app.plano")).toBeNull();
  });
});

describe("o que é grátis e o que é do Plus", () => {
  test("grátis: a semana, a Bolha, a aula de hoje, a trilha, a Casa, as amigas, o perfil e a gratidão", () => {
    for (const r of [
      "semana",
      "bolha",
      "aulaDeHoje",
      "trilha",
      "casa",
      "amigas",
      "perfil",
      "gratidao",
    ] as const) {
      expect({ r, doPlano: ehDoPlano(r) }).toEqual({ r, doPlano: false });
    }
  });

  test("do Plus: respirar, os sons, mexer, ler para o bebê, para vocês dois e rever aulas", () => {
    for (const r of ["meditar", "sons", "mexer", "ler", "casal", "reverAulas"] as const) {
      expect({ r, doPlano: ehDoPlano(r) }).toEqual({ r, doPlano: true });
    }
  });

  test("o nome do plano é um só", () => {
    expect(NOME_DO_PLANO).toBe("Mãe Esperta Plus");
  });

  test("as quatro atividades do dia têm uma parte grátis; só o Para vocês dois não tem", () => {
    for (const r of ["meditar", "sons", "mexer", "ler"] as const)
      expect({ r, prova: temProva(r) }).toEqual({ r, prova: true });
    expect(temProva("casal")).toBe(false);
    /* Uma prova só existe em atividade do plano. */
    for (const r of TODOS) if (temProva(r)) expect(ehDoPlano(r)).toBe(true);
  });

  test("a lista não tem socorro, documentos nem a conta: esses nunca têm portão", () => {
    const nomes = TODOS.join(" ").toLowerCase();
    expect(nomes).not.toMatch(/sos|socorro|192|termos|privacidade|copia|excluir|conta/);
  });
});

describe("o portão", () => {
  const base = { chaveLigada: true, emCuidado: false, conhecido: true, temPlano: false };

  test("com a chave DESLIGADA, tudo abre — inclusive sem saber do plano", () => {
    for (const recurso of TODOS) {
      for (const conhecido of [true, false]) {
        expect(decidirPortao({ ...base, chaveLigada: false, recurso, conhecido })).toBe("liberado");
      }
    }
  });

  test("no Modo Cuidado (luto) nunca há venda", () => {
    for (const recurso of TODOS) {
      expect(decidirPortao({ ...base, emCuidado: true, recurso })).toBe("liberado");
    }
  });

  test("o grátis abre; o do plano abre para quem tem e convida quem não tem", () => {
    expect(decidirPortao({ ...base, recurso: "trilha" })).toBe("liberado");
    expect(decidirPortao({ ...base, recurso: "casal" })).toBe("convite");
    expect(decidirPortao({ ...base, recurso: "casal", temPlano: true })).toBe("liberado");
  });

  test("sem saber ainda, espera (não pisca o convite para quem assina)", () => {
    expect(decidirPortao({ ...base, recurso: "casal", conhecido: false })).toBe("esperando");
  });

  test("com uma parte grátis, a porta abre para todas, na hora", () => {
    for (const recurso of ["meditar", "sons", "mexer", "ler"] as const)
      for (const conhecido of [true, false])
        expect(decidirPortao({ ...base, recurso, conhecido })).toBe("liberado");
  });
});

describe("a atividade inteira, ou só a prova", () => {
  const base = {
    chaveLigada: true,
    emCuidado: false,
    conhecido: true,
    temPlano: false,
    recurso: "sons" as Recurso,
  };

  test("só há cadeado com a venda ligada, fora do luto, e sabendo que ela não tem", () => {
    expect(acessoCompleto(base)).toBe(false);
    expect(acessoCompleto({ ...base, chaveLigada: false })).toBe(true);
    expect(acessoCompleto({ ...base, emCuidado: true })).toBe(true);
    expect(acessoCompleto({ ...base, conhecido: false })).toBe(true);
    expect(acessoCompleto({ ...base, temPlano: true })).toBe(true);
    expect(acessoCompleto({ ...base, recurso: "trilha" })).toBe(true);
  });

  test("respirar: o tema sem palavras, com um ou dois minutos", () => {
    expect(minutosLiberados("meditar", 2, false)).toBe(true);
    expect(minutosLiberados("meditar", 5, false)).toBe(false);
    expect(minutosLiberados("meditar", 10, true)).toBe(true);
    /* O padrão da tela (5) vira o maior da prova, e nunca um botão trancado. */
    expect(minutosQueValem("meditar", 5, false)).toBe(2);
    expect(minutosQueValem("meditar", 1, false)).toBe(1);
    expect(minutosQueValem("meditar", 5, true)).toBe(5);
    expect(minutosQueValem("mexer", 10, false)).toBe(2);
  });

  test("o tema grátis existe na gestação, no pós-parto e no luto, e vale no lugar do trancado", () => {
    for (const posParto of [false, true])
      for (const cuidado of [false, true]) {
        const temas = temasDisponiveis({ cuidado, posParto });
        expect(temas.some((t) => t.tema === TEMA_DA_PROVA)).toBe(true);
        for (let i = 0; i < temas.length; i++) {
          expect(temaQueVale(temas, i, true)).toBe(i);
          expect(temaLiberado(temas[temaQueVale(temas, i, false)]!.tema, false)).toBe(true);
        }
        const ordem = emOrdemDaProva(temas, false);
        expect(ordem[0]!.tema).toBe(TEMA_DA_PROVA);
        expect([...ordem].sort()).toEqual([...temas].sort());
        expect(emOrdemDaProva(temas, true)).toBe(temas);
      }
  });

  test("os sons grátis existem no catálogo, e o resto é do Plus", () => {
    const todos = familiasDeSom(false).flatMap((f) => f.sons);
    for (const s of SONS_DA_PROVA) expect(todos).toContain(s);
    expect(todos.filter((s) => somLiberado(s, false)).length).toBe(SONS_DA_PROVA.length);
    expect(todos.every((s) => somLiberado(s, true))).toBe(true);
  });
});

describe("o direito", () => {
  const agora = Date.parse("2026-11-20T12:00:00-03:00");

  test("uma assinatura nossa valendo, ou o vitalício", () => {
    expect(planoAtual([{ produto: PRODUTOS.anual, expiraEm: agora + 1000 }], agora)).toBe("anual");
    expect(planoAtual([{ produto: PRODUTOS.mensal }], agora)).toBe("mensal");
    expect(planoAtual([{ produto: PRODUTOS.vitalicio }], agora)).toBe("vitalicio");
  });

  test("quem assina e comprou o vitalício tem o vitalício", () => {
    expect(
      planoAtual(
        [{ produto: PRODUTOS.mensal, expiraEm: agora + 9 }, { produto: PRODUTOS.vitalicio }],
        agora,
      ),
    ).toBe("vitalicio");
  });

  test("vencida, revogada (reembolso) ou de outro produto não vale", () => {
    expect(planoAtual([{ produto: PRODUTOS.anual, expiraEm: agora - 1 }], agora)).toBeNull();
    expect(planoAtual([{ produto: PRODUTOS.vitalicio, revogadaEm: agora - 5 }], agora)).toBeNull();
    expect(planoAtual([{ produto: "br.com.obstetrica.app.outra" }], agora)).toBeNull();
    expect(planoAtual([], agora)).toBeNull();
  });
});

describe("a navegação da tela de venda", () => {
  test("o depois é uma rota do app, nunca um endereço de fora", () => {
    expect(destinoDepois("/ritual")).toBe("/ritual");
    expect(destinoDepois(" /jornada ")).toBe("/jornada");
    for (const ruim of ["//site.com", "https://site.com", "ritual", "", null, 3, "/a\\b"]) {
      expect(destinoDepois(ruim)).toBeNull();
    }
  });

  test("a origem é uma das três do contrato", () => {
    expect(origemValida("plano")).toBe("plano");
    expect(origemValida("portao")).toBe("portao");
    expect(origemValida("perfil")).toBe("perfil");
    expect(origemValida("outra")).toBeNull();
  });

  test("o cadeado abre a tela do plano na atividade dele", () => {
    expect(rotaDaOferta("sons")).toBe("/assinatura?origem=portao&foco=sons");
  });
});

/** As palavras que dariam gênero ao bebê, ou que prometem efeito de saúde. */
const GENERO = /\b(ele|ela|dele|dela|nele|nela|do bebê dele|da [A-Z]|do [A-Z])\b/;
const PROMESSA =
  /reduz|diminu|melhora|ansiedade|estresse|insônia|sono melhor|faz bem|saudável|cura|tratamento|você deve|garant/i;

describe("o que a tela diz", () => {
  test("o bebê pelo nome, sem artigo (o artigo diria o gênero), ou 'o bebê'", () => {
    expect(paraOBebe("Helena")).toBe("Helena");
    expect(paraOBebe("  ")).toBe("o bebê");
    expect(paraOBebe(null)).toBe("o bebê");
  });

  test("nenhum texto dá gênero ao bebê nem promete efeito de saúde", () => {
    const textos = [
      ...TODOS.map((r) => (RECURSOS[r] as { prova?: string | null }).prova ?? ""),
      TEXTO_DO_CONVITE,
      ...TODOS.flatMap((r) => [tituloDoConvite(r, "Helena"), tituloDoConvite(r, null)]),
    ];
    for (const t of textos) {
      expect({ t, genero: GENERO.test(t) }).toEqual({ t, genero: false });
      expect({ t, promessa: PROMESSA.test(t) }).toEqual({ t, promessa: false });
      /* Sem travessão nem emoji, como as falas da Bolha. */
      expect({ t, tracao: /—|–/.test(t) }).toEqual({ t, tracao: false });
    }
  });
});
