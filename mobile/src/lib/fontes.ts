/**
 * AS FONTES DO CONTEÚDO (02/12/2026) — a diretriz 1.4.1 da App Store: o app
 * que traz informação de saúde (as aulas, a semana a semana, o tamanho do
 * bebê) mostra onde ler mais, perto de onde a informação aparece.
 *
 * ⚠️ O texto NÃO diz que as aulas foram escritas a partir destas fontes: diz
 * onde ela pode ler mais, nas fontes oficiais. Se o dono confirmar quais
 * referências o conteúdo segue (ou quem o revisou), a frase de abertura muda
 * aqui, num lugar só. Cada endereço foi aberto em 02/12/2026 (resposta 200).
 *
 * Sem react-native: é testado pelo bun.
 */

export type Fonte = {
  nome: string;
  /** Quem publica. */
  quem: string;
  url: string;
};

export const FONTES_DO_CONTEUDO = {
  titulo: "Fontes",
  abertura:
    "As aulas, a semana a semana e o tamanho do bebê são informação geral, para você conhecer a gestação. Para ler mais, nas fontes oficiais:",
  fontes: [
    {
      nome: "Caderneta da Gestante",
      quem: "Ministério da Saúde",
      url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf",
    },
    {
      nome: "Recomendações sobre o cuidado no pré-natal",
      quem: "Organização Mundial da Saúde (OMS)",
      url: "https://www.who.int/publications/i/item/9789241549912",
    },
    {
      nome: "Curvas de crescimento fetal da OMS (o peso aproximado de cada semana)",
      quem: "PLOS Medicine, Kiserud et al., 2017",
      url: "https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1002220",
    },
    {
      nome: "Federação Brasileira das Associações de Ginecologia e Obstetrícia",
      quem: "FEBRASGO",
      url: "https://www.febrasgo.org.br/",
    },
  ] satisfies readonly Fonte[],
  pe: "O app Mãe Esperta não dá orientação médica. O que vale para a sua gestação é com quem acompanha você.",
} as const;
