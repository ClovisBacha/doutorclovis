import { describe, expect, test } from "bun:test";
import { babyForWeek, retaFinalMensagem } from "@/lib/gestacao";
import { FRASES } from "@/lib/frases-do-mascote";
import { bebeDaSemana, DESCRICAO_NO_APP, retaFinalNoApp } from "~/lib/bebe-da-semana";
import { FRASES_FORA_DO_APP, FRASES_TROCADAS_NO_APP, fraseDoDiaNoApp } from "~/lib/frase-do-dia";

/** O que o app não diz mais (21/10/2026: rede social + gamificação, não conselho médico). */
const CLINICO =
  /aborto|viabilidade|acompanhamento|equipe|cardioto|líquido|indução|médic|sentir os movimentos|termo|pulmões (quase )?prontos|cefálic|encaixe|sonha/i;

describe("o bebê da semana no app", () => {
  test("as trocadas ainda são, no site, o texto que foi trocado", () => {
    for (const [semana, t] of Object.entries(DESCRICAO_NO_APP)) {
      expect(babyForWeek(Number(semana)).desc).toBe(t.site);
      expect(bebeDaSemana(Number(semana)).desc).toBe(t.app);
    }
  });

  test("nenhuma semana fala como prontuário — nem a 43, que o site prende na 42", () => {
    for (let s = 1; s <= 45; s++) expect(bebeDaSemana(s).desc).not.toMatch(CLINICO);
    expect(bebeDaSemana(43).desc).toBe(DESCRICAO_NO_APP[42].app);
  });

  test("nenhuma semana dá gênero ao bebê", () => {
    /* A 40 do site dizia "no tempo dele". */
    for (let s = 1; s <= 45; s++) expect(bebeDaSemana(s).desc).not.toMatch(/\b(dele|dela)\b/i);
  });

  test("o que o app não troca é o do site", () => {
    expect(bebeDaSemana(24).fruit).not.toBe(babyForWeek(24).fruit);
    expect(bebeDaSemana(21)).toEqual({ ...babyForWeek(21), weight: "400 g" });
    expect(bebeDaSemana(20).size).toBe(babyForWeek(20).size);
    expect(bebeDaSemana(7)).toEqual(babyForWeek(7));
  });

  test("da 4 à 42 a medida cresce, o peso nunca diminui e nenhuma fruta se repete", () => {
    const semanas = Array.from({ length: 39 }, (_, i) => bebeDaSemana(i + 4));
    const emNumero = (texto: string, grande: string) => {
      const n = Number(texto.replace(/[^\d,]/g, "").replace(",", "."));
      return texto.endsWith(grande) ? n * (grande === "kg" ? 1000 : 10) : n;
    };
    const medidas = semanas.map((b) => emNumero(b.size, "cm"));
    expect(medidas.every((m, i) => i === 0 || m > medidas[i - 1]!)).toBe(true);
    const pesos = semanas.filter((b) => b.weight !== "—").map((b) => emNumero(b.weight, "kg"));
    expect(pesos.every((p, i) => i === 0 || p >= pesos[i - 1]!)).toBe(true);
    expect(new Set(semanas.map((b) => b.fruit)).size).toBe(semanas.length);
  });

  test("antes da curva da OMS (14ª) o app não diz peso", () => {
    for (let s = 4; s <= 13; s++) expect(bebeDaSemana(s).weight).toBe("—");
    expect(bebeDaSemana(14).weight).toBe("90 g");
    expect(bebeDaSemana(43)).toEqual(bebeDaSemana(42));
  });
});

describe("a reta final no app", () => {
  test("antes das 40, nada; da 40 em diante, o cartão do app nas mesmas semanas do site", () => {
    expect(retaFinalNoApp(39)).toBeNull();
    for (const s of [40, 41, 42, 43]) expect(retaFinalNoApp(s)).not.toBeNull();
    expect(retaFinalMensagem(39)).toBeNull();
  });

  test("sem exame, indução, prazo nem régua sobre o corpo — título, corpo e o resto", () => {
    /* O título da 41 no site era "Passou da DPP?"; os corpos diziam "janela
       normal e segura", "nada de errado com você", "não é sinal de problema". */
    const REGUA = /passou|dpp|termo|normal|segur|problema|errado|atrasad|acompanhamento/i;
    for (const s of [40, 41, 42, 43]) {
      const r = retaFinalNoApp(s)!;
      for (const texto of [r.titulo, r.corpo, r.eyebrow, r.dica]) {
        expect(texto).not.toMatch(CLINICO);
        expect(texto).not.toMatch(REGUA);
      }
    }
  });

  test("a reta final deseja, não aconselha: sem 'vale', 'deve', 'precisa', 'procure' nem travessão", () => {
    /* 19/11/2026: o app é de bem-estar, e a 41 dizia "vale guardar estes dias
       com calma: descanso, colo e gente querida". */
    for (const s of [40, 41, 42, 43]) {
      const r = retaFinalNoApp(s)!;
      for (const texto of [r.titulo, r.corpo]) {
        expect(texto).not.toMatch(/\b(vale|deve\w*|precisa\w*|procure|recomend\w*|tente)\b/i);
        expect(texto).not.toMatch(/—|–/);
      }
    }
  });
});

describe("a frase do mascote no app", () => {
  test("as de fora existem na lista do site (se o site mudar, a catraca avisa)", () => {
    for (const f of FRASES_FORA_DO_APP) expect(FRASES.some((x) => x.texto === f)).toBe(true);
  });

  test("as trocadas existem na lista do site", () => {
    for (const t of FRASES_TROCADAS_NO_APP)
      expect(FRASES.some((x) => x.texto === t.site)).toBe(true);
  });

  test("nenhuma frase pede que ela sinta o bebê, beba água, se exercite ou chame o bebê de 'ele'", () => {
    const fora = new Set<string>();
    for (let dia = 20000; dia < 20400; dia++)
      for (const periodo of ["madrugada", "manha", "tarde", "noite"] as const)
        for (const semanas of [10, 30])
          for (const nome of ["Ana", ""]) {
            const f = fraseDoDiaNoApp({ dia, periodo, nome, hora: 15, semanas });
            if (
              f &&
              /sentiu o bebê|chutes|bebeu água|movimento leve|alongamento|\b(nele|ele|dele)\b/i.test(
                f,
              )
            )
              fora.add(f);
          }
    expect([...fora]).toEqual([]);
  });

  test("nunca sai uma frase de fora, e nunca falta frase onde o site tinha", () => {
    for (let dia = 20000; dia < 20400; dia++)
      for (const periodo of ["madrugada", "manha", "tarde", "noite"] as const) {
        const o = { dia, periodo, nome: "Ana", hora: 15, semanas: 30 };
        const f = fraseDoDiaNoApp(o);
        expect(f).not.toBeNull();
        expect(FRASES_FORA_DO_APP.has(f!)).toBe(false);
        expect(f!).not.toMatch(/médic/i);
      }
  });
});
