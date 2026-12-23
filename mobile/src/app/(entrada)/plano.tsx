import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Keyboard, Platform, View, type ScrollView } from "react-native";
import { Botao } from "~/componentes/base";
import {
  CampoNoVeu,
  ErroNoVeu,
  FundoDaEntrada,
  LinkNoVeu,
  LinksDosDocumentos,
  marcarQueJaEntrou,
  MolduraDoPasso,
  TextoNoVeu,
  TopoDoPasso,
} from "~/componentes/entrada";
import {
  FIGURA_DA_FASE,
  FIGURA_DA_PREOCUPACAO,
  FIGURA_DO_MOMENTO,
  FIGURA_DO_PILAR,
  FIGURA_DO_SENTIR,
} from "~/componentes/figuras-do-plano";
import { Entrada } from "~/componentes/movimento";
import {
  BarraDoPlano,
  CartaoDaResposta,
  ChaveDoLembrete,
  GradeDeRespostas,
  LadrilhoDaResposta,
  PerguntaDoPlano,
  PilulaDaResposta,
  SegmentosDaResposta,
} from "~/componentes/plano/pecas";
import {
  ResumoDoPlano,
  SomaDoTempo,
  VitrineDaSemana,
  VitrineDoAcolhimento,
  VitrineDoPlano,
} from "~/componentes/plano/vitrines";
import { appleDisponivel, entrarComApple } from "~/lib/apple";
import { gravarJson, lerJson } from "~/lib/armazem";
import { vendaLigada } from "~/lib/assinatura/bancada";
import { AVISO_MEDICO } from "~/lib/aviso-medico";
import { ehBancada, parametroDaBancada } from "~/lib/bancada";
import {
  mascaraDeData,
  paraYmd,
  RECADO_DA_DATA,
  recusaDaDum,
  recusaDoUltrassom,
} from "~/lib/datas";
import { apelidosParaEscolher } from "~/lib/plano/apelidos";
import {
  aulasDoPlano,
  conteudoDoApp,
  diasDoPlano,
  linhaDoTempo,
  minutosDoPlano,
} from "~/lib/plano/numeros";
import {
  ehPasso,
  falaDoPasso,
  linhasDoAcolhimento,
  MOMENTO_NA_FRASE,
  OPCOES_DA_DATA,
  OPCOES_DA_FASE,
  OPCOES_DO_MOMENTO,
  OPCOES_DO_PILAR,
  OPCOES_DO_SENTIR,
  OPCOES_DO_TEMPO,
  opcoesDaPreocupacao,
  PASSOS,
  PASSOS_DE_UM_TOQUE,
  passoPronto,
  progressoDoPasso,
  type Passo,
} from "~/lib/plano/passos";
import {
  alternar,
  alternarPreocupacao,
  CHAVE_DO_PLANO_SEM_CONTA,
  HORA_DO_MOMENTO,
  lerRespostas,
  RESPOSTAS_VAZIAS,
  type RespostasDoPlano,
} from "~/lib/plano/respostas";
import { horaNaFrase, numeroDoTempo, pecasDoPlano, resumoDoPlano } from "~/lib/plano/vitrine";
import { espaco } from "~/tema";

/**
 * MONTAR O MEU PLANO — o funil antes da conta (20/11/2026; encurtado em
 * 23/12/2026).
 *
 * O dono mandou as telas de um app que converte muito bem na App Store: "um
 * processo [...] onde a pessoa fica preenchendo informações [...] O aplicativo
 * demonstra informações ali, validando que o aplicativo é bom". Um mês depois:
 * "ficaram muitas telas, talvez em excesso [...] o ideal seria ali umas 13 [...]
 * não tantas perguntas, algo mais dinâmico". Hoje são onze passos (com a
 * abertura e o Plus, treze telas): a ordem e o porquê moram em
 * `lib/plano/passos.ts`.
 *
 * O dinâmico: a Bolha reage enquanto ela digita, a resposta de um toque só já
 * leva à próxima, as horas somam enquanto ela escolhe, e a montagem vira o
 * plano pronto no mesmo lugar.
 *
 * ⚠️ O que a referência fazia e o app NÃO faz: número inventado ("junte-se a
 * 58.364 mães", "4,8 · 1.148 avaliações", "economiza R$ 1.500"). Todo número
 * aqui se conta (`lib/plano/numeros.ts`, com catraca).
 *
 * As respostas ficam no aparelho (`CHAVE_DO_PLANO_SEM_CONTA`) a cada passo:
 * fechar o app no meio não perde nada. Depois do cadastro, a porta (`app/
 * index.tsx`) leva a `app/guardar-plano.tsx`, que grava o perfil.
 *
 * Bancada: /plano?bancada=1 · `&passo=<nome do passo>` abre num passo, já com
 * respostas de exemplo (Marina, 30/05/2026, Helena) · `&vazio=1` o passo ainda
 * sem resposta · `&fase=nasceu` (com `&data=dd/mm/aaaa`) o caminho de depois do
 * parto.
 */

