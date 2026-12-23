import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FecharDeVidro } from "~/componentes/assinatura/fechar";
import { Botao, sucesso } from "~/componentes/base";
import { irParaAba } from "~/componentes/cabecalho";
import {
  FundoDaEntrada,
  LinkNoVeu,
  LinksDosDocumentos,
  TextoNoVeu,
  TituloNoVeu,
} from "~/componentes/entrada";
import { NumeroQueConta } from "~/componentes/jornada/festa";
import { Entrada, Flutuar } from "~/componentes/movimento";
import {
  lerALojaPorFase,
  lerOCantinho,
  somarNaBancada,
} from "~/componentes/recompensas/economia-do-cantinho";
import {
  BOLHA_JARDINEIRA,
  PROPORCAO_DA_JARDINEIRA,
  Semente,
} from "~/componentes/sementinhas/artes";
import { EsqueletoDosPacotes, OsPacotes, SOBE, Vitrine } from "~/componentes/sementinhas/cartoes";
import { Palco, RaiosDourados, type EmVista } from "~/componentes/sementinhas/palco";
import { ChuvaDeSementes, VooDasSementes } from "~/componentes/sementinhas/voo";
import { CONTATO_EMAIL } from "~/config";
import { fraseDoErro } from "~/lib/assinatura/erros";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import { useLoja } from "~/lib/jornada/loja";
import type { ItemPorFase } from "~/lib/jornada/loja-por-fase";
import {
  CHAVE_DO_QUARTINHO,
  ITEM_POR_ID,
  lerQuartinho,
  metaDela,
  type IdDoItem,
} from "~/lib/quartinho/quarto";
import { emMilhares, RAROS } from "~/lib/quartinho/raros";
import { pacotesDaBancada } from "~/lib/sementinhas/bancada";
import {
  depoisDoPacote,
  notaDoAMais,
  PACOTE_POR_ID,
  pacoteSugerido,
  textoDoBotaoDoPacote,
  type IdDoPacote,
  type PacoteDaLoja,
} from "~/lib/sementinhas/pacotes";
import { avisarSementinhas } from "~/lib/sementinhas/saldo";
import { useSessao } from "~/lib/sessao";
import { canto, cor, curva, escala, espaco, fonte, fonteDoNumero, ouro, veu } from "~/tema";

/**
 * A PÁGINA DAS SEMENTINHAS (22/12/2026, o dono: "vamos trabalhar nessa página
 * para que seja uma conversão interessante [...] você pode se basear em jogos").
 *
 * O que ela pega das lojas de jogo: três pacotes de relance, a arte que cresce, o
 * selo do quanto vem a mais, um botão só, e as sementes que voam para a barra.
 * O que é dela: quem abre a loja quer um ITEM, e não moedas. Por isso o item fica
 * no alto, vivo, com a conta feita ("Com a Cesta, dá para levar, e sobram 1.440"), e o
 * pacote que nasce escolhido é o MENOR que fecha essa conta.
 *
 * ⚠️ O que não entra: preço escrito à mão (só o do StoreKit), contagem regressiva,
 * "só hoje", "mais vendido", caixa surpresa, preço riscado. Nunca no Modo Cuidado,
 * nunca no fim de um exercício, nunca em aviso no celular. E ela diz, na própria
 * página, que dá para juntar tudo sem pagar.
 */

const TETO_DOS_PACOTES_MS = 15_000;
const MARGEM = espaco.lg;

type Fim = { tipo: "festa"; ganhou: number } | { tipo: "caminho" } | { tipo: "esperando" } | null;

