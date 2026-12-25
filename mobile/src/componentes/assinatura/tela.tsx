import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import ArrowDown from "lucide-react-native/icons/arrow-down";
import ArrowUp from "lucide-react-native/icons/arrow-up";
import AlertCircle from "lucide-react-native/icons/circle-alert";
import Info from "lucide-react-native/icons/info";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Platform,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cartaComNome } from "@/lib/cartas-do-bebe";
import type { DadosDaCena } from "~/componentes/assinatura/cenas";
import { Experimentar } from "~/componentes/assinatura/experimentar";
import { FecharDeVidro } from "~/componentes/assinatura/fechar";
import { CartaoVitalicio, EsqueletoDosPlanos, OsPlanos } from "~/componentes/assinatura/planos";
import { PresenteDoPlano } from "~/componentes/assinatura/presente";
import { TabelaDoPlano } from "~/componentes/assinatura/tabela";
import { VitrineDoPlus } from "~/componentes/assinatura/vitrine";
import { Botao, Sobrelinha, sucesso } from "~/componentes/base";
import {
  ColunaDaEntrada,
  FundoDaEntrada,
  LinkNoVeu,
  TextoNoVeu,
  TituloNoVeu,
} from "~/componentes/entrada";
import { rota } from "~/componentes/jornada/bancada";
import { useDiaDaJornada } from "~/componentes/jornada/usarJornada";
import { BolhaViva, useMovimentoReduzido } from "~/componentes/movimento";
import { Semente } from "~/componentes/sementinhas/artes";
import { presenteLigado, produtosDaBancada } from "~/lib/assinatura/bancada";
import { FRASE_DA_DIFERENCA, fraseDaFesta } from "~/lib/assinatura/bonus";
import {
  FRASE_ESPERANDO_APROVACAO,
  FRASE_NADA_A_RESTAURAR,
  fraseDoErro,
} from "~/lib/assinatura/erros";
import {
  cenasParaEla,
  contaDela,
  linhaDoPreco,
  porQueEstaCena,
  type ContaDela,
} from "~/lib/assinatura/para-ela";
import {
  ehAssinatura,
  GERENCIAR_ASSINATURAS,
  NOME_CURTO,
  NOME_DO_PLANO,
  origemValida,
  type Plano,
} from "~/lib/assinatura/plano";
import {
  emOrdem,
  letraPequena,
  notaDoVitalicio,
  planoPadrao,
  textoDoBotao,
  type ProdutoDaLoja,
} from "~/lib/assinatura/precos";
import { guardarDireito, usePlano } from "~/lib/assinatura/usar-plano";
import {
  cenasDaVitrine,
  indiceDoFoco,
  sobrelinhaDaVenda,
  tabelaDoPlano,
  type IdDaCena,
} from "~/lib/assinatura/vitrine";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import { gestacaoDoPerfil, primeiroNome } from "~/lib/gestacao";
import { cartaDoDiaNoApp } from "~/lib/jornada/cartas";
import { abrir } from "~/lib/links";
import { lerPlanoDoAparelho } from "~/lib/plano/no-aparelho";
import type { Pilar } from "~/lib/plano/respostas";
import { useSessao } from "~/lib/sessao";
import {
  canto,
  cor,
  curva,
  escala,
  espaco,
  fonte,
  fonteDoNumero,
  margem,
  ouro,
  raio,
  veu,
} from "~/tema";

