/**
 * O QUE A BOLHA SABE DE VOCÊ (16/12/2026): o caderninho traduzido para a tela do
 * Perfil. Tudo o que a Bolha usa para conversar aparece aqui em palavras de
 * gente, e tudo se apaga — uma memória que ela não vê seria vigilância.
 *
 * Puro: é testado pelo bun (`memoria.test.ts`).
 */

import type { Faixa } from "~/lib/bolha/conversa";
import { gostoPor, somarDias, type MemoriaDaBolha } from "~/lib/bolha/memoria";
import { perguntaPorId, respostaNaLista } from "~/lib/bolha/perguntas";
import { OPCOES_DO_PILAR, OPCOES_DO_SENTIR, opcoesDaPreocupacao } from "~/lib/plano/passos";
import type { RespostasDoPlano } from "~/lib/plano/respostas";

export type OQueElaSabe = {
  /** O que ela contou, a resposta mais nova primeiro. */
  contou: { id: string; titulo: string; valor: string }[];
  /** Os últimos dias em que disse como estava. */
  humores: { dia: string; humor: string }[];
  /** As coisas boas que a Bolha pode trazer de volta. */
  lembrancas: { texto: string; dia: string }[];
  totalDeLembrancas: number;
  plano: { titulo: string; valor: string }[];
  /** O que ela costuma escolher (ou recusar) a cada hora. */
  jeito: { hora: string; valor: string }[];
  vazio: boolean;
};

const DIAS_NA_TELA = 7;
const LEMBRANCAS_NA_TELA = 3;

const HORAS: readonly { faixa: Faixa; nome: string }[] = [
  { faixa: "manha", nome: "De manhã" },
  { faixa: "tarde", nome: "À tarde" },
  { faixa: "noite", nome: "À noite" },
  { faixa: "madrugada", nome: "De madrugada" },
];

const CUIDADOS: Readonly<Record<string, string>> = {
  aula: "a aula",
  movement: "mexer o corpo",
  meditation: "respirar",
  bonding: "ler para o bebê",
  gratitude: "guardar uma coisa boa",
  dormir: "os sons",
};

/** "Hoje", "Ontem" ou "12/12". */
export function nomeDoDia(dia: string, hoje: string): string {
  if (dia === hoje) return "Hoje";
  if (dia === somarDias(hoje, -1)) return "Ontem";
  return `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
}

const emLista = (itens: readonly string[]) =>
  itens.length < 2 ? (itens[0] ?? "") : `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;

export function oQueElaSabe(
  m: MemoriaDaBolha,
  plano: RespostasDoPlano | null,
  hoje: string,
): OQueElaSabe {
  const contou = Object.entries(m.respostas)
    .sort(([, a], [, b]) => b.quando.localeCompare(a.quando))
    /* Nada guardado fica de fora, nem a resposta de uma pergunta que saiu do app. */
    .map(([id, r]) => {
      const p = perguntaPorId(id);
      return {
        id,
        titulo: p?.titulo ?? "Outra resposta",
        valor: (p && respostaNaLista(p, r.valor)) ?? r.valor,
      };
    });
  const humores = Object.entries(m.humores)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, DIAS_NA_TELA)
    .map(([dia, humor]) => ({ dia: nomeDoDia(dia, hoje), humor }));
  const lembrancas = m.lembrancas
    .slice(0, LEMBRANCAS_NA_TELA)
    .map((l) => ({ texto: l.texto, dia: nomeDoDia(l.quando, hoje) }));

  const doPlano: OQueElaSabe["plano"] = [];
  if (plano) {
    const sentir = OPCOES_DO_SENTIR.find((o) => o.valor === plano.sentir)?.rotulo;
    if (sentir) doPlano.push({ titulo: "Como você vinha se sentindo", valor: sentir });
    const preocupacoes = opcoesDaPreocupacao(plano.fase)
      .filter((o) => plano.preocupacoes.includes(o.valor))
      .map((o) => o.rotulo);
    if (preocupacoes.length)
      doPlano.push({ titulo: "O que ocupa a sua cabeça", valor: preocupacoes.join("; ") });
    const pilares = OPCOES_DO_PILAR.filter((o) => plano.pilares.includes(o.valor)).map(
      (o) => o.rotulo,
    );
    if (pilares.length) doPlano.push({ titulo: "O que quer cultivar", valor: pilares.join("; ") });
    if (plano.primeira != null && doPlano.length)
      doPlano.push({ titulo: "Primeira gestação", valor: plano.primeira ? "Sim" : "Não" });
  }

  const jeito = HORAS.flatMap(({ faixa, nome }) => {
    const sim: string[] = [];
    const nao: string[] = [];
    for (const [d, texto] of Object.entries(CUIDADOS)) {
      const g = gostoPor(m, d, faixa, hoje);
      if (g > 0) sim.push(texto);
      if (g < 0) nao.push(texto);
    }
    const partes = [
      sim.length ? `gosta de ${emLista(sim)}` : "",
      nao.length ? `prefere deixar ${emLista(nao)} para depois` : "",
    ].filter(Boolean);
    return partes.length ? [{ hora: nome, valor: `Você ${partes.join("; ")}` }] : [];
  });

  return {
    contou,
    humores,
    lembrancas,
    totalDeLembrancas: m.lembrancas.length,
    plano: doPlano,
    jeito,
    vazio:
      !contou.length && !humores.length && !lembrancas.length && !doPlano.length && !jeito.length,
  };
}

/** O que vai na cópia dos dados dela: o que é dela, sem a contabilidade das frases. */
export function copiaDoCaderninho(m: MemoriaDaBolha, plano: RespostasDoPlano | null) {
  return {
    respostas: Object.entries(m.respostas).map(([id, r]) => ({
      pergunta: perguntaPorId(id)?.titulo ?? id,
      resposta: r.valor,
      quando: r.quando,
    })),
    como_voce_estava: m.humores,
    coisas_boas_copiadas: m.lembrancas,
    cuidados_aceitos_e_recusados: m.gostos.map((g) => ({
      cuidado: CUIDADOS[g.d] ?? g.d,
      periodo: g.f,
      aceitou: g.ok,
      quando: g.q,
    })),
    plano: plano
      ? { sentir: plano.sentir, preocupacoes: plano.preocupacoes, pilares: plano.pilares }
      : null,
  };
}