export function TelaDasSementinhas({ aoSair }: { aoSair: () => void }) {
  const fora = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { sessao } = useSessao();
  const params = useLocalSearchParams<{ item?: string }>();
  const blob = useLoja().blob;

  /* ── O que ela tem, e o que está à venda na Casa ── */
  const [saldo, setSaldo] = useState<number | null>(null);
  const [posse, setPosse] = useState<ReadonlySet<string> | null>(null);
  const [porFase, setPorFase] = useState<ReadonlyMap<string, ItemPorFase> | null>(null);
  const [lido, setLido] = useState(false);
  const lerSaldo = useCallback(async () => {
    const c = await lerOCantinho();
    if (!c) return null;
    setSaldo(c.balance);
    setPosse(new Set(c.owned));
    return c.balance;
  }, []);
  useEffect(() => {
    let vivo = true;
    void Promise.all([lerSaldo(), lerALojaPorFase()]).then(([, fase]) => {
      if (!vivo) return;
      setPorFase(fase);
      setLido(true);
    });
    return () => {
      vivo = false;
    };
  }, [lerSaldo]);

  /* A semana não segura o que já se mostrou à venda na Casa: 99, como na meta. */
  const vitrine = useMemo(() => ({ posse, porFase, semana: 99 }), [posse, porFase]);
  const raros = useMemo<EmVista[]>(
    () =>
      /* Do mais raro para o menos: a vitrine começa pelo que mais se quer. */
      lido
        ? RAROS.map((r) => metaDela({ meta: r.id }, vitrine))
            .filter((m) => m != null)
            .sort((a, b) => b.preco - a.preco)
        : [],
    [lido, vitrine],
  );
  /* O item em vista: o que ela veio completar; senão, a meta dela. */
  const [tocado, setTocado] = useState<IdDoItem | null>(null);
  const daCasa = useMemo(() => {
    const id = params.item ?? "";
    if (id in ITEM_POR_ID) return id as IdDoItem;
    return (
      lerQuartinho({ meta: parametroDaBancada("meta"), ...Object(blob[CHAVE_DO_QUARTINHO]) })
        .meta ?? null
    );
  }, [params.item, blob]);
  const emVista = useMemo<EmVista | null>(() => {
    const id = tocado ?? daCasa;
    return id && lido ? metaDela({ meta: id }, vitrine) : null;
  }, [tocado, daCasa, lido, vitrine]);
  /* O que ela veio buscar abre a fileira; tocar em outro não muda a ordem. */
  const itens = useMemo(() => {
    const primeiro = daCasa && lido ? metaDela({ meta: daCasa }, vitrine) : null;
    return primeiro ? [primeiro, ...raros.filter((r) => r.item.id !== primeiro.item.id)] : raros;
  }, [daCasa, lido, vitrine, raros]);

  /* ── Os pacotes: da Apple, ou os de exemplo da bancada ── */
  const [loja, setLoja] = useState<PacoteDaLoja[] | null>(null);
  const [dela, setDela] = useState<IdDoPacote | null>(null);
  const carregar = useCallback(async () => {
    setLoja(null);
    const lista = ehBancada()
      ? pacotesDaBancada()
      : await Promise.race([
          import("~/lib/assinatura/loja")
            .then((m) => m.buscarPacotes())
            .catch((): PacoteDaLoja[] => []),
          new Promise<PacoteDaLoja[]>((r) => setTimeout(() => r([]), TETO_DOS_PACOTES_MS)),
        ]);
    if (lista) setLoja(lista);
  }, []);
  useEffect(() => {
    void carregar();
  }, [carregar]);

  const falta = emVista && saldo != null ? Math.max(0, emVista.preco - saldo) : null;
  const sugerido = useMemo(() => (loja ? pacoteSugerido(loja, falta) : null), [loja, falta]);
  /* O que ela tocou vale; sem tocar, o que fecha a conta do item em vista. */
  const pacote = dela && loja?.some((p) => p.id === dela) ? dela : sugerido;
  const escolhido = loja?.find((p) => p.id === pacote) ?? null;
  const completa =
    falta && sugerido && PACOTE_POR_ID[sugerido].sementinhas >= falta ? sugerido : null;

  /* ── As sementes que voam do pacote para a barra ── */
  const [voo, setVoo] = useState<{ vez: number; x: number } | null>(null);
  const [yDoPalco, setYDoPalco] = useState({ y: 0, altura: 0 });
  const [yDosPacotes, setYDosPacotes] = useState(0);
  const util = Math.min(width, 520) - MARGEM * 2;
  const lateral = (width - util) / 2;
  const escolher = (id: IdDoPacote) => {
    setAviso(null);
    setDela(id);
    const i = loja?.findIndex((p) => p.id === id) ?? 0;
    const n = loja?.length ?? 3;
    setVoo((v) => ({ vez: (v?.vez ?? 0) + 1, x: lateral + (util / n) * (i + 0.5) }));
  };

  /* O véu do alto só aparece quando algo passa por baixo dele. */
  const rolou = useRef(new Animated.Value(0)).current;
  const aoRolar = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: rolou } } }], { useNativeDriver: true }),
    [rolou],
  );

  /* ── Comprar ── */
  const [comprando, setComprando] = useState(false);
  const [conferindo, setConferindo] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [fim, setFim] = useState<Fim>(() => fimDaBancada());

  async function chegou(ganhou: number) {
    const antes = saldo;
    const novo = await lerSaldo();
    /* A leitura falhou: a conta é a do que ela tinha mais o que o servidor pôs. */
    if (novo == null && antes != null) setSaldo(antes + ganhou);
    sucesso();
    setFim({ tipo: "festa", ganhou });
  }

  async function comprar() {
    if (!escolhido || comprando) return;
    const { id } = escolhido;
    const { sementinhas } = PACOTE_POR_ID[id];
    setAviso(null);
    setComprando(true);
    try {
      if (ehBancada()) {
        await new Promise((r) => setTimeout(r, 700));
        somarNaBancada(sementinhas);
        return await chegou(sementinhas);
      }
      const uid = sessao?.user.id;
      if (!uid) return setAviso("Sua sessão expirou. Entre de novo para comprar.");
      const m = await import("~/lib/assinatura/loja");
      const r = await m.comprarPacote(id, uid);
      if (r.tipo === "comprou") await chegou(sementinhas);
      else if (r.tipo === "a-caminho") setFim({ tipo: "caminho" });
      else if (r.tipo === "esperando") setFim({ tipo: "esperando" });
      else if (r.tipo === "erro") setAviso(r.frase);
      /* cancelou: ela só mudou de ideia; a tela fica como estava. */
    } catch {
      setAviso(fraseDoErro(null));
    } finally {
      setComprando(false);
    }
  }

  /** "Minha compra não chegou": leva de novo ao servidor o que a Apple guardou. */
  const conferir = async () => {
    if (conferindo) return;
    setConferindo(true);
    setAviso(null);
    const antes = saldo;
    const r = ehBancada()
      ? { entregues: 0, faltam: 0 }
      : await import("~/lib/assinatura/loja").then((m) => m.entregarPendentes()).catch(() => null);
    setConferindo(false);
    if (!r)
      return setAviso("Não deu para falar com a App Store agora. Tente de novo em instantes.");
    if (r.entregues) {
      const novo = await lerSaldo();
      sucesso();
      return setFim({
        tipo: "festa",
        ganhou: novo != null && antes != null ? Math.max(0, novo - antes) : 0,
      });
    }
    setAviso(
      r.faltam
        ? "A sua compra está guardada, e as sementinhas ainda não chegaram. O app tenta de novo sempre que você o abrir."
        : `Não há compra esperando neste iPhone. Se a Apple cobrou e nada chegou, escreva para ${CONTATO_EMAIL}.`,
    );
  };

  if (fim)
    return (
      <FundoDaEntrada veu="inteiro">
        <Desfecho
          fim={fim}
          saldo={saldo}
          emVista={emVista}
          conferindo={conferindo}
          aviso={aviso}
          aoConferir={() => void conferir()}
          aoSair={aoSair}
        />
      </FundoDaEntrada>
    );

  const noAlto = fora.top + espaco.sm;
  /* O que se compara (os três preços) cabe inteiro acima do botão no iPhone de
     hoje; num baixinho, a fileira dos itens desce para depois dos pacotes. */
  const baixinho = height < 720;
  const arteDoPalco = Math.max(104, Math.min(176, height * 0.18));
  const nota = loja ? notaDoAMais(loja) : null;
  const fileira = itens.length ? (
    <View style={{ marginTop: espaco.md, gap: 4 }}>
      {emVista ? null : (
        <TextoNoVeu centro nivel="nota">
          Toque no item que você quer levar
        </TextoNoVeu>
      )}
      <Vitrine
        itens={itens}
        emVista={emVista?.item.id ?? null}
        alcance={(saldo ?? 0) + (pacote ? PACOTE_POR_ID[pacote].sementinhas : 0)}
        aoTocar={(id) => {
          setAviso(null);
          setTocado(id);
          /* Outro item, outra conta: o pacote volta a ser o que a fecha. */
          setDela(null);
        }}
      />
    </View>
  ) : null;
  return (
    <FundoDaEntrada veu="inteiro">
      <Animated.ScrollView
        style={{ flex: 1 }}
        scrollEventThrottle={16}
        onScroll={aoRolar}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: noAlto + 44,
          paddingBottom: 150 + Math.max(fora.bottom, espaco.md),
          paddingHorizontal: lateral,
        }}
      >
        <View
          onLayout={(e) =>
            setYDoPalco({ y: e.nativeEvent.layout.y, altura: e.nativeEvent.layout.height })
          }
          /* A altura já reservada: nada pula quando o saldo chega. */
          style={{ minHeight: arteDoPalco + (daCasa || tocado ? 128 : 110) }}
        >
          {lido ? (
            <Entrada deslocamento={0}>
              <Palco
                emVista={emVista}
                saldo={saldo}
                pacote={pacote}
                arte={emVista ? arteDoPalco : arteDoPalco + 26}
              />
            </Entrada>
          ) : null}
        </View>

        {baixinho ? null : fileira}

        <View
          onLayout={(e) => setYDosPacotes(e.nativeEvent.layout.y)}
          style={{ marginTop: espaco.xl }}
        >
          {loja == null ? (
            <EsqueletoDosPacotes largura={util} />
          ) : loja.length ? (
            <OsPacotes
              loja={loja}
              escolhido={pacote}
              completa={completa}
              largura={util}
              aoEscolher={escolher}
            />
          ) : (
            <SemPacotes aoTentar={() => void carregar()} />
          )}
        </View>
        {baixinho ? fileira : null}

        {/* A folga põe a nota inteira atrás do botão, e não cortada na borda dele. */}
        <View style={{ marginTop: espaco.xxl, gap: espaco.md }}>
          {nota ? (
            <TextoNoVeu centro nivel="nota">
              {nota}
            </TextoNoVeu>
          ) : null}
          <View
            style={{
              borderRadius: canto.dentro,
              ...curva,
              backgroundColor: veu.superficie,
              borderWidth: 1,
              borderColor: veu.superficieBorda,
              padding: espaco.lg,
              gap: 4,
            }}
          >
            <Text style={{ ...fonte.forte, ...escala.manchete, color: cor.branco }}>
              Dá para juntar sem pagar
            </Text>
            <TextoNoVeu nivel="legenda">
              Você ganha sementinhas todo dia, na aula e nos cuidados, e tudo na Casa se conquista
              assim. O pacote só encurta o caminho.
            </TextoNoVeu>
          </View>
          <View>
            <LinkNoVeu
              pequeno
              rotulo={conferindo ? "Conferindo…" : "Minha compra não chegou"}
              desabilitado={conferindo}
              aoTocar={() => void conferir()}
            />
            <LinksDosDocumentos />
          </View>
        </View>

        {voo && yDoPalco.altura ? (
          <VooDasSementes
            key={voo.vez}
            de={{ x: voo.x, y: yDosPacotes + SOBE + 40 }}
            ate={{
              x: width / 2,
              /* Com item, a barra (quase no pé do palco); sem ele, a cesta da Bolha. */
              y: emVista ? yDoPalco.y + yDoPalco.altura - 34 : yDoPalco.y + arteDoPalco * 0.7,
            }}
            espalha={emVista ? util * 0.7 : 70}
          />
        ) : null}
      </Animated.ScrollView>

      {/* O alto parado: o fechar e o saldo, com o que rola sumindo embaixo. */}
      <View pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: noAlto + 72,
            opacity: rolou.interpolate({
              inputRange: [0, 40],
              outputRange: [0, 1],
              extrapolate: "clamp",
            }),
          }}
        >
          <LinearGradient
            colors={[veu.fundoDoVeu, veu.tinta(0.94), veu.tinta(0)]}
            locations={[0, 0.66, 1]}
            style={{ flex: 1 }}
          />
        </Animated.View>
        <View
          pointerEvents="box-none"
          style={{
            paddingTop: noAlto,
            paddingHorizontal: MARGEM,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <FecharDeVidro aoTocar={aoSair} />
          {saldo != null ? <PilulaDoSaldo saldo={saldo} /> : null}
        </View>
      </View>

      {loja == null || loja.length ? (
        <View
          pointerEvents="box-none"
          style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}
        >
          <LinearGradient
            pointerEvents="none"
            colors={[veu.tinta(0), veu.tinta(0.94), veu.fundoDoVeu]}
            locations={[0, 0.3, 1]}
            style={{ position: "absolute", top: -28, left: 0, right: 0, bottom: 0 }}
          />
          <View
            style={{
              paddingHorizontal: lateral,
              paddingTop: espaco.sm,
              paddingBottom: Math.max(fora.bottom, espaco.md),
              gap: espaco.sm,
            }}
          >
            {aviso ? <Recado texto={aviso} /> : null}
            <Botao
              rotulo={escolhido ? textoDoBotaoDoPacote(escolhido) : "Carregando os pacotes…"}
              tamanho="grande"
              carregando={comprando}
              desabilitado={!escolhido}
              aoTocar={() => void comprar()}
            />
            <TextoNoVeu centro nivel="nota">
              Compra única, cobrada pela Apple. Não vencem.
            </TextoNoVeu>
          </View>
        </View>
      ) : null}
    </FundoDaEntrada>
  );
}