/**
 * A TELA DO MÃE ESPERTA PLUS (refeita em 20/12/2026, a partir do plano do
 * Marca Ponto: "ficou incrível [...] mostrando ainda mais as funções [...]
 * para deixar em outro nível").
 *
 * A ordem (23/12/2026): o iPhone com a atividade viva dentro, começando pela que
 * ela escolheu cultivar no funil, e com o preço já no pé da primeira tela; os três
 * planos, o presente de sementinhas (a chave `PRESENTE_DO_PLUS`), o botão e o
 * "Agora não"; a conta das semanas dela; e a tabela Grátis × Plus, para quem quer
 * comparar. Antes a tabela vinha no meio, e os planos só na terceira tela.
 *
 * ⚠️ O QUE NÃO ENTRA, de propósito (Apple 2.3.1, 3.1.2, 5.6; CDC):
 * - preço escrito à mão: todo preço é o do StoreKit (`ProdutoDaLoja`);
 * - número de usuárias, nota, avaliações ou depoimentos (o app não os tem);
 * - contagem regressiva, "só hoje", "últimas vagas";
 * - promessa de efeito de saúde.
 * A renovação automática, o preço e como cancelar ficam à vista ANTES do
 * botão de comprar. "Restaurar compras", Termos e Privacidade no rodapé;
 * fechar sempre no alto, e "Agora não" embaixo do botão.
 *
 * O botão "Ver os planos", solto no pé, só leva até eles (some quando eles estão
 * na tela, e volta para quem passou deles): quem compra é sempre o botão debaixo
 * do preço.
 *
 * O contrato com quem abre (o funil, um cadeado, o Perfil):
 * `router.replace({ pathname: "/assinatura", params: { depois, origem, foco } })`.
 * Fechar ou comprar → `router.replace(depois)`; sem `depois`, volta.
 */

type Aviso = { tipo: "erro" | "info"; texto: string } | null;
type Fim = "comprou" | "restaurou" | "esperando" | null;

/** Quanto a tela espera a App Store devolver os planos. */
const TETO_DOS_PRODUTOS_MS = 15_000;

const DIAS_DA_GESTACAO = 280;

/** Quanto tempo a festa da compra fica antes de seguir sozinha. */
const FESTA_MS = 2400;

