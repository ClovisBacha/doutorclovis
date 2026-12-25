import ShieldCheck from "lucide-react-native/icons/shield-check";
import { memo, useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Text, useWindowDimensions, View, type TextStyle } from "react-native";
import { useAviso } from "~/componentes/aviso";
import { NaoConsegueLer, toque, Tocavel, useFolgaDaBarra } from "~/componentes/base";
import {
  BarraDaSemana,
  CenaDaSemana,
  corDaFaseDaGestacao,
  FaixaDaFase,
  NoDaTrilha,
  TOM_DE_HOJE,
  tonsDaSemana,
  TracadoDoBloco,
} from "~/componentes/caminho/blocos";
import { corCaminho } from "~/componentes/caminho/cores";
import { ChamaDaSequencia, IconeSementinha, TrofeuParado } from "~/componentes/caminho/pecas";
import { CEUS, useCeuDasAbas } from "~/componentes/ceu-vivo";
import { frutaDaSemana } from "~/componentes/figuras";
import { Folha } from "~/componentes/jornada/pecas";
import { useMovimentoReduzido } from "~/componentes/movimento";
import {
  DegradeDoPe,
  DegradeDoTopo,
  PilulaDeHoje,
  useAbrirEmHoje,
  useEstavel,
} from "~/componentes/caminho/rolagem";
import { MaisSementinhas } from "~/componentes/sementinhas/mais";
import { Vidro } from "~/componentes/vidro";
import { falaDoNoDeHoje } from "~/lib/bolha/falas-do-jogo";
import {
  cenaDaSemana,
  ligacoesDaTrilha,
  lugarDaCena,
  MARCOS,
  meioDeHoje,
  cartaoDepoisDeHoje,
  montarCaminho,
  simboloDoDia,
  TOM_TRAVADO,
  type Bloco,
  type Fase,
  type PontoDaTrilha,
} from "~/lib/jornada/caminho";
import { assuntoSemASemana, tituloDaAulaDoApp } from "~/lib/jornada/aulas-do-app";
import { feito, flagsDoDia, type Blob } from "~/lib/jornada/momentos";
import { resumirSemanas, type EstadoDoNo, type ResumoDaSemana } from "~/lib/jornada/trilha";
import { emMilhares } from "~/lib/quartinho/raros";
import { ALVO_MINIMO, cor, escala, espaco, fonte, luz, margem } from "~/tema";

/**
 * O CAMINHO — a trilha da gestação inteira numa tela só, o desenho aprovado
 * do site (src/components/gestacao-path.tsx) em peças nativas.
 *
 * Em cima, numa camada que FLUTUA sobre a trilha: o cabeçalho da aba (quando
 * a tela o passa) e o placar (chama, troféus, sementinhas). A trilha passa por
 * baixo e se desfaz num degradê do céu, como no iOS. (16/12/2026: saíram daqui
 * o "como você está hoje?", que a Bolha já pergunta na aba do Bebê e que cobria
 * o caminho, e o número de amigas: o botão delas está logo acima.)
 *
 * Embaixo, a trilha: uma faixa por fase, uma barra por semana e um nó por
 * dia, em zigue-zague, ligados por um traço — cheio até hoje, pontilhado
 * depois. Hoje é o nó maior, com o anel dos cinco cuidados, o halo e o balão
 * em que a Bolha fala ("Vamos começar?"). O dia que vem traz o símbolo do
 * assunto da aula dele (`simboloDoDia`), e o toque diz qual é.
 *
 * A trilha é uma lista VIRTUALIZADA de blocos (uma fase, ou uma semana com os
 * sete dias): são ~300 nós. Cada bloco tem altura fixa (`montarCaminho`), e o
 * cabeçalho da lista também (só o espaço da camada de cima): a posição de hoje
 * sai de uma soma, e a lista NASCE nela (`contentOffset`), sem salto.
 *
 * Do lado vazio da curva, a Bolha faz alguma coisa (16/12/2026: entre uma
 * bolinha e outra havia só céu): uma cena por semana (`cenaDaSemana`), que é
 * paisagem, e não enfeite dela. A moeda da barra traz a fruta da semana.
 *
 * A trilha NÃO se enfeita mais (decisão do dono, 24/11/2026: "a trilha
 * customizada não vai mais existir [...] o fundo será baseado no clima do
 * dia [...] os itens comprados têm que ser ali no quartinho"). Ela sobe pelo
 * céu da hora (o das três abas), e o que ela compra mora no quartinho
 * (`app/(abas)/quartinho.tsx`). Saíram os enfeites espalhados, o modo Arrumar, o
 * cenário, o ar e a pele das bolinhas.
 *
 * Bancada: `&topo=1` abre no alto da trilha.
 */

