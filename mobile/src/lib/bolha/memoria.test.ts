import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import {
  assuntoDoMomento,
  ehDiaDasMaes,
  mesesCompletosHoje,
  recadoDoDia,
} from "~/lib/bolha/assuntos";
import {
  abrirConversa,
  anotarFala,
  lembrarDaResposta,
  menu,
  ordemDaSugestao,
  outroAssunto,
  podePerguntar,
  proximaPergunta,
  responder,
  responderAoHumor,
  type ContextoDaBolha,
  type Fala,
  type HumorDela,
  type Resposta,
} from "~/lib/bolha/conversa";
import { copiaDoCaderninho, oQueElaSabe } from "~/lib/bolha/o-que-sabe";
import { POCOS_DO_POS, TODOS_OS_POCOS } from "~/lib/bolha/falas";
import {
  desdeQuando,
  esquecerLembrancas,
  esquecerTudo,
  guardarLembrancas,
  lembrarGosto,
  lembrarHumor,
  lerMemoria,
  MEMORIA_VAZIA,
  pularPergunta,
  responderPergunta,
  somarDias,
  verQuartinho,
  visitar,
  type MemoriaDaBolha,
} from "~/lib/bolha/memoria";
import { PERGUNTAS, respostaNaFrase } from "~/lib/bolha/perguntas";
import type { ChaveDoCuidado } from "~/lib/jornada/hoje";
import { desafioDoPos } from "~/lib/jornada/pos-parto";
import { PRIVACIDADE } from "~/lib/juridico/privacidade";
import { RESPOSTAS_VAZIAS } from "~/lib/plano/respostas";

/**
 * A BOLHA QUE LEMBRA (16/12/2026). O dono: "todos os dias de uma maneira
 * personalizada, de uma maneira que nunca pareça igual". Aqui ela conversa com
 * mães de mentira durante meses, e a conta é feita nas falas prontas.
 */

const HOJE = "2026-03-10";

const ctx = (m: MemoriaDaBolha, mais: Partial<ContextoDaBolha> = {}): ContextoDaBolha => ({
  hora: 9,
  D: 171,
  modo: "gestacao",
  nomeDela: "Marina Costa",
  nomeDoBebe: "Helena",
  semana: 24,
  feitos: [],
  chama: 2,
  hoje: HOJE,
  memoria: visitar(m, HOJE),
  ...mais,
});

/** Uma mãe que abre todo dia: como ela estava, e o que respondeu. */
function meses(o: {
  dias: number;
  D0: number;
  hora: number;
  pos?: boolean;
  humor: (i: number) => HumorDela;
}) {
  let m = verQuartinho(MEMORIA_VAZIA, ["comoda"], HOJE);
  let dia = HOJE;
  const aberturas: string[] = [];
  const respostas: string[] = [];
  const perguntas: number[] = [];
  let ontem: ChaveDoCuidado[] = [];
  for (let i = 0; i < o.dias; i++, dia = somarDias(dia, 1)) {
    const D = o.D0 + i;
    if (i % 6 === 5)
      m = guardarLembrancas(m, [
        { texto: `uma coisa boa do dia ${i}`, quando: dia },
        ...m.lembrancas,
      ]);
    if (i % 25 === 10) m = verQuartinho(m, [...m.itens!.vistos, `item-${i}`], dia);
    m = visitar(m, dia);
    let c: ContextoDaBolha = {
      hora: o.hora,
      D,
      modo: o.pos ? "pos" : "gestacao",
      nomeDela: "Marina",
      nomeDoBebe: "Helena",
      semana: Math.floor(D / 7),
      feitos: [],
      chama: i + 1,
      hoje: dia,
      memoria: m,
      ontemFeitos: ontem,
      novoNaCasa: "abajur de lua",
      faltam: 280 - D,
      plano: {
        sentir: "animada",
        preocupacoes: ["tempo"],
        pilares: ["calma", "vinculo"],
        primeira: true,
      },
      doPos: o.pos
        ? {
            desafio: desafioDoPos(D)?.label ?? null,
            desafioFeito: false,
            leituraFeita: false,
            formou: false,
          }
        : undefined,
    };
    let f: Fala = abrirConversa(c);
    aberturas.push(f.texto);
    let r: Resposta | undefined = f.respostas.find(
      (x) => x.tipo === "humor" && x.humor === o.humor(i),
    );
    for (let passo = 0; r && passo < 5; passo++) {
      m = lembrarDaResposta(m, f, r, c);
      c = { ...c, memoria: m, humor: c.humor ?? o.humor(i) };
      const proxima = responder(c, r);
      if (!proxima) {
        ontem = r.tipo === "abrir" ? [r.destino as ChaveDoCuidado] : [];
        break;
      }
      f = proxima;
      respostas.push(f.texto);
      if (f.respostas.some((x) => x.tipo === "pular")) perguntas.push(i);
      r = f.escrever
        ? {
            id: "escrita",
            rotulo: "x",
            tipo: "contar",
            pergunta: f.escrever.pergunta,
            valor: "bolo de fubá",
            seguir: f.escrever.seguir,
          }
        : (f.respostas.find((x) => x.tipo === "contar") ??
          f.respostas.find((x) => x.tipo === "abrir"));
    }
    m = anotarFala(m, f, dia);
  }
  return { aberturas, respostas, perguntas, m };
}

