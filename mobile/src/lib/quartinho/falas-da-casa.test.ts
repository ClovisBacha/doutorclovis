import { describe, expect, test } from "bun:test";
import { preencher } from "~/lib/bolha/escolher";
import { CONDUTA_DO_POS } from "~/lib/jornada/regua-do-pos";
import {
  cabe,
  DE_SEMPRE,
  FALAS_DA_CASA,
  lerDitas,
  POCO_AO_MEXER,
  proximaFala,
  type Ditas,
  type FalaDaCasa,
  type MomentoDaCasa,
} from "./falas-da-casa";
import { COMODOS, itensDoComodo } from "./quarto";

/**
 * A BOLHA NA CASA (17/12/2026, o dono: "quando você clica, ele fica falando a
 * mesma frase [...] pelo menos umas 30 frases em cada um desses ambientes [...]
 * uma frase personalizada, nova").
 */

const VAZIO: MomentoDaCasa = {
  comodo: "quarto",
  hora: 10,
  nome: null,
  bebe: null,
  semana: null,
  postos: [],
  comLuz: false,
  comAr: false,
};
const TODAS: FalaDaCasa[] = [
  ...COMODOS.flatMap((c) => FALAS_DA_CASA[c.id]),
  ...Object.values(POCO_AO_MEXER).flat(),
];

/** A mesma régua da conversa (`conversa.test.ts`). */
const CONDUTA =
  /\b(m[eé]dic[oa]s?|consultas?|exames?|rem[eé]dios?|medica\w*|suplement\w*|vitaminas?|dieta|sintomas?|dores?|sangr\w*|contra[cç][aã]o|contra[cç][oõ]es|press[aã]o|glicemia|diagn[oó]stic\w*|procure|deve(ria)?|precisa|tratar|trata\w*|cura\w*|previne|preven\w*|reduz\w*|melhora\w*|garant\w*|saud[aá]vel|terapia|ansiedade|depress\w*)\b/i;

describe("as falas da Bolha na Casa", () => {
  test("mais de 30 em cada cômodo que servem para qualquer mãe, a qualquer hora", () => {
    for (const { id } of COMODOS) {
      expect(DE_SEMPRE[id].length).toBeGreaterThanOrEqual(30);
      for (const hora of [3, 10, 15, 22]) {
        const m = { ...VAZIO, comodo: id, hora };
        expect(FALAS_DA_CASA[id].filter((f) => cabe(f, m)).length).toBeGreaterThanOrEqual(33);
      }
    }
    const ids = TODAS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(TODAS.map((f) => f.texto)).size).toBe(TODAS.length);
  });

  test("nenhuma se repete até ela ouvir todas, e depois volta a que descansou mais", () => {
    for (const { id } of COMODOS) {
      const m: MomentoDaCasa = {
        ...VAZIO,
        comodo: id,
        nome: "Marina Costa",
        bebe: "Helena",
        semana: 24,
        postos: itensDoComodo(id).map((i) => i.id),
      };
      const cabem = FALAS_DA_CASA[id].filter((f) => cabe(f, m)).length;
      let ditas: Ditas = [];
      const ouvidas: string[] = [];
      for (let i = 0; i < cabem * 2; i++) {
        const f = proximaFala(m, ditas, "uma-mae");
        ditas = f.ditas;
        ouvidas.push(f.texto);
      }
      expect(new Set(ouvidas.slice(0, cabem)).size).toBe(cabem);
      expect(ouvidas.slice(cabem)).toEqual(ouvidas.slice(0, cabem));
    }
  });

  test("a de agora e a de sempre se revezam: o nome dela não vem a cada frase", () => {
    const m: MomentoDaCasa = { ...VAZIO, nome: "Marina", bebe: "Helena", semana: 24 };
    let ditas: Ditas = [];
    const oito = Array.from({ length: 8 }, () => {
      const f = proximaFala(m, ditas, "x");
      ditas = f.ditas;
      return FALAS_DA_CASA.quarto.find((l) => l.id === ditas[ditas.length - 1])!;
    });
    const deAgora = oito.map((f) => !!f.quando || f.texto.includes("{"));
    expect(deAgora).toEqual([true, false, true, false, true, false, true, false]);
  });

  test("só fala do que é verdade: o item posto, a hora, o nome e a semana", () => {
    const podem = (m: Partial<MomentoDaCasa>) =>
      FALAS_DA_CASA.quarto.filter((f) => cabe(f, { ...VAZIO, ...m })).map((f) => f.id);
    expect(podem({}).some((id) => id.startsWith("item:"))).toBe(false);
    expect(podem({ postos: ["ursinho"] })).toContain("item:ursinho");
    expect(podem({}).some((id) => id.startsWith("quarto-nome"))).toBe(false);
    expect(podem({}).some((id) => id.startsWith("quarto-semana"))).toBe(false);
    expect(podem({ hora: 22 })).toContain("quarto-noite:0");
    expect(podem({ hora: 10 })).not.toContain("quarto-noite:0");
    /* Nenhuma sai com um molde por preencher. */
    for (const { id } of COMODOS) {
      const m = { ...VAZIO, comodo: id, postos: itensDoComodo(id).map((i) => i.id) };
      let ditas: Ditas = [];
      for (let i = 0; i < 90; i++) {
        const f = proximaFala(m, ditas, "y");
        ditas = f.ditas;
        expect(f.texto).not.toMatch(/[{}]/);
      }
    }
  });

  test("a régua: sem conduta, o bebê sem gênero, sem cobrança, e cabe no balão", () => {
    const fora = TODAS.flatMap((f) => {
      /* O nome mais comprido que se espera: três linhas do balão (84 letras). */
      const cheio = preencher(
        f.texto,
        { nomeDela: "Maximiliana", nomeDoBebe: "Maximiliano" },
        { semana: 24 },
      );
      const m = [
        ...(f.texto.match(new RegExp(CONDUTA.source, "gi")) ?? []),
        ...(f.texto.match(/\b(ele|ela|dele|dela|nele|nela)\b/gi) ?? []),
        ...(/—|–/.test(f.texto) ? ["travessão"] : []),
        ...(/\p{Extended_Pictographic}/u.test(f.texto) ? ["emoji"] : []),
        ...(/!.*!/.test(f.texto) ? ["exclamação em série"] : []),
        ...(cheio.length > 72 ? [`${cheio.length} letras`] : []),
      ];
      return m.length ? [`${f.texto} → ${m.join(", ")}`] : [];
    });
    expect(fora).toEqual([]);
    /* As de sempre valem no pós-parto também: nem de longe um assunto de cuidado. */
    const doPos = Object.values(DE_SEMPRE)
      .flat()
      .filter((f) => CONDUTA_DO_POS.test(f));
    expect(doPos).toEqual([]);
  });

  test("o que vem do aparelho é filtrado", () => {
    expect(lerDitas(null)).toEqual([]);
    expect(lerDitas(["quarto:1", 3, "quarto:1", "banho:2"])).toEqual(["quarto:1", "banho:2"]);
  });
});
