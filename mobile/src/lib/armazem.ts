import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * O armazém local do app (AsyncStorage), sempre em JSON e sempre tolerante:
 * leitura que falha devolve o padrão, escrita que falha não derruba a tela.
 *
 * ⚠️ Chaves com dado da paciente levam o uid (aparelho compartilhado), e
 * TUDO que mora aqui com prefixo "dc-" é apagado no sair da conta
 * (limparRastrosLocais).
 */
export async function lerJson<T>(chave: string, padrao: T): Promise<T> {
  try {
    const bruto = await AsyncStorage.getItem(chave);
    if (bruto == null) return padrao;
    return JSON.parse(bruto) as T;
  } catch {
    return padrao;
  }
}

export async function gravarJson(chave: string, valor: unknown): Promise<boolean> {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export async function apagar(chave: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(chave);
  } catch {
    /* sem efeito: a próxima leitura devolve o padrão */
  }
}

/** Sair da conta não pode deixar a jornada, as filas e o kit do SOS no aparelho. */
export async function limparRastrosLocais(): Promise<void> {
  /* A jornada sai da memória ANTES da limpeza: um pull ou push em voo não
     pode regravá-la no aparelho depois que ela saiu. (`import()` porque a
     loja importa este arquivo.) */
  await import("~/lib/jornada/loja").then((m) => m.fecharLoja()).catch(() => {});
  /* O caderninho da Bolha também: ele grava com folga, e não pode voltar depois. */
  await import("~/lib/bolha/guardar-memoria").then((m) => m.fecharMemoria()).catch(() => {});
  /* E nenhum lembrete agendado continua tocando para quem saiu. */
  await import("~/lib/lembrete-da-meditacao")
    .then((m) => m.cancelarLembretesDaMeditacao())
    .catch(() => {});
  await import("~/lib/agenda/lembretes").then((m) => m.cancelarLembretesDaAgenda()).catch(() => {});
  await import("~/lib/lembretes-da-jornada")
    .then((m) => m.cancelarLembretesDaJornada())
    .catch(() => {});
  /* E nenhuma cópia dos dados (que tem dado de saúde) fica no cache. */
  await import("~/lib/juridico/arquivo-da-copia")
    .then((m) => m.apagarCopiasDoAparelho())
    .catch(() => {});
  try {
    const chaves = await AsyncStorage.getAllKeys();
    const nossas = chaves.filter((c) => c.startsWith("dc-"));
    if (nossas.length) await AsyncStorage.multiRemove(nossas);
  } catch {
    /* melhor esforço */
  }
}
