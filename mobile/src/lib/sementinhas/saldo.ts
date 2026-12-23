/**
 * AS SEMENTINHAS CHEGARAM (um pacote comprado): quem mostra o saldo o lê de
 * novo. A Casa fica montada embaixo da página dos pacotes, e sem este recado
 * mostraria o saldo velho até ela sair e voltar.
 *
 * `abrir`: o item que ela estava querendo e agora dá para levar. Se a Casa ainda
 * não foi montada (ela veio da trilha), o pedido espera por ela.
 */
export type RecadoDasSementinhas = { abrir?: string };

const ouvintes = new Set<(r: RecadoDasSementinhas) => void>();
let guardado: RecadoDasSementinhas | null = null;

/** Ouve os recados. O que chegou antes de alguém ouvir é entregue na hora. */
export function ouvirSementinhas(f: (r: RecadoDasSementinhas) => void): () => void {
  ouvintes.add(f);
  if (guardado) {
    const r = guardado;
    guardado = null;
    f(r);
  }
  return () => {
    ouvintes.delete(f);
  };
}

export function avisarSementinhas(r: RecadoDasSementinhas = {}): void {
  if (!ouvintes.size) {
    /* Só vale guardar o que pede uma ação: o saldo, a Casa lê ao abrir. */
    if (r.abrir) guardado = r;
    return;
  }
  for (const f of ouvintes) f(r);
}