export type PropsDoCaminho = {
  hojeD: number;
  semanaAtual: number;
  fases: readonly Fase[];
  blob: Blob;
  saldo: number | null;
  trofeus: number | null;
  carregandoCarteira: boolean;
  chama: number;
  /** Perdões guardados: o escudinho ao lado da chama (um dia em branco não a apaga). */
  perdoes?: number;
  /** O cabeçalho da aba (o título e o perfil): flutua junto com o placar. */
  cabecalho?: ReactNode;
  aoAbrirDia: (D: number) => void;
  aoAbrirSemana: (semana: number) => void;
  /** As sementinhas do placar levam ao quartinho, ou às conquistas que esperam o toque. */
  aoAbrirLoja: () => void;
  /** Conquistas desbloqueadas esperando o toque que paga: o selo nas sementinhas. */
  aResgatar?: number;
  aoAbrirFolha: (qual: "chama" | "sementes" | "trofeus") => void;
  /** Ler a carteira de novo (a folha de "não conseguimos carregar" das sementinhas). */
  aoRecarregarCarteira?: () => void;
  /**
   * O que a tela mostrava no alto da lista (a carteira que falhou, o presente).
   * A trilha não o desenha mais no alto (ninguém rolava 23 semanas para vê-lo):
   * com a carteira em falha e sem `aoRecarregarCarteira`, ele vai para a folha
   * das sementinhas.
   */
  topo?: ReactNode;
  /** @deprecated O nascimento tem porta na aba do bebê; a trilha não o mostra mais. */
  nomeDoBebe?: string | null;
  /** @deprecated Idem. */
  aoContarNascimento?: () => void;
};

