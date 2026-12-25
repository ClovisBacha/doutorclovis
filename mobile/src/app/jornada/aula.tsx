import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { usePreventRemove } from "expo-router/react-navigation";
import Check from "lucide-react-native/icons/check";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import Lightbulb from "lucide-react-native/icons/lightbulb";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Easing,
  findNodeHandle,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isMultiQuestion, type DailyQuiz } from "@/lib/daily-quizzes";
import { carregarAulaDoDia } from "~/lib/jornada/aulas-do-app";
import { CascaDaAula, PassosDaAula } from "~/componentes/aula/casca";
import { LicaoEmCartoes } from "~/componentes/aula/licao";
import {
  BalaoDaPergunta,
  CabecaDaPergunta,
  Opcao,
  VerdadeiroOuFalso,
} from "~/componentes/aula/pergunta";
import { Botao, Cartao, NaoConsegueLer, selecao, sucesso, T } from "~/componentes/base";
import { PainelDaBolha } from "~/componentes/bolha/conversa";
import type { Ceu } from "~/componentes/ceu-vivo";
import { FIGURA_DO_SABIA } from "~/componentes/figuras-dos-exercicios";
import { rota } from "~/componentes/jornada/bancada";
import { CONTATO_EMAIL } from "~/config";
import { abrir } from "~/lib/links";
import { useLoja } from "~/lib/jornada/loja";
import { BotaoDaAtividade, BotaoRedondo } from "~/componentes/jornada/atividade";
import { FundoDeLuz } from "~/componentes/luz";
import {
  ArteDaBolha,
  Entrada,
  useMolaDeToque,
  useMovimentoReduzido,
} from "~/componentes/movimento";
import { corJornada } from "~/componentes/jornada/cores";
import { concluirMomento, FimDoMomento, type Desfecho } from "~/componentes/jornada/fim";
import { pagarAulaGuardando } from "~/componentes/jornada/economia";
import { Faiscas } from "~/componentes/jornada/efeitos";
import { BarraDoTopo, Bolha, FundoDaFolha, voltarParaJornada } from "~/componentes/jornada/pecas";
import { AberturaDaAula } from "~/componentes/jornada/abertura-da-aula";
import { BolhaNaEspera } from "~/componentes/bolha/na-espera";
import { useAtividade, useJornada } from "~/componentes/jornada/usarJornada";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import {
  AULA_DE_ANTES,
  AULA_JA_FEITA,
  falaDoFimDaAula,
  tituloDoVeredito,
} from "~/lib/bolha/falas-do-jogo";
import {
  comecarPerguntas,
  continuar,
  corretas,
  escolher,
  estadoDaOpcao,
  gestoDepoisDaAula,
  GESTOS,
  linkDoErroNaAula,
  INICIO_DA_AULA,
  podeVerificar,
  dividirLicao,
  revisao,
  verificar,
  type EstadoDaAula,
} from "~/lib/jornada/aula";
import {
  assuntoDaAula,
  cartoesDaLicao,
  ehVerdadeiroOuFalso,
  passosDaAula,
  seguidas,
} from "~/lib/jornada/licao-em-cartoes";
import { tocarConquista } from "~/lib/audio/som-de-conquista";
import { feito, flagsDoDia, sementesDaAula } from "~/lib/jornada/momentos";
import { comAlfa } from "~/lib/cor";
import {
  ALVO_MINIMO,
  canto,
  cor,
  curva,
  escala,
  espaco,
  folha,
  fonte,
  luz,
  sombra,
  sombraFlutuante,
} from "~/tema";
import { AvisoMedico } from "~/componentes/aviso-medico";

/**
 * A AULA DO DIA — "a professora do app".
 *
 * Lição → perguntas (uma tentativa cada: Verificar mostra certo/errado e o
 * porquê; Continuar anda) → fim, que paga 5 + 3 por acerto.
 *
 * Só a aula de HOJE vale: paga e acende a chama. A de um dia que passou abre
 * só para ler (`?ler=D`, pela folha do dia): a lição e as respostas, sem
 * pontuar (10/12/2026). Se o banco de aulas não descer, o desafio do dia
 * (local) entra no lugar — o momento do dia não fica refém da rede.
 *
 * Abre com a abertura de 1,5 s no roxo da aula (`AberturaDaAula`, o
 * `QuizIntro` do site), que o banco de aulas aproveita para descer.
 *
 * 18/11/2026 (a vistoria: "três telas de site coladas, e não uma lição"): a
 * lição, as perguntas e a revisão moram numa CASCA só, que não desmonta — o
 * topo (o X de vidro e a barra que anda) e o pé (o botão) ficam parados, e só
 * o miolo troca. O veredito é uma folha que sobe por trás do botão, com a
 * bolha reagindo dentro dela, onde ela está olhando. Sair no meio pergunta
 * antes (pelo X, pelo gesto de voltar ou pelo voltar do Android).
 *
 * 19/11/2026 (a Bolha guia): o que o cromo da aula diz é fala da Bolha
 * (`lib/bolha/falas-do-jogo.ts`): a abertura, o recado em cima da lição, o
 * título do veredito e o balão do fim. A lição, as perguntas e os porquês
 * são o conteúdo da aula e não mudam.
 *
 * 17/12/2026 (o dono: "mais claras [...] mais interativo [...] mais imersivo,
 * um pouco mais tecnológico"): a aula acontece no céu do app (`CascaDaAula`),
 * com a Bolha de professora. A lição é contada cartão a cartão, o "Você sabia?"
 * vem numa bolha que ela estoura (`componentes/aula/licao.tsx`), e cada tipo de
 * pergunta diz o que fazer, com o verdadeiro ou falso num cartão que se arrasta
 * (`componentes/aula/pergunta.tsx`). O texto das aulas não mudou, nem o que
 * elas pagam.
 *
 * Bancada: /jornada/aula?bancada=1 (com a abertura)
 *   [&etapa=licao|pergunta|verificada|fim|feita]
 *   [&cartao=2 (-1 é o último)] [&estourada=1] [&n=1 (qual pergunta)]
 *   [&acertou=1 (o veredito certo)] [&acertos=0 (o fim com 0)] [&espera=1 (o fim somando)]
 *   [&fechou=1 (a aula fechou o dia: o troféu, as cinco estrelas e o bônus)]
 *   [&abertura=parada (a abertura fica na tela, para a foto)]
 */