export function TelaDaAssinatura({ aoSair }: { aoSair: () => void }) {
  const { perfil, sessao } = useSessao();
  const plano = usePlano();
  const dia = useDiaDaJornada();
  const fora = useSafeAreaInsets();
  const { height: altura } = useWindowDimensions();
  const reduzido = useMovimentoReduzido();
  const params = useLocalSearchParams<{ origem?: string; foco?: string }>();

  const [produtos, setProdutos] = useState<ProdutoDaLoja[] | null>(null);
  const [escolhido, setEscolhido] = useState<Plano | null>(
    () => (parametroDaBancada("escolhe") as Plano | null) ?? null,
  );
  const [acao, setAcao] = useState<"parado" | "comprando" | "restaurando">("parado");
  const [aviso, setAviso] = useState<Aviso>(null);
  const [fim, setFim] = useState<Fim>(() => (parametroDaBancada("fim") as Fim) ?? null);
  /* Ela já assinava quando comprou o vitalício: a Apple não cancela sozinha. */
  const [cancelarAntiga, setCancelarAntiga] = useState(false);
  /* O que ela acabou de comprar (a festa diz quando as sementinhas chegam). */
  const [comprado, setComprado] = useState<ProdutoDaLoja | null>(null);
  const [assinavaAntes, setAssinavaAntes] = useState(false);

  const nomeDoBebe = perfil?.care_mode ? null : (perfil?.baby_name ?? null);
  const nomeDela = primeiroNome(perfil?.display_name ?? perfil?.full_name ?? null);
  const origem = origemValida(params.origem);

  /* Onde ela está na jornada: a fase das cartas, e o pós-parto sem o "Para vocês dois". */
  const posParto = dia.modo === "pos";
  const D = dia.modo === "gestacao" || dia.modo === "pos" ? dia.D : null;
  const semana = dia.modo === "gestacao" ? dia.semana : null;
  /* O que ela escolheu cultivar no funil: nulo enquanto se lê do aparelho. */
  const pilares = usePilares();
  const cenas = useMemo(
    () => cenasParaEla(cenasDaVitrine({ nomeDoBebe, posParto }), pilares ?? []),
    [nomeDoBebe, posParto, pilares],
  );
  const linhas = useMemo(() => tabelaDoPlano({ nomeDoBebe, posParto }), [nomeDoBebe, posParto]);
  const dados = useMemo<DadosDaCena>(() => {
    const d = D ?? new Date().getDate();
    const carta = cartaComNome(cartaDoDiaNoApp({ dia: d, semanas: semana, posParto }), nomeDoBebe);
    return { carta: { titulo: carta.title, linhas: carta.lines }, dia: d };
  }, [D, semana, posParto, nomeDoBebe]);
  const foco = params.foco ?? parametroDaBancada("foco");
  const inicio = indiceDoFoco(cenas, foco);

  const [amostra, setAmostra] = useState<IdDaCena | null>(
    () => (parametroDaBancada("cena") as IdDaCena | null) ?? null,
  );

  /* Os produtos: da Apple, ou os de exemplo da bancada. */
  const carregar = useCallback(async () => {
    setProdutos(null);
    setAviso(null);
    const lista = ehBancada()
      ? produtosDaBancada()
      : await Promise.race([
          import("~/lib/assinatura/loja")
            .then((m) => m.buscarProdutos())
            .catch((): ProdutoDaLoja[] => []),
          /* A App Store que não responde não prende o esqueleto: vira a frase
             calma de "os planos não carregaram", com o tentar de novo. */
          new Promise<ProdutoDaLoja[]>((r) => setTimeout(() => r([]), TETO_DOS_PRODUTOS_MS)),
        ]);
    if (lista == null) return; /* a bancada parada no esqueleto */
    const ordem = emOrdem(lista);
    setProdutos(ordem);
    setEscolhido((atual) =>
      atual && ordem.some((p) => p.plano === atual) ? atual : planoPadrao(ordem),
    );
  }, []);
  useEffect(() => {
    void carregar();
  }, [carregar]);

  const comPresente = presenteLigado();
  const conta = useMemo(() => {
    if (posParto) return null;
    const g = gestacaoDoPerfil(perfil ?? null);
    return contaDela(produtos, g ? DIAS_DA_GESTACAO - g.totalDays : null);
  }, [perfil, posParto, produtos]);

  /* Comprou (ou restaurou): a festa, e segue sozinha para o destino. Com a
     assinatura antiga por cancelar, espera: ela precisa ler. */
  useEffect(() => {
    if ((fim !== "comprou" && fim !== "restaurou") || cancelarAntiga || parametroDaBancada("fim"))
      return;
    const t = setTimeout(aoSair, FESTA_MS);
    return () => clearTimeout(t);
  }, [fim, cancelarAntiga, aoSair]);

  /* O que a tela mostra: a festa, a espera da aprovação, "já é seu" ou a venda. */
  const estado: "venda" | "ja-tem" | "festa" | "esperando" =
    fim === "comprou" || fim === "restaurou"
      ? "festa"
      : fim === "esperando"
        ? "esperando"
        : plano.conhecido && plano.temPlano
          ? "ja-tem"
          : "venda";

  const vitalicio = produtos?.find((p) => p.plano === "vitalicio") ?? null;
  /* Quem já assina só pode querer uma coisa aqui: trocar pelo vitalício. */
  const trocar = estado === "ja-tem" && plano.plano != null && ehAssinatura(plano.plano);
  const produto = trocar ? vitalicio : (produtos?.find((p) => p.plano === escolhido) ?? null);

  const daFesta = comprado ?? (parametroDaBancada("fim") ? produto : null);

  async function comprar() {
    if (!produto || acao !== "parado") return;
    const assinava = plano.plano != null && ehAssinatura(plano.plano);
    const comprou = () => {
      setCancelarAntiga(assinava && produto.plano === "vitalicio");
      setComprado(produto);
      setAssinavaAntes(assinava);
      guardarDireito(produto.plano);
      sucesso();
      setFim("comprou");
    };
    setAviso(null);
    setAcao("comprando");
    try {
      if (ehBancada()) {
        await new Promise((r) => setTimeout(r, 600));
        return comprou();
      }
      const loja = await import("~/lib/assinatura/loja");
      const r = await loja.comprar(produto.plano, comPresente ? sessao?.user.id : null);
      if (r.tipo === "comprou") comprou();
      else if (r.tipo === "esperando") setFim("esperando");
      else if (r.tipo === "erro") setAviso({ tipo: "erro", texto: r.frase });
      /* cancelou: ela só mudou de ideia; a tela fica como estava. */
    } catch {
      setAviso({ tipo: "erro", texto: fraseDoErro(null) ?? "" });
    } finally {
      setAcao("parado");
    }
  }

  async function restaurar() {
    if (acao !== "parado") return;
    setAviso(null);
    setAcao("restaurando");
    try {
      if (ehBancada()) {
        await new Promise((r) => setTimeout(r, 600));
        setAviso({ tipo: "info", texto: FRASE_NADA_A_RESTAURAR });
        return;
      }
      const loja = await import("~/lib/assinatura/loja");
      const r = await loja.restaurar();
      if (r.tipo === "restaurou") {
        guardarDireito(r.plano);
        sucesso();
        setFim("restaurou");
      } else if (r.tipo === "nada") setAviso({ tipo: "info", texto: FRASE_NADA_A_RESTAURAR });
      else setAviso({ tipo: "erro", texto: r.frase });
    } catch {
      setAviso({ tipo: "erro", texto: fraseDoErro(null) ?? "" });
    } finally {
      setAcao("parado");
    }
  }

  const gerenciar = () => abrir(GERENCIAR_ASSINATURAS);

  /* ── A rolagem: onde estão os planos, e o atalho até eles ── */
  const lista = useRef<ScrollView>(null);
  const yDosPlanos = useRef(0);
  const alturaDosPlanos = useRef(0);
  const yDaTabela = useRef(0);
  const [vitrineNaTela, setVitrineNaTela] = useState(true);
  /* Onde estão os planos para quem olha: mais embaixo, na tela, ou já lá em cima. */
  const [planosEstao, setPlanosEstao] = useState<"embaixo" | "na-tela" | "em-cima">("embaixo");
  const aoRolar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setVitrineNaTela(y < altura * 0.55);
    if (yDosPlanos.current <= 0) return;
    const fimDeles = yDosPlanos.current + alturaDosPlanos.current;
    setPlanosEstao(
      y + altura * 0.62 <= yDosPlanos.current
        ? "embaixo"
        : y + altura * 0.35 < fimDeles
          ? "na-tela"
          : "em-cima",
    );
  };
  const irAosPlanos = () =>
    lista.current?.scrollTo({
      y: Math.max(0, yDosPlanos.current - fora.top - 64),
      animated: !reduzido,
    });
  const naBancada = useRef(false);
  const abrirNaParte = () => {
    const parte = parametroDaBancada("parte");
    if (naBancada.current || !parte || !yDosPlanos.current || !yDaTabela.current) return;
    naBancada.current = true;
    const y =
      parte === "tabela"
        ? yDaTabela.current
        : yDosPlanos.current + (parte === "presente" ? 380 : 0);
    setTimeout(
      () => lista.current?.scrollTo({ y: Math.max(0, y - fora.top - 64), animated: false }),
      300,
    );
  };

  const botaoDeComprar =
    produtos != null && produtos.length === 0 ? null : (
      <View style={{ gap: espaco.md }}>
        {aviso ? <AvisoNoVeu aviso={aviso} /> : null}
        {produto ? (
          <TextoNoVeu centro nivel="nota">
            {letraPequena(produto)}
          </TextoNoVeu>
        ) : null}
        <Botao
          rotulo={
            produtos == null
              ? "Carregando os planos…"
              : produto
                ? textoDoBotao(produto.plano)
                : "Escolha um plano"
          }
          tamanho="grande"
          carregando={acao === "comprando"}
          desabilitado={!produto || acao === "restaurando"}
          aoTocar={() => void comprar()}
        />
      </View>
    );

  const rodape = (
    <Rodape
      restaurando={acao === "restaurando"}
      aoRestaurar={estado === "venda" ? () => void restaurar() : undefined}
      aoGerenciar={gerenciar}
    />
  );

  return (
    <FundoDaEntrada veu="inteiro">
      <Animated.ScrollView
        ref={lista}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={aoRolar}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: fora.top + espaco.sm,
          paddingBottom: Math.max(fora.bottom, espaco.lg),
        }}
      >
        {estado === "venda" ? (
          <>
            {/* Enquanto as escolhas dela não chegam do aparelho (um instante), nada: a
                ordem das atividades não pode mudar na frente dela. */}
            {pilares ? (
              <VitrineDoPlus
                key={cenas.map((c) => c.id).join()}
                cenas={cenas}
                dados={dados}
                inicio={inicio}
                fica={foco === cenas[inicio]?.id}
                pausada={amostra != null || !vitrineNaTela}
                sobre={(id) => porQueEstaCena(id, pilares) ?? sobrelinhaDaVenda(origem, nomeDela)}
                aoExperimentar={setAmostra}
              />
            ) : (
              <View style={{ height: altura * 0.8 }} />
            )}

            <Bloco
              titulo="Escolha o seu plano"
              texto={
                comPresente
                  ? "Os três abrem tudo. Muda como você paga, e o presente que vem junto."
                  : "Os três abrem tudo. Só muda como você paga."
              }
              aoMedir={(y, h) => {
                yDosPlanos.current = y;
                alturaDosPlanos.current = h;
                abrirNaParte();
              }}
            >
              {produtos == null ? (
                <EsqueletoDosPlanos />
              ) : produtos.length === 0 ? (
                <SemPlanos aoTentar={() => void carregar()} />
              ) : (
                <OsPlanos
                  produtos={produtos}
                  escolhido={escolhido}
                  comPresente={comPresente}
                  aoEscolher={(p) => {
                    setAviso(null);
                    setEscolhido(p);
                  }}
                />
              )}
              {comPresente && produto ? (
                <View style={{ marginTop: espaco.md }}>
                  <PresenteDoPlano produto={produto} />
                </View>
              ) : null}
              <View style={{ marginTop: espaco.xl, gap: espaco.xs }}>
                {botaoDeComprar}
                <LinkNoVeu rotulo="Agora não" apagado aoTocar={aoSair} />
              </View>
            </Bloco>
            {conta ? <ContaDasSemanas conta={conta} /> : null}

            <Bloco
              titulo="O que abre com o Plus"
              texto="O coração do app continua grátis, para sempre. O Plus abre o resto, inteiro."
              aoMedir={(y) => {
                yDaTabela.current = y;
                abrirNaParte();
              }}
            >
              <TabelaDoPlano linhas={linhas} />
            </Bloco>

            <View style={{ marginTop: espaco.lg }}>{rodape}</View>
          </>
        ) : (
          /* A festa, a espera e o "já é seu": no meio da tela, com a Bolha
             comemorando (ou esperando junto). */
          <Coluna estilo={{ flex: 1, paddingTop: 56 }}>
            <View style={{ flex: 1, justifyContent: "center", gap: espaco.xl }}>
              <View style={{ alignItems: "center" }}>
                <BolhaViva
                  humor={estado === "esperando" ? "feliz" : "comemorando"}
                  tamanho={trocar ? 128 : 168}
                />
              </View>
              {estado === "esperando" ? (
                <Cabeca
                  sobre="Quase lá"
                  titulo="A compra está esperando aprovação"
                  texto={FRASE_ESPERANDO_APROVACAO}
                />
              ) : estado === "festa" ? (
                <Cabeca
                  sobre={NOME_DO_PLANO}
                  titulo="Pronto, está tudo aberto"
                  texto={
                    cancelarAntiga
                      ? "O vitalício é seu. Falta um passo: a Apple não cancela a assinatura antiga sozinha. Cancele agora para não ser cobrada de novo."
                      : nomeDela
                        ? `${nomeDela}, o ${NOME_CURTO} é seu. A Bolha já está esperando por você.`
                        : `O ${NOME_CURTO} é seu. A Bolha já está esperando por você.`
                  }
                  presente={
                    comPresente && fim === "comprou" && daFesta
                      ? fraseDaFesta({
                          plano: daFesta.plano,
                          gratis: daFesta.oferta?.modo === "gratis",
                          trocou: assinavaAntes,
                        })
                      : null
                  }
                />
              ) : plano.plano === "vitalicio" ? (
                <Cabeca
                  sobre={NOME_DO_PLANO}
                  titulo={`O ${NOME_CURTO} é seu, para sempre`}
                  texto="Está tudo aberto, sem renovação e sem nova cobrança. Num iPhone novo, com a mesma conta da Apple, é só tocar em Restaurar compras."
                />
              ) : (
                <Cabeca
                  sobre={NOME_DO_PLANO}
                  titulo={`O ${NOME_CURTO} já é seu`}
                  texto={`Você está no plano ${plano.plano === "mensal" ? "mensal" : "anual"}, com tudo aberto. Para trocar ou cancelar, toque em Gerenciar assinatura.`}
                />
              )}
              {trocar && vitalicio ? (
                <View style={{ gap: espaco.lg }}>
                  <CartaoVitalicio
                    produto={vitalicio}
                    nota={notaDoVitalicio(produtos ?? [])}
                    marcado
                    comPresente={comPresente}
                    aoEscolher={() => {}}
                  />
                  {comPresente ? (
                    <TextoNoVeu centro nivel="legenda">
                      {FRASE_DA_DIFERENCA}
                    </TextoNoVeu>
                  ) : null}
                  <TextoNoVeu centro nivel="nota">
                    Se preferir ficar com o vitalício, cancele depois a assinatura atual em
                    Gerenciar assinatura: a Apple não faz isso sozinha.
                  </TextoNoVeu>
                  {botaoDeComprar}
                </View>
              ) : null}
            </View>
            <View style={{ marginTop: espaco.xl, gap: espaco.sm }}>
              {cancelarAntiga && estado === "festa" ? (
                <Botao rotulo="Abrir minhas assinaturas" tamanho="grande" aoTocar={gerenciar} />
              ) : null}
              {trocar || cancelarAntiga ? (
                <LinkNoVeu rotulo="Continuar" apagado aoTocar={aoSair} />
              ) : (
                <Botao rotulo="Continuar" tamanho="grande" aoTocar={aoSair} />
              )}
              {rodape}
            </View>
          </Coluna>
        )}
      </Animated.ScrollView>

      {/* O alto parado: o que rola some de leve embaixo do fechar de vidro. */}
      <View pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
        {estado === "venda" && !vitrineNaTela ? (
          <LinearGradient
            pointerEvents="none"
            colors={[veu.tinta(0.92), veu.tinta(0)]}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: fora.top + 72 }}
          />
        ) : null}
        <View style={{ paddingTop: fora.top + espaco.sm, paddingHorizontal: margem.foco }}>
          <FecharDeVidro aoTocar={aoSair} />
        </View>
      </View>

      {estado === "venda" ? (
        <AtalhoDosPlanos
          visivel={planosEstao !== "na-tela" && amostra == null}
          paraCima={planosEstao === "em-cima"}
          preco={linhaDoPreco(produtos)}
          folga={Math.max(fora.bottom, espaco.lg)}
          aoTocar={irAosPlanos}
        />
      ) : null}

      <Experimentar
        cena={cenas.find((c) => c.id === amostra) ?? null}
        dados={dados}
        aoFechar={() => setAmostra(null)}
      />
    </FundoDaEntrada>
  );
}

