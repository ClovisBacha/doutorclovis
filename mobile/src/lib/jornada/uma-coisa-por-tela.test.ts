import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { simboloDoDia } from "./caminho";

/**
 * O QUE SAIU DAS ABAS (16/12/2026, o dono: "uma coisa da aba do bebê que
 * tiraria era essa métrica embaixo que dá pra ir mudando os meses" e "faça as
 * melhorias para aumentarmos a nota do design"). Cada aba com uma coisa na
 * frente: o Bebê, a Bolha e o cuidado do dia; a Trilha, o caminho; a Casa, o
 * quarto (a bandeja fechada, em `quartinho/quarto.test.ts`).
 */
const RAIZ = join(import.meta.dir, "..", "..");
const ler = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

describe("uma coisa por tela", () => {
  test("a régua das semanas mora só no Semana a semana", () => {
    const ceu = ler("componentes", "jornada", "ceu-do-bebe.tsx");
    expect(ceu).toMatch(/comRegua = modo === "semanas"/);
    expect(ler("app", "bebe.tsx")).toMatch(/useAlturaDoCeu\(/);
    /* Na aba, o céu tem altura fixa: é ela que deixa o cuidado aparecer ao abrir. */
    expect(ler("componentes", "jornada", "hoje.tsx")).toMatch(/ALTURA_DO_CEU_NA_ABA/);
    expect(ler("componentes", "jornada", "hoje.tsx")).not.toMatch(/useAlturaDoCeu\(/);
    expect(ler("app", "(abas)", "jornada.tsx")).not.toMatch(/reguaUsada/);
  });

  test("a Bolha do céu é quem fala: o painel é o balão dela, e não há outra Bolha nele", () => {
    const conversa = ler("componentes", "bolha", "conversa.tsx");
    expect(conversa).not.toMatch(/<ArteDaBolha|<BolhaViva/);
    for (const tela of ["hoje.tsx", "hoje-pos.tsx"]) {
      const fonte = ler("componentes", "jornada", tela);
      expect(fonte).toMatch(/<PalcoDaBolha\.Provider value=\{palco\}>/);
      expect(fonte).toMatch(/<PainelDaBolha bico=\{desvioDaBolha\(semana\)\}>/);
    }
  });

  test("a Casa tem um botão só no alto: o compartilhar mora no cartão da missão", () => {
    const casa = ler("app", "(abas)", "quartinho.tsx");
    expect(casa).toMatch(/lendo \? null : missao\.estado === "nenhuma" \? \(\s*<BotaoRedondo/);
    expect(casa.match(/<BotaoDaMissao\b/g)).toHaveLength(1);
    /* E a semente do saldo é o desenho do app, nunca o emoji do sistema. */
    expect(casa).not.toContain("🌱");
  });

  test("o balão da trilha é cheio: o caminho não risca a frase", () => {
    const blocos = ler("componentes", "caminho", "blocos.tsx");
    const balao = blocos.slice(
      blocos.indexOf("function Balao("),
      blocos.indexOf("ALTURA_DO_BALAO ="),
    );
    expect(balao).toMatch(/veu\.balaoDaTrilha : veu\.balaoDaTrilhaDeDia/);
    expect(balao).not.toMatch(/vidroDaConversa\b/);
  });

  test("no Bebê, o cuidado de hoje vem logo depois da conversa", () => {
    const hoje = ler("componentes", "jornada", "hoje.tsx");
    const cuidado = hoje.indexOf("O cuidado de hoje");
    const semana = hoje.indexOf("<Painel>{acompanhamento}</Painel>");
    expect(cuidado).toBeGreaterThan(0);
    expect(semana).toBeGreaterThan(cuidado);
    /* O anel de "61% da gestação" saiu; a data provável ficou. */
    const bebe = ler("componentes", "jornada", "bebe-nesta-semana.tsx");
    expect(bebe).not.toMatch(/AnelDaGestacao/);
    expect(bebe).toContain("Data provável");
  });

  test("a bolinha que falta diz o que vem, no ritmo da semana", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((r) => simboloDoDia(168 + r))).toEqual([
      "bebe",
      "voce",
      "dia",
      "conversa",
      "bebe",
      "vinculo",
      "revisao",
    ]);
    expect(ler("componentes", "caminho", "caminho.tsx")).toMatch(/simbolo=\{/);
  });
});
