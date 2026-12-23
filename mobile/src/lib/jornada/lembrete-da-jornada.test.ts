import { describe, expect, test } from "bun:test";
import { recadoDoDia } from "~/lib/bolha/assuntos";
import { preencher } from "~/lib/bolha/escolher";
import { tituloDaAulaDoApp } from "~/lib/jornada/aulas-do-app";
import {
  CORPOS_DA_CHAMA,
  CORPOS_DO_FALTA_POUCO,
  lembretesDaJornada,
  lerPreferencia,
  primeiraFrase,
  textoDaSemanaNova,
  textoDoCuidado,
  TITULOS_DO_RECADO,
  type ContextoDoLembrete,
} from "~/lib/jornada/lembrete-da-jornada";
import { nestaSemanaDoPos } from "~/lib/jornada/pos-parto";

/* Terça, 20 de outubro de 2026, 15:00 (fuso dos testes: São Paulo). */
const AGORA = new Date(2026, 9, 20, 15, 0);

const gest = (extra: Partial<ContextoDoLembrete> = {}): ContextoDoLembrete => ({
  agora: AGORA,
  modo: "gestacao",
  D: 171,
  semana: 24,
  diasCompletos: 3,
  nomeDoBebe: "Helena",
  chama: 0,
  feitosHoje: 0,
  totalDoDia: 5,
  desafio: (D) => (D % 2 === 0 ? `Desafio do dia ${D}` : null),
  aula: (D) => (D % 3 === 0 ? `O assunto do dia ${D}` : null),
  ...extra,
});

describe("o cuidado de hoje", () => {
  test("um por dia na hora escolhida, 14 dias; hoje sai se o dia já fechou ou a hora passou", () => {
    const l = lembretesDaJornada({ hora: "20:00", semanaNova: false }, gest());
    expect(l).toHaveLength(14);
    expect(l[0]!.quando.getDate()).toBe(20);
    expect(l[0]!.quando.getHours()).toBe(20);
    expect(l[0]!.id).toBe("jornada-2026-10-20");
    expect(
      lembretesDaJornada(
        { hora: "20:00", semanaNova: false },
        gest({ feitosHoje: 5 }),
      )[0]!.quando.getDate(),
    ).toBe(21);
    expect(
      lembretesDaJornada({ hora: "09:00", semanaNova: false }, gest())[0]!.quando.getDate(),
    ).toBe(21);
    expect(lembretesDaJornada({ hora: null, semanaNova: false }, gest())).toEqual([]);
  });

  test("hoje o texto sabe da chama e do que falta; nos outros dias, é o recado do dia", () => {
    /* A chama, nos dias pares; nos ímpares, o recado (quem vem todo dia não lê a mesma frase). */
    const chama = textoDoCuidado(gest({ D: 172, chama: 14 }), 0);
    expect(chama.titulo).toBe("14 dias seguidos");
    expect(CORPOS_DA_CHAMA).toContain(chama.corpo);
    expect(textoDoCuidado(gest({ D: 173, chama: 14 }), 0).titulo).not.toContain("seguidos");
    /* O que falta é contado de verdade: "mais um" só quando falta um. */
    expect(textoDoCuidado(gest({ feitosHoje: 3 }), 0).corpo).toContain("3 de 5");
    expect(textoDoCuidado(gest({ feitosHoje: 4 }), 0)).toEqual({
      titulo: "Só falta um",
      corpo: "Você já fez 4 de 5. Mais um e eu acendo a última estrela.",
    });
    /* D 172: o recado daquele dia, com o nome do bebê no lugar. */
    const r = textoDoCuidado(gest(), 1);
    expect(r.corpo).toBe(preencher(recadoDoDia("gestacao", 172)!.texto, { nomeDoBebe: "Helena" }));
    expect(TITULOS_DO_RECADO).toContain(r.titulo);
    /* D 174: de três em três dias, a aula, pelo assunto da própria lição. */
    expect(textoDoCuidado(gest(), 3).corpo).toContain("O assunto do dia 174.");
    /* O título cortado da aula ("…") não ganha ponto final. */
    expect(textoDoCuidado(gest({ aula: () => "Um ninho muito…" }), 3).corpo).toMatch(
      /Um ninho muito… /,
    );
  });

  test("em 189 noites, o mesmo aviso nunca volta em menos de 60 dias, e nenhum molde fica cru", () => {
    const vistos = new Map<string, number>();
    for (let D = 91; D < 280; D++) {
      const t = textoDoCuidado(gest({ D, chama: 0, aula: tituloDaAulaDoApp }), 0);
      const tudo = `${t.titulo} | ${t.corpo}`;
      expect(tudo).not.toMatch(/[{}]|undefined/);
      expect(D - (vistos.get(tudo) ?? -999)).toBeGreaterThanOrEqual(60);
      vistos.set(tudo, D);
    }
  });

  test("o texto cabe no aviso do iPhone, e não promete nem manda", () => {
    const CONDUTA = /\b(deve|precisa|al[ií]vi|reduz|melhora|faz bem|m[eé]dic|exame)/i;
    for (const t of [...TITULOS_DO_RECADO, ...CORPOS_DA_CHAMA, ...CORPOS_DO_FALTA_POUCO])
      expect(t).not.toMatch(CONDUTA);
    for (const t of TITULOS_DO_RECADO) expect(t.length).toBeLessThanOrEqual(40);
    for (let D = 7; D <= 300; D++)
      expect(textoDoCuidado(gest({ D }), 0).corpo.length).toBeLessThanOrEqual(140);
  });

  test("Modo Cuidado: nada de bebê, chama ou contagem", () => {
    const c = gest({ modo: "cuidado", chama: 20, feitosHoje: 2 });
    for (let d = 0; d < 6; d++) {
      const t = textoDoCuidado(c, d);
      expect(`${t.titulo} ${t.corpo}`).not.toMatch(
        /bebê|Helena|semana|chama|dias seguidos|\d de \d/i,
      );
    }
    const l = lembretesDaJornada({ hora: "20:00", semanaNova: true }, c);
    expect(l.every((x) => x.id.startsWith("jornada-"))).toBe(true);
  });

  test("no pós-parto: os três gestos, o desafio do dia; depois das 12 semanas, um minuto para ela", () => {
    const pos = gest({ modo: "pos", D: 27, idadeDias: 20, totalDoDia: 3, semana: undefined });
    /* D 27: o recado do dia; D 28: o desafio. */
    expect(textoDoCuidado(pos, 0).corpo).toBe(
      preencher(recadoDoDia("pos", 27)!.texto, { nomeDoBebe: "Helena" }),
    );
    expect(textoDoCuidado(pos, 1).titulo).toBe("Como você está hoje?");
    expect(textoDoCuidado({ ...pos, feitosHoje: 1 }, 0).corpo).toContain("1 de 3");
    expect(textoDoCuidado({ ...pos, feitosHoje: 2 }, 0).corpo).toContain("a figurinha da semana");
    expect(textoDoCuidado(pos, 1).corpo).toBe("O desafio de hoje: Desafio do dia 28");
    expect(textoDoCuidado({ ...pos, idadeDias: 90, D: 97 }, 0).titulo).toBe("Um minuto para você");
  });
});

