import { dueDateFromLmp } from "@/lib/gestacao";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Text, View } from "react-native";
import { Botao, sucesso } from "~/componentes/base";
import { ErroNoVeu, FundoDaEntrada, MolduraDoPasso } from "~/componentes/entrada";
import { BolhaViva } from "~/componentes/movimento";
import { vendaLigada } from "~/lib/assinatura/bancada";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import { paraYmd } from "~/lib/datas";
import { gravarPerfil } from "~/lib/gravar-perfil";
import { abrirLoja, gravarChave } from "~/lib/jornada/loja";
import { CHAVE_NASCIMENTO } from "~/lib/jornada/nascimento";
import { definirLembretesDaJornada } from "~/lib/lembretes-da-jornada";
import { lerPlanoDoAparelho, passarPlanoParaAConta } from "~/lib/plano/no-aparelho";
import { HORA_DO_MOMENTO, type RespostasDoPlano } from "~/lib/plano/respostas";
import { useSessao } from "~/lib/sessao";
import { cor, escala, espaco, fonte } from "~/tema";

type Etapa = "guardando" | "falhou";

/**
 * GUARDAR O PLANO — depois do cadastro (20/11/2026; encurtado em 23/12/2026).
 *
 * Quem montou o plano antes da conta (`app/(entrada)/plano.tsx`) chega aqui
 * pela porta (`app/index.tsx`), com a conta nova e sem a data no perfil. É uma
 * tela só, de um segundo, e não pergunta nada:
 *
 *   1. o nome, a data e o bebê vão para o perfil (como no ritual), e as
 *      respostas íntimas (como ela se sente, o que a preocupa) passam para a
 *      chave da conta, SÓ no aparelho;
 *   2. o lembrete que ela ligou no funil: é aqui que o iPhone pergunta, uma vez.
 *      Se ela disser não, segue igual (o Perfil tem a chave);
 *   3. a tela do Plus (`app/assinatura.tsx`), se a venda estiver ligada, e a aba
 *      do bebê.
 *
 * Saíram as três telas que vinham depois da conta: a pergunta do lembrete (agora
 * na mesma tela em que ela escolhe a hora), "o que muda com o seu plano" (o plano
 * pronto já disse) e a revelação da semana (que ela já viu no terceiro passo).
 *
 * Se gravar falha, ela não perde nada: as respostas continuam no aparelho, e
 * "Tentar de novo" refaz.
 *
 * Bancada: /guardar-plano?bancada=1&etapa=guardando|falhou (sem `etapa`, segue)
 */
export default function GuardarOPlano() {
  const { sessao, recarregarPerfil } = useSessao();
  const [r, setR] = useState<RespostasDoPlano | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("guardando");
  const comecou = useRef(false);
  const uid = sessao?.user.id ?? null;

  useEffect(() => {
    if (comecou.current) return;
    comecou.current = true;
    if (ehBancada()) {
      const pedida = parametroDaBancada("etapa");
      if (pedida === "falhou") setEtapa("falhou");
      else if (pedida !== "guardando") setTimeout(seguir, 900);
      return;
    }
    void (async () => {
      const lido = await lerPlanoDoAparelho(uid);
      setR(lido);
      await guardar(lido);
    })();
    // Uma vez, ao abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function guardar(respostas: RespostasDoPlano) {
    setEtapa("guardando");
    if (!uid) return router.replace("/entrar");
    const ymd = paraYmd(respostas.data);
    const payload: Record<string, unknown> = {};
    if (respostas.nome.trim()) payload.display_name = respostas.nome.trim();
    if (respostas.bebe.trim()) payload.baby_name = respostas.bebe.trim();
    if (respostas.fase === "nasceu" && ymd) payload.birth_date = ymd;
    else if (respostas.modo === "us" && ymd) {
      payload.reference_date = ymd;
      payload.reference_weeks = Number(respostas.semanasUs);
      payload.reference_days = respostas.diasUs ? Number(respostas.diasUs) : 0;
    } else if (ymd) {
      payload.lmp_date = ymd;
      payload.due_date = dueDateFromLmp(ymd);
    }
    const g = await gravarPerfil(uid, payload);
    if (!g.ok) return setEtapa("falhou");
    if (respostas.fase === "nasceu" && ymd) {
      await abrirLoja(uid);
      gravarChave(CHAVE_NASCIMENTO, { date: ymd });
    }
    await passarPlanoParaAConta(uid, respostas);
    await recarregarPerfil();
    sucesso();
    /* O iPhone pergunta por cima desta tela. Um "não" (ou uma falha) não segura
       ninguém: o plano já está guardado. */
    if (respostas.lembrar && respostas.momento && Platform.OS !== "web")
      await definirLembretesDaJornada(
        uid,
        { hora: HORA_DO_MOMENTO[respostas.momento], semanaNova: true },
        null,
      ).catch(() => null);
    seguir();
  }

  /**
   * A venda no fim do funil (20/11/2026): com a assinatura ligada
   * (`vendaLigada`), a tela do Plus vem aqui, e fechar ou comprar abre a aba do
   * bebê. Ela se cala sozinha no Modo Cuidado.
   */
  function seguir() {
    const abas = ehBancada() ? "/jornada?bancada=1" : "/jornada";
    if (!vendaLigada()) return router.replace(abas);
    router.replace({ pathname: "/assinatura", params: { depois: abas, origem: "plano" } });
  }

  const falhou = etapa === "falhou";
  return (
    <FundoDaEntrada veu="inteiro">
      <MolduraDoPasso
        centro
        pe={
          falhou ? (
            <Botao
              rotulo="Tentar de novo"
              tamanho="grande"
              aoTocar={() => r && void guardar(r)}
              estilo={{ minHeight: 56 }}
            />
          ) : undefined
        }
      >
        <View style={{ alignItems: "center", gap: espaco.lg }}>
          <BolhaViva humor={falhou ? "feliz" : "estudiosa"} tamanho={160} />
          <Text
            accessibilityRole="header"
            style={{
              ...fonte.display,
              ...escala.titulo1,
              color: cor.branco,
              textAlign: "center",
            }}
          >
            {falhou ? "Não consegui guardar agora" : "Guardando o seu plano…"}
          </Text>
          {falhou ? (
            <ErroNoVeu>
              Confira a internet e tente de novo. As suas respostas continuam guardadas aqui.
            </ErroNoVeu>
          ) : null}
        </View>
      </MolduraDoPasso>
    </FundoDaEntrada>
  );
}