export function Caminho(p: PropsDoCaminho) {
  const blocos = useMemo(() => montarCaminho(p.fases, p.hojeD), [p.fases, p.hojeD]);
  const deslocamentos = useMemo(() => {
    const d: number[] = [];
    let soma = 0;
    for (const b of blocos) {
      d.push(soma);
      soma += b.altura;
    }
    return d;
  }, [blocos]);
  const indiceDeHoje = blocos.findIndex((b) => b.tipo === "semana" && b.dias.some((d) => d.hoje));
  const larguraDaTela = useWindowDimensions().width;
  const blocoDeHoje = blocos[indiceDeHoje];
  const yDeHoje =
    blocoDeHoje?.tipo === "semana"
      ? deslocamentos[indiceDeHoje]! + meioDeHoje(blocoDeHoje, larguraDaTela)
      : 0;
  const proximoCartao = useMemo(() => cartaoDepoisDeHoje(blocos), [blocos]);
  const proximos = useMemo(() => ligacoesDaTrilha(blocos), [blocos]);

  /* ── O blob lido UMA vez: o resumo de cada semana ──
     A semana que não mudou devolve o mesmo objeto, e o bloco dela (`memo`)
     não se redesenha: marcar um momento hoje redesenha só a semana de hoje. */
  const semanas = useMemo(
    () => blocos.flatMap((b) => (b.tipo === "semana" ? [b.semana] : [])),
    [blocos],
  );
  const resumosAntes = useRef<Map<number, ResumoDaSemana> | undefined>(undefined);
  const resumos = useMemo(() => {
    const r = resumirSemanas(p.blob, semanas, p.hojeD, resumosAntes.current);
    resumosAntes.current = r;
    return r;
  }, [p.blob, semanas, p.hojeD]);

  /* ── As setas da tela, estáveis ── */
  const aoAbrirDia = useEstavel(p.aoAbrirDia);
  const aoAbrirSemana = useEstavel(p.aoAbrirSemana);
  const aoAbrirLoja = useEstavel(p.aoAbrirLoja);
  const aoAbrirFolha = useEstavel(p.aoAbrirFolha);

  /* ── O movimento: parado com "reduzir movimento" e fora de foco (as duas
     coisas o `useMovimentoReduzido` já sabe). ── */
  const reduzido = useMovimentoReduzido();
  const parado = reduzido;

  /* ── Abrir em HOJE, sem salto (e voltar a ele): ver `rolagem.tsx` ── */
  const folga = useFolgaDaBarra();
  const {
    lista,
    caixa,
    alturaDaCamada,
    espacador,
    pronto,
    aoMedirCaixa,
    aoMedirCamada,
    contentOffset,
    indiceInicial,
    aVista,
    aoMedirALista,
    longe,
    aoParar: avaliarAoParar,
    irParaHoje,
  } = useAbrirEmHoje<Bloco>({ yDeHoje, indiceDeHoje, proximoCartao, folga, reduzido });
  const largura = caixa?.largura ?? 0;

  /* ── O céu atrás do topo: o degradê onde a trilha se desfaz ── */
  const dasAbas = useCeuDasAbas();
  const corDoTopo = dasAbas ? CEUS[dasAbas.fase].topo : luz.base;
  const corDoPe = dasAbas ? CEUS[dasAbas.fase].chao : luz.base;

  /* ── O aviso do dia que ainda não abriu ── */
  const { avisar, aviso } = useAviso();

  /* ── O toque num nó: hoje e o que passou abrem a folha do dia; o que vem
     diz quando abre. ── */
  const hojeD = p.hojeD;
  const tocarNoDia = useCallback(
    (D: number) => {
      if (D > hojeD) {
        const emDias = D - hojeD;
        const quando = emDias === 1 ? "Abre amanhã" : `Abre em ${emDias} dias`;
        const assunto = tituloDaAulaDoApp(D);
        avisar(assunto ? `${quando}: ${assunto}` : `${quando}.`);
        return;
      }
      toque();
      aoAbrirDia(D);
    },
    [hojeD, avisar, aoAbrirDia],
  );

  /* O assunto de hoje, no balão do nó, enquanto a aula está por fazer. */
  const assuntoDeHoje = useMemo(
    () => (feito(flagsDoDia(p.blob, hojeD), "aula") ? null : assuntoSemASemana(hojeD)),
    [p.blob, hojeD],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Bloco; index: number }) => {
      /* Só dados (nada de elemento pronto) para os blocos `memo` compararem. */
      if (item.tipo === "fase") return <BlocoDaFase bloco={item} />;
      return (
        <BlocoDaSemana
          bloco={item}
          resumo={resumos.get(item.semana)!}
          proximo={proximos[index] ?? null}
          largura={largura}
          hojeD={hojeD}
          /* Só a semana de hoje: as outras não se redesenham quando ele muda. */
          assuntoDeHoje={item.dias.some((d) => d.hoje) ? assuntoDeHoje : null}
          tocarNoDia={tocarNoDia}
          aoAbrirSemana={aoAbrirSemana}
          parado={parado}
        />
      );
    },
    [parado, resumos, proximos, largura, hojeD, assuntoDeHoje, tocarNoDia, aoAbrirSemana],
  );

  const getItemLayout = useCallback(
    (_: unknown, i: number) => ({
      length: blocos[i]!.altura,
      offset: espacador + deslocamentos[i]!,
      index: i,
    }),
    [blocos, espacador, deslocamentos],
  );
  const cabecalhoDaLista = useMemo(() => <View style={{ height: espacador }} />, [espacador]);
  const peDaLista = useMemo(() => <View style={{ height: folga + espaco.xxl }} />, [folga]);
  /* ── A carteira que não carregou: a folha das sementinhas ── */
  const carteiraFalhou = !p.carregandoCarteira && p.saldo == null;
  const [folhaDaCarteira, setFolhaDaCarteira] = useState(false);
  const aoTocarSementinhas = useCallback(() => {
    if (carteiraFalhou) setFolhaDaCarteira(true);
    else aoAbrirLoja();
  }, [carteiraFalhou, aoAbrirLoja]);

  return (
    <View style={{ flex: 1 }} onLayout={aoMedirCaixa}>
      {pronto ? (
        <Animated.FlatList
          ref={lista as never}
          style={{ opacity: aVista ? 1 : 0 }}
          data={blocos}
          onScrollEndDrag={avaliarAoParar}
          onMomentumScrollEnd={avaliarAoParar}
          keyExtractor={chaveDoBloco}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          contentOffset={contentOffset}
          initialScrollIndex={indiceInicial}
          initialNumToRender={3}
          maxToRenderPerBatch={2}
          updateCellsBatchingPeriod={50}
          windowSize={5}
          onLayout={aoMedirALista}
          onScrollToIndexFailed={nada}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={cabecalhoDaLista}
          ListFooterComponent={peDaLista}
        />
      ) : null}
      {alturaDaCamada != null ? (
        <DegradeDoTopo cor={corDoTopo} altura={alturaDaCamada + 24} />
      ) : null}
      <DegradeDoPe cor={corDoPe} folga={folga} />
      <View
        pointerEvents="box-none"
        onLayout={aoMedirCamada}
        style={{ position: "absolute", top: 0, left: 0, right: 0, paddingTop: 4 }}
      >
        {p.cabecalho ? <View style={{ paddingBottom: espaco.xs }}>{p.cabecalho}</View> : null}
        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: espaco.sm,
            paddingHorizontal: margem.tela,
          }}
        >
          <View style={{ flex: 1 }}>
            <FaixaDoTopo
              chama={p.chama}
              perdoes={p.perdoes ?? 0}
              trofeus={p.trofeus}
              saldo={p.saldo}
              carregando={p.carregandoCarteira}
              falhou={carteiraFalhou}
              aResgatar={p.aResgatar ?? 0}
              aoAbrirFolha={aoAbrirFolha}
              aoTocarSementinhas={aoTocarSementinhas}
              parado={parado}
            />
          </View>
        </View>
      </View>
      <PilulaDeHoje
        visivel={longe.visivel && aVista}
        acima={longe.acima}
        baixo={folga + espaco.md}
        aoTocar={irParaHoje}
      />
      {aviso}
      <Folha
        aberta={folhaDaCarteira}
        aoFechar={() => setFolhaDaCarteira(false)}
        titulo="Sementinhas"
      >
        {p.aoRecarregarCarteira ? (
          <NaoConsegueLer
            sossego={SOSSEGO_DA_CARTEIRA}
            aoTentar={() => {
              setFolhaDaCarteira(false);
              p.aoRecarregarCarteira?.();
            }}
          />
        ) : (
          (p.topo ?? <NaoConsegueLer sossego={SOSSEGO_DA_CARTEIRA} />)
        )}
      </Folha>
    </View>
  );
}