/** De quantos em quantos dias a mesma fala inteira voltou (infinito: nunca). */
function menorVolta(textos: readonly string[]): number {
  const visto = new Map<string, number>();
  let menor = Number.POSITIVE_INFINITY;
  textos.forEach((t, i) => {
    const antes = visto.get(t);
    if (antes != null) menor = Math.min(menor, i - antes);
    visto.set(t, i);
  });
  return menor;
}

const VARIADO: readonly HumorDela[] = [
  "Bem",
  "Cansada",
  "Ótima",
  "Normal",
  "Bem",
  "Cansada",
  "Cansada",
  "Cansada",
  "Enjoada",
  "Bem",
];

describe("nunca parece igual", () => {
  test("189 dias seguidos, de manhã e à noite: a abertura não se repete em menos de um mês", () => {
    for (const hora of [9, 21])
      for (const humor of [
        (i: number) => VARIADO[(i * 3) % VARIADO.length]!,
        () => "Bem" as const,
        () => "Cansada" as const,
      ]) {
        const { aberturas, respostas } = meses({ dias: 189, D0: 91, hora, humor });
        expect(new Set(aberturas).size).toBeGreaterThan(175);
        expect(menorVolta(aberturas)).toBeGreaterThanOrEqual(30);
        expect(menorVolta(respostas)).toBeGreaterThanOrEqual(21);
      }
  });

  test("as 12 semanas do pós-parto também", () => {
    const { aberturas } = meses({
      pos: true,
      dias: 84,
      D0: 7,
      hora: 9,
      humor: (i) => (["Bem", "Cansada", "Triste", "Ótima"] as const)[i % 4]!,
    });
    expect(menorVolta(aberturas)).toBeGreaterThanOrEqual(60);
  });

  test("a abertura é curta, para as carinhas caberem na tela: metade em três linhas (16/12/2026)", () => {
    for (const hora of [9, 21]) {
      const { aberturas } = meses({
        dias: 189,
        D0: 91,
        hora,
        humor: (i) => VARIADO[i % VARIADO.length]!,
      });
      const letras = aberturas.map((t) => t.length).sort((a, b) => a - b);
      expect(letras[Math.floor(letras.length / 2)]!).toBeLessThanOrEqual(95);
      expect(letras[Math.floor(letras.length * 0.9)]!).toBeLessThanOrEqual(120);
    }
  });

  test("a fala cabe no balão: até 230 letras", () => {
    const { aberturas, respostas } = meses({
      dias: 210,
      D0: 60,
      hora: 9,
      humor: (i) => VARIADO[i % VARIADO.length]!,
    });
    expect([...aberturas, ...respostas].filter((t) => t.length > 230)).toEqual([]);
  });

  test("reabrir no mesmo período é a mesma conversa; tocar na Bolha traz outro assunto", () => {
    let c = ctx(lembrarHumor(MEMORIA_VAZIA, "Cansada", "2026-03-09"));
    const primeira = abrirConversa(c);
    c = { ...c, memoria: anotarFala(c.memoria!, primeira, HOJE) };
    expect(abrirConversa(c).texto).toBe(primeira.texto);
    const toques = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const f = outroAssunto(c);
      toques.add(f.texto);
      c = { ...c, memoria: anotarFala(c.memoria!, f, HOJE) };
    }
    expect(toques.size).toBe(6);
    expect(toques.has(primeira.texto)).toBe(false);
  });

  test("cada frase tem o seu id, e nenhum molde fica sem trocar", () => {
    const ids = [...TODOS_OS_POCOS, ...POCOS_DO_POS].flat().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const { aberturas, respostas } = meses({ dias: 120, D0: 91, hora: 9, humor: () => "Bem" });
    expect([...aberturas, ...respostas].filter((t) => /[{}]/.test(t))).toEqual([]);
    /* Sem nome nenhum: nada de "Bom dia, ." nem de molde cru. */
    for (let D = 7; D <= 300; D++) {
      const f = abrirConversa({
        ...ctx(MEMORIA_VAZIA),
        D,
        nomeDela: null,
        nomeDoBebe: null,
        semana: Math.floor(D / 7),
      });
      expect(f.texto).not.toMatch(/[{}]|, \./);
    }
  });

  test("um recado para cada dia da gestação e do 4º trimestre", () => {
    const todos: string[] = [];
    for (let D = 7; D <= 300; D++) todos.push(recadoDoDia("gestacao", D)!.texto);
    for (let D = 7; D <= 90; D++) todos.push(recadoDoDia("pos", D)!.texto);
    expect(new Set(todos).size).toBe(294 + 84);
    expect(todos.filter((t) => t.length > 120)).toEqual([]);
  });
});

