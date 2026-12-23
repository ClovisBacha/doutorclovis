/**
 * O QUE CADA CARTÃO DE COMPARTILHAR DIZ — a conquista, o marco, a chama. Em
 * puro, para o teste cobrar o que vai para os Stories: o nome do bebê sem
 * artigo (o artigo supõe o sexo), a descrição da conquista que o app usa (e
 * não a do site, que cita telas que o app não tem), e nada íntimo.
 *
 * Sem react-native aqui: é testado pelo bun.
 */

import {
  bebeDaSemana,
  emojiDaFrutaNoApp,
  figurinhaDaSemana,
  frutaComArtigo,
} from "~/lib/bebe-da-semana";
import { RARIDADES, type ConquistaDef } from "@/lib/conquistas";
import type { DadosDoCartaoDeConquista } from "~/componentes/jornada/cartao-de-conquista";
import { descricaoNoApp } from "~/lib/jornada/conquistas";
import type { Marco } from "~/lib/jornada/marcos";

export function cartaoDaConquista(def: ConquistaDef): DadosDoCartaoDeConquista {
  return {
    eyebrow: "Conquista desbloqueada",
    titulo: def.title,
    arte: def.emoji,
    conquista: def.key,
    detalhe: descricaoNoApp(def),
    selo: RARIDADES[def.raridade]?.label ?? null,
    fundo: "violeta",
  };
}

export function cartaoDoMarco(m: Marco, nomeDoBebe: string | null): DadosDoCartaoDeConquista {
  const quem = nomeDoBebe?.trim() || null;
  if (m.tipo === "semana") {
    const b = bebeDaSemana(m.semana);
    return {
      eyebrow: "Novo marco",
      titulo: `Semana ${m.semana}!`,
      arte: figurinhaDaSemana(m.semana),
      semana: m.semana,
      /* O número e a unidade não se separam na quebra de linha ("30 cm"). */
      detalhe: b.fruit
        ? `${quem ?? "O bebê"} tem o tamanho de ${frutaComArtigo(b.fruit)} · ${b.size.replace(" ", "\u00a0")}`
        : b.desc,
      fundo: "aurora",
    };
  }
  if (m.tipo === "trimestre") {
    return {
      eyebrow: "Novo marco",
      titulo: `Última semana do ${m.trimestre}º trimestre!`,
      arte: "🎊",
      detalhe: "Já vem um trimestre novo.",
      fundo: "aurora",
    };
  }
  if (m.tipo === "nascimento") {
    return {
      eyebrow: "Novo marco",
      titulo: `${quem ?? "O bebê"} chegou!`,
      arte: "🍼",
      detalhe: "A maior jornada que existe, completa.",
      fundo: "aurora",
    };
  }
  return {
    eyebrow: "Novo marco",
    titulo: `${quem ?? "O bebê"} com ${m.meses} ${m.meses === 1 ? "mês" : "meses"}!`,
    arte: "🎉",
    detalhe: "Mais um mês juntos. Cada dia conta.",
    fundo: "aurora",
  };
}

export function cartaoDaChama(dias: number, posParto: boolean): DadosDoCartaoDeConquista {
  return {
    eyebrow: "Minha chama",
    titulo: `${dias} ${dias === 1 ? "dia seguido" : "dias seguidos"}`,
    arte: "🔥",
    detalhe: posParto ? "Cuidando de nós dois no 4º trimestre." : "Cuidando de nós dois, todo dia.",
    fundo: "chama",
  };
}

/** A chama só vira cartão a partir de 3 dias: um dia aceso ainda não é história. */
export const CHAMA_PARA_COMPARTILHAR = 3;

/* ── A legenda que o cartão sugere para a Comunidade (fase 3) ───────────── */

/**
 * O que o cartão propõe escrever ao publicar na Comunidade — ela edita antes.
 * Curta, e só o que o próprio cartão já mostra (o título e o desenho): nada de
 * semana, peso ou dado que o cartão não diz.
 */
export function legendaDoCartao(d: DadosDoCartaoDeConquista): string {
  if (d.eyebrow === "Conquista desbloqueada")
    return `Desbloqueei a conquista "${d.titulo}" ${d.arte}`;
  return `${d.titulo} ${d.arte}`;
}

/** A do cartão da semana (Stories): a semana e a fruta. */
export function legendaDaSemana(semana: number): string {
  const fruta = emojiDaFrutaNoApp(semana);
  return fruta ? `Semana ${semana} ${fruta}` : `Semana ${semana}`;
}

/** A do cartão da chegada: o nome sem artigo (o artigo supõe o sexo). */
export function legendaDaChegada(nome: string | null): string {
  return `${nome?.trim() || "O bebê"} chegou! 🍼`;
}

/**
 * O CARTÃO DO QUARTINHO (15/12/2026): o título é o cômodo que ela está vendo.
 * O nome do bebê entra sem artigo, como nos outros cartões, e não se separa
 * do "de" na quebra de linha.
 */
export function tituloDoQuartinho(
  comodo: "quarto" | "banho" | "cozinha",
  nomeDoBebe: string | null,
): string {
  const nome = nomeDoBebe?.trim();
  if (comodo === "cozinha") return "A nossa cozinha";
  return `O ${comodo === "banho" ? "banho" : "quartinho"} ${nome ? `de\u00a0${nome.replace(/ /g, "\u00a0")}` : "do\u00a0bebê"}`;
}