/** A carteira que não veio: o que ela fez hoje continua valendo (na voz da Bolha). */
const SOSSEGO_DA_CARTEIRA =
  "Os seus cuidados de hoje continuam valendo, e eu guardo tudo aqui no aparelho.";

const chaveDoBloco = (b: Bloco) => (b.tipo === "fase" ? `f${b.fase.n}` : `s${b.semana}`);
const nada = () => {};

/** A semana da festa na trilha (a 40 completa a gestação). */
const ULTIMA_SEMANA = 40;

const BlocoDaFase = memo(function BlocoDaFase({
  bloco,
}: {
  bloco: Extract<Bloco, { tipo: "fase" }>;
}) {
  return (
    <FaixaDaFase
      nome={bloco.fase.name}
      sub={`Fase ${bloco.fase.n} · semanas ${bloco.fase.from}–${bloco.fase.to}`}
      emoji={bloco.fase.emoji}
      corDaFase={corDaFaseDaGestacao(bloco.fase.from)}
      travada={bloco.travada}
      altura={bloco.altura}
    />
  );
});

/* ══════════════════════════════════════════════════════════════════════════
   A semana: o traço, a barra e os sete dias
   ══════════════════════════════════════════════════════════════════════════ */

const BlocoDaSemana = memo(function BlocoDaSemana({
  bloco,
  resumo,
  proximo,
  largura,
  hojeD,
  assuntoDeHoje,
  tocarNoDia,
  aoAbrirSemana,
  parado,
}: {
  bloco: Extract<Bloco, { tipo: "semana" }>;
  resumo: ResumoDaSemana;
  proximo: PontoDaTrilha | null;
  largura: number;
  hojeD: number;
  assuntoDeHoje: string | null;
  tocarNoDia: (D: number) => void;
  aoAbrirSemana: (semana: number) => void;
  parado: boolean;
}) {
  const inicio = bloco.semana * 7;
  const porVir = inicio > hojeD;
  const atual = hojeD >= inicio && hojeD <= inicio + 6;
  const tons = tonsDaSemana(bloco.semana);
  const feitosNaSemana = resumo.feitos.filter(Boolean).length;
  const sub = MARCOS[bloco.semana]?.label ?? `${feitosNaSemana} de 7 dias`;
  const titulo = `Semana ${bloco.semana}`;
  const dias = bloco.dias.map((d, i) => ({
    feito: resumo.feitos[i] ?? false,
    hoje: d.D === hojeD,
    futuro: d.D > hojeD,
  }));
  const lugar = useMemo(() => lugarDaCena(bloco, largura), [bloco, largura]);
  const estado = atual ? "atual" : porVir ? "futura" : "passada";
  return (
    <View style={{ height: bloco.altura }}>
      {lugar ? (
        <CenaDaSemana
          cena={cenaDaSemana(bloco.semana, ULTIMA_SEMANA)}
          {...lugar}
          estado={estado}
          parado={parado}
        />
      ) : null}
      <TracadoDoBloco
        nos={bloco.dias}
        proximo={proximo}
        hojeD={hojeD}
        largura={largura}
        altura={bloco.altura}
      />
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", left: margem.tela, right: margem.tela, top: 8 }}
      >
        <BarraDaSemana
          titulo={titulo}
          sub={sub}
          estado={estado}
          arte={frutaDaSemana(bloco.semana)}
          tom={porVir ? TOM_TRAVADO : tons.cheia}
          dias={dias}
          figurinha={resumo.figurinha}
          rotulo={`${titulo}${atual ? ", agora" : ""}. ${sub}${resumo.figurinha ? ". Figurinha no álbum" : ""}`}
          aoAbrir={porVir ? undefined : () => aoAbrirSemana(bloco.semana)}
        />
      </View>
      {bloco.dias.map((d, i) => (
        <NoDoDia
          key={d.D}
          D={d.D}
          x={d.x}
          y={d.y}
          semana={bloco.semana}
          estado={resumo.estados[i]!}
          assuntoDeHoje={d.hoje ? assuntoDeHoje : null}
          tocarNoDia={tocarNoDia}
          parado={parado}
        />
      ))}
    </View>
  );
});