export default function Aula() {
  const { dia, loja } = useJornada();
  const { ler } = useLocalSearchParams<{ ler?: string }>();
  const pedido = Number(ler);
  const lerD = Number.isInteger(pedido) && pedido >= 7 ? pedido : null;
  /* A abertura só vale para a aula de HOJE ainda por fazer (e nunca no luto
     nem no pós-parto, que não têm aula). Na bancada, `&etapa=` a dispensa. */
  const [abertura, setAbertura] = useState<"decidindo" | "mostrando" | "saindo" | "feita">(
    "decidindo",
  );
  useEffect(() => {
    if (abertura !== "decidindo" || dia.modo === "carregando") return;
    if (dia.modo !== "gestacao" || dia.cuidado || lerD != null) return setAbertura("feita");
    if (ehBancada()) return setAbertura(parametroDaBancada("etapa") ? "feita" : "mostrando");
    if (!loja.pronto) return;
    setAbertura(feito(flagsDoDia(loja.blob, dia.D), "aula") ? "feita" : "mostrando");
  }, [abertura, dia, loja.pronto, loja.blob, lerD]);
  return (
    <View style={{ flex: 1 }}>
      <AulaDoDia cortina={abertura === "decidindo" || abertura === "mostrando"} lerD={lerD} />
      {(abertura === "mostrando" || abertura === "saindo") && dia.modo === "gestacao" ? (
        <AberturaDaAula
          semana={dia.semana}
          parada={ehBancada() && parametroDaBancada("abertura") === "parada"}
          aoComecarASair={() => setAbertura("saindo")}
          aoTerminar={() => setAbertura("feita")}
        />
      ) : null}
    </View>
  );
}

const TITULO_DA_SAIDA = "Sair da aula?";
const TEXTO_DA_SAIDA = "As respostas de hoje não ficam guardadas. Você pode recomeçar depois.";

/** O "tem certeza?" do iPhone. Na web (a bancada), o `confirm` do navegador. */
function confirmarSaida(sair: () => void) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.confirm(`${TITULO_DA_SAIDA}\n\n${TEXTO_DA_SAIDA}`))
      sair();
    return;
  }
  Alert.alert(TITULO_DA_SAIDA, TEXTO_DA_SAIDA, [
    { text: "Continuar a aula", style: "cancel" },
    { text: "Sair", style: "destructive", onPress: sair },
  ]);
}

/** O "não" do corpo no erro: um toque macio, sem repreender. */
function toqueMacio() {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
}

