import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { apagar, gravarJson, lerJson } from "~/lib/armazem";
import {
  guardarLembrancas,
  lerMemoria,
  MEMORIA_VAZIA,
  type MemoriaDaBolha,
} from "~/lib/bolha/memoria";
import { lerPlanoDoAparelho } from "~/lib/plano/no-aparelho";
import { chaveDoPlano, type RespostasDoPlano } from "~/lib/plano/respostas";

/**
 * O CADERNINHO DA BOLHA NO APARELHO (16/12/2026): um só por processo, lido por
 * `useSyncExternalStore` (a conversa, a folha do dia, a gratidão e a tela "O
 * que a Bolha sabe de você" enxergam o mesmo). Junto vem o plano que ela montou
 * antes da conta, que também mora só aqui.
 *
 * ⚠️ NADA DAQUI VAI PARA O SERVIDOR. A chave leva o uid e o prefixo "dc-": sair
 * da conta a apaga (`limparRastrosLocais`), e fecha este módulo ANTES, para uma
 * gravação com folga não a escrever de volta.
 *
 * Na bancada (`exemplo`) nada toca o aparelho.
 */

export const chaveDaBolha = (uid: string) => `dc-bolha:${uid}`;

type Estado = {
  uid: string | null;
  /** O caderninho e o plano já foram lidos do aparelho. */
  pronto: boolean;
  memoria: MemoriaDaBolha;
  plano: RespostasDoPlano | null;
  bancada: boolean;
};

const FECHADO: Estado = {
  uid: null,
  pronto: false,
  memoria: MEMORIA_VAZIA,
  plano: null,
  bancada: false,
};

let estado: Estado = FECHADO;
let sujo = false;
let relogio: ReturnType<typeof setTimeout> | null = null;
const ouvintes = new Set<() => void>();

function mudar(novo: Estado) {
  estado = novo;
  for (const o of ouvintes) o();
}

/** Uma gravação para várias mudanças seguidas (a resposta e a próxima fala). */
const FOLGA_MS = 400;

async function gravarAgora() {
  if (relogio) clearTimeout(relogio);
  relogio = null;
  const { uid, memoria, bancada, pronto } = estado;
  if (!uid || !pronto || bancada || !sujo) return;
  sujo = false;
  if (!(await gravarJson(chaveDaBolha(uid), memoria))) sujo = true;
}

AppState.addEventListener("change", (s) => {
  if (s !== "active") void gravarAgora();
});

export type ExemploDoCaderninho = { memoria: MemoriaDaBolha; plano: RespostasDoPlano | null };

/** Lê o caderninho de `uid` (uma vez; chamar de novo não relê). */
export async function abrirMemoria(uid: string, exemplo?: ExemploDoCaderninho): Promise<void> {
  if (estado.uid === uid) return;
  if (relogio) clearTimeout(relogio);
  relogio = null;
  sujo = false;
  if (exemplo) {
    mudar({ uid, pronto: true, ...exemplo, bancada: true });
    return;
  }
  mudar({ ...FECHADO, uid });
  const [bruto, plano] = await Promise.all([
    lerJson<unknown>(chaveDaBolha(uid), null),
    lerPlanoDoAparelho(uid),
  ]);
  if (estado.uid !== uid) return;
  mudar({ uid, pronto: true, memoria: lerMemoria(bruto), plano, bancada: false });
}

export const estadoDoCaderninho = (): Estado => estado;

/** Muda o caderninho e devolve o novo na hora (a próxima fala já o lê). */
export function mudarMemoria(f: (m: MemoriaDaBolha) => MemoriaDaBolha): MemoriaDaBolha {
  if (!estado.pronto) return estado.memoria;
  const nova = f(estado.memoria);
  if (nova === estado.memoria) return nova;
  mudar({ ...estado, memoria: nova });
  sujo = true;
  relogio ??= setTimeout(() => void gravarAgora(), FOLGA_MS);
  return nova;
}

/** Ela acabou de guardar uma coisa boa: entra no caderninho sem esperar a próxima leitura. */
export function juntarLembranca(uid: string, texto: string, dia: string) {
  if (estado.uid !== uid) return;
  mudarMemoria((m) => guardarLembrancas(m, [{ texto, quando: dia }, ...m.lembrancas]));
}

/** As respostas do "Montar o meu plano" saem do aparelho. */
export async function esquecerPlano(): Promise<void> {
  const { uid, bancada } = estado;
  mudar({ ...estado, plano: null });
  if (uid && !bancada) await apagar(chaveDoPlano(uid));
}

/** Sair da conta: o caderninho sai da memória sem gravar nada. */
export function fecharMemoria() {
  if (relogio) clearTimeout(relogio);
  relogio = null;
  sujo = false;
  mudar(FECHADO);
}

export function useEstadoDoCaderninho(): Estado {
  return useSyncExternalStore(
    (o) => {
      ouvintes.add(o);
      return () => ouvintes.delete(o);
    },
    () => estado,
    () => estado,
  );
}
