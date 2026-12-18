import Feather from "lucide-react-native/icons/feather";
import Heart from "lucide-react-native/icons/heart";
import MessageCircleHeart from "lucide-react-native/icons/message-circle-heart";
import Sparkles from "lucide-react-native/icons/sparkles";
import Sprout from "lucide-react-native/icons/sprout";
import { useEffect, useMemo } from "react";
import { Alert, Platform, Text, View } from "react-native";
import { LinhaDeAjuste, SecaoDeAjustes } from "~/componentes/ajustes";
import { Carregando, Cartao } from "~/componentes/base";
import { exemploDaBancada } from "~/componentes/bolha/caderninho";
import { TelaDaPilha } from "~/componentes/cabecalho";
import { useJornada } from "~/componentes/jornada/usarJornada";
import { ArteDaBolha } from "~/componentes/movimento";
import { ehBancada } from "~/lib/bancada";
import {
  abrirMemoria,
  esquecerPlano,
  mudarMemoria,
  useEstadoDoCaderninho,
} from "~/lib/bolha/guardar-memoria";
import {
  desdeQuando,
  esquecerGostos,
  esquecerHumores,
  esquecerLembrancas,
  esquecerResposta,
  esquecerTudo,
} from "~/lib/bolha/memoria";
import { oQueElaSabe } from "~/lib/bolha/o-que-sabe";
import { ymdLocal } from "~/lib/gestacao";
import { desdeDestaGestacao } from "~/lib/jornada/cartas";
import { cor, escala, espaco, fonte } from "~/tema";

/**
 * O QUE A BOLHA SABE DE VOCÊ (16/12/2026) — o caderninho aberto: o que ela
 * contou, como esteve, as coisas boas copiadas do diário, o plano e o jeito
 * que a Bolha aprendeu. Cada parte se apaga sozinha, e há o "Apagar tudo".
 *
 * ⚠️ No MODO CUIDADO a tela não lista nada: só diz que ficou alguma coisa neste
 * celular e deixa apagar.
 *
 * Bancada: /perfil/bolha?bancada=1 [&bolha=amiga] [&luto=1]
 */

function confirmar(titulo: string, texto: string, aoApagar: () => void) {
  if (Platform.OS === "web") return aoApagar();
  Alert.alert(titulo, texto, [
    { text: "Cancelar", style: "cancel" },
    { text: "Apagar", style: "destructive", onPress: aoApagar },
  ]);
}