function AulaDoDia({ cortina, lerD }: { cortina: boolean; lerD: number | null }) {
  const at = useAtividade("aula");
  const navigation = useNavigation();
  const [quiz, setQuiz] = useState<DailyQuiz | null | "carregando">("carregando");
  const [tentativa, setTentativa] = useState(0);
  const [e, setE] = useState<EstadoDaAula>(INICIO_DA_AULA);
  const [desfecho, setDesfecho] = useState<Desfecho | null>(null);
  const [bancadaAplicada, setBancadaAplicada] = useState(false);
  /* "Revisar as respostas": a aula de hoje já feita, de novo, com o gabarito. */
  const [revisando, setRevisando] = useState(false);
  /* A lição, cartão a cartão, e a bolha do "Você sabia?" no fim dela. */
  const [cartao, setCartao] = useState(0);
  const [estourada, setEstourada] = useState(false);
  const rolagem = useRef<ScrollView>(null);
  const [alturaDoPe, setAlturaDoPe] = useState(0);
  const [alturaDaFolha, setAlturaDaFolha] = useState(0);
  const refDoVeredito = useRef<View>(null);

  /* SAIR NO MEIO: com uma resposta já verificada, qualquer saída (o X, o gesto
     de voltar pela borda, o voltar do Android) pergunta antes — as respostas
     vivem só nesta tela. Vale nos dois jeitos de abrir a aula (empilhada ou
     subindo de baixo): o gesto nativo também é barrado. Na lição, na revisão e
     no fim, sai direto. */
  /* Na volta das erradas a aula já está guardada: sai direto. */
  const noMeio =
    e.etapa === "pergunta" && !revisando && e.voltando == null && (e.indice > 0 || e.verificada);
  const saidaLivre = useRef(false);
  usePreventRemove(noMeio, ({ data }) => {
    if (saidaLivre.current) return navigation.dispatch(data.action);
    confirmarSaida(() => {
      saidaLivre.current = true;
      navigation.dispatch(data.action);
    });
  });

  /* O DIA DA AULA fica preso ao dia em que a tela abriu. Quem começa às 23h58
     termina a aula de ONTEM (o servidor aceita ±1 dia) — antes, a virada da
     meia-noite trocava as perguntas no meio, misturava o placar de dois dias
     e travava a tela quando o dia novo tinha uma pergunta a menos. Uma tela
     esquecida aberta por mais de um dia volta para a jornada: aquela aula já
     não vale mais. */
  const [diaDaAula, setDiaDaAula] = useState<number | null>(null);
  useEffect(() => {
    if (at.D == null) return;
    if (diaDaAula == null) setDiaDaAula(at.D);
    else if (at.D - diaDaAula > 1) {
      saidaLivre.current = true;
      voltarParaJornada();
    }
  }, [at.D, diaDaAula]);
  /* Só um dia que já passou se lê; o de hoje é a aula de verdade. */
  const leitura = lerD != null && at.D != null && lerD < at.D ? lerD : null;
  const D = leitura ?? diaDaAula ?? at.D;

  useEffect(() => {
    if (D == null || at.pos || at.cuidado) return;
    let vivo = true;
    setQuiz("carregando");
    void carregarAulaDoDia(D).then((q) => {
      if (vivo) setQuiz(q);
    });
    return () => {
      vivo = false;
    };
  }, [D, at.pos, at.cuidado, tentativa]);

  /* Bancada: os estados intermediários entram pelo MESMO useState. */
  useEffect(() => {
    if (bancadaAplicada || !ehBancada() || !quiz || quiz === "carregando") return;
    setBancadaAplicada(true);
    const etapa = parametroDaBancada("etapa");
    const qs = quiz.questions;
    if (etapa === "licao") {
      const c = Number(parametroDaBancada("cartao") ?? 0);
      const n = D == null ? 1 : cartoesDaLicao(quiz, D).length;
      setCartao(Number.isInteger(c) ? Math.min(n - 1, Math.max(0, c < 0 ? n + c : c)) : 0);
      setEstourada(parametroDaBancada("estourada") === "1");
    }
    if (etapa === "pergunta") {
      const n = Number(parametroDaBancada("n") ?? 0);
      const x = comecarPerguntas(INICIO_DA_AULA);
      const indice = Number.isInteger(n) ? Math.min(qs.length - 1, Math.max(0, n)) : 0;
      setE({ ...x, indice, acertos: indice });
    }
    if (etapa === "verificada" && qs.length > 1) {
      let x = verificar(
        escolher(
          comecarPerguntas(INICIO_DA_AULA),
          qs[0],
          Array.isArray(qs[0].a) ? qs[0].a[0] : qs[0].a,
        ),
        qs[0],
      );
      x = continuar(x, qs.length);
      const q = qs[1];
      if (parametroDaBancada("acertou") === "1") {
        for (const i of corretas(q)) x = escolher(x, q, i);
      } else {
        const errada = q.o.findIndex((_, i) => !corretas(q).includes(i));
        x = escolher(x, q, corretas(q)[0]);
        if (errada >= 0) x = escolher(x, q, errada);
      }
      setE(verificar(x, q));
    }
    if (etapa === "fim") {
      const pedidos = parametroDaBancada("acertos");
      const acertos =
        pedidos != null && Number.isFinite(Number(pedidos))
          ? Math.max(0, Math.min(qs.length, Number(pedidos)))
          : Math.max(0, qs.length - 1);
      const fechou = parametroDaBancada("fechou") === "1";
      setE({ ...INICIO_DA_AULA, etapa: "fim", acertos });
      if (parametroDaBancada("espera") !== "1") {
        setDesfecho({
          ganhou: sementesDaAula(acertos),
          fechou,
          bonus: fechou ? 20 : null,
          semPagamento: false,
        });
      }
    }
  }, [quiz, bancadaAplicada, D]);

  /* O fim da primeira passada: marca e paga uma vez só (as erradas que
     voltam depois não contam, e sair no meio delas não perde a aula). */
  const respondeuTudo = e.etapa === "fim" || e.voltando != null;
  useEffect(() => {
    if (
      !respondeuTudo ||
      desfecho ||
      !at.uid ||
      (ehBancada() && parametroDaBancada("etapa") === "fim")
    )
      return;
    let vivo = true;
    void concluirMomento({
      uid: at.uid,
      D,
      momento: "aula",
      cuidado: at.cuidado,
      pos: at.pos,
      acertos: e.acertos,
    }).then((d) => {
      if (vivo) setDesfecho(d);
    });
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [respondeuTudo]);

  /* A comemoração do site, na hora da festa, para quem acertou alguma (calada
     no luto, à noite e depois da terceira do dia). */
  useEffect(() => {
    if (e.etapa !== "fim" || e.acertos <= 0) return;
    if (ehBancada() && parametroDaBancada("etapa") === "fim") return;
    void tocarConquista({ cuidado: at.cuidado });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e.etapa]);

  /* Pergunta nova: o miolo volta ao alto (e entra subindo, pela `Entrada`). */
  useEffect(() => {
    if (e.etapa === "pergunta") rolagem.current?.scrollTo({ y: 0, animated: false });
  }, [e.etapa, e.indice, e.voltando]);

  /* O veredito: a folha sobe, e o leitor de tela vai direto ao "Isso mesmo!"
     e ao porquê (no Android, o anúncio sai no toque do Verificar). */
  useEffect(() => {
    if (e.etapa !== "pergunta" || !e.verificada || Platform.OS !== "ios") return;
    const foco = setTimeout(() => {
      const no = findNodeHandle(refDoVeredito.current);
      if (no) AccessibilityInfo.setAccessibilityFocus(no);
    }, 450);
    return () => clearTimeout(foco);
  }, [e.etapa, e.indice, e.voltando, e.verificada]);
  /* O que ficou por baixo da folha rola para cima dela (depois de a folha se
     medir: é a altura dela que abre o espaço no fim do miolo). */
  useEffect(() => {
    if (e.etapa !== "pergunta" || !e.verificada || !alturaDaFolha) return;
    const rola = setTimeout(() => rolagem.current?.scrollToEnd({ animated: true }), 120);
    return () => clearTimeout(rola);
  }, [e.etapa, e.indice, e.voltando, e.verificada, alturaDaFolha]);

  const aoMedirPe = (h: number) => setAlturaDoPe((a) => (Math.abs(a - h) < 1 ? a : h));
  const aoMedirFolha = (h: number) => setAlturaDaFolha((a) => (Math.abs(a - h) < 1 ? a : h));
  const topoSimples = (ceu: Ceu) => (
    <BarraDoTopo
      fechar
      tinta={ceu.tinta}
      titulo={leitura != null ? "Aula que passou" : "Aula de hoje"}
    />
  );

  if (!at.pronto) {
    return (
      <CascaDaAula refDaRolagem={rolagem} topo={topoSimples}>
        {(ceu) => (
          <BolhaNaEspera pose="estudiosa" texto="Estou abrindo a aula…" tinta={ceu.tinta} />
        )}
      </CascaDaAula>
    );
  }

  /* A aula acompanha a gestação: no luto e no pós-parto ela não existe. */
  if (at.cuidado || at.pos || D == null) {
    return (
      <CascaDaAula
        refDaRolagem={rolagem}
        topo={topoSimples}
        pe={<BotaoDaAtividade rotulo="Voltar" aoTocar={voltarParaJornada} cor={cor.primaria} />}
        aoMedirPe={aoMedirPe}
      >
        <Cartao>
          <T>
            A aula do dia acompanha as semanas da gestação. Os outros cuidados do dia continuam
            abertos.
          </T>
        </Cartao>
      </CascaDaAula>
    );
  }

  if ((at.jaFeita || leitura != null) && !revisando && e.etapa !== "fim" && e.voltando == null) {
    const qs = quiz && quiz !== "carregando" ? quiz.questions : null;
    return (
      <CascaDaAula
        refDaRolagem={rolagem}
        topo={topoSimples}
        pe={
          qs && qs.length ? (
            <BotaoDaAtividade
              rotulo={leitura != null ? "Ver as perguntas respondidas" : "Revisar as respostas"}
              cor={cor.primaria}
              aoTocar={() => {
                setRevisando(true);
                setE(revisao(qs[0], 0));
              }}
            />
          ) : null
        }
        aoMedirPe={aoMedirPe}
      >
        {(ceu) => (
          <>
            <CabecaDaPergunta
              contagem={assuntoDaAula(D).nome}
              instrucao={leitura != null ? AULA_DE_ANTES : AULA_JA_FEITA}
              ceu={ceu}
              escolheu={false}
              saiu={false}
            >
              {quiz && quiz !== "carregando" ? <Licao quiz={quiz} /> : null}
            </CabecaDaPergunta>
            {quiz && quiz !== "carregando" ? <FimDaLicao D={D} ceu={ceu} /> : null}
          </>
        )}
      </CascaDaAula>
    );
  }

  if (quiz === "carregando") {
    return (
      <CascaDaAula refDaRolagem={rolagem} topo={topoSimples}>
        {(ceu) => (
          <BolhaNaEspera pose="estudiosa" texto="Separando a aula de hoje…" tinta={ceu.tinta} />
        )}
      </CascaDaAula>
    );
  }

  if (!quiz) {
    return (
      <CascaDaAula refDaRolagem={rolagem} topo={topoSimples}>
        <NaoConsegueLer
          sossego="A aula de hoje não abriu desta vez. Tente de novo em instantes."
          aoTentar={() => setTentativa((t) => t + 1)}
        />
      </CascaDaAula>
    );
  }

  const total = quiz.questions.length;

  if (e.etapa === "fim") {
    /* Três caras para três resultados: a festa é de quem GABARITOU; no meio, a
       piscadinha orgulhosa; zerando, ela fica feliz e parada — qualquer reação
       ali viraria comentário sobre o desempenho dela. */
    const perfeito = e.acertos === total;
    const titulo = perfeito
      ? "Acertou tudo!"
      : e.acertos >= total - 1
        ? "Quase perfeito!"
        : e.acertos > 0
          ? "Muito bem!"
          : "Aula feita";
    return (
      <CascaDaFesta>
        <FimDoMomento
          titulo={titulo}
          falaDaBolha={falaDoFimDaAula({ acertos: e.acertos, total, D })}
          momento="aula"
          cor={cor.primaria}
          acertos={{ feitos: e.acertos, total }}
          arte={
            <Bolha
              humor={perfeito ? "comemorando" : e.acertos > 0 ? "orgulhosa" : "feliz"}
              tamanho={210}
            />
          }
          confete={e.acertos > 0 ? (perfeito ? "grande" : true) : false}
          desfecho={desfecho}
          D={D}
          cuidado={false}
          pos={false}
          extra={<GestoDepois D={D} />}
          aoTentarPagar={async () => {
            const g = await pagarAulaGuardando(D, e.acertos);
            setDesfecho((d) => (d ? { ...d, ganhou: g } : d));
          }}
        />
      </CascaDaFesta>
    );
  }

  const licao = e.etapa === "licao";
  const q = quiz.questions[Math.min(e.indice, total - 1)];
  const multi = isMultiQuestion(q);
  const ultima =
    e.voltando == null
      ? e.indice + 1 >= total && !e.erradas.length
      : e.voltando + 1 >= e.erradas.length;
  const vf = ehVerdadeiroOuFalso(q);
  const emSeguida = seguidas(e);
  const cartoes = cartoesDaLicao(quiz, D);
  const noFimDaLicao = cartao >= cartoes.length - 1;
  const temBolha = cartoes[cartoes.length - 1]!.tipo === "sabia";

  /* O veredito é a Bolha reagindo (na revisão, só o gabarito). */
  const tituloDaFolha = revisando
    ? multi
      ? "As respostas certas"
      : "A resposta certa"
    : tituloDoVeredito({ acertou: !!e.acertou, multi, indice: e.indice, D });

  /* O pé: UM botão, que só troca de rótulo (e acende quando pode). */
  const botao = licao
    ? {
        rotulo: !noFimDaLicao
          ? cartao === 0
            ? "Começar"
            : "Continuar"
          : temBolha && !estourada
            ? "Estourar a bolha"
            : "Vamos às perguntas",
        desabilitado: false,
        vibrar: true,
        aoTocar: () => {
          if (!noFimDaLicao) setCartao(cartao + 1);
          else if (temBolha && !estourada) setEstourada(true);
          else setE(comecarPerguntas(e));
        },
      }
    : !e.verificada
      ? {
          rotulo: "Verificar",
          desabilitado: !podeVerificar(e),
          vibrar: false,
          aoTocar: () => {
            const x = verificar(e, q);
            /* Acerto: a notificação de sucesso. Erro: um toque macio — o
               corpo diz "não" sem repreender. */
            if (x.acertou) sucesso();
            else toqueMacio();
            if (Platform.OS === "android") {
              AccessibilityInfo.announceForAccessibility(
                tituloDoVeredito({ acertou: !!x.acertou, multi, indice: e.indice, D }),
              );
            }
            setE(x);
          },
        }
      : {
          rotulo: ultima ? (revisando ? "Terminar a revisão" : "Terminar") : "Continuar",
          desabilitado: false,
          vibrar: true,
          aoTocar: () => {
            if (!revisando) return setE(continuar(e, total));
            /* Na revisão não há fim nem pagamento: volta para a aula feita. */
            if (ultima) {
              setRevisando(false);
              setE(INICIO_DA_AULA);
              return;
            }
            setE(revisao(quiz.questions[e.indice + 1], e.indice + 1));
          },
        };

  return (
    <CascaDaAula
      refDaRolagem={rolagem}
      solta={licao}
      topo={(ceu) => (
        <BarraDoTopo
          fechar
          meio={
            <PassosDaAula
              ceu={ceu}
              passos={
                licao
                  ? cartoes.map((_, i) => (i <= cartao ? "agora" : "falta"))
                  : revisando
                    ? quiz.questions.map((_, i) => (i <= e.indice ? "certo" : "falta"))
                    : passosDaAula(e, total)
              }
              rotulo={
                licao
                  ? `Lição, parte ${cartao + 1} de ${cartoes.length}`
                  : e.voltando == null
                    ? `Pergunta ${e.indice + 1} de ${total}`
                    : `Mais uma vez, ${e.voltando + 1} de ${e.erradas.length}`
              }
            />
          }
        />
      )}
      aoMedirPe={aoMedirPe}
      pe={
        <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.md }}>
          {licao && cartao > 0 ? (
            <BotaoRedondo rotulo="Voltar um cartão" aoTocar={() => setCartao(cartao - 1)}>
              <ChevronLeft size={24} color={cor.texto} strokeWidth={2.4} />
            </BotaoRedondo>
          ) : null}
          <View style={{ flex: 1 }}>
            <BotaoDaAtividade cor={cor.primaria} {...botao} />
          </View>
        </View>
      }
      camada={
        licao ? null : (
          <FolhaDoVeredito
            visivel={e.verificada}
            acertou={!!e.acertou}
            titulo={tituloDaFolha}
            sequencia={!revisando && e.acertou && emSeguida > 1 ? emSeguida : null}
            porque={q.why}
            explicacaoAberta={revisando}
            alturaDoPe={alturaDoPe}
            aoMedir={aoMedirFolha}
            refDoTexto={refDoVeredito}
          />
        )
      }
    >
      {(ceu) =>
        licao ? (
          /* Quando a cortina da abertura se desfaz, a lição entra subindo (e não
             aparece parada por baixo dela). */
          <Entrada key={cortina ? "atras" : "licao"} deslocamento={16} estilo={{ flex: 1 }}>
            <LicaoEmCartoes
              cartoes={cartoes}
              D={D}
              semana={at.semana}
              total={total}
              indice={cartao}
              aoMudar={setCartao}
              estourada={estourada}
              aoEstourar={() => setEstourada(true)}
              ceu={ceu}
              rodape={<FimDaLicao D={D} ceu={ceu} />}
            />
          </Entrada>
        ) : (
          <View key={`p${e.indice}-${e.voltando ?? ""}`} style={{ gap: espaco.md }}>
            <CabecaDaPergunta
              contagem={
                e.voltando == null
                  ? `Pergunta ${e.indice + 1} de ${total}`
                  : `Mais uma vez · ${e.voltando + 1} de ${e.erradas.length}`
              }
              instrucao={
                multi
                  ? e.escolha.length && !e.verificada
                    ? `Marque todas as certas · ${e.escolha.length} ${e.escolha.length === 1 ? "marcada" : "marcadas"}`
                    : "Marque todas as certas"
                  : vf
                    ? "Verdadeiro ou falso?"
                    : "Escolha uma"
              }
              ceu={ceu}
              escolheu={e.escolha.length > 0}
              saiu={e.verificada}
            >
              <Entrada deslocamento={14}>
                {vf ? (
                  <VerdadeiroOuFalso e={e} q={q} aoEscolher={(i) => setE(escolher(e, q, i))} />
                ) : (
                  <BalaoDaPergunta texto={q.q} />
                )}
              </Entrada>
            </CabecaDaPergunta>
            {vf ? null : (
              <View style={{ gap: espaco.sm }}>
                {q.o.map((texto, i) => (
                  <Opcao
                    key={i}
                    letra={String.fromCharCode(65 + i)}
                    texto={texto}
                    multi={multi}
                    estado={estadoDaOpcao(e, q, i)}
                    travada={e.verificada}
                    atraso={120 + i * 60}
                    aoTocar={() => setE(escolher(e, q, i))}
                  />
                ))}
              </View>
            )}
            {/* Com a folha do veredito em cima, o fim das opções ainda sobe
                acima dela (e da Bolha que espia pela borda). */}
            <View style={{ height: e.verificada ? alturaDaFolha + espaco.sm : 0 }} />
          </View>
        )
      }
    </CascaDaAula>
  );
}

