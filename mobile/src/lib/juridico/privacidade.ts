import { ASSINATURA_NO_APP, CONTATO_EMAIL, PRESENTE_DO_PLUS, SEMENTINHAS_A_VENDA } from "~/config";
import { numerarSecoes, type DocumentoJuridico } from "~/lib/juridico/documento";
import { PACOTES_NA_PRIVACIDADE, PRESENTE_NA_PRIVACIDADE } from "~/lib/juridico/sementinhas";

/** Quando o código interno da conta vai para a Apple. */
const CODIGO_PARA_A_APPLE = [
  ...(SEMENTINHAS_A_VENDA ? ["se você comprar um pacote de sementinhas"] : []),
  ...(PRESENTE_DO_PLUS ? ["se você assinar ou comprar o Mãe Esperta Plus"] : []),
].join(" ou ");

/**
 * A POLÍTICA DE PRIVACIDADE DO APP — escrita a partir do que o app coleta de
 * fato (o inventário de 28/10/2026, no diário, "build 42" e "build 43") e
 * refeita para o app de 11/11/2026: um jogo para aprender sobre a gestação,
 * sem o SOS e sem a Comunidade (`SOS_NO_APP` e `COMUNIDADE_NO_APP` desligados
 * em `config.ts`). Sem o SOS, o app não lê a localização nem guarda o cartão
 * de emergência; sem a Comunidade, não há publicações, comentários, seguidas
 * nem denúncias novas.
 *
 * ⚠️ Se o app passar a coletar outra coisa (um SDK, uma tabela, uma
 * permissão, o SOS ou a Comunidade de volta), ESTE texto muda junto — e
 * `VERSAO_DOS_TERMOS` também. O texto da versão com o SOS e a Comunidade
 * está no git (29/10/2026).
 * ⚠️ Escrita a partir do código, não por advogado: revisão jurídica antes da
 * loja (`docs/juridico/LEIA-ME.md`).
 */