describe("ela lembra", () => {
  test("ontem cansada: a conversa abre por aí, já perguntando de hoje", () => {
    const f = abrirConversa(ctx(lembrarHumor(MEMORIA_VAZIA, "Cansada", "2026-03-09")));
    expect(f.ditas.some((d) => d.assunto === "ontem")).toBe(true);
    /* A frase de ontem já pergunta: não vem um segundo "como você está?". */
    expect(f.ditas).toHaveLength(2);
    expect(["ola-manha", "ola-curto-manha"]).toContain(f.ditas[0]!.lugar);
    expect(f.ditas[1]!.lugar).toBe("assunto");
    expect(f.texto).toMatch(/\?$/);
  });

  test("de cansada para bem, a Bolha nota a virada", () => {
    const c = ctx(lembrarHumor(MEMORIA_VAZIA, "Cansada", "2026-03-09"));
    expect(responderAoHumor(c, "Bem").ditas[0]!.id).toStartWith("virada-melhorou");
    expect(responderAoHumor(c, "Cansada").ditas[0]!.id).toStartWith("virada-cansada-de-novo");
  });

  test("o que ela contou volta dias depois, com as palavras dela", () => {
    const m = responderPergunta(MEMORIA_VAZIA, "canta-para-a-barriga", "Aquarela", "2026-03-02");
    const voltas = new Set<string>();
    let c = ctx(m);
    for (let i = 0; i < 8; i++) {
      const f = outroAssunto(c);
      voltas.add(f.texto);
      c = { ...c, memoria: anotarFala(c.memoria!, f, HOJE) };
    }
    expect([...voltas].some((t) => t.includes("“Aquarela”"))).toBe(true);
    /* No dia seguinte ainda é cedo. */
    const cedo = assuntoDoMomento(
      ctx(responderPergunta(MEMORIA_VAZIA, "musica", "Aquarela", "2026-03-08")),
      "assunto",
    );
    expect(cedo?.chave).not.toBe("contou");
  });

  test("alguém entra na frase pelo nome, e 'minha irmã' vira 'a sua irmã'", () => {
    const p = PERGUNTAS.find((x) => x.id === "quem-faz-rir")!;
    expect(respostaNaFrase(p, "Minha irmã")).toBe("a sua irmã");
    expect(respostaNaFrase(p, "Bia")).toBe("Bia");
    expect(respostaNaFrase(PERGUNTAS.find((x) => x.id === "musica")!, "Aquarela.")).toBe(
      "“Aquarela”",
    );
  });

  test("a coisa boa guardada volta depois de duas semanas, e só a que cabe no balão", () => {
    const m = guardarLembrancas(MEMORIA_VAZIA, [
      { texto: "x".repeat(140), quando: "2026-02-01" },
      { texto: "minha mãe trouxe bolo de fubá", quando: "2026-02-08" },
      { texto: "ontem mesmo", quando: "2026-03-09" },
    ]);
    expect(m.lembrancas).toHaveLength(2);
    const a = assuntoDoMomento(ctx(m, { chama: 0, feitos: ["aula"] }), "assunto")!;
    expect(a.chave).toBe("lembranca");
    expect(a.texto).toContain("bolo de fubá");
  });

  test("depois de dias sem vir, ela é recebida, e nunca cobrada", () => {
    const f = abrirConversa(ctx(visitar(MEMORIA_VAZIA, "2026-02-26")));
    expect(f.ditas.some((d) => d.assunto === "volta")).toBe(true);
  });

  test("a novidade da Casa é comentada uma vez, e o que já estava lá não é novidade", () => {
    const primeira = verQuartinho(MEMORIA_VAZIA, ["comoda", "prateleira"], "2026-03-01");
    expect(primeira.itens?.novo).toBeNull();
    const m = verQuartinho(primeira, ["comoda", "prateleira", "berco"], "2026-03-09");
    const c = ctx(m, { novoNaCasa: "berço", feitos: ["aula"], chama: 0 });
    const a = assuntoDoMomento(c, "assunto")!;
    expect(a.texto).toContain("berço");
    const depois = { ...c, memoria: anotarFala(c.memoria!, { ...abrirConversa(c) }, HOJE) };
    expect(assuntoDoMomento({ ...depois, hoje: "2026-03-11" }, "assunto")?.chave).not.toBe(
      "quartinho",
    );
  });

  test("ela comenta o que acabou de ser feito uma vez só", () => {
    const c = ctx(MEMORIA_VAZIA, { humor: "Bem", feitos: ["aula"], recem: ["aula"] });
    const f = abrirConversa(c);
    expect(f.ditas[0]!.lugar).toBe("acabou-aula");
    const deTarde = { ...c, hora: 15, memoria: anotarFala(c.memoria!, f, HOJE) };
    expect(abrirConversa(deTarde).ditas.some((d) => d.lugar === "acabou-aula")).toBe(false);
  });

  test("ela aprende: o que recusa três vezes a esta hora vai para o fim, só a esta hora", () => {
    let m = MEMORIA_VAZIA;
    for (const d of ["2026-03-05", "2026-03-07", "2026-03-09"])
      m = lembrarGosto(m, { destino: "aula", faixa: "manha", aceitou: false }, d);
    expect(ordemDaSugestao(ctx(m, { humor: "Bem" })).at(-1)).toBe("aula");
    expect(ordemDaSugestao(ctx(m, { humor: "Bem", hora: 15 }))[0]).toBe("aula");
    /* E o que ela quis cultivar no plano sobe um degrau. */
    const plano = {
      sentir: null,
      preocupacoes: [],
      pilares: ["memorias" as const],
      primeira: null,
    };
    const ordem = ordemDaSugestao(ctx(MEMORIA_VAZIA, { humor: "Bem", plano }));
    expect(ordem[0]).toBe("aula");
    expect(ordem.indexOf("gratitude")).toBeLessThan(4);
  });

  test("as datas: o segundo domingo de maio, e o mês completo do bebê", () => {
    expect(ehDiaDasMaes("2027-05-09")).toBe(true);
    expect(ehDiaDasMaes("2027-05-16")).toBe(false);
    expect(mesesCompletosHoje("2026-08-31", "2026-11-30")).toBe(3);
    expect(mesesCompletosHoje("2026-08-31", "2026-11-29")).toBeNull();
  });
});

