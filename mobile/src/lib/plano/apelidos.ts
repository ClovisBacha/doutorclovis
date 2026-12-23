/**
 * OS APELIDOS do funil (20/11/2026; desde 23/12 são pílulas que se tocam): para quem ainda não escolheu o
 * nome, um apelido carinhoso que o app usa até ela trocar ("Helena nesta
 * semana" vira "Jabuticaba nesta semana"). Nomes de coisas pequenas e doces,
 * que não dão gênero ao bebê na frase do app.
 */
export const APELIDOS: readonly string[] = [
  "Jabuticaba",
  "Pitanga",
  "Amora",
  "Pipoca",
  "Docinho",
  "Bolinha",
  "Mirtilo",
  "Cereja",
  "Pingo",
  "Amendoim",
  "Grão de Bico",
  "Ervilha",
  "Florzinha",
  "Estrelinha",
  "Biscoito",
  "Paçoca",
];

/**
 * Quatro apelidos para tocar, nenhum dos que estavam na tela: "Ver outros"
 * sempre mostra outros. `sorteio` devolve em [0, 1).
 */
export function apelidosParaEscolher(naTela: readonly string[], sorteio: () => number): string[] {
  const opcoes = APELIDOS.filter((a) => !naTela.includes(a));
  const fora: string[] = [];
  while (fora.length < 4 && opcoes.length)
    fora.push(
      opcoes.splice(Math.min(opcoes.length - 1, Math.floor(sorteio() * opcoes.length)), 1)[0]!,
    );
  return fora;
}