/* ── A festa ───────────────────────────────────────────────────────────── */

/**
 * A CASCA DA FESTA: a luz até as bordas e uma rolagem que só rola quando o
 * conteúdo não cabe (num iPhone pequeno, com o aviso de pagamento). O confete
 * do fim cai da borda de cima da tela, por cima de tudo.
 */
function CascaDaFesta({ children }: { children: ReactNode }) {
  const area = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: luz.base }}>
      <FundoDeLuz />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: area.top + espaco.lg,
          paddingBottom: area.bottom + espaco.lg,
          paddingHorizontal: espaco.lg,
        }}
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

/* ── O veredito ────────────────────────────────────────────────────────── */

/**
 * A FOLHA DO VEREDITO: sobe de baixo (a altura dela inteira, numa mola no fio
 * nativo) por trás do botão, na cor do resultado — o verde do acerto ou o
 * "quase", âmbar e sem alarme. A bolha reage aqui dentro: festeja o acerto e,
 * no erro, só fica por perto, feliz, sem comentário.
 *
 * NO JEITO DO DUOLINGO (23/11/2026, o dono: "não precisa colocar 'quase, as
 * certas estão em verde', isso é óbvio; vamos deixar mais clean que nem o
 * Duolingo e colocar o botão de explicar o erro"): a folha diz só o veredito,
 * numa palavra, e o porquê mora atrás de um botão — "Explicar o erro" no erro,
 * "Ver o porquê" no acerto. Na revisão ele já vem aberto: rever é ler o porquê.
 */