/** O que ela escolheu cultivar ao montar o plano. Nulo enquanto lê; vazio se não montou. */
function usePilares(): readonly Pilar[] | null {
  const { sessao } = useSessao();
  const uid = sessao?.user.id ?? null;
  const [pilares, setPilares] = useState<readonly Pilar[] | null>(() => {
    const p = parametroDaBancada("pilares");
    return p == null ? null : (p.split(",").filter(Boolean) as Pilar[]);
  });
  const lido = pilares != null;
  useEffect(() => {
    if (lido) return;
    let vivo = true;
    lerPlanoDoAparelho(uid)
      .then((r) => vivo && setPilares(r.pilares))
      .catch(() => vivo && setPilares([]));
    return () => {
      vivo = false;
    };
  }, [lido, uid]);
  return pilares;
}

/* ── As peças ─────────────────────────────────────────────────────────── */

/** "Vale a pena, se faltam 73 dias?": o mensal até lá, ao lado do anual. */
function ContaDasSemanas({ conta }: { conta: ContaDela }) {
  return (
    <View style={{ paddingTop: espaco.xxl + espaco.sm }}>
      <Coluna>
        <View
          style={{
            borderRadius: canto.cartao,
            ...curva,
            borderWidth: 1,
            borderColor: veu.superficieBorda,
            backgroundColor: veu.superficie,
            padding: espaco.lg,
            gap: espaco.md,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{ ...fonte.forte, ...escala.manchete, color: cor.branco }}
          >
            {conta.titulo}
          </Text>
          {conta.linhas.map((l) => (
            <View
              key={l.rotulo}
              accessible
              style={{ flexDirection: "row", alignItems: "baseline", gap: espaco.md }}
            >
              <Text style={{ flex: 1, ...fonte.normal, ...escala.legenda, color: veu.textoNoVeu }}>
                {l.rotulo}
              </Text>
              <Text
                style={{
                  ...fonteDoNumero,
                  ...escala.manchete,
                  fontVariant: ["tabular-nums"],
                  color: cor.branco,
                }}
              >
                {l.valor}
              </Text>
            </View>
          ))}
          <Text style={{ ...fonte.forte, ...escala.legenda, color: cor.branco }}>{conta.nota}</Text>
        </View>
      </Coluna>
    </View>
  );
}

function Coluna({ children, estilo }: { children: ReactNode; estilo?: object }) {
  return (
    <View
      style={[
        {
          width: "100%",
          maxWidth: 480 + margem.foco * 2,
          alignSelf: "center",
          paddingHorizontal: margem.foco,
        },
        estilo,
      ]}
    >
      {children}
    </View>
  );
}

/** Uma parte da página: o título, o apoio e o conteúdo, com a altura medida. */
function Bloco({
  titulo,
  texto,
  aoMedir,
  children,
}: {
  titulo: string;
  texto: string;
  aoMedir: (y: number, altura: number) => void;
  children: ReactNode;
}) {
  return (
    <View
      onLayout={(e) => aoMedir(e.nativeEvent.layout.y, e.nativeEvent.layout.height)}
      style={{ paddingTop: espaco.xxl + espaco.sm }}
    >
      <Coluna>
        <View style={{ alignItems: "center", gap: espaco.xs, marginBottom: espaco.lg }}>
          <TituloNoVeu centro nivel="titulo1">
            {titulo}
          </TituloNoVeu>
          <TextoNoVeu centro nivel="legenda">
            {texto}
          </TextoNoVeu>
        </View>
        {children}
      </Coluna>
    </View>
  );
}

/** O atalho solto no pé, com o preço à vista: leva aos planos, e some quando eles chegam. */
function AtalhoDosPlanos({
  visivel,
  paraCima,
  preco,
  folga,
  aoTocar,
}: {
  visivel: boolean;
  /** Ela já passou dos planos: a seta aponta de volta para eles. */
  paraCima: boolean;
  /** Os preços que a loja devolveu, já na primeira tela. */
  preco: string | null;
  folga: number;
  aoTocar: () => void;
}) {
  const reduzido = useMovimentoReduzido();
  const Seta = paraCima ? ArrowUp : ArrowDown;
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: visivel ? 1 : 0,
      duration: reduzido ? 0 : 220,
      useNativeDriver: true,
    }).start();
  }, [visivel, reduzido, v]);
  return (
    <Animated.View
      pointerEvents={visivel ? "box-none" : "none"}
      accessibilityElementsHidden={!visivel}
      importantForAccessibility={visivel ? "auto" : "no-hide-descendants"}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingTop: espaco.xxl,
        paddingBottom: folga,
        paddingHorizontal: margem.foco,
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      }}
    >
      <LinearGradient
        pointerEvents="none"
        /* Cheio já na altura do botão: com menos, a frase de trás aparecia embaixo dele. */
        colors={[veu.tinta(0), veu.tinta(0.9), veu.tinta(1)]}
        locations={[0, 0.34, 0.6]}
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
      />
      <ColunaDaEntrada>
        <Botao
          rotulo="Ver os planos"
          tamanho="grande"
          icone={<Seta size={18} color={cor.branco} strokeWidth={2.6} />}
          aoTocar={aoTocar}
        />
        {preco ? (
          <Text
            style={{
              marginTop: espaco.sm,
              ...fonte.media,
              ...escala.nota,
              textAlign: "center",
              color: veu.textoNoVeu,
            }}
          >
            {preco}
          </Text>
        ) : null}
      </ColunaDaEntrada>
    </Animated.View>
  );
}