describe("a pergunta do dia", () => {
  const veterana = visitar(MEMORIA_VAZIA, "2026-03-08");

  test("nunca na primeira visita, nunca num dia ruim, e de dois em dois dias", () => {
    expect(podePerguntar(ctx(MEMORIA_VAZIA, { humor: "Bem" }))).toBe(false);
    expect(podePerguntar(ctx(veterana, { humor: "Bem" }))).toBe(true);
    for (const humor of ["Cansada", "Enjoada", "Triste"])
      expect(podePerguntar(ctx(veterana, { humor }))).toBe(false);
    const { perguntas } = meses({ dias: 60, D0: 120, hora: 9, humor: () => "Bem" });
    expect(perguntas.length).toBeGreaterThan(15);
    expect(perguntas.slice(1).every((d, i) => d - perguntas[i]! >= 2)).toBe(true);
  });

  test("responder guarda, agradece, diz onde fica na primeira vez e segue o dia", () => {
    const c = ctx(veterana, { humor: "Bem" });
    const f = responderAoHumor(c, "Bem");
    const botao = f.respostas.find((r) => r.tipo === "contar")!;
    expect(f.respostas.at(-1)).toMatchObject({ tipo: "pular", rotulo: "Pular" });
    const m = lembrarDaResposta(c.memoria!, f, botao, c);
    expect(Object.keys(m.respostas)).toHaveLength(1);
    const depois = responder({ ...c, memoria: m }, botao)!;
    expect(depois.texto).toContain("fica só no seu celular");
    expect(depois.respostas[0]!.tipo).toBe("abrir");
    expect(proximaPergunta({ ...c, memoria: m })!.id).not.toBe(
      botao.tipo === "contar" ? botao.pergunta : "",
    );
  });

  test("quem pula três seguidas só recebe pergunta se pedir", () => {
    let m = veterana;
    for (const id of ["musica", "lugar", "hora-do-dia"]) m = pularPergunta(m, id, "2026-03-07");
    const c = ctx(m, { humor: "Bem" });
    expect(podePerguntar(c)).toBe(false);
    const conversar = menu(c).respostas.find((r) => r.tipo === "conversar")!;
    expect(responder(c, conversar)!.respostas.some((r) => r.tipo === "pular")).toBe(true);
  });

  test("no dia triste não há pergunta nem 'Conversar'", () => {
    const c = ctx(veterana, { modo: "pos", D: 30, humor: "Triste" });
    for (const f of [responderAoHumor(c, "Triste"), menu(c), outroAssunto(c)])
      expect(f.respostas.some((r) => r.tipo === "conversar" || r.tipo === "contar")).toBe(false);
  });

  test("nenhuma pergunta é sobre saúde, e todo botão cabe", () => {
    const SAUDE =
      /\b(sa[uú]de|doen[cç]a|corpo|peso|dor(es)?|enjoo|sintoma|exame|rem[eé]dio|m[eé]dic|parto|amament|sono|dormi)/i;
    expect(PERGUNTAS.filter((p) => SAUDE.test(p.texto)).map((p) => p.id)).toEqual([]);
    for (const p of PERGUNTAS) {
      for (const x of p.opcoes ?? []) expect(x.rotulo.length).toBeLessThanOrEqual(24);
      expect(p.opcoes ? true : !!p.dica).toBe(true);
      expect(p.retomadas.length).toBeGreaterThanOrEqual(2);
    }
    expect(new Set(PERGUNTAS.map((p) => p.id)).size).toBe(PERGUNTAS.length);
  });
});