function FolhaDoVeredito({
  visivel,
  acertou,
  titulo,
  sequencia,
  porque,
  explicacaoAberta,
  alturaDoPe,
  aoMedir,
  refDoTexto,
}: {
  visivel: boolean;
  acertou: boolean;
  titulo: string;
  /** Quantas certas seguidas, de duas em diante; `null` não diz nada. */
  sequencia: number | null;
  porque: string;
  /** A explicação já aberta (a revisão). */
  explicacaoAberta: boolean;
  alturaDoPe: number;
  /** A altura que a folha cobre do miolo (acima do pé). */
  aoMedir: (altura: number) => void;
  refDoTexto: RefObject<View | null>;
}) {
  const reduzido = useMovimentoReduzido();
  const [altura, setAltura] = useState(0);
  const [explicando, setExplicando] = useState(explicacaoAberta);
  const v = useRef(new Animated.Value(0)).current;
  /* O que a folha mostra fica preso ao último veredito: ao descer, ela não
     troca para o porquê da pergunta seguinte. */
  const ultimo = useRef<{
    acertou: boolean;
    titulo: string;
    sequencia: number | null;
    porque: string;
  } | null>(null);
  if (visivel) ultimo.current = { acertou, titulo, sequencia, porque };
  useEffect(() => {
    if (visivel) {
      /* Cada veredito novo chega fechado (ou aberto, na revisão). */
      setExplicando(explicacaoAberta);
      if (reduzido) return v.setValue(1);
      v.setValue(0);
      Animated.spring(v, { toValue: 1, speed: 14, bounciness: 4, useNativeDriver: true }).start();
      return;
    }
    Animated.timing(v, {
      toValue: 0,
      duration: reduzido ? 1 : 180,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [visivel, reduzido, v, explicacaoAberta]);
  const c = ultimo.current;
  const fora = (altura || 480) + 24;
  /* O veredito é uma folha de vidro escuro, como as outras do app (25/11/2026:
     o bloco verde "não tem nada a ver" com a aula, que é roxa): o acerto em
     verde claro, o "quase" no pêssego, sobre a ameixa. */
  const tinta = c?.acertou ? folha.sementinha : folha.destaque;
  return (
    <Animated.View
      pointerEvents={visivel ? "auto" : "none"}
      accessibilityElementsHidden={!visivel}
      importantForAccessibility={visivel ? "auto" : "no-hide-descendants"}
      onLayout={(ev) => setAltura(ev.nativeEvent.layout.height)}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingTop: TOPO_DA_FOLHA,
        paddingHorizontal: espaco.lg,
        paddingBottom: alturaDoPe + espaco.md,
        borderTopLeftRadius: CANTO_DA_FOLHA,
        borderTopRightRadius: CANTO_DA_FOLHA,
        ...curva,
        ...sombraFlutuante,
        /* Recolhida, some de vez (a sombra dela aparecia no pé, à noite). */
        opacity: v.interpolate({
          inputRange: [0, 0.02],
          outputRange: [0, 1],
          extrapolate: "clamp",
        }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [fora, 0] }) }],
      }}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderTopLeftRadius: CANTO_DA_FOLHA,
            borderTopRightRadius: CANTO_DA_FOLHA,
            ...curva,
            overflow: "hidden",
            borderTopWidth: StyleSheet.hairlineWidth,
            borderColor: folha.borda,
          },
        ]}
      >
        <FundoDaFolha />
      </View>
      {/* A Bolha espia pela borda da folha: festeja o acerto e, no erro, só
          fica por perto. */}
      {c ? (
        <View pointerEvents="none" style={{ position: "absolute", right: espaco.lg, top: -50 }}>
          <Faiscas
            disparo={visivel && c.acertou ? c.titulo + porque : null}
            cor={folha.sementinha}
            raio={66}
            pecas={12}
          />
          <ArteDaBolha humor={c.acertou ? "comemorando" : "feliz"} tamanho={96} />
        </View>
      ) : null}
      {c ? (
        <View
          /* O quanto a folha cobre do miolo: o texto dela, acima do pé. */
          onLayout={(ev) => aoMedir(TOPO_DA_FOLHA + ev.nativeEvent.layout.height + espaco.md)}
          style={{ gap: espaco.md }}
        >
          <View
            ref={refDoTexto}
            accessible
            accessibilityRole="header"
            accessibilityLabel={
              c.sequencia ? `${c.titulo} ${c.sequencia} certas seguidas.` : c.titulo
            }
            accessibilityLiveRegion="polite"
            style={{ paddingRight: 104, gap: 2 }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {c.acertou ? <Check size={24} color={tinta} strokeWidth={3} /> : null}
              <Text style={{ flex: 1, ...fonte.forte, ...escala.titulo2, color: tinta }}>
                {c.titulo}
              </Text>
            </View>
            {c.sequencia ? (
              <Text style={{ ...fonte.titulo, ...escala.corpo, color: folha.texto }}>
                {c.sequencia} certas seguidas
              </Text>
            ) : null}
          </View>
          {explicando ? (
            <Entrada deslocamento={6}>
              <Text
                accessibilityLiveRegion="polite"
                style={{ ...fonte.normal, ...escala.corpo, color: folha.texto }}
              >
                {c.porque}
              </Text>
            </Entrada>
          ) : (
            <BotaoDeExplicar
              rotulo={c.acertou ? "Ver o porquê" : "Explicar o erro"}
              tinta={tinta}
              aoTocar={() => {
                selecao();
                setExplicando(true);
              }}
            />
          )}
        </View>
      ) : null}
    </Animated.View>
  );
}