function NoDoDia({
  D,
  x,
  y,
  semana,
  estado: e,
  assuntoDeHoje,
  tocarNoDia,
  parado,
}: {
  D: number;
  x: number;
  y: number;
  semana: number;
  estado: EstadoDoNo;
  assuntoDeHoje: string | null;
  tocarNoDia: (D: number) => void;
  parado: boolean;
}) {
  const hoje = e.tipo === "hoje";
  const fechado = e.tipo !== "futuro" && e.fechado;
  const momentos = e.tipo === "futuro" ? 0 : e.momentos;
  const tons = tonsDaSemana(semana);
  const tom = fechado
    ? tons.cheia
    : hoje
      ? TOM_DE_HOJE
      : e.tipo === "passado"
        ? tons.perdido
        : tons.futuro;
  const diaDaSemana = (D % 7) + 1;
  const assunto = e.tipo === "futuro" ? tituloDaAulaDoApp(D) : null;
  const fala = hoje ? falaDoNoDeHoje({ feitos: momentos, total: 5, fechado }) : null;
  const rotulo =
    `Dia ${diaDaSemana} da semana ${semana}` +
    (hoje
      ? `, hoje: ${momentos} de 5 cuidados${assuntoDeHoje ? `. Aula de hoje: ${assuntoDeHoje}` : ""}`
      : fechado
        ? ", dia completo"
        : e.tipo === "futuro"
          ? `, ainda não abriu${assunto ? `. Assunto: ${assunto}` : ""}`
          : ", não concluído");
  return (
    <NoDaTrilha
      D={D}
      x={x}
      y={y}
      tamanho={hoje ? 84 : 64}
      tom={tom}
      hoje={hoje}
      fechado={fechado}
      futuro={e.tipo === "futuro"}
      anel={hoje ? (fechado ? CINCO_DE_CINCO : ANEIS[momentos]) : null}
      balao={fala?.texto ?? null}
      assunto={fechado ? null : assuntoDeHoje}
      poseDoBalao={fala?.pose}
      selo
      rotulo={rotulo}
      aoTocar={tocarNoDia}
      simbolo={hoje || fechado ? null : simboloDoDia(D)}
      corDoSimbolo={e.tipo === "futuro" ? tons.simbolo : cor.textoApagado}
      parado={parado}
    />
  );
}