function Cabeca({
  sobre,
  titulo,
  texto,
  presente,
}: {
  sobre: string;
  titulo: string;
  texto: string;
  /** As sementinhas de quem acabou de assinar. */
  presente?: string | null;
}) {
  return (
    <View style={{ alignItems: "center", gap: espaco.sm }}>
      <Sobrelinha tinta={veu.textoNoVeu}>{sobre}</Sobrelinha>
      <TituloNoVeu centro nivel="titulo1">
        {titulo}
      </TituloNoVeu>
      <TextoNoVeu centro>{texto}</TextoNoVeu>
      {presente ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espaco.sm,
            marginTop: espaco.sm,
            paddingHorizontal: espaco.md,
            paddingVertical: espaco.sm,
            borderRadius: canto.cartao,
            backgroundColor: veu.campo,
          }}
        >
          <Semente tamanho={26} />
          <Text style={{ flexShrink: 1, ...fonte.forte, ...escala.legenda, color: ouro.claro }}>
            {presente}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/** A App Store não devolveu os planos: uma frase calma, sem preço inventado. */
function SemPlanos({ aoTentar }: { aoTentar: () => void }) {
  return (
    <View
      accessibilityRole="alert"
      style={{
        borderRadius: canto.cartao,
        ...curva,
        borderWidth: 1,
        borderColor: veu.campoBorda,
        backgroundColor: veu.campo,
        padding: espaco.lg,
        gap: espaco.sm,
        alignItems: "center",
      }}
    >
      <Text style={{ ...fonte.forte, ...escala.manchete, color: cor.branco, textAlign: "center" }}>
        Os planos não carregaram agora
      </Text>
      <TextoNoVeu centro nivel="legenda">
        Não conseguimos falar com a App Store. Confira a internet e tente de novo daqui a pouco. O
        que você já usa no app continua aqui.
      </TextoNoVeu>
      <LinkNoVeu rotulo="Tentar de novo" aoTocar={aoTentar} />
    </View>
  );
}

/** O aviso sobre o céu: uma cápsula clara (o vermelho direto no escuro não se lê). */
function AvisoNoVeu({ aviso }: { aviso: NonNullable<Aviso> }) {
  const Icone = aviso.tipo === "erro" ? AlertCircle : Info;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: espaco.sm,
        paddingVertical: espaco.sm,
        paddingHorizontal: espaco.md,
        borderRadius: raio.md,
        ...curva,
        backgroundColor: "rgba(255,255,255,0.94)",
      }}
    >
      <Icone
        size={18}
        color={aviso.tipo === "erro" ? cor.urgente : cor.agenda}
        strokeWidth={2.4}
        style={{ marginTop: 1 }}
      />
      <Text style={{ ...fonte.media, ...escala.nota, color: cor.texto, flex: 1 }}>
        {aviso.texto}
      </Text>
    </View>
  );
}

