/**
 * AS REGRAS DA COMPRA NA CASA (a revisão de 23/12/2026), sem tela: o que a Bolha
 * diz quando a lojinha recusa, o que acontece com o item que precisa de um móvel
 * embaixo, e como uma leitura nova entra no lugar da antiga.
 *
 * Sem react-native aqui: é testado pelo bun.
 */
import { faltaOApoio, type IdDoItem, type Quartinho } from "./quarto";
import { emMilhares } from "./raros";

/** O que a compra devolve quando não deu. */
export type Recusa = { motivo?: string | null; balance?: number | null };

/**
 * A recusa, na voz da Bolha. ⚠️ O texto do servidor nunca vai para a tela: ele
 * traz "Erro no banco: …" e o código cru do banco. Decide-se pelo `motivo`.
 */
export function falaDaRecusa(r: Recusa, preco: number): string {
  switch (r.motivo) {
    case "saldo_insuficiente": {
      const faltam = typeof r.balance === "number" ? preco - r.balance : 0;
      if (faltam <= 0) return "Ainda faltam sementinhas para este.";
      return faltam === 1
        ? "Falta 1 sementinha para este."
        : `Faltam ${emMilhares(faltam)} sementinhas para este.`;
    }
    case "ainda_nao_abriu":
      return "Esse ainda não abriu. Ele chega com a próxima fase.";
    case "fora_da_loja":
      return "Esse não está na lojinha agora.";
    case "modo_cuidado":
      return "A lojinha está em pausa enquanto você cuida de você.";
    case "sem_sessao":
      return "Você saiu da sua conta. Entre de novo para comprar.";
    default:
      return "Não deu para comprar agora. As suas sementinhas continuam aí.";
  }
}

/** A rede caiu no meio, e nem reler deu: não se afirma o que não se sabe. */
export const FALA_SEM_RESPOSTA =
  "Fiquei sem internet no meio da compra. Quando ela voltar, eu confiro.";

/** Tocou para comprar sem o saldo na tela: a leitura falhou, e se tenta de novo. */
export const FALA_LENDO_DE_NOVO = "Deixa eu ver as suas sementinhas…";
export const FALA_NAO_LEU =
  "Não consegui ver as suas sementinhas agora. Tenta de novo daqui a pouco?";

/** Na folha, antes de comprar: o móvel que falta para o item aparecer. */
export function avisoDoApoio(q: Quartinho, id: IdDoItem): string | null {
  const apoio = faltaOApoio(q, id);
  if (!apoio) return null;
  return apoio === "berco"
    ? "Ele vai no berço, que não está no quarto agora."
    : "Ele fica em cima da cômoda, que não está no quarto agora.";
}

/** Comprado, e sem o móvel embaixo: é dela, e espera na bandeja. */
export function falaDoApoioQueFalta(q: Quartinho, id: IdDoItem): string | null {
  const apoio = faltaOApoio(q, id);
  if (!apoio) return null;
  return apoio === "berco"
    ? "É seu! Ponha o berço, e ele entra."
    : "É seu! Ponha a cômoda, e ele vai em cima dela.";
}

/**
 * A leitura nova no lugar da antiga. A que falhou (`null`) nunca apaga um saldo
 * que já estava na tela; só diz que falhou se não havia nada.
 */
export function leituraNova<T>(antes: T | null | "lendo", nova: T | null): T | null {
  if (nova) return nova;
  return antes === "lendo" ? null : antes;
}

/** De quanto em quanto tempo voltar à Casa lê o saldo de novo. */
export const RELER_DEPOIS_DE_MS = 8000;