/** Quanto a resposta de um toque fica acesa antes de a tela andar. */
const ACENDE_MS = 420;

/** O valor depois que ela parou de digitar: a Bolha não reage a cada letra. */
function useQuandoParar(valor: string, ms = 450): string {
  const [parado, setParado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setParado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return parado;
}

export default function MontarOPlano() {
  const [r, setR] = useState<RespostasDoPlano | null>(null);
  const [passo, setPasso] = useState<Passo>("nome");
  const [direcao, setDirecao] = useState<1 | -1>(1);
  const [erro, setErro] = useState<{ texto: string; vez: number; campo?: string } | null>(null);
  const [comApple, setComApple] = useState(Platform.OS === "ios");
  const [sugestoes, setSugestoes] = useState(() => apelidosParaEscolher([], Math.random));
  const vezes = useRef(0);
  const rolagem = useRef<ScrollView>(null);
  const andar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nomeParado = useQuandoParar(r?.nome ?? "");
  const bebeParado = useQuandoParar(r?.bebe ?? "");

  useEffect(() => {
    void appleDisponivel().then((ok) => {
      if (!ok) setComApple(false);
    });
    let vivo = true;
    void lerJson<unknown>(CHAVE_DO_PLANO_SEM_CONTA, null).then((bruto) => {
      if (!vivo) return;
      const pedido = parametroDaBancada("passo");
      if (ehBancada() && pedido) {
        setR(respostasDaBancada());
        if (ehPasso(pedido)) setPasso(pedido);
      } else setR(lerRespostas(bruto));
    });
    return () => {
      vivo = false;
      if (andar.current) clearTimeout(andar.current);
    };
  }, []);

  if (!r) return <FundoDaEntrada veu="inteiro">{null}</FundoDaEntrada>;

  const indice = PASSOS.indexOf(passo);
  const t = linhaDoTempo(r);
  const gravida = r.fase !== "nasceu";
  const nome = r.nome.trim().split(/\s+/)[0] ?? "";
  const conteudo = conteudoDoApp({ posParto: !gravida });
  const aulas = t ? aulasDoPlano(t) : 0;
  /* No fim do plano (passou da data provável, ou das 12 semanas), somar "5
     minutos até a data provável" soaria pouco: a soma vira o ritmo de cada dia. */
  const noFim = t != null && diasDoPlano(t) < 14;

  function mudar(m: Partial<RespostasDoPlano>) {
    setErro(null);
    setR((atual) => {
      const novo = { ...(atual ?? RESPOSTAS_VAZIAS), ...m };
      void gravarJson(CHAVE_DO_PLANO_SEM_CONTA, novo);
      return novo;
    });
  }

  function errar(texto: string, campo?: string) {
    vezes.current += 1;
    setErro({ texto, campo, vez: vezes.current });
  }

  function irPara(p: Passo | undefined, dir: 1 | -1) {
    if (!p) return;
    if (andar.current) clearTimeout(andar.current);
    setErro(null);
    setDirecao(dir);
    setPasso(p);
  }

  /** A data com as mesmas recusas do ritual. Devolve a recusa (ou `null`, se pode seguir). */
  function recusaDaData(): { texto: string; campo: string } | null {
    if (!r) return { texto: RECADO_DA_DATA.formato, campo: "data" };
    const ymd = paraYmd(r.data);
    if (r.fase === "nasceu") {
      if (!ymd) return { texto: RECADO_DA_DATA.formato, campo: "data" };
      if (new Date(ymd + "T00:00:00").getTime() > Date.now())
        return { texto: RECADO_DA_DATA.futuro, campo: "data" };
      return null;
    }
    if (r.modo === "us") {
      const s = Number(r.semanasUs);
      if (!Number.isInteger(s) || s < 4 || s > 42)
        return {
          texto: "Quantas semanas o ultrassom mostrou? Um número de 4 a 42.",
          campo: "semanas",
        };
      const d = r.diasUs ? Number(r.diasUs) : 0;
      if (!Number.isInteger(d) || d < 0 || d > 6)
        return { texto: "Os dias vão de 0 a 6.", campo: "dias" };
      const recusa = recusaDoUltrassom(ymd, s);
      return recusa ? { texto: RECADO_DA_DATA[recusa], campo: "data" } : null;
    }
    const recusa = recusaDaDum(ymd);
    return recusa ? { texto: RECADO_DA_DATA[recusa], campo: "data" } : null;
  }

  function avancar() {
    if (!r) return;
    if (passo === "fase") {
      const recusa =
        recusaDaData() ??
        (linhaDoTempo(r) ? null : { texto: RECADO_DA_DATA.formato, campo: "data" });
      if (recusa) return errar(recusa.texto, recusa.campo);
    }
    irPara(PASSOS[indice + 1], 1);
  }

  /** A resposta de um toque só: acende, e a tela anda sozinha. */
  function responder(m: Partial<RespostasDoPlano>) {
    mudar(m);
    if (!PASSOS_DE_UM_TOQUE.has(passo)) return;
    if (andar.current) clearTimeout(andar.current);
    andar.current = setTimeout(() => irPara(PASSOS[indice + 1], 1), ACENDE_MS);
  }

  /** O que a resposta abriu embaixo aparece, em vez de ficar sob o botão ou o teclado. */
  const mostrarOFim = (ms = 120) =>
    setTimeout(() => rolagem.current?.scrollToEnd({ animated: true }), ms);

  function voltar() {
    if (indice === 0) {
      if (router.canGoBack()) router.back();
      else router.replace("/entrar");
      return;
    }
    irPara(PASSOS[indice - 1], -1);
  }

  async function apple() {
    setErro(null);
    const res = await entrarComApple();
    if (res.ok) {
      marcarQueJaEntrou();
      router.replace("/");
    } else if (!res.cancelado) errar(res.mensagem);
  }

  const erroEm = (campo: string) => (erro?.campo === campo ? erro : null);
  const campoComErro = (campo: string) => ({
    erro: erroEm(campo)?.texto,
    tremer: erroEm(campo)?.vez,
  });

  /* A reação ao que ela digita espera ela parar. */
  const fala = falaDoPasso(passo, { ...r, nome: nomeParado || r.nome, bebe: bebeParado });
  const pronto = passoPronto(passo, r);
  const montado = r.completoEm != null;

  /* ── O pé de cada passo ── */
  let pe: ReactNode;
  /* A resposta de um toque só não tem botão, a não ser para quem voltou a ela. */
  if (PASSOS_DE_UM_TOQUE.has(passo) && !pronto) pe = null;
  else if (passo === "conta")
    pe = (
      <>
        {erro && !erro.campo ? <ErroNoVeu>{erro.texto}</ErroNoVeu> : null}
        {comApple ? (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={28}
            style={{ height: 56 }}
            onPress={apple}
          />
        ) : null}
        <Botao
          rotulo={comApple ? "Criar conta com e-mail" : "Criar minha conta"}
          tamanho="grande"
          aoTocar={() => router.push("/cadastro")}
          estilo={{ minHeight: 56 }}
        />
        <LinkNoVeu rotulo="Já tenho conta" aoTocar={() => router.push("/email")} />
      </>
    );
  else
    pe = (
      <>
        {erro && !erro.campo ? <ErroNoVeu>{erro.texto}</ErroNoVeu> : null}
        <Botao
          rotulo={
            passo !== "plano"
              ? "Continuar"
              : montado
                ? "Salvar o meu plano"
                : "Montando o seu plano…"
          }
          tamanho="grande"
          desabilitado={!pronto || (passo === "plano" && !montado)}
          aoTocar={avancar}
          estilo={{ minHeight: 56 }}
        />
        {passo === "bebe" ? (
          <LinkNoVeu
            rotulo="Ainda não decidimos"
            apagado
            aoTocar={() => {
              mudar({ bebe: "" });
              irPara(PASSOS[indice + 1], 1);
            }}
          />
        ) : null}
      </>
    );

  return (
    <FundoDaEntrada veu="inteiro">
      <MolduraDoPasso
        chave={passo}
        direcao={direcao}
        refDaRolagem={rolagem}
        topo={
          <TopoDoPasso aoVoltar={voltar}>
            <BarraDoPlano fracao={progressoDoPasso(passo)} />
          </TopoDoPasso>
        }
        pe={pe}
      >
        {fala.pergunta ? (
          <PerguntaDoPlano
            pose={fala.pose}
            reacao={fala.reacao}
            pergunta={fala.pergunta}
            apoio={fala.apoio}
          />
        ) : null}

        {passo === "nome" ? (
          <CampoNoVeu
            rotulo="Seu nome"
            value={r.nome}
            onChangeText={(nome) => mudar({ nome })}
            autoFocus={!r.nome}
            autoComplete="name"
            textContentType="givenName"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => pronto && avancar()}
            placeholder="Ex.: Marina"
            dica="É o nome que as suas amigas veem no app."
          />
        ) : null}

        {passo === "fase" ? (
          <>
            <GradeDeRespostas>
              {OPCOES_DA_FASE.map((o) => (
                <CartaoDaResposta
                  key={o.valor}
                  rotulo={o.rotulo}
                  figura={FIGURA_DA_FASE[o.valor]}
                  marcada={r.fase === o.valor}
                  dica="Escolher abre a data, logo abaixo"
                  aoTocar={() => {
                    if (r.fase === o.valor) return;
                    mudar({
                      fase: o.valor,
                      modo: o.valor === "nasceu" ? "nasceu" : r.modo === "nasceu" ? "dum" : r.modo,
                      preocupacoes: [],
                      completoEm: null,
                    });
                    mostrarOFim();
                  }}
                />
              ))}
            </GradeDeRespostas>
            {r.fase ? (
              <Entrada key={r.fase} deslocamento={14} estilo={{ gap: espaco.md }}>
                {gravida ? (
                  <SegmentosDaResposta
                    opcoes={OPCOES_DA_DATA}
                    valor={r.modo === "us" ? "us" : "dum"}
                    aoEscolher={(modo) => mudar({ modo })}
                  />
                ) : null}
                <CampoNoVeu
                  rotulo={
                    !gravida
                      ? "Em que dia o bebê nasceu?"
                      : r.modo === "us"
                        ? "A data do ultrassom"
                        : "O primeiro dia da última menstruação"
                  }
                  value={r.data}
                  onChangeText={(v) => {
                    const data = mascaraDeData(v);
                    mudar({ data });
                    if (data.length === 10 && r.modo !== "us") Keyboard.dismiss();
                  }}
                  onFocus={() => mostrarOFim(320)}
                  placeholder="dd/mm/aaaa"
                  keyboardType="number-pad"
                  maxLength={10}
                  dica={r.modo === "us" ? undefined : "Dá para corrigir depois, no Perfil."}
                  {...campoComErro("data")}
                />
                {gravida && r.modo === "us" ? (
                  <>
                    <View style={{ flexDirection: "row", gap: espaco.md }}>
                      <View style={{ flex: 1 }}>
                        <CampoNoVeu
                          rotulo="Semanas"
                          value={r.semanasUs}
                          onChangeText={(v) =>
                            mudar({ semanasUs: v.replace(/\D/g, "").slice(0, 2) })
                          }
                          onFocus={() => mostrarOFim(320)}
                          keyboardType="number-pad"
                          placeholder="12"
                          {...campoComErro("semanas")}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <CampoNoVeu
                          rotulo="Dias"
                          value={r.diasUs}
                          onChangeText={(v) => mudar({ diasUs: v.replace(/\D/g, "").slice(0, 1) })}
                          onFocus={() => mostrarOFim(320)}
                          keyboardType="number-pad"
                          placeholder="0"
                          {...campoComErro("dias")}
                        />
                      </View>
                    </View>
                    <TextoNoVeu nivel="legenda">
                      Use as semanas e os dias que estão no laudo.
                    </TextoNoVeu>
                  </>
                ) : null}
              </Entrada>
            ) : null}
          </>
        ) : null}

        {passo === "semana" && t ? <VitrineDaSemana t={t} nome={nome} /> : null}

        {passo === "bebe" ? (
          <>
            <CampoNoVeu
              rotulo="Nome do bebê"
              value={r.bebe}
              onChangeText={(bebe) => mudar({ bebe })}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={avancar}
              placeholder="Nome ou apelido"
            />
            <TextoNoVeu nivel="legenda">Ou um destes, até vocês escolherem:</TextoNoVeu>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espaco.sm }}>
              {sugestoes.map((a) => (
                <PilulaDaResposta
                  key={a}
                  rotulo={a}
                  marcada={r.bebe.trim() === a}
                  aoTocar={() => {
                    Keyboard.dismiss();
                    mudar({ bebe: r.bebe.trim() === a ? "" : a });
                  }}
                />
              ))}
            </View>
            <LinkNoVeu
              rotulo="Ver outros apelidos"
              alinhar="esquerda"
              aoTocar={() => setSugestoes((antes) => apelidosParaEscolher(antes, Math.random))}
            />
          </>
        ) : null}

        {passo === "sentir" ? (
          <GradeDeRespostas>
            {OPCOES_DO_SENTIR.map((o, i) => (
              <CartaoDaResposta
                key={o.valor}
                rotulo={o.rotulo}
                figura={FIGURA_DO_SENTIR[o.valor]}
                marcada={r.sentir === o.valor}
                largo={i === OPCOES_DO_SENTIR.length - 1}
                dica="Escolher já leva para a próxima"
                aoTocar={() => responder({ sentir: o.valor })}
              />
            ))}
          </GradeDeRespostas>
        ) : null}

        {passo === "preocupa" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espaco.sm + 2 }}>
            {opcoesDaPreocupacao(r.fase).map((o) => (
              <PilulaDaResposta
                key={o.valor}
                rotulo={o.rotulo}
                figura={FIGURA_DA_PREOCUPACAO[o.valor]}
                marcada={r.preocupacoes.includes(o.valor)}
                aoTocar={() =>
                  mudar({ preocupacoes: alternarPreocupacao(r.preocupacoes, o.valor) })
                }
              />
            ))}
          </View>
        ) : null}

        {passo === "acolhe" ? <VitrineDoAcolhimento linhas={linhasDoAcolhimento(r)} /> : null}

        {passo === "cultivar" ? (
          <GradeDeRespostas>
            {OPCOES_DO_PILAR.map((o, i) => (
              <CartaoDaResposta
                key={o.valor}
                varias
                rotulo={o.rotulo}
                figura={FIGURA_DO_PILAR[o.valor]}
                marcada={r.pilares.includes(o.valor)}
                largo={i === OPCOES_DO_PILAR.length - 1}
                aoTocar={() => mudar({ pilares: alternar(r.pilares, o.valor) })}
              />
            ))}
          </GradeDeRespostas>
        ) : null}

        {passo === "ritmo" ? (
          <>
            <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: espaco.sm }}>
              {OPCOES_DO_TEMPO.map((o) => (
                <LadrilhoDaResposta
                  key={o.valor}
                  numero={String(o.valor)}
                  rotulo="min"
                  falado={`${o.rotulo}, ${o.sub}`}
                  marcada={r.minutos === o.valor}
                  aoTocar={() => mudar({ minutos: o.valor })}
                />
              ))}
            </View>
            {r.minutos && t ? (
              <Entrada deslocamento={12}>
                <SomaDoTempo
                  minutos={r.minutos}
                  total={noFim ? null : minutosDoPlano(t, r.minutos)}
                  fim={gravida ? "a data provável" : "as 12 semanas"}
                />
              </Entrada>
            ) : null}
            <TextoNoVeu>E qual é o melhor momento do seu dia?</TextoNoVeu>
            <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: espaco.sm }}>
              {OPCOES_DO_MOMENTO.map((o) => (
                <LadrilhoDaResposta
                  key={o.valor}
                  figura={FIGURA_DO_MOMENTO[o.valor]}
                  rotulo={o.rotulo}
                  falado={`${o.rotulo}, às ${o.sub}`}
                  marcada={r.momento === o.valor}
                  aoTocar={() => {
                    mudar({ momento: o.valor });
                    mostrarOFim();
                  }}
                />
              ))}
            </View>
            {r.momento ? (
              <Entrada deslocamento={12}>
                <ChaveDoLembrete
                  rotulo={`Me lembrar às ${horaNaFrase(HORA_DO_MOMENTO[r.momento])}`}
                  sub={`Um aviso por dia, ${MOMENTO_NA_FRASE[r.momento]}.`}
                  ligada={r.lembrar}
                  aoMudar={(lembrar) => mudar({ lembrar })}
                />
              </Entrada>
            ) : null}
          </>
        ) : null}

        {passo === "plano" && t ? (
          <VitrineDoPlano
            nome={nome}
            jaPronto={montado}
            comVenda={vendaLigada()}
            aoTerminar={() => mudar({ completoEm: new Date().toISOString() })}
            pecas={pecasDoPlano(r, t, conteudo)}
            grandes={
              noFim
                ? [
                    { numero: `${r.minutos ?? 5} min`, rotulo: "por dia, só seus" },
                    { numero: String(conteudo.meditacoes), rotulo: "pausas guiadas" },
                  ]
                : [
                    {
                      numero: String(aulas),
                      rotulo: gravida ? "aulas até a data provável" : "desafios até as 12 semanas",
                    },
                    {
                      numero: numeroDoTempo(minutosDoPlano(t, r.minutos ?? 5)),
                      rotulo: "de cuidado com você",
                    },
                  ]
            }
          />
        ) : null}

        {passo === "conta" && t ? (
          <View style={{ gap: espaco.md }}>
            <ResumoDoPlano linhas={resumoDoPlano(r, t, aulas)} />
            <TextoNoVeu nivel="legenda">
              Crie a sua conta para guardar o plano e a sua semana. O que você me contou sobre como
              se sente fica só no seu celular. {AVISO_MEDICO.curto}
            </TextoNoVeu>
            <LinksDosDocumentos />
          </View>
        ) : null}
      </MolduraDoPasso>
    </FundoDaEntrada>
  );
}