/** "Restaurar compras · Gerenciar assinatura", e embaixo "Termos · Privacidade". */
function Rodape({
  restaurando,
  aoRestaurar,
  aoGerenciar,
}: {
  restaurando: boolean;
  aoRestaurar?: () => void;
  aoGerenciar: () => void;
}) {
  const primeira: ReactNode[] = [];
  if (aoRestaurar) {
    primeira.push(
      <LinkNoVeu
        key="restaurar"
        pequeno
        apagado
        rotulo={restaurando ? "Restaurando…" : "Restaurar compras"}
        desabilitado={restaurando}
        aoTocar={aoRestaurar}
      />,
    );
  }
  primeira.push(
    <LinkNoVeu
      key="gerenciar"
      pequeno
      apagado
      rotulo="Gerenciar assinatura"
      aoTocar={aoGerenciar}
    />,
  );
  const segunda = [
    <LinkNoVeu
      key="termos"
      pequeno
      apagado
      rotulo="Termos"
      aoTocar={() => router.push(rota("/termos") as never)}
    />,
    <LinkNoVeu
      key="privacidade"
      pequeno
      apagado
      rotulo="Privacidade"
      aoTocar={() => router.push(rota("/privacidade") as never)}
    />,
  ];
  return (
    <View style={{ alignItems: "center" }}>
      <LinhaDoRodape itens={primeira} />
      <LinhaDoRodape itens={segunda} />
    </View>
  );
}

function LinhaDoRodape({ itens }: { itens: ReactNode[] }) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        columnGap: espaco.xs,
      }}
    >
      {itens.flatMap((item, i) =>
        i === 0
          ? [item]
          : [
              <Text
                key={`p${i}`}
                style={{ ...fonte.forte, ...escala.legenda, color: veu.textoNoVeu }}
              >
                ·
              </Text>,
              item,
            ],
      )}
    </View>
  );
}