/** O botão que abre o porquê: uma pílula clara, contornada na cor do veredito. */
function BotaoDeExplicar({
  rotulo,
  tinta,
  aoTocar,
}: {
  rotulo: string;
  tinta: string;
  aoTocar: () => void;
}) {
  const { escala: mola, aoPressionar, aoSoltar } = useMolaDeToque(0.96);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPressIn={aoPressionar}
      onPressOut={aoSoltar}
      onPress={aoTocar}
      style={{ alignSelf: "flex-start" }}
    >
      <Animated.View
        style={{
          minHeight: ALVO_MINIMO,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: espaco.lg,
          borderRadius: canto.pilula,
          ...curva,
          borderWidth: 1.5,
          borderColor: comAlfa(tinta, 0.45),
          backgroundColor: folha.superficie,
          transform: [{ scale: mola }],
        }}
      >
        <Lightbulb size={18} color={tinta} strokeWidth={2.4} />
        <Text style={{ ...fonte.forte, ...escala.legenda, color: tinta }}>{rotulo}</Text>
      </Animated.View>
    </Pressable>
  );
}

const CANTO_DA_FOLHA = 28;
const TOPO_DA_FOLHA = espaco.lg + 2;

/* ── A lição ───────────────────────────────────────────────────────────── */

/** A lição inteira, de uma vez: para reler a de hoje ou a de um dia que passou. */
function Licao({ quiz }: { quiz: DailyQuiz }) {
  const { titulo, corpo } = dividirLicao(quiz.teach);
  const texto = { ...fonte.normal, ...escala.corpo, lineHeight: 26, color: folha.texto };
  return (
    <View style={{ gap: espaco.md }}>
      <PainelDaBolha estilo={{ paddingHorizontal: 20, paddingVertical: 20 }}>
        {titulo ? (
          <Text
            accessibilityRole="header"
            style={{
              ...fonte.display,
              ...escala.titulo2,
              letterSpacing: -0.2,
              color: folha.texto,
            }}
          >
            {titulo}
          </Text>
        ) : null}
        <Text style={texto}>{corpo}</Text>
      </PainelDaBolha>
      {quiz.funFact ? (
        <PainelDaBolha estilo={{ paddingHorizontal: 20, paddingVertical: 18 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.sm }}>
            <Image
              source={FIGURA_DO_SABIA}
              style={{ width: 40, height: 40 }}
              contentFit="contain"
              accessible={false}
            />
            <Text
              accessibilityRole="header"
              style={{ flex: 1, ...fonte.forte, ...escala.manchete, color: folha.texto }}
            >
              Você sabia?
            </Text>
          </View>
          <Text style={texto}>{quiz.funFact}</Text>
        </PainelDaBolha>
      ) : null}
    </View>
  );
}