describe("a semana nova", () => {
  test("às 9h do dia em que a semana começa, com o tamanho do bebê", () => {
    /* Hoje é 24s3d: a semana 25 começa em 4 dias (sábado, 24/10). */
    const t = textoDaSemanaNova(gest(), 4)!;
    expect(t.titulo).toBe("Semana 25 começou!");
    expect(t.corpo).toMatch(/^Helena agora tem o tamanho de /);
    expect(textoDaSemanaNova(gest(), 3)).toBeNull();
    const l = lembretesDaJornada({ hora: null, semanaNova: true }, gest());
    expect(l.map((x) => [x.id, x.quando.getHours()])).toEqual([
      ["semana-2026-10-24", 9],
      ["semana-2026-10-31", 9],
    ]);
  });

  test("no pós-parto, cada semana de vida, com a primeira frase do texto da semana que começa", () => {
    /* O aviso era a orientação do site: "Agende a consulta puerperal completa
       (30–40 dias): revisão geral, contracepção…". Agora é o texto do app. */
    const pos = gest({ modo: "pos", D: 27, idadeDias: 20, totalDoDia: 3 });
    const t = textoDaSemanaNova(pos, 1)!;
    expect(t.titulo).toBe("Helena completa 3 semanas");
    expect(t.corpo).toBe(primeiraFrase(nestaSemanaDoPos(4)));
    expect(t.corpo).not.toBe(primeiraFrase(nestaSemanaDoPos(3)));
    expect(textoDaSemanaNova(pos, 2)).toBeNull();
  });

  test("Modo Cuidado não tem semana nova", () => {
    expect(textoDaSemanaNova(gest({ modo: "cuidado" }), 4)).toBeNull();
    expect(lembretesDaJornada({ hora: null, semanaNova: true }, gest({ modo: "cuidado" }))).toEqual(
      [],
    );
  });
});

test("a preferência guardada, validada", () => {
  expect(lerPreferencia({ hora: "20:00", semanaNova: true })).toEqual({
    hora: "20:00",
    semanaNova: true,
    dispensado: false,
  });
  expect(lerPreferencia({ hora: "25:00", dispensado: true })).toEqual({
    hora: null,
    semanaNova: false,
    dispensado: true,
  });
  expect(lerPreferencia(null).hora).toBeNull();
  expect(primeiraFrase("Uma. Duas.")).toBe("Uma.");
});
