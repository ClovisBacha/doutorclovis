import { MINUTOS_DA_PROVA, SONS_DA_PROVA } from "~/lib/assinatura/plano";
import { conteudoDoApp, type LinhaDoTempo } from "~/lib/plano/numeros";
import { MOMENTO_NA_FRASE, oBebe } from "~/lib/plano/passos";
import type { Pilar, RespostasDoPlano } from "~/lib/plano/respostas";

/**
 * O QUE AS VITRINES DO FUNIL DIZEM, em puro (20/11/2026): a montagem e o
 * plano pronto. Cada linha descreve o que o app TEM, com os
 * números DELA e os do app; a catraca de voz está em `plano.test.ts`.
 */

type Conteudo = ReturnType<typeof conteudoDoApp>;

/**
 * "107 aulas até a data provável", ou `null` quando o plano já está no fim
 * (passou da data provável, ou o bebê já passou das 12 semanas): "1 aula"
 * ou "0 desafios" soariam como pouco, e o plano continua todo dia.
 */
export function contagemDoPlano(t: LinhaDoTempo, aulas: number): string | null {
  if (aulas < 2) return null;
  return t.modo === "gravida"
    ? `${aulas} aulas até a data provável`
    : `${aulas} desafios até as 12 semanas`;
}

/** A figura de cada peça (o desenho mora em `componentes/figuras-do-plano.ts`). */
export type FiguraDaPeca = "aula" | "meditar" | "sons" | "mexer" | "carta" | "gratidao" | "trilha";

export type PecaDoPlano = {
  figura: FiguraDaPeca;
  titulo: string;
  /** Quanto há, contado do conteúdo, e o que disso é grátis. */
  quanto: string;
  /** Grátis inteira, ou a parte grátis todo dia e o resto no Plus. */
  gratis: boolean;
  pilar: Pilar | null;
};

/**
 * AS PEÇAS DO PLANO PRONTO: as dos pilares que ela marcou primeiro, depois as
 * outras. São as mesmas linhas que ganham o visto na montagem.
 *
 * ⚠️ Cada uma diz se é grátis ou do Plus, e quanto dela é grátis (23/12/2026).
 * Antes o plano prometia "24 movimentos" e "32 sons" sem dizer que a maior
 * parte é paga, e a tela de venda, três telas depois, soava como cobrança pelo
 * que já era dela.
 */
export function pecasDoPlano(r: RespostasDoPlano, t: LinhaDoTempo, c: Conteudo): PecaDoPlano[] {
  const gravida = t.modo === "gravida";
  const todas: PecaDoPlano[] = [
    {
      figura: "aula",
      titulo: gravida ? "A aula do dia" : "O desafio do dia",
      quanto: gravida ? "Uma por dia, da sua semana" : "Um por dia, da semana do bebê",
      gratis: true,
      pilar: "aprender",
    },
    {
      figura: "meditar",
      titulo: "Pausas para respirar",
      quanto: `${c.meditacoes} momentos, 1 deles grátis`,
      gratis: false,
      pilar: "calma",
    },
    {
      figura: "sons",
      titulo: "Sons para a noite",
      quanto: `${c.sons} sons, ${SONS_DA_PROVA.length} deles grátis`,
      gratis: false,
      pilar: "calma",
    },
    {
      figura: "mexer",
      titulo: "Movimentos leves",
      quanto: `${c.movimentos} movimentos, ${Math.max(...MINUTOS_DA_PROVA.mexer)} minutos grátis`,
      gratis: false,
      pilar: "mexer",
    },
    {
      figura: "carta",
      titulo: `Cartas para ${oBebe(r)}`,
      quanto: `${c.cartas} cartas, a de hoje é grátis`,
      gratis: false,
      pilar: "vinculo",
    },
    {
      figura: "gratidao",
      titulo: "Gratidão",
      quanto: "Uma coisa boa guardada por dia",
      gratis: true,
      pilar: "memorias",
    },
    {
      figura: "trilha",
      titulo: "A trilha, a Casa e as amigas",
      quanto: "Sementinhas, conquistas e uma dupla",
      gratis: true,
      pilar: null,
    },
  ];
  const marcou = (p: PecaDoPlano) => (p.pilar && r.pilares.includes(p.pilar) ? 0 : 1);
  return todas
    .map((p, i) => ({ p, i }))
    .sort((a, b) => marcou(a.p) - marcou(b.p) || a.i - b.i)
    .map(({ p }) => p);
}

/** "8h" ou "45 min": o número grande do plano pronto. */
export function numeroDoTempo(minutos: number): string {
  return minutos < 60 ? `${minutos} min` : `${Math.floor(minutos / 60)}h`;
}

/** "21h", "12h30": a hora do lembrete no meio de uma frase. */
export function horaNaFrase(hhmm: string): string {
  const [h, m] = hhmm.split(":");
  return `${Number(h)}h${m && m !== "00" ? m : ""}`;
}

export type LinhaDoResumo = {
  icone: "calendar" | "heart" | "clock" | "graduation-cap";
  texto: string;
};

/** O resumo do plano na hora de salvar (a conta): a semana, o bebê, o tempo e as aulas. */
export function resumoDoPlano(
  r: RespostasDoPlano,
  t: LinhaDoTempo,
  aulas: number,
): LinhaDoResumo[] {
  const linhas: LinhaDoResumo[] = [];
  if (t.modo === "gravida")
    linhas.push({
      icone: "calendar",
      texto:
        t.diasAteADpp > 0
          ? `Semana ${t.semana}, faltam ${t.diasAteADpp} ${t.diasAteADpp === 1 ? "dia" : "dias"}`
          : `Semana ${t.semana}`,
    });
  else
    linhas.push({
      icone: "calendar",
      texto: `${t.semanasDeVida} ${t.semanasDeVida === 1 ? "semana" : "semanas"} de vida`,
    });
  if (r.bebe.trim()) linhas.push({ icone: "heart", texto: r.bebe.trim() });
  if (r.minutos && r.momento)
    linhas.push({
      icone: "clock",
      texto: `${r.minutos} minutos por dia, ${MOMENTO_NA_FRASE[r.momento]}`,
    });
  linhas.push({
    icone: "graduation-cap",
    texto:
      contagemDoPlano(t, aulas) ??
      (t.modo === "gravida" ? "Uma aula curta por dia" : "Um desafio por dia"),
  });
  return linhas;
}