export const PRIVACIDADE: DocumentoJuridico = {
  titulo: "Política de privacidade",
  resumo:
    "Guardamos o necessário para o app funcionar: a sua conta, a datação da gestação, os movimentos do bebê, a sua trilha e as suas amigas. Não vendemos dados, não usamos para publicidade e não rastreamos você em outros apps. Você pode baixar uma cópia dos seus dados e excluir tudo quando quiser, no Perfil.",
  secoes: numerarSecoes([
    {
      titulo: "Quem cuida dos seus dados",
      blocos: [
        `O controlador dos dados é Dr. Clóvis Bacha, ginecologista e obstetra (CRM-MG 22.333), que oferece o app Mãe Esperta. O encarregado pelo tratamento de dados pessoais atende em ${CONTATO_EMAIL}.`,
      ],
    },
    {
      titulo: "O que o app guarda, e para quê",
      blocos: [
        {
          lista: [
            "A sua conta: nome, e-mail e senha (guardada cifrada pelo serviço de autenticação) — ou, se você entra com a Apple, o nome e o e-mail que a Apple manda (ela pode esconder o seu e-mail atrás de um endereço próprio). E, se você escolher, uma foto de perfil. Para criar e proteger a sua conta, mostrar você às suas amigas e registrar quando você aceitou estes documentos.",
            "A gestação e o bebê: a data da última menstruação ou do ultrassom (com as semanas dele), a data provável do parto, o nome do bebê, os movimentos que você contar e, depois do nascimento, a data e — se você contar — a hora, o peso e o comprimento do bebê. Para montar a trilha da sua semana e o acompanhamento do bebê.",
            "O Modo Cuidado: se você o ligar (para quando a gestação não seguiu), essa escolha e a data. Para o app parar de falar do bebê.",
            "Quem acompanha a sua gestação: o nome, o celular e o e-mail que você cadastrar. Para você ter o contato à mão.",
            "A sua trilha: o que você fez a cada dia (as aulas e as respostas, as atividades, como você estava), o registro das meditações, as sementinhas, as conquistas, o quartinho do bebê (o que você pôs e onde), as linhas que você guarda (as coisas boas e as cartas para o bebê) e a agenda (as consultas, os ultrassons, os exames e as vacinas que você marcar, com o local e a anotação). Para o jogo e para você não perder nada ao trocar de aparelho.",
            ...(SEMENTINHAS_A_VENDA ? [PACOTES_NA_PRIVACIDADE.guarda] : []),
            ...(PRESENTE_DO_PLUS ? [PRESENTE_NA_PRIVACIDADE.guarda] : []),
            'As Amigas: as amizades e os pedidos, a dupla e a última vez em que você abriu o app (as amigas veem "vista há…"). Se você pedir amizade pelo e-mail de alguém, o e-mail serve só para encontrar a conta dela — a resposta é a mesma, achando ou não.',
            "Os convites: o seu código de convite, quem convidou você e, se você usar o código de uma embaixadora ou de uma médica, esse vínculo.",
            'O depoimento, se você escrever um: o texto e o nome que você escolher. Depois de revisto, ele pode aparecer na página pública de depoimentos do site, com esse nome (ou "Paciente").',
          ],
        },
        "O app não pede peso, altura, pressão, glicemia, exames, sintomas ou diagnósticos, e não usa a sua localização. O que você tenha registrado antes — no site ou numa versão anterior do app, como o cartão do SOS, as contrações ou publicações na Comunidade — continua na sua conta até você excluí-la ou pedir a exclusão.",
      ],
    },
    {
      titulo: "O que fica no seu aparelho",
      blocos: [
        {
          lista: [
            "A sua sessão (o acesso à conta), no armazenamento do app.",
            "Uma cópia da trilha, da agenda e do contato de quem acompanha a sua gestação, para o app funcionar sem internet.",
            "Os lembretes: são notificações agendadas no próprio aparelho. O app não registra o seu aparelho para receber avisos do servidor.",
            "As respostas do “Montar o meu plano”, quando você o monta antes de criar a conta: como você tem se sentido, o que ocupa a sua cabeça, o que quer cultivar, o tempo e o momento do dia que escolheu. Ficam só no aparelho, para o app e a Bolha falarem com você, e nunca vão para o servidor. Do plano, vão para a sua conta só o nome, a datação e o nome do bebê, como no cadastro.",
            "O que a Bolha lembra para conversar com você: as respostas que você dá às perguntas dela, como você disse que estava nos últimos dias, o que você costuma aceitar ou deixar para depois, uma cópia das coisas boas que você guardou no diário, os itens que já viu no quartinho e as frases que ela já usou. Fica só no aparelho, nunca vai para o servidor e não entra nos avisos da tela bloqueada. Você vê e apaga tudo em Perfil, “O que a Bolha sabe de você”. No Modo Cuidado, a Bolha não usa nada disso.",
            ...(ASSINATURA_NO_APP
              ? [
                  "Se você tem o Mãe Esperta Plus, qual é o seu plano (anual, mensal ou vitalício), para o app abrir sem esperar a Apple.",
                ]
              : []),
          ],
        },
        "Ao sair da conta ou excluí-la, o app apaga essas cópias do aparelho.",
      ],
    },
    {
      titulo: "Dado de saúde e de gestação",
      blocos: [
        "A datação da gestação, o nascimento, os movimentos do bebê e o Modo Cuidado são dados sensíveis (Lei Geral de Proteção de Dados, art. 5º, II). O app os trata com o seu consentimento, pedido de forma separada e destacada no cadastro (art. 11, I), para montar a trilha da sua semana e acompanhar o bebê.",
        "Esses dados nunca são usados para propaganda nem compartilhados para fins comerciais. Você pode retirar o consentimento quando quiser — como o app não funciona sem eles, retirar é excluir a conta (ou pedir pelo e-mail do encarregado).",
      ],
    },
    {
      titulo: "As outras bases da lei",
      blocos: [
        {
          lista: [
            "A execução do serviço que você contratou ao criar a conta (art. 7º, V): a conta, a trilha, o jogo e as Amigas.",
            "O legítimo interesse (art. 7º, IX): a segurança do serviço, a prevenção de abuso e números de uso para melhorar o app (por exemplo, quantas pessoas fizeram a aula do dia).",
            "O cumprimento de obrigação legal (art. 7º, II): os registros de acesso (data, hora e endereço IP), guardados por 6 meses, como exige o Marco Civil da Internet.",
          ],
        },
      ],
    },
    {
      titulo: "Quem recebe os seus dados",
      blocos: [
        {
          lista: [
            'As suas amigas no app: o seu nome, a sua foto, o nome do bebê, os itens que você ganhou no jogo, os troféus, a chama e o "vista há…". Nenhum dado de saúde aparece para outra usuária.',
            "A embaixadora ou a médica, se você usar o código dela: o seu primeiro nome numa lista. Nada do seu acompanhamento.",
            "Se a sua conta foi vinculada a um médico pelo site (o app não faz esse vínculo): esse médico vê os movimentos do bebê e o que você registrou nos últimos dias, para o acompanhamento.",
            "A nossa equipe: pessoas autorizadas podem acessar dados para suporte e segurança, e esse acesso fica registrado.",
            ASSINATURA_NO_APP
              ? "Os serviços que fazem o app funcionar, só para isso: Supabase (banco de dados, autenticação, arquivos e os e-mails da conta), Vercel (os servidores do app) e Apple (se você entra com a Apple, e as compras e assinaturas do Mãe Esperta Plus, que são feitas e cobradas por ela: o app não recebe dados do seu cartão)."
              : "Os serviços que fazem o app funcionar, só para isso: Supabase (banco de dados, autenticação, arquivos e os e-mails da conta), Vercel (os servidores do app) e Apple (se você entra com a Apple).",
            ...(SEMENTINHAS_A_VENDA ? [PACOTES_NA_PRIVACIDADE.vaiParaAApple] : []),
            ...(PRESENTE_DO_PLUS ? [PRESENTE_NA_PRIVACIDADE.vaiParaAApple] : []),
            "Autoridades, quando a lei ou uma ordem judicial exigir.",
          ],
        },
        "O seu nome passa por um filtro automático de palavras ofensivas — por regras, sem inteligência artificial e sem terceiros.",
        "Não vendemos nem alugamos dados. O app não tem ferramenta de anúncios, de análise de terceiros ou de rastreamento.",
      ],
    },
    {
      titulo: "Onde os dados ficam",
      blocos: [
        `O banco de dados e os servidores do app ficam no Brasil (Supabase e Vercel, na região de São Paulo). Sai do país só o login com a Apple, se você o usar${CODIGO_PARA_A_APPLE ? `, e o código interno da conta, ${CODIGO_PARA_A_APPLE}` : ""}. Essa transferência segue o art. 33 da Lei Geral de Proteção de Dados, nos termos dos contratos e das políticas de proteção de dados da Apple.`,
      ],
    },
    {
      titulo: "Por quanto tempo",
      blocos: [
        "Enquanto a sua conta existir.",
        `Ao excluir a conta (Perfil → Excluir minha conta), o seu perfil, a trilha, os dados de saúde, as amizades e a foto são apagados. Ficam só: os registros que a lei manda guardar, pelo prazo dela (como os de acesso, por 6 meses); o registro dos acessos da equipe;${SEMENTINHAS_A_VENDA ? ` ${PACOTES_NA_PRIVACIDADE.fica};` : ""}${PRESENTE_DO_PLUS ? ` ${PRESENTE_NA_PRIVACIDADE.fica};` : ""} e as cópias de segurança, que se renovam sozinhas com o tempo.`,
      ],
    },
    {
      titulo: "Os seus direitos",
      blocos: [
        "Você pode, a qualquer momento (Lei Geral de Proteção de Dados, art. 18):",
        {
          lista: [
            "saber se tratamos dados seus e ter acesso a eles;",
            "corrigir o que estiver errado — quase tudo se corrige no próprio app, no Perfil;",
            "pedir a anonimização, o bloqueio ou a eliminação do que for desnecessário;",
            "levar os seus dados com você (portabilidade);",
            "saber com quem os compartilhamos;",
            "retirar o consentimento e excluir a conta.",
          ],
        },
        `No app: Perfil → Baixar uma cópia dos meus dados (um arquivo com o que você registrou), Perfil → Excluir minha conta e o Modo Cuidado. Para o resto — inclusive o que não estiver no arquivo —, escreva para ${CONTATO_EMAIL}: respondemos em até 15 dias. Se não ficar satisfeita, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
      ],
    },
    {
      titulo: "Segurança",
      blocos: [
        "As conexões são cifradas, cada usuária só acessa os próprios dados (regras de acesso no banco), a foto do perfil fica num local privado e abre por endereços temporários, e o acesso da equipe é registrado. Nenhum sistema é infalível: se acontecer um incidente que possa trazer risco a você, avisaremos você e a ANPD.",
      ],
    },
    {
      titulo: "Menores de idade",
      blocos: [
        "O app é para maiores de 18 anos. Os dados do bebê são informados pela mãe, só para o acompanhamento dentro do app.",
      ],
    },
    {
      titulo: "As permissões do iPhone",
      blocos: [
        {
          lista: [
            "Câmera e fotos: para você escolher a foto do perfil — só a foto que você escolher sai do aparelho.",
            "Movimento: para o leve efeito 3D dos cartões. Nada é guardado.",
            "Notificações: para os lembretes que você ligar.",
          ],
        },
        "O app não pede a sua localização.",
      ],
    },
    {
      titulo: "Mudanças nesta política",
      blocos: [
        "Quando esta política mudar de forma relevante, o app avisa e pede o seu aceite de novo antes de continuar. A data da versão em vigor fica no topo.",
      ],
    },
  ]),
};