/** As respostas de exemplo da bancada (as fotos de cada passo). */
function respostasDaBancada(): RespostasDoPlano {
  const nasceu = parametroDaBancada("fase") === "nasceu";
  if (parametroDaBancada("vazio") === "1") {
    const oNome = parametroDaBancada("passo") === "nome" ? "" : "Marina";
    const semData = parametroDaBancada("passo") === "fase";
    return {
      ...RESPOSTAS_VAZIAS,
      nome: oNome,
      fase: semData ? null : "gravida",
      data: semData ? "" : "30/05/2026",
    };
  }
  return {
    ...RESPOSTAS_VAZIAS,
    nome: parametroDaBancada("nome") ?? "Marina",
    fase: nasceu ? "nasceu" : "gravida",
    modo: nasceu ? "nasceu" : "dum",
    data: parametroDaBancada("data") ?? (nasceu ? "06/11/2026" : "30/05/2026"),
    bebe: parametroDaBancada("bebe") ?? "Helena",
    sentir: "ansiosa",
    preocupacoes: nasceu ? ["sono", "tempo", "sozinha"] : ["semanas", "ansiedade", "sozinha"],
    pilares: ["aprender", "calma", "vinculo"],
    minutos: 5,
    momento: "noite",
    completoEm: null,
  };
}