/** Na bancada, `&fim=festa|caminho|esperando` abre no desfecho. */
function fimDaBancada(): Fim {
  const f = parametroDaBancada("fim");
  return f === "festa"
    ? { tipo: "festa", ganhou: 3000 }
    : f === "caminho" || f === "esperando"
      ? { tipo: f }
      : null;
}

function PilulaDoSaldo({ saldo }: { saldo: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Você tem ${saldo} sementinhas`}
      style={{
        height: 40,
        borderRadius: 999,
        paddingLeft: 8,
        paddingRight: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: veu.vidroDaConversa,
        borderWidth: 1,
        borderColor: veu.vidroDaConversaBorda,
      }}
    >
      <Semente tamanho={24} />
      <Text
        style={{
          ...fonte.titulo,
          ...escala.manchete,
          color: cor.branco,
          fontVariant: ["tabular-nums"],
        }}
      >
        {emMilhares(saldo)}
      </Text>
    </View>
  );
}

function Recado({ texto }: { texto: string }) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        borderRadius: canto.campo,
        ...curva,
        backgroundColor: cor.branco,
        paddingVertical: espaco.md,
        paddingHorizontal: espaco.lg,
      }}
    >
      <Text style={{ ...fonte.media, ...escala.legenda, color: cor.texto }}>{texto}</Text>
    </View>
  );
}

function SemPacotes({ aoTentar }: { aoTentar: () => void }) {
  return (
    <View style={{ gap: espaco.md, alignItems: "center", paddingVertical: espaco.lg }}>
      <TextoNoVeu centro>Os pacotes não carregaram. Confira a internet e tente de novo.</TextoNoVeu>
      <Botao rotulo="Tentar de novo" aoTocar={aoTentar} />
    </View>
  );
}

/* ── O desfecho: chegou, está a caminho, ou espera aprovação ───────────── */

function Desfecho({
  fim,
  saldo,
  emVista,
  conferindo,
  aviso,
  aoConferir,
  aoSair,
}: {
  fim: NonNullable<Fim>;
  saldo: number | null;
  emVista: EmVista | null;
  conferindo: boolean;
  aviso: string | null;
  aoConferir: () => void;
  aoSair: () => void;
}) {
  const fora = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const alto = Math.min(230, height * 0.27);
  const daPara = emVista && saldo != null && saldo >= emVista.preco ? emVista : null;
  const festa = fim.tipo === "festa";
  return (
    <View
      style={{
        flex: 1,
        paddingTop: fora.top + espaco.xl,
        paddingBottom: Math.max(fora.bottom, espaco.lg),
        paddingHorizontal: Math.max(espaco.xl, (width - 460) / 2),
      }}
    >
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: espaco.md }}>
        <View style={{ height: alto, alignItems: "center", justifyContent: "center" }}>
          {festa ? <RaiosDourados lado={alto * 2} /> : null}
          <Flutuar amplitude={5}>
            <Image
              source={BOLHA_JARDINEIRA}
              style={{ height: alto, width: alto / PROPORCAO_DA_JARDINEIRA }}
              contentFit="contain"
              accessible={false}
            />
          </Flutuar>
        </View>
        {festa ? (
          <>
            {fim.ganhou ? (
              <NumeroQueConta
                valor={fim.ganhou}
                prefixo="+"
                escrever={emMilhares}
                estilo={{
                  ...fonteDoNumero,
                  fontSize: 56,
                  lineHeight: 64,
                  letterSpacing: -1,
                  color: ouro.claro,
                  textAlign: "center",
                }}
              />
            ) : null}
            <TituloNoVeu centro nivel="titulo1">
              Chegaram!
            </TituloNoVeu>
            <TextoNoVeu centro>
              {daPara
                ? `Agora você tem ${emMilhares(saldo ?? 0)}. Já dá para levar: ${daPara.item.nome}.`
                : saldo != null
                  ? `Agora você tem ${emMilhares(saldo)}. A Casa está esperando.`
                  : "A Casa está esperando."}
            </TextoNoVeu>
          </>
        ) : fim.tipo === "caminho" ? (
          <>
            <TituloNoVeu centro nivel="titulo1">
              Estão a caminho
            </TituloNoVeu>
            <TextoNoVeu centro>
              A compra deu certo, mas a conexão caiu no meio do caminho. O app tenta de novo sozinho
              sempre que você o abrir. Não precisa comprar outra vez.
            </TextoNoVeu>
          </>
        ) : (
          <>
            <TituloNoVeu centro nivel="titulo1">
              Falta uma aprovação
            </TituloNoVeu>
            <TextoNoVeu centro>
              A compra está esperando quem organiza a Família no iPhone. Quando for aprovada, as
              sementinhas chegam sozinhas à sua conta.
            </TextoNoVeu>
          </>
        )}
        {aviso ? <Recado texto={aviso} /> : null}
      </View>
      <View style={{ gap: espaco.xs }}>
        {festa ? (
          <>
            <Botao
              rotulo={daPara ? "Levar para a Casa" : "Ir para a Casa"}
              tamanho="grande"
              aoTocar={() => {
                avisarSementinhas(daPara ? { abrir: daPara.item.id } : {});
                irParaAba("/quartinho");
              }}
            />
            <LinkNoVeu rotulo="Agora não" apagado aoTocar={aoSair} />
          </>
        ) : (
          <>
            {fim.tipo === "caminho" ? (
              <Botao
                rotulo="Tentar agora"
                tamanho="grande"
                carregando={conferindo}
                aoTocar={aoConferir}
              />
            ) : null}
            {fim.tipo === "caminho" ? (
              <LinkNoVeu rotulo="Fechar" apagado aoTocar={aoSair} />
            ) : (
              <Botao rotulo="Entendi" tamanho="grande" aoTocar={aoSair} />
            )}
          </>
        )}
      </View>
      {festa ? <ChuvaDeSementes largura={width} altura={height} /> : null}
    </View>
  );
}