/* O anel de hoje com a mesma identidade para a mesma conta (o nó é `memo`). */
const ANEIS = [0, 1, 2, 3, 4, 5].map((feitos) => ({ feitos, total: 5 }));
const CINCO_DE_CINCO = ANEIS[5]!;

/* ══════════════════════════════════════════════════════════════════════════
   A faixa do topo (o placar)
   ══════════════════════════════════════════════════════════════════════════ */

const FaixaDoTopo = memo(function FaixaDoTopo({
  chama,
  perdoes,
  trofeus,
  saldo,
  carregando,
  falhou,
  aResgatar,
  aoAbrirFolha,
  aoTocarSementinhas,
  parado,
}: {
  chama: number;
  perdoes: number;
  trofeus: number | null;
  saldo: number | null;
  carregando: boolean;
  falhou: boolean;
  aResgatar: number;
  aoAbrirFolha: PropsDoCaminho["aoAbrirFolha"];
  aoTocarSementinhas: () => void;
  parado: boolean;
}) {
  const acesa = chama > 0;
  /* À noite o vidro fica mais cheio: sobre o azul, o número colorido sumia. */
  const noite = useCeuDasAbas()?.fase === "noite";
  /* Desconhecido é "—", nunca 0: zero afirma; o traço admite que não sabemos. */
  const fmt = (n: number | null) => (carregando ? "…" : n == null ? "—" : emMilhares(n));
  /* Com números grandes (quem comprou um pacote), a palavra "dias" cede o lugar. */
  const cheia = `${chama}${fmt(trofeus)}${fmt(saldo)}`.length > 7;
  /* O placar é uma cápsula de VIDRO solta sobre a trilha (16/11/2026). */
  return (
    <Vidro
      tinta={noite ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.72)"}
      estilo={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: espaco.sm,
        paddingVertical: 4,
      }}
    >
      <ItemDaFaixa
        rotulo={`${chama} ${chama === 1 ? "dia seguido" : "dias seguidos"}. Ver como a chama funciona`}
        aoTocar={() => aoAbrirFolha("chama")}
      >
        <View>
          <ChamaDaSequencia acesa={acesa} tamanho={32} parado={parado} />
          {/* O escudinho: há perdão guardado, e um dia em branco não apaga a chama. */}
          {acesa && perdoes > 0 ? (
            <View
              style={{
                position: "absolute",
                left: -1,
                bottom: -1,
                backgroundColor: cor.cartao,
                borderRadius: 8,
                padding: 1,
              }}
            >
              <ShieldCheck size={11} color={corCaminho.chamaAcesa} strokeWidth={2.6} />
            </View>
          ) : null}
        </View>
        <Text
          style={[
            estilo.numero,
            { color: acesa ? corCaminho.chamaAcesa : corCaminho.numeroApagado },
          ]}
        >
          {chama}
        </Text>
        {cheia ? null : <Text style={estilo.rotuloDaFaixa}>{chama === 1 ? "dia" : "dias"}</Text>}
      </ItemDaFaixa>
      <Divisor />
      <ItemDaFaixa
        rotulo={`${fmt(trofeus)} troféus. Ver o que eles abrem`}
        aoTocar={() => aoAbrirFolha("trofeus")}
      >
        <TrofeuParado largura={40} />
        <Text style={[estilo.numero, { color: corCaminho.trofeus }]}>{fmt(trofeus)}</Text>
      </ItemDaFaixa>
      <Divisor />
      {/* O número leva às Recompensas; o "+" ao lado, à compra de sementinhas. */}
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <ItemDaFaixa
          rotulo={
            falhou
              ? "Sementinhas: não conseguimos carregar. Ver o que aconteceu"
              : `${fmt(saldo)} sementinhas. Abrir as Recompensas${
                  aResgatar > 0
                    ? `, ${aResgatar} ${aResgatar === 1 ? "conquista" : "conquistas"} para resgatar`
                    : ""
                }`
          }
          aoTocar={aoTocarSementinhas}
        >
          <View>
            <IconeSementinha cor={corCaminho.sementinhas} tamanho={28} />
            {falhou ? (
              <View
                style={{
                  position: "absolute",
                  right: -3,
                  top: -2,
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: corCaminho.falhou,
                  borderWidth: 1.5,
                  borderColor: cor.branco,
                }}
              />
            ) : aResgatar > 0 ? (
              <View
                style={{
                  position: "absolute",
                  right: -2,
                  top: -10,
                  minWidth: 18,
                  height: 18,
                  borderRadius: 9,
                  paddingHorizontal: 4,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: corCaminho.resgatar,
                }}
              >
                <Text style={{ ...fonte.titulo, fontSize: 13, lineHeight: 16, color: cor.branco }}>
                  {aResgatar > 9 ? "9+" : aResgatar}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[estilo.numero, { color: corCaminho.sementinhas }]}>{fmt(saldo)}</Text>
        </ItemDaFaixa>
        <MaisSementinhas lado={24} />
      </View>
    </Vidro>
  );
});

function ItemDaFaixa({
  children,
  rotulo,
  aoTocar,
}: {
  children: ReactNode;
  rotulo: string;
  aoTocar: () => void;
}) {
  return (
    <Tocavel
      rotulo={rotulo}
      aoTocar={aoTocar}
      profundidade={0.94}
      estilo={{
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        minHeight: ALVO_MINIMO,
        paddingHorizontal: 3,
      }}
    >
      {children}
    </Tocavel>
  );
}

function Divisor() {
  return <View style={{ width: 1, height: 24, backgroundColor: corCaminho.divisor }} />;
}

const estilo: { numero: TextStyle; rotuloDaFaixa: TextStyle } = {
  numero: { ...fonte.titulo, ...escala.titulo3, fontVariant: ["tabular-nums"] },
  rotuloDaFaixa: { ...fonte.normal, ...escala.nota, color: cor.textoApagado },
};