export default function OQueABolhaSabe() {
  const { dia } = useJornada();
  const aberto = dia.modo !== "carregando" && dia.modo !== "falhou" ? dia : null;
  const uid = aberto?.uid ?? null;
  const cuidado = !!aberto?.cuidado;
  const hoje = ymdLocal(aberto?.hoje);
  const estado = useEstadoDoCaderninho();

  useEffect(() => {
    if (uid) void abrirMemoria(uid, ehBancada() ? exemploDaBancada(hoje) : undefined);
  }, [uid, hoje]);

  const desde = useMemo(
    () => (aberto ? desdeDestaGestacao(aberto.perfil, aberto.hoje) : null),
    [aberto],
  );
  const sabe = useMemo(
    () => oQueElaSabe(desdeQuando(estado.memoria, desde), estado.plano, hoje),
    [estado.memoria, estado.plano, desde, hoje],
  );

  const apagarTudo = () =>
    confirmar(
      "Apagar tudo?",
      cuidado
        ? "O que ficou guardado neste celular some para sempre. O seu diário, na sua conta, continua lá."
        : "A Bolha esquece tudo o que está nesta tela e começa a te conhecer de novo. O seu diário e a sua trilha continuam. Não dá para desfazer.",
      () => {
        mudarMemoria(() => esquecerTudo(hoje));
        void esquecerPlano();
      },
    );

  const titulo = cuidado ? "Guardado neste celular" : "O que a Bolha sabe de você";
  if (!uid || !estado.pronto || estado.uid !== uid) {
    return (
      <TelaDaPilha titulo={titulo} grande voltarPara="/perfil">
        <Carregando />
      </TelaDaPilha>
    );
  }

  if (cuidado) {
    return (
      <TelaDaPilha titulo={titulo} grande voltarPara="/perfil">
        <Cartao fundo={cor.destaque}>
          <Text style={{ ...fonte.normal, ...escala.corpo, color: cor.textoDestaque }}>
            {sabe.vazio
              ? "Não há nada guardado aqui."
              : "O app guardou algumas das suas respostas neste celular. Ele não as usa no Modo Cuidado, e você pode apagar quando quiser."}
          </Text>
        </Cartao>
        {sabe.vazio ? null : (
          <SecaoDeAjustes>
            <LinhaDeAjuste titulo="Apagar tudo" perigo centro aoTocar={apagarTudo} />
          </SecaoDeAjustes>
        )}
      </TelaDaPilha>
    );
  }

  return (
    <TelaDaPilha titulo={titulo} grande voltarPara="/perfil">
      <Cartao fundo={cor.destaque}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: espaco.md }}>
          <ArteDaBolha humor={sabe.vazio ? "surpresa" : "apaixonado"} tamanho={68} />
          <Text style={{ ...fonte.normal, ...escala.corpo, color: cor.textoDestaque, flex: 1 }}>
            {sabe.vazio
              ? "Ainda estou te conhecendo. De vez em quando eu faço uma pergunta, e você responde se quiser."
              : "Uso isto para conversar com você. Fica só neste celular, e você apaga o que quiser."}
          </Text>
        </View>
      </Cartao>

      {sabe.contou.length ? (
        <SecaoDeAjustes titulo="O que você me contou" rodape="Toque numa resposta para apagar.">
          {sabe.contou.map((r) => (
            <LinhaDeAjuste
              key={r.id}
              Icone={MessageCircleHeart}
              tinta={cor.primaria}
              titulo={r.valor}
              sub={r.titulo}
              seta={false}
              dica="Toque para apagar esta resposta"
              aoTocar={() =>
                confirmar("Apagar esta resposta?", `${r.titulo}: ${r.valor}`, () =>
                  mudarMemoria((m) => esquecerResposta(m, r.id)),
                )
              }
            />
          ))}
        </SecaoDeAjustes>
      ) : null}

      {sabe.humores.length ? (
        <SecaoDeAjustes
          titulo="Como você esteve"
          rodape="Os últimos dias em que você me contou. Eu lembro para perguntar de novo."
        >
          {sabe.humores.map((h) => (
            <LinhaDeAjuste
              key={h.dia}
              Icone={Heart}
              tinta={cor.saude}
              titulo={h.dia}
              valor={h.humor}
            />
          ))}
          <LinhaDeAjuste
            titulo="Esquecer como eu estive"
            perigo
            centro
            aoTocar={() =>
              confirmar("Esquecer estes dias?", "A Bolha para de lembrar como você esteve.", () =>
                mudarMemoria(esquecerHumores),
              )
            }
          />
        </SecaoDeAjustes>
      ) : null}

      {sabe.lembrancas.length ? (
        <SecaoDeAjustes
          titulo="As suas coisas boas"
          rodape={`${
            sabe.totalDeLembrancas === 1
              ? "É uma cópia do que você guardou no seu diário"
              : `São ${sabe.totalDeLembrancas} cópias do que você guardou no seu diário`
          }. De vez em quando eu trago uma de volta. Apagar aqui não apaga o diário.`}
        >
          {sabe.lembrancas.map((l, i) => (
            <LinhaDeAjuste key={i} Icone={Sparkles} tinta={cor.jogo} titulo={l.texto} sub={l.dia} />
          ))}
          <LinhaDeAjuste
            titulo="Não trazer mais estas de volta"
            perigo
            centro
            aoTocar={() =>
              confirmar(
                "Apagar as cópias?",
                "A Bolha não traz mais de volta o que você guardou até hoje. O diário continua igual.",
                () => mudarMemoria((m) => esquecerLembrancas(m, hoje)),
              )
            }
          />
        </SecaoDeAjustes>
      ) : null}

      {sabe.jeito.length ? (
        <SecaoDeAjustes
          titulo="O seu jeito"
          rodape="Aprendi pelo que você escolhe e pelo que deixa para depois. Serve para eu oferecer melhor."
        >
          {sabe.jeito.map((j) => (
            <LinhaDeAjuste
              key={j.hora}
              Icone={Feather}
              tinta={cor.agenda}
              titulo={j.hora}
              sub={j.valor}
            />
          ))}
          <LinhaDeAjuste
            titulo="Esquecer o meu jeito"
            perigo
            centro
            aoTocar={() =>
              confirmar(
                "Esquecer o seu jeito?",
                "A Bolha volta a oferecer na ordem de sempre.",
                () => mudarMemoria(esquecerGostos),
              )
            }
          />
        </SecaoDeAjustes>
      ) : null}

      {sabe.plano.length ? (
        <SecaoDeAjustes titulo="Do plano que você montou">
          {sabe.plano.map((p) => (
            <LinhaDeAjuste
              key={p.titulo}
              Icone={Sprout}
              tinta={cor.chutes}
              titulo={p.valor}
              sub={p.titulo}
            />
          ))}
          <LinhaDeAjuste
            titulo="Esquecer o plano"
            perigo
            centro
            aoTocar={() =>
              confirmar(
                "Esquecer o plano?",
                "A Bolha para de lembrar do que você respondeu ao montar o plano.",
                () => void esquecerPlano(),
              )
            }
          />
        </SecaoDeAjustes>
      ) : null}

      {sabe.vazio ? null : (
        <SecaoDeAjustes rodape="Sair da conta também apaga tudo isto do celular.">
          <LinhaDeAjuste titulo="Apagar tudo" perigo centro aoTocar={apagarTudo} />
        </SecaoDeAjustes>
      )}
    </TelaDaPilha>
  );
}