describe("o caderninho", () => {
  test("o que não reconhece fica de fora, e a ida e volta não perde nada", () => {
    expect(lerMemoria(null)).toEqual(MEMORIA_VAZIA);
    expect(lerMemoria("x")).toEqual(MEMORIA_VAZIA);
    expect(
      lerMemoria({ visitas: [1, "2026-03-01"], humores: { x: "Bem" }, respostas: { a: 1 } }),
    ).toMatchObject({ visitas: ["2026-03-01"], humores: {}, respostas: {} });
    const { m } = meses({ dias: 100, D0: 100, hora: 9, humor: () => "Bem" });
    expect(lerMemoria(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });

  test("não cresce para sempre", () => {
    const { m } = meses({ dias: 290, D0: 10, hora: 9, humor: (i) => VARIADO[i % 10]! });
    expect(JSON.stringify(m).length).toBeLessThan(60_000);
  });

  /* ⚠️ A regra mais séria daqui: quem perdeu uma gestação e começou outra nunca
     ouve de volta o que contou na anterior. */
  test("o que é de antes desta gestação não volta", () => {
    let m = responderPergunta(MEMORIA_VAZIA, "apelido-da-barriga", "feijãozinho", "2025-06-01");
    m = guardarLembrancas(m, [{ texto: "o primeiro ultrassom", quando: "2025-06-02" }]);
    m = lembrarHumor(m, "Triste", "2026-03-09");
    const so = desdeQuando(visitar(m, "2025-06-03"), "2026-03-10");
    expect(so.respostas).toEqual({});
    expect(so.lembrancas).toEqual([]);
    expect(so.humores).toEqual({});
    expect(so.visitas).toEqual([]);
  });
});

describe("o que a Bolha sabe de você", () => {
  const cheia = (() => {
    let m = responderPergunta(MEMORIA_VAZIA, "musica", "Aquarela", "2026-03-01");
    m = responderPergunta(m, "lugar", "mar", "2026-03-05");
    m = lembrarHumor(lembrarHumor(m, "Cansada", "2026-03-09"), "Bem", HOJE);
    m = guardarLembrancas(m, [{ texto: "bolo de fubá", quando: "2026-02-20" }]);
    for (const d of ["2026-03-05", "2026-03-07", "2026-03-09"])
      m = lembrarGosto(m, { destino: "meditation", faixa: "noite", aceitou: true }, d);
    return m;
  })();
  const plano = {
    ...RESPOSTAS_VAZIAS,
    fase: "gravida" as const,
    sentir: "animada" as const,
    pilares: ["calma" as const],
  };

  test("tudo o que ela usa aparece, em palavras", () => {
    const s = oQueElaSabe(cheia, plano, HOJE);
    expect(s.vazio).toBe(false);
    expect(s.contou.map((r) => r.valor)).toEqual(["Para o mar", "Aquarela"]);
    expect(s.humores).toEqual([
      { dia: "Hoje", humor: "Bem" },
      { dia: "Ontem", humor: "Cansada" },
    ]);
    expect(s.lembrancas).toEqual([{ texto: "bolo de fubá", dia: "20/02" }]);
    expect(s.jeito).toEqual([{ hora: "À noite", valor: "Você gosta de respirar" }]);
    expect(s.plano.map((p) => p.valor)).toContain("Animada");
    expect(JSON.stringify(copiaDoCaderninho(cheia, plano))).toContain("Aquarela");
  });

  test("apagar tudo apaga tudo, e o diário de antes não é copiado de novo", () => {
    const m = esquecerTudo(HOJE);
    expect(oQueElaSabe(m, null, HOJE).vazio).toBe(true);
    const doDiario = [
      { texto: "a de depois", quando: "2026-03-11" },
      { texto: "bolo de fubá", quando: "2026-02-20" },
    ];
    expect(guardarLembrancas(m, doDiario).lembrancas.map((l) => l.texto)).toEqual(["a de depois"]);
    expect(guardarLembrancas(esquecerLembrancas(cheia, HOJE), doDiario).lembrancas).toHaveLength(1);
    expect(lerMemoria(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });

  /* ⚠️ O que a Privacidade promete: só no aparelho, fora da tela bloqueada, e
     apagável. Mudou um destes, muda o texto (e a versão dos Termos). */
  test("o código cumpre o que a Privacidade diz", () => {
    const RAIZ = join(import.meta.dir, "..", "..");
    const fonte = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));
    const texto = JSON.stringify(PRIVACIDADE);
    expect(texto).toContain("O que a Bolha lembra para conversar com você");
    expect(texto).toContain("O que a Bolha sabe de você");

    const guardar = fonte("lib", "bolha", "guardar-memoria.ts");
    expect(guardar).not.toMatch(/supabase|servidor|fetch\(/);
    expect(guardar).toContain("`dc-bolha:${uid}`");
    /* O gancho só LÊ do servidor (as coisas boas), e nunca escreve lá. */
    const gancho = fonte("componentes", "bolha", "caderninho.ts");
    expect(gancho).not.toMatch(/\.(insert|update|upsert|rpc|delete)\(/);
    expect(fonte("lib", "armazem.ts")).toContain("fecharMemoria()");
    for (const f of [
      fonte("lib", "jornada", "lembrete-da-jornada.ts"),
      fonte("lib", "lembretes-da-jornada.ts"),
      fonte("componentes", "jornada", "lembretes.tsx"),
    ])
      expect(f).not.toMatch(/caderninho|memoria|respostas/i);
    expect(fonte("app", "perfil", "index.tsx")).toContain('rota("/perfil/bolha")');
  });
});