/** O que fecha a lição: o aviso, as fontes e o "achei um erro", na tinta do céu. */
function FimDaLicao({ D, ceu }: { D: number; ceu: Ceu }) {
  return (
    <View>
      <AvisoMedico curto fontes tinta={ceu.tinta} />
      <AcheiUmErro D={D} tinta={ceu.tinta} />
    </View>
  );
}

/** O link discreto para avisar de um erro na aula. */
function AcheiUmErro({ D, tinta }: { D: number; tinta: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => abrir(linkDoErroNaAula(CONTATO_EMAIL, D))}
      style={({ pressed }) => ({
        minHeight: ALVO_MINIMO,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ ...fonte.media, ...escala.nota, color: tinta }}>Achei um erro nesta aula</Text>
    </Pressable>
  );
}

/** O convite opcional no fim da aula (`gestoDepoisDaAula`). */
function GestoDepois({ D }: { D: number }) {
  const loja = useLoja();
  const flags = flagsDoDia(loja.blob, D);
  const gesto = gestoDepoisDaAula(
    {
      bonding: feito(flags, "bonding"),
      meditation: feito(flags, "meditation"),
      gratitude: feito(flags, "gratitude"),
    },
    D,
  );
  if (!gesto) return null;
  return (
    <Botao
      rotulo={GESTOS[gesto].rotulo}
      tipo="secundario"
      aoTocar={() => router.replace(rota(GESTOS[gesto].rota) as never)}
    />
  );
}
