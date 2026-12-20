import type { SomKey } from "@/lib/som-receitas";
import {
  MINUTOS_DA_PROVA,
  paraOBebe,
  SONS_DA_PROVA,
  TEMA_DA_PROVA,
  type Recurso,
} from "~/lib/assinatura/plano";
import { SEMANA_DO_CASAL } from "~/lib/jornada/casal";
import { DURACOES_MEDITAR } from "~/lib/jornada/meditacao";
import { DURACOES_MEXER } from "~/lib/jornada/mexer";
import { conteudoDoApp } from "~/lib/plano/numeros";

/**
 * A VITRINE DO PLUS (20/12/2026, o dono: "trazer aqui [...] mostrando ainda
 * mais as funções [...] demonstrar tudo o que a gente oferece").
 *
 * As cenas do carrossel e a tabela "Grátis × Plus", em palavras. Os desenhos
 * moram em `componentes/assinatura/cenas.tsx`, e são as peças das próprias
 * telas: o que ela vê ali é o que ela recebe.
 *
 * ⚠️ TODO NÚMERO SE CONTA das listas que as telas leem (`conteudoDoApp`, as
 * durações, a prova): entrou um som, o número sobe junto. Nada de número
 * escrito à mão, de nota, de usuárias, de promessa de efeito (Apple 2.3.1 e
 * 5.6; CDC, art. 37). `vitrine.test.ts` cobra.
 */

export type IdDaCena = Extract<Recurso, "meditar" | "sons" | "mexer" | "ler" | "casal">;

export type CenaDaVitrine = {
  id: IdDaCena;
  /** O título grande da tela enquanto esta cena está na frente. */
  titulo: string;
  /** A etiqueta no pé do iPhone: o tamanho do que se abre. */
  etiqueta: string;
  /** O que a amostra de tela cheia convida a fazer. */
  convite: string;
};

const ORDEM: readonly IdDaCena[] = ["meditar", "sons", "mexer", "ler", "casal"];

const maximo = (xs: readonly number[]) => Math.max(...xs);

export type DaVitrine = {
  nomeDoBebe: string | null | undefined;
  posParto: boolean;
};

/** As cenas, na ordem do carrossel. No pós-parto não há "Para vocês dois". */
export function cenasDaVitrine(o: DaVitrine): CenaDaVitrine[] {
  const n = conteudoDoApp({ posParto: o.posParto });
  const bebe = paraOBebe(o.nomeDoBebe);
  const cena: Record<IdDaCena, Omit<CenaDaVitrine, "id">> = {
    meditar: {
      titulo: "Uma pausa que respira junto com você",
      etiqueta: `${n.meditacoes} momentos, até ${maximo(DURACOES_MEDITAR)} min`,
      convite: "Faça uma respiração agora",
    },
    sons: {
      titulo: "Chuva, mar e histórias para a noite",
      etiqueta: `${n.sons} sons e ${n.historias} histórias`,
      convite: "Toque num som para ouvir",
    },
    mexer: {
      titulo: "Mexer o corpo, no seu ritmo",
      etiqueta: `${n.movimentos} movimentos, até ${maximo(DURACOES_MEXER)} min`,
      convite: "Experimente um movimento",
    },
    ler: {
      titulo: `Cartas para ler em voz alta para ${bebe}`,
      etiqueta: `${n.cartas} cartas, conforme a fase`,
      convite: "Leia um pedacinho",
    },
    casal: {
      titulo: "Um treino de parceria, para vocês dois",
      etiqueta: `A partir da ${SEMANA_DO_CASAL}ª semana`,
      convite: "Veja os três gestos",
    },
  };
  return ORDEM.filter((id) => id !== "casal" || !o.posParto).map((id) => ({ id, ...cena[id] }));
}

/** A cena em que o carrossel abre: a da atividade em que ela tocou o cadeado. */
export function indiceDoFoco(cenas: readonly CenaDaVitrine[], foco: unknown): number {
  const i = cenas.findIndex((c) => c.id === foco);
  return i < 0 ? 0 : i;
}

/* ── A tabela ─────────────────────────────────────────────────────────── */

/** `true`: tem, inteiro. `null`: não tem. Um texto: o quanto. */
export type Celula = true | null | string;

export type LinhaDaTabela = {
  nome: string;
  gratis: Celula;
  plus: Celula;
};

const min = (m: number) => `${m} min`;

/**
 * GRÁTIS × PLUS. Primeiro o que é dela de qualquer jeito (o app não é um
 * anúncio do plano), depois cada cuidado com o tamanho dos dois lados.
 */
export function tabelaDoPlano(o: DaVitrine): LinhaDaTabela[] {
  const n = conteudoDoApp({ posParto: o.posParto });
  const bebe = paraOBebe(o.nomeDoBebe);
  const linhas: (LinhaDaTabela | null)[] = [
    { nome: "A aula do dia e a trilha", gratis: true, plus: true },
    { nome: "A semana a semana e a Bolha", gratis: true, plus: true },
    { nome: "A Casa e as amigas", gratis: true, plus: true },
    { nome: "A gratidão e a carta que nasce dela", gratis: true, plus: true },
    { nome: "Respirar e meditar", gratis: "1 momento", plus: `${n.meditacoes} momentos` },
    {
      nome: "Tempo de cada pausa",
      gratis: `até ${min(maximo(MINUTOS_DA_PROVA.meditar))}`,
      plus: `até ${min(maximo(DURACOES_MEDITAR))}`,
    },
    { nome: "Sons para a noite", gratis: String(SONS_DA_PROVA.length), plus: String(n.sons) },
    { nome: "Histórias para dormir", gratis: null, plus: String(n.historias) },
    {
      nome: "Mexer o corpo",
      gratis: min(maximo(MINUTOS_DA_PROVA.mexer)),
      plus: `até ${min(maximo(DURACOES_MEXER))}`,
    },
    { nome: `Cartas para ${bebe}`, gratis: "a de hoje", plus: "todas" },
    o.posParto
      ? null
      : { nome: `Para vocês dois (da ${SEMANA_DO_CASAL}ª semana)`, gratis: null, plus: true },
  ];
  return linhas.filter((l): l is LinhaDaTabela => l != null);
}

/** A célula em palavras, para o leitor de tela. */
export function celulaFalada(c: Celula): string {
  return c === true ? "incluído" : c == null ? "não incluído" : c;
}

/** Os seis sons da amostra: os três grátis primeiro, e três que são do Plus. */
export const SONS_DA_VITRINE: readonly SomKey[] = [
  ...SONS_DA_PROVA,
  "floresta-noite",
  "chuva-telhado",
  "passaros",
];

/** Os movimentos da amostra: em pé ou sentada, sem chão, para qualquer fase. */
export const MOVIMENTOS_DA_VITRINE: readonly string[] = ["ombros", "bracos", "pescoco"];

/* ── O que a tela diz ─────────────────────────────────────────────────── */

/** A linha miúda sobre o título: de onde ela veio, e o nome dela se a tela sabe. */
export function sobrelinhaDaVenda(
  origem: "plano" | "portao" | "perfil" | null,
  nomeDela: string | null | undefined,
): string {
  const n = (nomeDela ?? "").trim();
  if (origem === "plano") return n ? `${n}, o seu plano está pronto` : "O seu plano está pronto";
  return n ? `${n}, conheça o Plus` : "Conheça o Plus";
}

export { TEMA_DA_PROVA };
