import { CONTATO_EMAIL } from "~/config";

/**
 * O QUE OS TERMOS E A PRIVACIDADE DIZEM DAS SEMENTINHAS (22/12/2026): o texto de
 * sempre (elas só se ganham) e o que entra quando os pacotes são vendidos
 * (`SEMENTINHAS_A_VENDA`, em `config.ts`). Os dois ficam aqui, para a catraca
 * conferir o da venda ANTES de alguém ligar a chave.
 */

/** Os Termos, sem venda. */
export const SEMENTINHAS_SO_GANHAS = [
  "As sementinhas são pontos do jogo, ganhos com as atividades do app. Elas não têm valor em dinheiro, não podem ser compradas, vendidas, trocadas por dinheiro nem levadas para fora do app. Os itens do quartinho são enfeites virtuais.",
];

/** Os Termos, com os pacotes à venda. */
export const SEMENTINHAS_A_VENDA_NOS_TERMOS = [
  "As sementinhas são pontos do jogo, ganhos com as atividades do app. Elas não têm valor em dinheiro e não podem ser vendidas, passadas para outra conta, trocadas por dinheiro nem levadas para fora do app. Os itens do quartinho são enfeites virtuais.",
  "Se você quiser, também pode comprar pacotes de sementinhas. É opcional: os itens do quartinho se conquistam com as sementinhas que você ganha, e nenhuma aula nem cuidado depende delas. A compra é única, sem renovação, feita e cobrada pela Apple na sua conta da App Store, pelo preço que aparece na tela antes de você confirmar.",
  `As sementinhas compradas não vencem e ficam na conta do app em que você fez a compra. Se você excluir essa conta, elas se perdem. Se a Apple cobrou e elas não chegaram, toque em “Minha compra não chegou”, na página dos pacotes, ou escreva para ${CONTATO_EMAIL}.`,
  "Reembolsos são pedidos à Apple (reportaproblem.apple.com), pelas regras dela; quando a Apple devolve o dinheiro, as sementinhas daquele pacote saem do saldo. Nada aqui afasta os direitos que o Código de Defesa do Consumidor garante a você.",
];

/** A Privacidade, com os pacotes à venda. */
export const PACOTES_NA_PRIVACIDADE = {
  guarda:
    "Se você comprar um pacote de sementinhas: o número da compra, o pacote, a data e, se houver, a devolução. Para as sementinhas chegarem à sua conta, uma vez só. O pagamento é com a Apple: o app não recebe os dados do seu cartão.",
  vaiParaAApple:
    "Na compra de um pacote de sementinhas, o app manda à Apple o código interno da sua conta (um número sem o seu nome nem o seu e-mail), que volta no recibo e diz em qual conta creditar.",
  fica: "o número das compras de sementinhas, sem ligação com você, para a mesma compra não ser usada de novo",
};

/* ── O presente de quem assina o Plus (a chave `PRESENTE_DO_PLUS`) ────── */

export const PRESENTE_NOS_TERMOS =
  "Quem assina ou compra o Mãe Esperta Plus recebe um presente de sementinhas, do tamanho que aparece na tela do plano. Ele chega uma vez, depois do primeiro pagamento (nos dias grátis, se houver, ainda não), na conta do app que fez a compra. Quem troca de plano recebe a diferença, se o presente do plano novo for maior. As sementinhas do presente não vencem e continuam com você mesmo se a assinatura acabar. Quando a Apple devolve o dinheiro, as daquele presente saem do saldo.";

export const PRESENTE_NA_PRIVACIDADE = {
  guarda:
    "Se você assinar ou comprar o Mãe Esperta Plus: o número da assinatura e o da compra, o plano, a data e, se houver, a devolução. Para o presente de sementinhas chegar à sua conta, uma vez só. O pagamento é com a Apple: o app não recebe os dados do seu cartão.",
  vaiParaAApple:
    "Na compra do Mãe Esperta Plus, o app manda à Apple o código interno da sua conta (um número sem o seu nome nem o seu e-mail), que volta no recibo e diz em qual conta pôr as sementinhas do presente.",
  fica: "o número das compras do Mãe Esperta Plus que vieram com sementinhas, sem ligação com você, para a mesma compra não ser usada de novo",
};
