# Dr. Clóvis Bacha — Site

Site institucional e portal do paciente do Dr. Clóvis Bacha, ginecologista e
obstetra especialista em gestação de alto risco. Migrado do Lovable para
desenvolvimento no Claude Code.

## ⚠️ O SITE NÃO MUDA MAIS — o produto é o app (decisão do dono, 14/10/2026)

Nas palavras dele: "nada mais deve ser feito no site. O site não é pra existir
mais." Todo trabalho novo vai para o app (`mobile/`). Nada em `src/` muda —
nem para consertar um defeito do site, nem para facilitar o app. Quando o app
precisar de uma regra diferente da do site, ela nasce no app (ex.:
`vendaNoQuarto` em `mobile/src/lib/quartinho/quarto.ts`).

⚠️ **Mas o deploy da Vercel NÃO pode sair do ar.** O app chama as funções de
servidor dele (`/_serverFn/<sha256 do arquivo e do nome>`, ver
`mobile/src/servidor/ponte.ts`) e importa regras puras de `src/lib`. Tirar o
site do ar derruba compras, SOS e tudo o que passa pelo servidor — e mexer num
arquivo de `src/` que o app importa muda o que o app faz.

## ⚠️ O APP É BEM-ESTAR MATERNO, E A BOLHA É A GUIA (decisão do dono, 19/11/2026)

Nas palavras dele: "a mãe esperta é também aquela que cuida da saúde [...] os
exercícios de respirar, de meditação [...] além de treinar a mente, também é
cuidar da saúde. Nosso principal personagem agora será o bebê bolha. Eu quero
tirar as imagens dos bebês [...] O número 24 ali estava muito bacana [...] o
bebê bolha vai ser aquele personagem que vai conversar com a mãe [...] tem que
ser algo inteligente [...] um aplicativo de bem-estar materno [...] o bebê
bolha será esse guia neste caminho."

- **O que o app é**: bem-estar materno. Ser esperta é cuidar de você: aprender
  (a aula), respirar e desacelerar (meditar, os sons da noite), mexer o corpo
  (Mexer), criar vínculo (ler para o bebê, "Para vocês dois") e guardar o que
  foi bom (gratidão). O jogo (trilha, sementinhas, amigas) continua: é o que
  traz de volta.
- **A Bolha é a guia** (a mascote de sabão; o dono a chama de "bebê bolha", a
  tela diz "a Bolha"). Ela CONVERSA: `lib/bolha/conversa.ts` é o cérebro
  (função pura, no aparelho: lê a hora, a semana, a chama, o que ela fez e o
  humor do dia, e escolhe a fala e as respostas) e `componentes/bolha/
conversa.tsx` a desenha (balão, a resposta dela do lado, os botões). É o
  primeiro painel da aba do Bebê. A catraca `conversa.test.ts` cobra: nunca
  conduta nem promessa de efeito, o bebê sem gênero, a mesma fala o dia todo.
- ⚠️ **A BOLHA LEMBRA, E NÃO SE REPETE (pedido do dono, 16/12/2026)**: "todos
  os dias de uma maneira personalizada, de uma maneira que nunca pareça igual".
  Um recado para cada dia (`recados.json`, 294 + 84), poços de frases que
  descansam antes de voltar (`falas.ts`, `escolher.ts`), os assuntos dela
  (`assuntos.ts`: ontem, o que ela contou, a coisa boa de semanas atrás, a
  novidade da Casa), uma pergunta a cada dois dias (`perguntas.ts`) e o jeito
  dela a cada hora. ⚠️ O caderninho (`memoria.ts`, `dc-bolha:<uid>`) fica SÓ no
  aparelho, nunca vai para o servidor nem para a tela bloqueada, e ela vê e
  apaga tudo em `/perfil/bolha`: guardou coisa nova ali, mudam junto a
  Privacidade, a versão dos Termos e a tela. O que é de uma gestação anterior
  não volta, e o Modo Cuidado não usa nada. Frase nova entra no FIM do poço (o
  id é a posição). `memoria.test.ts` simula 189 dias e cobra tudo isso.
- **Nenhuma ilustração de bebê** (o feto de `arteDoBebe` e o recém-nascido
  enrolado): no céu, na frente do número gigante da semana, fica a Bolha.
- **Saúde sem conduta**: bem-estar não é conselho médico. Pode "um momento de
  calma", "movimentos leves, no seu ritmo"; nunca "reduz a ansiedade",
  "melhora o sono", "faz bem ao bebê", "você deve". A regra de 21/10 abaixo
  continua inteira.
- **A Bolha é lançada SEM IA (decisão do dono, 20/11/2026)**: a guia que lê o
  momento, nos botões, sem nada sair do aparelho (`IA_NO_APP` desligada). A IA
  fica para uma segunda fase, só para perguntas sobre o conteúdo das aulas, com
  portão de cobertura e recusa de conduta (`docs/proposta-bolha-com-ia.md`).
  Ligar um chat pede Termos, Privacidade e consentimento novos.

## ⚠️ QUEM CHEGA MONTA O PLANO ANTES DA CONTA (pedido do dono, 20/11/2026)

Nas palavras dele, ao mandar as telas de um app que converte muito bem: "um
processo [...] onde a pessoa fica preenchendo informações, muitas informações.
O aplicativo demonstra informações ali, validando que o aplicativo é bom".

- ⚠️ **SÃO 13 TELAS, DA ABERTURA AO PLUS (pedido do dono, 23/12/2026)**:
  "ficaram muitas telas, talvez em excesso [...] umas 13 [...] não tantas
  perguntas, algo mais dinâmico". A abertura, os onze passos de `PASSOS`
  (`lib/plano/passos.ts`) e o Plus. O que não muda o plano nem a venda não se
  pergunta, e o aplauso é a reação da própria tela (a Bolha responde enquanto
  ela digita, as horas somam enquanto ela escolhe), nunca uma tela a mais.
  Pergunta nova entra no lugar de outra (`plano.test.ts` cobra a conta).
- **O funil** (`app/(entrada)/plano.tsx`, regras em `lib/plano/`): a Bolha
  pergunta o nome, a fase e a data, o bebê, como ela está, o que a preocupa, o
  que quer cultivar, o tempo e o momento do dia, e mostra a semana em letras
  grandes, o "você não está sozinha" e o plano pronto. Salvar o plano é criar
  a conta.
- Depois do cadastro, a porta (`app/index.tsx`) leva a `app/guardar-plano.tsx`
  (grava o perfil, o lembrete na hora escolhida, "o que muda", a revelação);
  quem não montou o plano continua no ritual.
- ⚠️ **Todo número do funil se conta** (`lib/plano/numeros.ts`): os dias até
  a data provável, as aulas desses dias, os minutos que ela escolheu, o
  conteúdo que existe no app. A referência tinha "junte-se a 58.364 mães",
  "4,8 · 1.148 avaliações" e "economiza R$ 1.500": o app não tem esses
  números, e inventá-los é propaganda enganosa (CDC, art. 37) e recusa na
  Apple (2.3.1, 5.6). `plano.test.ts` proíbe nas telas do funil.
- O que ela sente e o que a preocupa ficam SÓ no aparelho (`dc-plano:<uid>`,
  apagado no sair). Para o perfil vão só o nome, a data e o bebê.
- **A assinatura se chama "Mãe Esperta Plus" (20/12/2026; antes, "plano
  completo") e está LIGADA desde a 1.0.4 (22/12/2026, sem cortesia para quem já
  usava, decisão do dono)** pela chave `ASSINATURA_NO_APP` em
  `mobile/src/config.ts`. A venda aparece no fim do funil
  (depois de "o que muda"), nos cadeados das atividades e no Perfil. O que é
  grátis e o que é pago mora numa lista só, `lib/assinatura/plano.ts` (o nome
  também). Contrato: `/assinatura` com `depois`, `origem` e `foco` (a atividade
  em que o carrossel abre; `rotaDaOferta`). Só `lib/assinatura/loja.ts` fala com
  o StoreKit (`expo-iap` 6.4.3, exato); preço só do StoreKit, nunca escrito à mão
  (`loja-da-apple.test.ts`); nunca venda no Modo Cuidado. Mudar o que é
  vendido (ou desligar) pede juntos os produtos no App Store Connect, a
  `VERSAO_DOS_TERMOS` nova e os textos de `docs/loja-textos.md`. A compra se
  testa no simulador com `mobile/scripts/teste-da-compra/`. O direito vem do StoreKit
  no aparelho (sem servidor): o plano segue a conta da Apple, não a do app.
- ⚠️ **A TELA DO PLUS MOSTRA O APP FUNCIONANDO (pedido do dono, 20/12/2026)**:
  ele gostou do checkout do outro app dele ("lá a gente deixou ainda mais
  interativo, mostrando ainda mais as funções"). Um carrossel de iPhones com as
  cinco atividades VIVAS (`componentes/assinatura/cenas.tsx`), a amostra que ela
  experimenta ali (`experimentar.tsx`), a tabela Grátis × Plus e os três planos.
  As cenas são as peças das próprias atividades (`CartaoDeSom`,
  `PalcoDoMovimento`, `FiguraDoCasal`, `LinhaQueTroca`, `FlorDeBolhas`), nunca um
  desenho à parte; todo número da tela se conta do conteúdo (`vitrine.ts`). No
  carrossel nada toca som: só na amostra, com o dedo dela (`vitrine.test.ts`).
- ⚠️ **CADA CUIDADO TEM UMA PARTE GRÁTIS (20/12/2026)**: a pausa "Só respirar" de
  1 ou 2 min, três sons, o Mexer de 2 min e a carta de hoje. Antes as cinco
  atividades eram pagas inteiras: quem não assinava não fechava o dia da trilha.
  O resto aparece com o cadeado, e o toque leva ao Plus naquela atividade
  (`useAcessoCompleto`, `Cadeado`, `irParaAOferta`). Só "Para vocês dois" fecha
  na porta. A carta das coisas boas que ela anotou é dela: nunca tem cadeado.
- ⚠️ **O PLUS USA O QUE ELA ESCOLHEU, NUNCA O QUE ELA SENTE (23/12/2026)**: a
  atividade que abre o carrossel vem do que ela quer cultivar
  (`lib/assinatura/para-ela.ts`). O que ela contou sentir ou temer não entra na
  venda: `para-ela.test.ts` proíbe nas telas do Plus.
- ⚠️ **O PRESENTE DE QUEM ASSINA ESTÁ PRONTO E DESLIGADO (pedido do dono,
  23/12/2026)**: mensal 300, anual 1.500 e vitalício 10.000 sementinhas
  (`lib/assinatura/bonus.ts`), com a explicação de para que servem, uma vez só,
  no primeiro pagamento. A chave é `PRESENTE_DO_PLUS` (`mobile/src/config.ts`
  diz o que falta antes de ligar). Quem credita é a função `sementinhas` do
  Supabase, e o banco decide quanto falta (`APLICAR_PRESENTE_DO_PLUS.sql`,
  gerado de `bonus-sql.ts`). Mudou um número? A tela e o SQL mudam juntos.
- **Os preços (decisão do dono)**: anual R$ 99,90, mensal R$ 34,90 e vitalício
  **R$ 249,90** (20/12/2026: ele pediu três vezes o anual, 299,90, e no mesmo dia
  voltou: "pode deixar o vitalício por 249,90"). A frase "O preço de 2 anos e
  meio do anual" é conta dos preços da loja (`notaDoVitalicio`).

## ⚠️ O APP É UM DUOLINGO PARA GESTANTES (decisão do dono, 11/11/2026)

Nas palavras dele: "o Duolingo para grávidas [...] tirar o SOS [...] tirar a
rede social também. Eu quero deixar mais simples possível pra gente lançar
esse aplicativo logo." As Amigas são a única parte social ("a comunidade da
gamificação"). Exames ficaram para depois.

- **⚠️ O BEBÊ É O CENTRO (decisão do dono, 13/11/2026):** a barra é **Amigas ·
  Bebê · Trilha** e o app abre no Bebê. "Você deixou o aplicativo muito
  simples [...] em certos pontos piorando": o build 44 tinha posto a trilha na
  frente e tirado a tela do bebê. A aba do meio é a tela "Hoje" de 19/10 (o
  céu da hora com o bebê da semana, "faltam N dias", o tamanho, a bolha, o
  cuidado do dia) mais o acompanhamento da aba Bebê antiga (`BebeNestaSemana`:
  peso, frase da semana, data provável, semana a semana, movimentos); a aula
  diz o assunto do dia ("Aprender sobre a semana 24 · 2 min · Como vamos
  dividir o cuidado"). O jogo (a trilha) fica à direita, em `(abas)/trilha.tsx`;
  a abertura do dia (festa, reconciliação, avisos) roda só na aba do bebê.
  `barra.test.ts` cobra a ordem e por onde o app abre. Não simplifique tirando
  a tela do bebê: "é a alma do aplicativo".
  ⚠️ **Desde 09/12/2026 a barra é Bebê · Trilha · Casa** (o dono: "a aba de
  amigas fica um pouco inutilizada [...] o do bebê vai ficar à esquerda
  primeiro [...] a trilha [...] no meio, a casa vai ficar à direita [...] se
  vai excluir a aba das amigas"). O app continua abrindo no Bebê. A Casa é o
  quartinho (`(abas)/quartinho.tsx`). As Amigas viraram uma página empilhada
  (`app/amigas/index.tsx`) que mora na trilha: o botão delas no alto da
  trilha (com o selo dos pedidos) a abre (o número do placar e a linha da aba
  do bebê saíram em 16/12/2026); o selo vai também na aba da Trilha. Aba se
  troca por `irParaAba`, nunca se empurra (`barra.test.ts`).
  ⚠️ Desde 19/11/2026 o céu mostra a BOLHA na frente do número da semana (não
  a ilustração do bebê): a tela continua sendo a da semana dela, com a Bolha
  guia conversando logo abaixo.

- **O SOS e a Comunidade estão desligados por chave, não apagados**:
  `SOS_NO_APP` e `COMUNIDADE_NO_APP` em `mobile/src/config.ts` (o padrão do
  `IA_NO_APP`). Cada tela deles redireciona quando a chave está desligada.
  ⚠️ Religar uma chave obriga a reescrever junto os Termos, a Privacidade, o
  consentimento e a loja — `juridico.test.ts` e `barra.test.ts` cobram que
  as duas estão desligadas enquanto os textos dizem isso.
- A regra de 21/10 abaixo continua valendo; o app segue sem conduta nenhuma.
- ⚠️ **O dia a dia não lembra de emergência (decisão do dono, 23/11/2026)**:
  "tirar essas mensagens de sentiu algo estranho, ligar para tal número [...]
  isso lembra a pessoa de ficar preocupada, o app é de bem-estar e de
  tranquilidade". Saíram o "Sentiu algo estranho? Ligue 192" do Mexer, o
  "Sentiu o bebê diferente?" dos movimentos, o botão do SAMU da reta final e o
  192 da linha curta do aviso médico (o pé da aula e do bebê). O 192 fica só
  onde se vai para lê-lo ou onde ela pede ajuda: os Termos e a Privacidade, a
  nota completa do Perfil, o Modo Cuidado (o luto) e o apoio de quando ela diz
  "Triste" (o CVV). `sem-conselho-medico.test.ts` cobra.

## O app se chama Mãe Esperta (decisão do dono, 12/11/2026)

Antes era Obstétrica. O nome aparece embaixo do ícone (`name` do
`app.json`), na marca da entrada, nos cartões, nos documentos e na loja
(`Mãe Esperta: Bem-estar Materno`, desde 20/11/2026; antes, `Aula da
Gravidez`); o Instagram é `@maeesperta.app`. Ficam como
estavam, de propósito: o Bundle ID `br.com.obstetrica.app` (trocá-lo seria
outro app na loja), o `slug` e o `scheme` `obstetrica` (links e login), o
domínio `obstetrica.com.br` e o site, que não muda mais. Escreva "o app Mãe
Esperta", nunca "a Mãe Esperta" (o app não é uma mãe).

**O ícone é o "AURORA" (escolha do dono em 26/11/2026): a Bolha de capelo DE
PERTO, enorme e cortada embaixo, com base branca e contorno de adesivo, sobre o
violeta com um véu rosa no alto e um azul embaixo.** Ele mandou o print da tela
inicial: "veja como ele some no meio dos outros". A causa, medida no print: a
Bolha é TRANSPARENTE e pegava o roxo escuro de trás; o fundo escuro se
misturava com o papel de parede; as estrelinhas viravam ruído. ⚠️ Ícone novo
se prova NO PRINT DELE (colado no lugar do atual, nítido e desfocado), nunca
só no quadrado grande. A cadeia, em `mobile/assets/marca/` (nunca um PNG à
mão: mude a fonte e rode os scripts, nesta ordem):
`arte-noite-a.webp` (a arte do Higgsfield, o ícone de 25/11) →
`recortar-bolha-da-noite.mjs` → `bolha-de-capelo.webp` →
`compor-icone.mjs` → `icone-bolha.webp` (2048) → `gerar-marca.mjs` → o
`icon.png` (1024, sem alfa), as três camadas do Android (fundo violeta
`#5220d8`), o `favicon.png`, a `abertura-ios.png` (a splash do iPhone, no céu
da noite da trilha), a `abertura.png` (a do Android) e
`marca/instagram-perfil.png`. Guardados, caso ele queira voltar: o Viva A
(`*-viva.webp`) e o vetor de 20/11 (`icone.svg`/`simbolo.svg`); as propostas
estão no diário.

## O visual é "Amanhecer": vidro, luz e profundidade (pedido do dono, 16/11/2026)

"Está com muita cara de feito no Claude [...] efeito Apple 3D caro [...]
liberdade criativa máxima [...] a experiência WOW." O creme com vinho do site
ERA a paleta do Claude; não volte a ela.

- **Paleta** (`mobile/src/tema`): tinta ameixa-noite, framboesa para agir, névoa
  lilás no fundo, luz de pêssego; o degradê `amanhecer` só em vitrine, nunca
  atrás de texto pequeno. Cor nova entra no tema, com o contraste medido.
- **Letra** (refeita em 18/11/2026: "essas fontes [...] ainda parecem IA"):
  sempre por `fonte.*` e pela `escala` do tema (grande 34, titulo1 28,
  titulo2 22, titulo3 20, manchete 17, corpo 17, chamada 16, legenda 15, nota
  13). **Títulos grandes (22+) na serifada do sistema** (`fonte.display`, New
  York); **números e etiquetas do jogo na arredondada** (`fonte.titulo`,
  `fonteDoNumero`); **botões, rótulos e o resto na SF Pro** (`fonte.forte`,
  `normal`, `media`). Tamanho novo entra na `escala`, não solto numa tela.
- **Campos e botões**: o `Campo` é o preenchido do iOS (névoa, sem borda,
  aro framboesa no foco); o `Botao` tem `tamanho` (grande/médio/compacto) e o
  desabilitado é a face clara da própria cor. Toque: `toque()` no botão,
  `selecao()` ao escolher, `sucesso()` ao ganhar (`base.tsx`).
- **Vidro** (`componentes/vidro.tsx`): o Liquid Glass é só a camada que FLUTUA
  (a barra de abas, o placar da trilha, a barra que nasce, os botões soltos, as
  etiquetas sobre a arte), sempre no esquema claro. Cartão de conteúdo é
  material com luz e sombra, nunca vidro. A barra flutua: rolagem dentro de uma
  aba termina com `useFimDaRolagem`/`useFolgaDaBarra`.
- ⚠️ **A CHAMA SÓ CRESCE COM O QUE ELA FEZ** (pedido do dono, 26/11/2026: "as
  contagens do fogo [só] devem aumentar se a pessoa fizer os exercícios"): a
  aula, as quatro atividades, a leitura do pós-parto (e o `bemestar` antigo).
  O humor do "Como você está hoje?" não acende (`O_QUE_ACENDE_A_CHAMA`, em
  `lib/jornada/momentos.ts`); `momentos.test.ts` cobra.
- ⚠️ **SÃO DOIS CÉUS: O LILÁS DE DIA E O DA NOITE** (decisão do dono,
  23/11/2026; cobrada em 26/11: "as 4 telas de fundo ainda estão rodando,
  lembra das 2 que combinamos?"). `ceuDaHora`: o lilás (`amanhecer.webp`, a
  fase "amanhecer") das 5h às 19h, a noite das 19h às 5h — as horas da noite
  do quartinho. O azul do meio-dia e o pôr do sol saíram do app;
  `ceu-vivo.test.ts` cobra.
- **O céu vivo** (`componentes/ceu-vivo.tsx`): o céu da hora é a TELA INTEIRA,
  vivo (estrelas, estrela cadente, nuvens, o sol respirando). Nas abas é UM
  céu só, em `(abas)/_layout.tsx`, atrás das três; cada aba fica transparente
  e o lê por `useCeuDasAbas`. A entrada tem o dela. Não volte a cortá-lo com
  uma folha branca nem com um fundo cor-de-rosa: os blocos são painéis de vidro
  soltos sobre ele (`componentes/painel.tsx`).
- **A bolha** (`BolhaViva`, em `movimento.tsx`): a arte de fundo transparente,
  animada por código. NADA a acompanha — sem vídeo, sem disco, sem brilho atrás
  ("vamos tirar esse fundo rosa", o dono). ⚠️ **Nitidez (refeito em
  24/11/2026, medido no simulador)**: o iOS reduz imagem na placa de vídeo com
  o filtro TRILINEAR, que borra. A Bolha do CÉU vem no tamanho exato
  (`BOLHA_DO_CEU`, 212/424/636 px, `assets/bolha/ceu/`) com
  `allowDownscaling={false}`; TODAS as outras deixam o `expo-image` reduzir (o
  padrão) — a correção de 23/11 (a arte de 960 inteira em todas) deixava as
  pequenas mais borradas, comparadas ampliadas. ⚠️ **E a Bolha do céu NUNCA
  muda de tamanho nem gira em 3D** (25/11/2026, o dono: "ela ainda está
  aproximando [...] ela desfoca"): saíram o zoom ao puxar a tela, o encolher
  ao rolar, a chegada em escala e o giro com o celular (`ceu-do-bebe.tsx`), e
  o `Flutuar` só sobe e desce. Ela só desliza. A apaixonada e
  a estudiosa vinham cortadas no alto: foram refeitas das ORIGINAIS do Drive
  (pasta "Imagens Obstétrica") por `mobile/scripts/bolha-do-drive.mjs`, que
  não corta enfeite solto, e moram em `mobile/assets/bolha/`. Arte nova da
  Bolha sai das originais por esse script, nunca retocada à mão; o mapa é um
  só, `componentes/artes.ts` (`artes-da-bolha.test.ts`).
- **A conversa da Bolha é o vidro do funil** (`PainelDaBolha`, em
  `componentes/bolha/conversa.tsx`, 23/11/2026, o dono: "esse fundo branco
  ficou ruim no chat"): ameixa-noite translúcido (`veu.vidroDaConversa`), a
  fala em branco num balão de vidro discreto, as respostas em pílulas de
  contorno e só o convite principal em framboesa. Nada de bloco branco.
- ⚠️ **TODA FOLHA DE BAIXO É ESSE VIDRO, ESCURO** (25/11/2026, o dono: a folha
  do foguinho "com o fundo ainda branco, em vez daquele fundo liquid glass"):
  a `Folha` (`componentes/jornada/pecas.tsx`) é o Liquid Glass escuro do
  sistema com a ameixa por cima (`FundoDeVidroEscuro`, a única exceção ao
  esquema claro, em `vidro.tsx`), e o texto é branco. Dentro dela o `T`, o
  `Botao` e a `Sobrelinha` já escrevem claro (`TintaClara`, em `base.tsx`); o
  `Cartao` volta ao escuro dentro dele; texto à mão usa `folha.*` do tema. O
  veredito da aula é o mesmo vidro (o bloco verde saiu), e o balão da Bolha
  na trilha ("Vamos começar?") é o vidro da conversa, não mais framboesa.
- **A aula abre no roxo da aula** (`abertura-da-aula.tsx`, 25/11/2026, o
  dono: "abre uma tela verde muito feia [...] a do aprendizado, ela é roxa"):
  o violeta do jogo, e não mais a cor da semana (a 24 é verde-água).
- ⚠️ **A AULA SE LÊ EM CARTÕES, NO CÉU DO APP (pedido do dono, 17/12/2026)**:
  "mais claras [...] mais interativo [...] mais imersivo, um pouco mais
  tecnológico". A lição são cartões que se passam (`lib/jornada/
licao-em-cartoes.ts`: capa, texto, "Você sabia?"), com a primeira frase em
  negrito e o objeto do assunto do dia (`assuntoDaAula`, pelo `D % 7`); o "Você
  sabia?" é uma bolha de sabão que se estoura; "verdadeiro ou falso" é um cartão
  que se arrasta para o lado. As peças: `componentes/aula/` (`casca`, `licao`,
  `pergunta`). Nenhuma palavra da lição se perde ao cortar em cartões
  (`licao-em-cartoes.test.ts`, nos 294 dias). ⚠️ Só o DEDO muda a página pela
  rolagem; a que o botão pediu é conferida 600 ms depois (um toque no caminho
  para a rolagem do iPhone). Tudo o que se arrasta tem também o botão.
- ⚠️ **AS FIGURAS DOS EXERCÍCIOS SÃO DO DESENHO DA CASA (17/12/2026)**: "deixar
  eles mais com a própria cara dos itens da nossa decoração da casa". O mapa é
  um só, `componentes/figuras-dos-exercicios.ts`; nenhuma tela volta às artes de
  `src/assets/grades`, `sons` ou `bebe` (`figuras-dos-exercicios.test.ts`).
- ⚠️ **A área segura de uma atividade é `AreaSegura`** (`atividade.tsx`), pela
  medida do aparelho: o `SafeAreaView` nativo se media no meio da animação e
  ficava em zero nas telas de noite (o X em cima do relógio, 17/12/2026).
  O que ROLA usa `RolagemDaAtividade` (vai até o vidro; uma `ScrollView` crua é serrada
  numa linha reta acima do traço), e a luz maior que o alto da tela do fim mora em
  `FimDaAtividade` (23/12/2026). A web não mostra: lá a área segura é zero.
- **O nome do bebê depois de uma preposição** sai de `comPreposicao` (`lib/nome-do-bebe.ts`):
  "de Helena", ou "do bebê" para quem não deu nome.
- **A splash do iPhone é o céu da noite da trilha com a Bolha de capelo**
  (25/11/2026, o dono: "esse fundo azul ficou muito feio"): `abertura-ios.png`
  em tela cheia (`ios` do `expo-splash-screen` no `app.json`), feita por
  `gerar-marca.mjs` da arte `anoitecer.webp` e do recorte da Bolha. A porta
  (`app/index.tsx`) mostra a mesma imagem, para a troca não piscar.
- **Respirar é a flor de bolhas na noite** (`componentes/jornada/
flor-de-bolhas.tsx`, 23/11/2026, o dono: "uma arte mais 3D, com movimentos,
  assim como a Apple faz", "deixar tremendo enquanto respira"): seis bolhas de
  sabão que abrem em flor ao inspirar e se recolhem na Bolha ao soltar, no
  mesmo valor da respiração; o celular vibra no ritmo (`toquesDaFase`, em
  `lib/jornada/respiracao.ts`), com "Vibrar no ritmo" no menu.
- ⚠️ **A MULHER DO MEXER E DO "PARA VOCÊS DOIS" É NAS CORES DO APP, E SE MOVE
  COMO UM CORPO (pedido do dono, 23/12/2026)**: "não estou gostando dessa cor
  verde da camisa", "movimentos cada vez mais fiéis ao corpo humano". A cor sai
  de `scripts/preparar-poses.mjs` (`poses-receita.json`, `tingir-poses.js`), e o
  movimento, das juntas medidas em cada pose (`juntas-das-poses.mjs`,
  `mover-poses.mjs`, `articular-pose.js`; fontes em `mobile/arte/poses/`). Nunca
  um arquivo de `assets/poses` retocado à mão. O membro
  gira na junta, e o corpo não estica (`poses-do-mexer.test.ts`).
- **As atividades ficam sobre o céu do app** (`horizonteDaAtividade`,
  `palcoDoMexer`; a luz é `assets/luz.webp`, por `scripts/gerar-luz.mjs`), e as
  conquistas têm figura do app, nunca emoji
  (`componentes/figuras-das-conquistas.ts`).
- **O cartão da semana segue o céu da hora** (`cartao-da-semana.tsx`,
  23/11/2026): o mesmo céu que ela vê no app, e não mais o pôr do sol fixo.
- **O quartinho do bebê** (`app/(abas)/quartinho.tsx`, regras em
  `lib/quartinho/quarto.ts`, 23/11/2026, primeira versão): desde 09/12/2026
  é a aba **Casa**, à direita (antes abria ao tocar na Bolha do céu, que
  agora só dá um pulinho). Como aba, não tem voltar, e a bandeja e a folha de
  compra sobem acima da barra de vidro (`useFolgaDaBarra`). O quarto vazio e cada item são arte do Higgsfield
  (`assets/quartinho/`), cada item num lugar FIXO; a posse dos itens da
  lojinha é a da lojinha (sem moeda nova). O que flutua é vidro LILÁS em
  degradê (`VidroLilas`), nunca bloco branco; cada item tem sombra (`APOIO`);
  e a LUZ é o centro: de noite o quarto é uma pintura (`quarto-noite.webp`),
  os itens escurecem pela própria forma (`tintColor`) — nunca `filter:
brightness`, que no iOS pinta névoa cinza. Modo Cuidado não abre.
  ⚠️ **A LUZ ACESA ILUMINA OS ITENS EM VOLTA** (07/12/2026, o dono: "ela não
  ilumina os objetos em si, eles permanecem escuros"): `luzQueChega`
  (`quarto.ts`) soma o que chega em cada item das luzes acesas do cômodo
  (pela distância) e das do teto; o item clareia na própria forma, a arte na
  cor da luz por `soft-light` (`screen` lava os pastéis, medido). A luz que
  cai na parede e no chão (o clarão largo, as poças, o clarão do teto) vai
  POR BAIXO dos itens (`camada="pintura"`); por cima, era névoa que
  desbotava tudo. Por cima ficam só o brilho da lâmpada e o cone. ⚠️ **Item novo do quartinho traz a ficha de LUZ** (`luz`, um
  degrau da `REGUA_DA_LUZ`, ou `null`): "cada um deve ter seu brilho
  proporcional à realidade" (o dono). A receita do item novo está em
  `docs/proposta-quartinho-e-itens.md`, e `quarto.test.ts` cobra.
  O que falta está em `docs/proposta-quartinho-e-itens.md`.
- ⚠️ **O QUARTO DE FRENTE E A COZINHA À DIREITA (pedido do dono,
  25/11/2026)**: "quando a pessoa arrastar pro lado direito ele deve ir para a
  cozinha [...] dar mais profundidade e estar centralizado". Os cômodos são
  páginas lado a lado (`COMODOS`: o quarto, a cozinha), as duas pinturas da
  MESMA câmera de frente (a parede do fundo no centro, as paredes do lado, o
  teto e o chão), e a pintura COBRE a tela (`Math.max(L, alturaDaCena /
PROPORCAO)`: num iPhone comprido sobram ~8% de cada lado), para a parede do
  fundo ficar no meio, entre o alto e a bandeja. Desde que é aba (09/12/2026),
  `alturaDaCena` é a tela menos o que a barra come acima do traço do iPhone:
  a composição em volta da bandeja é a mesma de antes, e embaixo da barra
  fica a cor do chão. Por isso todo item mora entre `x` 0,085 e
  0,915 e com a base até 0,70 (`quarto.test.ts`). Cada item tem `comodo`; o
  guardado e a posse são um só. O seletor "Quarto · Cozinha" (que os mockups
  não têm) é o que mostra que a cozinha existe. A luz de cada cômodo mora em
  `LUZ` (na tela), e o que se mexe só anda no cômodo da tela (`viva`). Os
  lugares se compõem numa prévia com a bandeja por cima, nunca de cabeça (a
  receita está na proposta).
- ⚠️ **O QUARTINHO É A LOJA, E A TRILHA NÃO SE ENFEITA (decisão do dono,
  24/11/2026)**: "a trilha customizada não vai mais existir [...] o fundo
  será baseado no clima do dia [...] os itens de fato comprados têm que ser
  ali na aba do quartinho". A trilha sobe pelo céu da hora, sem enfeites,
  Arrumar, cenário, ar nem pele das bolinhas; as sementinhas do placar levam
  ao quartinho; as Recompensas ficaram com as conquistas, o "Ganhe mais" e a
  porta do quartinho (o "Meu Cantinho" saiu). Ela compra ali mesmo, no
  quarto (a folha de compra), pela MESMA regra da vitrine (`vendaNoQuarto`:
  o Premium só pela loja por fase). **Cada item do catálogo tem UM destino**
  em `lib/quartinho/migracao.ts` (no quartinho — o quarto ou a cozinha —, no
  ar, vem quando tiver arte, ou fora do jogo), e `migracao.test.ts` cobra que nenhum fique
  sem. O "No ar" (pétalas, bolhinhas) é desenhado por código. Não há
  "Salvar": o quarto se guarda sozinho, com folga (600 ms).
- ⚠️ **OS RAROS (22/12/2026)**: 11 itens de 900 a 3.000 🌱 (`RAROS`, em
  `lib/quartinho/raros.ts`: épico e lendário), na aba "Raros" de cada cômodo. A
  regra: raro FAZ alguma coisa ao toque (`componentes/quartinho/raros.tsx`), e a
  folha de compra diz o quê e deixa ver no quarto antes. Só se vendem com a linha
  `raro-<id>` no banco (`APLICAR_LOJA_POR_FASE.sql`, gerado de
  `loja-por-fase-sql.ts`); sem ela, a aba nem aparece. A floresta é a parede
  (`mural`). A **meta** (`Quartinho.meta`) mora no saldo da Casa e no fim do
  exercício, sem prazo nem cobrança, nunca no Modo Cuidado. Sem caixa surpresa,
  contador ou validade. Pacote por dinheiro só depois de medir o uso
  (`docs/proposta-venda-de-sementinhas.md`). `raros.test.ts` cobra.
- ⚠️ **OS PACOTES DE SEMENTINHAS SE VENDEM DESDE A 1.0.6 (decisão do dono,
  24/12/2026)**: "deve estar muito claro onde você deve comprar as sementinhas". A
  chave é `SEMENTINHAS_A_VENDA` (`mobile/src/config.ts`). O "+" é um só
  (`componentes/sementinhas/mais.tsx`), ao lado do saldo na Casa, na Trilha e nas
  Recompensas, e some sozinho no Modo Cuidado: tela nova que mostre o saldo usa o
  mesmo. O ITEM é o herói, e não a moeda; nasce escolhido o MENOR pacote que o
  completa; preço, "+49%" e "Melhor preço" se contam do StoreKit. Nunca contador, "só
  hoje", "mais vendido", preço riscado ou sorteio, nem no Modo Cuidado, no fim de um
  exercício ou em aviso. Quem credita é a função do Supabase
  (`mobile/supabase/functions/sementinhas`), nunca o app: a compra só termina
  DEPOIS do crédito (`entrega.test.ts`, `loja-da-apple.test.ts`).
- ⚠️ **AS COISAS DO QUARTINHO SE TOCAM (pedido do dono, 25/11/2026)**: "onde
  tem luzes [...] quando a gente clicar em cima deles, eles têm que acender
  [...] geladeira [...] abre a geladeira [...] forno [...] cortina, fecha e
  abre". Sem arte nova: as medidas estão em `lib/quartinho/coisas.ts` (frações
  da pintura) e o movimento em `componentes/quartinho/coisas.tsx` — a luz do
  teto acende (o ponto, o cone em camadas e a poça); a porta é o pedaço da
  PRÓPRIA pintura girando na dobradiça (`transformOrigin`), com o miolo
  desenhado; a cortina é o tecido pintado esticado sobre a janela, e a luz da
  janela pintada no chão some sob um remendo do próprio chão (ou da cor dele,
  medida). A porta e a cortina vão por baixo dos itens, a luz por cima. O
  estado é do aparelho (`dc-quartinho-coisas:<uid>`): brincadeira, não posse.
  Coisa nova entra medida na pintura e composta numa foto do simulador
  (`&coisas=cozinha:geladeira,...` na bancada); `coisas.test.ts` cobra.
  ⚠️ De dia a pintura tem as luzes do teto ACESAS: apagadas, a tela desenha
  por cima a lente desligada na cor do teto (o dono, 26/11: "parecem estar
  acesas já antes de ligar"). No quarto, cada toque acende o par do lado (o
  ponto do fundo e o da frente, que fica sob o alto da tela).
  ⚠️ **A LUZ DO TETO SE TROCA (17/12/2026)**: a aba "Teto" de cada cômodo tem
  luminárias (`teto-*`, uma por vez), e com uma posta as embutidas da pintura
  somem sob `teto-liso-*.webp` (`scripts/preparar-teto.mjs`: rode de novo se uma
  pintura mudar) e deixam de se tocar. ⚠️ A porta da geladeira e a do forno
  giram numa camada só delas: sem isso, o giro em 3D fazia os itens em volta
  piscarem (o dono, 17/12).
- ⚠️ **O BANHO DO BEBÊ E OS MODELOS (27/11/2026, arte do Higgsfield)**: o
  dono aprovou o piloto ("a qualidade está aprovada") e pediu "pelo menos uns
  2 itens de cada elemento" e o banho em que "a pessoa vai poder mudar o
  chão, a cor da parede [...] a janela". A receita da arte de qualidade:
  cada item gerado SOZINHO, em 2K, com o cômodo e um item atual de
  referência (`gpt_image_2_6`, fundo transparente), e preparado por
  `scripts/preparar-item.mjs` (recorta, reduz, imprime a `proporcao`); o que
  acende tem a arte acesa feita EDITANDO a apagada (`<id>-aceso.webp`, mesma
  caixa) e `acende: true`. Itens com a mesma `vaga` são MODELOS do mesmo
  lugar (o berço e o moisés, o ursinho e o elefante, as banheiras, os
  tapetes de banho): pôr um tira o outro. O banho (`comodo: "banho"`, entre o
  quarto e a cozinha) troca de parede e de janela por PINTURAS inteiras
  (`banho-<parede>-<janela>-<dia|noite>.webp`; a janela em arco é menor que a
  de varão) e de chão por uma CAMADA recortada (`banho-chao-b-*`), todas de
  `scripts/preparar-banho.mjs`; a escolha é de graça, na aba "Cômodo", e
  mora em `acabamentos` no quarto guardado. A cozinha ficou como terceiro
  cômodo até o dono decidir (sete itens da lojinha moram nela).
  Os itens da lojinha que esperam arte entram em LOTES pela mesma receita
  (o primeiro, de 04/12/2026: cerejeira, pufe, lampião, velinhas e mais seis);
  ⚠️ item de troféu (`TROFEUS_PARA`, a borboleta) não entra enquanto o quarto
  não mostrar "faltam N troféus": ela veria "comprar" e o servidor recusaria
  (`trofeus.test.ts` cobra). O segundo lote (15/12/2026): dez presentes e
  dois da lojinha (o gatinho e a raposinha). O terceiro (15/12/2026, o dono:
  "pode programar para fazer todos esses"): 32 itens, 25 deles da lojinha, e
  nove artes antigas refeitas. Da lojinha só esperam a borboleta (troféu) e a
  lanterna. Cada geração em 2K custa 2 créditos. ⚠️ Arte de item em 1024 px (`LADO_MAXIMO`): ela amplia até 2,5
  vezes, e em 640 amaciava. ⚠️ Antes de pôr `lojinha` num item, confira que ele
  está na loja por fase: um "especial" diria "Em breve" para sempre.
- ⚠️ **OS ITENS SE COLAM (pedido do dono, 15/12/2026; antes só se moviam)**:
  "poder fazer como eu estava fazendo na hora de colar [...] mudava a
  profundidade dele, o tamanho dele [...] colocar atrás". Um toque ESCOLHE o
  item: moldura tracejada (X tira, ⤢ aumenta, ↻ gira) e, no lugar da bandeja,
  o painel dele (Menor, Maior, Girar, Virar, Atrás, Frente, Desfazer, voltar
  ao original, Tirar, Pronto); o dedo o arrasta na hora, dois dedos em
  qualquer lugar mudam o tamanho e giram, tocar no vazio termina. Sem
  escolher, segurar 280 ms levanta; arrastar sem segurar troca de cômodo; nas
  luzes o toque acende e o SEGURAR escolhe.
  O item vai aonde ela quiser, inteiro dentro da tela (`limitarLugar`,
  `FRENTE_LIVRE`): parede, chão, em cima de outro. Saiu o confinamento de
  27/11. No chão ainda cresce vindo para a frente (`escalaNaProfundidade`).
  Só a fita de LED não sai; os pendentes andam de lado. O que está em cima de
  um móvel (`emCimaDe`) vai junto com ele, cresce, gira e vira, até ela o
  tirar dali. `lugares` guarda o lugar e `ajustes` o resto (`escala` 0,4 a
  2,5, `giro`, `espelho`, `ordem`); sem `ordem`, vale a profundidade.
  ⚠️ O arrasto e o soltar passam pela MESMA conta (`gestoNoItem`). As regras:
  `quarto.ts`; os dedos: `gesto.ts` e `componentes/quartinho/gesto-do-item.ts`;
  a moldura e o painel: `componentes/quartinho/arrumar.tsx`. Na bancada:
  `&escolhido=`, `&ajustes=id:escala:giro:1` e `&atras=id`. O leitor de tela
  move pelas ações e arruma pelo painel.
  ⚠️ **A trava das páginas vem ANTES de o item levantar** (07/12/2026, o
  dono: "tem vezes que eu movo para a esquerda e passa para a tela
  esquerda"): no iPhone a rolagem não respeita o toque do JavaScript de um
  item DENTRO dela (lido no `RCTScrollViewComponentView.mm`); travar só ao
  levantar, por um estado da tela inteira, deixava a página virar. A trava
  vem aos 120 ms, num estado só da rolagem (`PaginasDosComodos`), o item só
  levanta com ela posta, e quem arrasta de lado antes disso anda as páginas
  à mão (`lib/quartinho/gesto.ts`, `gesto.test.ts`).
  ⚠️ **O que ela vê no arrasto é onde ele fica** (02/12/2026, o dono: "eles
  fogem um pouco da imagem"): cada passo do dedo passa por `limitarLugar`
  (nunca só ao soltar), com a escala da profundidade; nada passa da linha do
  painel (ou dos botões da bandeja: `frente`, medida na tela); e o que é desenhado em cima de um móvel (o projetor)
  segue o lugar dele (`item.lugar`), nunca uma fração escrita à mão.
  ⚠️ O chuveiro saiu do banho (o dono: "um chuveiro ali no chão, sem nenhum
  sentido"), e os itens do banho foram espalhados ao fundo.
- ⚠️ **AS MISSÕES NÃO PARAM, E O PRÊMIO FICA À VISTA (15/12/2026)**: são 23
  (`MISSOES`), uma por dia, e cada uma dá um item do mesmo cômodo
  (`missao: "<id>"` no item). `missaoDoDia` recebe a vitrine: primeiro a que
  ela cumpre com o que já tem, depois a que pede uma compra, e nunca uma que
  depende do que ainda não abriu (antes, quem estava na 12ª semana parava na
  quinta, esperando o berço da 28ª). Item que a lojinha nunca vendeu no app
  entra como prêmio, e não como presente solto. `quarto.test.ts` simula a fila
  inteira sem comprar nada.
- **O quartinho se compartilha (15/12/2026)**: o botão no alto abre o cartão
  9:16 (`componentes/quartinho/cartao-do-quartinho.tsx`) com o cômodo de
  verdade, do jeito que está: `ComodoPintado` e `Cena` são os mesmos da tela,
  nunca um desenho à parte. Só o título, as semanas e a assinatura do app.
- ⚠️ **UMA COISA POR TELA (pedido do dono, 16/12/2026)**: "tiraria era essa
  métrica embaixo [...] faça as melhorias para aumentarmos a nota do design". No
  Bebê, a conversa da Bolha e logo o cuidado de hoje: sem régua, sem anel de
  porcentagem, sem linha de amigas. Na Trilha, só o placar em cima do caminho (o
  humor se pergunta na aba do Bebê), e a bolinha que falta diz o que vem
  (`simboloDoDia`). Na Casa, o quarto: a bandeja nasce fechada, "Decorar" a abre
  e "Pronto" a fecha; agir é framboesa, como no app inteiro. Não devolva esses
  blocos para preencher espaço (`uma-coisa-por-tela.test.ts`, `quarto.test.ts`).
  Na segunda rodada do mesmo dia: o botão de HOJE na trilha é framboesa, e a cor
  da semana é só do que ela FEZ (o dia perdido é névoa, `tomPerdido`); o balão
  diz o assunto da aula; a abertura da Bolha é curta (`FALA_CURTA`), com as
  carinhas numa fileira, e o painel dela é violeta de dia e ameixa de noite; a
  Casa tem o alto das outras abas, e num cômodo vazio a Bolha sugere um item que
  JÁ É dela (`itemSugerido`, nunca uma compra).
- ⚠️ **AS FIGURAS SÃO ARTE DO APP, NUNCA EMOJI DO SISTEMA (16/12/2026, terceira
  rodada; o dono: "pode gastar os créditos que forem necessários")**: o humor é a
  própria Bolha (`CARINHA`), a fruta de cada semana e a ficha de cada fase moram
  em `componentes/figuras.ts`, e a arte sai das folhas do Higgsfield por
  `scripts/preparar-figuras.mjs` (nunca um arquivo à mão). `figuras.test.ts`
  cobra uma figura para cada semana, fase, humor, cena e cômodo.
  - **A Bolha pelo caminho** (`CENA_DA_TRILHA`, `cenaDaSemana`, `lugarDaCena`):
    uma cena por semana, do lado vazio da trilha. É PAISAGEM do app, igual para
    todas, sem toque, sem compra e sem Arrumar: não é a volta dos enfeites que
    saíram em 24/11. Nunca cobre bolinha, barra nem balão (`caminho.test.ts`
    mede todos os dias em cinco larguras).
  - **A Bolha mora na Casa** (`BolhaDaCasa`, `BOLHA_DA_CASA`): no chão de cada
    cômodo, com a roupa dele, dormindo à noite até ser tocada. Cede o lado ao
    item que a mãe pôs ali e some se os dois lados estão tomados
    (`ladoDaBolha`); decorando, sai da frente, e a fala volta para o alto.
    ⚠️ **Ela fala e SAI (pedido do dono, 17/12/2026)**: "depois de uns 5 segundos
    ali sair [...] sempre quando ele voltasse com uma frase nova [...] pelo menos
    umas 30 frases em cada um". `useVozDaBolha` (`voz-da-bolha.ts`) e o poço
    (`lib/quartinho/falas-da-casa.ts`: 36 de sempre por cômodo, mais as da hora,
    da semana e dos itens; frase nova no FIM). Ficam duas bolhinhas no lugar dela,
    que a chamam; cada toque, uma frase que a mãe ainda não ouviu (só os ids, no
    aparelho: `dc-quartinho-falas:<uid>`). Sozinha, volta no máximo quatro vezes.
  - O céu do app é do app (`assets/ceu/`, por `scripts/mudar-a-lua.mjs`: a lua
    saiu de trás do número), e a Bolha do céu não tem mais sombra no chão.
  - ⚠️ **Quarta rodada (16/12/2026, o dono: "chegar no nível 10 em todos esses
    pontos")**. O balão sai da Bolha do CÉU (`bico`, `bolha/palco.ts`), que veste
    a pose da fala: nada de segunda Bolha nem caixa dentro de caixa, e "O cuidado
    de hoje" aparece já na abertura. "Triste" existe na gestação também, e nesse
    dia a Bolha só fica junto (pose `carinho`), sem saudação, piada nem festa, com
    o CVV no mesmo vidro (`Apoio`). Na Trilha, o cartão depois de hoje abre
    INTEIRO ou escondido (`ajusteDoProximoCartao`), o balão é de cor cheia, e os
    desafios do pós têm figura (`figuraDoDesafio`), nunca o emoji. Na Casa,
    dormindo ela não fala até ser tocada; um botão só no alto (o compartilhar
    mora no cartão da missão); e nenhum cômodo abre vazio (`BOAS_VINDAS`, uma vez,
    só onde ela nunca mexeu). Pose gerada passa por `scripts/pose-da-bolha.mjs`.
- **As LUZES da bandeja (26/11/2026, sem crédito)**: a aba "Luzes" de cada
  cômodo tem três itens DESENHADOS POR CÓDIGO (`desenhado: true`; o quarto:
  varal de luzinhas, neon de lua, projetor de estrelas; a cozinha:
  pisca-pisca na janela, fita de LED na bancada, pendentes de vidro), em
  `componentes/quartinho/luzes.tsx`. A arte da bandeja é só a miniatura
  (`scripts/gerar-luzes.mjs`). Postas, nascem acesas, e um toque apaga
  (`apagada:<id>` no mesmo estado das coisas). São presentes da Bolha: a
  lojinha mora no servidor do site, que não muda. O projetor fica na cômoda
  (`PRECISA_DE`, como o móbile no berço).
- ⚠️ **O que travava o app (medido em 24/11/2026) e não volta**: laço eterno
  (todo enfeite descansa: `lacoQueDescansa`, `rajada`); `shadowColor`/
  `shadowRadius` numa vista sem fundo (o iOS recalcula a forma pelos pixels a
  cada quadro: use uma cópia tingida da arte); mais de duas camadas num
  `boxShadow` (cada camada é uma passada fora da tela); o céu da tela inteira
  andando com a inclinação (só o número e a Bolha andam); imagem grande
  reduzida no fio principal (arte do tamanho da tela, `allowDownscaling={false}`);
  e tudo de uma vez na entrada de uma tela pesada (o quarto acende as luzes
  depois da transição, `useDepoisDaEntrada`).
- **Profundidade** (`componentes/jornada/ceu-do-bebe.tsx`): o número da semana
  atrás do bebê, em camadas que andam com o celular (`useParalaxe`) e com a
  rolagem; a régua do tempo (arrastar para ver o bebê crescer, com os dados de
  `bebeDaSemana`), desde 16/12/2026 só no "Semana a semana" (`/bebe`); e o
  toque no bebê. Movimento só no fio nativo, e nada com "reduzir movimento".
- **Para VER no simulador**: build Debug + `EXPO_PUBLIC_BANCADA=1
EXPO_PUBLIC_BANCADA_PARAMS="hora=8" npx expo start --clear` (a receita está
  no diário). ⚠️ O que a web aprova o iPhone pode
  reprovar: o degradê corta o filho que passa da borda, e a `FlatList` refaz a
  rolagem inicial depois da sua.

`vidro-e-luz.test.ts` cobra tudo isso. Ver o diário, "16/11 — o vidro e a
luz", "16/11 (noite) — Amanhecer" e os dois "16/11 (madrugada)".

## ⚠️ O QUE A REVISÃO DA APPLE COBRA (pedido do dono, 02/12/2026)

"Precisamos lançar esse aplicativo de uma maneira mais rápida possível." O
que o build 64 fechou, e não se desfaz:

- **Fontes do conteúdo** (1.4.1): a tela `/fontes` (`lib/fontes.ts`), com a
  linha "Fontes do conteúdo" no Perfil e no aviso curto (a aula, o bebê, a
  aba). O texto diz "para ler mais", nunca que o conteúdo SAIU dessas fontes.
- **Denunciar e bloquear nas Amigas** (1.2): o "•••" do perfil de uma amiga.
  Denunciar abre o e-mail do suporte (`linkDaDenuncia`); bloquear guarda a
  lista no aparelho (`dc-amigas-bloqueadas:<uid>`, `lib/jornada/bloqueio.ts`)
  e sai da amizade, e os pedidos e o selo deixam de contá-la.
- **Os links dos e-mails** (confirmar a conta, trocar a senha) levam às
  páginas do app no GitHub Pages (`confirmado.html`, `nova-senha.html`, de
  `lib/juridico/paginas-da-conta.ts`), nunca ao site. ⚠️ Só funcionam com as
  duas URLs na lista de Redirect URLs do Supabase (o dono põe); fora dela o
  Supabase manda ao Site URL, que é o site. O `cp` de
  `.github/workflows/paginas-juridicas.yml` as publica (`juridico.test.ts`
  cobra). ⚠️ O token desta máquina não tem a permissão `workflow`: mudança em
  `.github/workflows/` vai pelo site do GitHub, no navegador do app, com o
  dono logado (foi assim em 03/12/2026), e o workflow, que só roda sozinho
  quando `docs/juridico` muda, se dispara pelo "Run workflow".
- **Os textos de permissão e o aviso médico** dizem "app de bem-estar", e o
  Cantinho virou o quartinho nos Termos, na Privacidade e na loja
  (`VERSAO_DOS_TERMOS` 2026-12-02).
- **As capturas da loja** (`mobile/loja/capturas-6.9`, fora do git) são oito,
  refeitas em 09/12 com a barra Bebê · Trilha · Casa. A receita está no
  diário, "02/12"; a bancada do quartinho leva `&itens=` com a lojinha dos
  itens postos, ou o item no quarto diz "Em breve".

## ⚠️ O APP NÃO É CONSELHO MÉDICO (decisão do dono, 21/10/2026)

Nas palavras dele: "Essa questão de conselhos médicos etc queria tirar a ideia,
seria mais usar como uma rede social e questão da gamificação. Alguns dados de
guardar da saúde para o SOS e o acompanhamento do Bebê."

- O app não diz o que ela deve fazer clinicamente: sem triagem, sem interpretar
  número (pressão, glicemia, chutes, contrações), sem exame, remédio,
  suplemento ou dieta como orientação.
- Sinal de alerta mora num lugar só: o SOS.
- Dado de saúde só o que o SOS e o acompanhamento do bebê usam: o cartão do SOS
  (contato, tipo sanguíneo, alergias, medicações, médico de contato), a datação
  da gestação, o nascimento e os movimentos do bebê.
- A auditoria do que foge disso e o plano estão no diário
  (`docs/diario/2026-out.md`, "21/10 — auditoria").
- **As aulas do dia no app são do app**, não do site: os 294 dias da gestação
  (D 7–300) moram em `mobile/src/lib/jornada/aulas-do-app.t1/t2/t3.json`, com o
  número de perguntas do site em cada dia (o servidor paga por acerto até ele).
  A catraca (`aulas-do-app.test.ts`) cobra o formato, nenhuma palavra de
  conduta, nenhum "ele/ela/dele/dela" para o bebê, nenhuma pergunta repetida em
  14 dias e que o tamanho da opção não entregue a resposta. As regras de
  conteúdo (o depois do nascimento só de leve, o que ela sente das mexidinhas
  fora das aulas, nenhuma "novidade" que começou antes) estão no diário,
  "25/10 — build 33".
- **O pós-parto também é do app**: os 84 desafios (D 7–90) e os 12 textos de
  "O que esperar com o bebê" moram em
  `mobile/src/lib/jornada/pos-parto.do-app.json`. O texto da semana é um fato
  gentil do mundo do bebê, nunca um marco com prazo (no pós-parto ela VÊ o
  bebê, e prazo vira régua); a primeira frase é o aviso da semana nova. A
  gestação não tem desafio.
- **Frase do site que o app mostra e foge destas regras é trocada no app,
  pelo texto do site**, com catraca que cobra que o site ainda diz a frase
  trocada: `bebe-da-semana.ts`, `frase-do-dia.ts`, `recado-da-bolha.ts` e, nas
  atividades, `jornada/gratidao.ts`, `cartas.ts`, `meditacao.ts`, `mexer.ts`,
  `sons.ts`, `conquistas.ts`. Nenhuma tela lê o texto do site direto
  (`sem-conselho-medico.test.ts`). ⚠️ Fala com **voz gravada** (meditação,
  Mexer, "Para vocês dois", histórias) não muda de texto: a voz diria a frase
  antiga. Ou ela sai do plano, ou perde a voz até a regravação — ver o diário,
  "26/10 — build 34". **Para mudar o texto de uma fala com voz, regrave**: a
  de 27/10 trocou 40 (`docs/regravacao/`: o roteiro e a receita). Higgsfield,
  `text2speech_v2`, motor ElevenLabs, voz Isabella
  (`80924413-1ea8-4e64-9719-e00b86796f05`); o arquivo vai para
  `mobile/assets/vozes/regravadas/<id>.mp3` (nunca em `src/assets/audio`) e
  `bun mobile/scripts/gerar-mapa-das-regravadas.ts` liga texto e voz juntos.
- **A rede no centro (fase 3, builds 37–41) — desligada em 11/11 pela
  `COMUNIDADE_NO_APP`; vale para quando voltar:** a barra é Hoje · Comunidade ·
  SOS · Amigas · Bebê (`barra.test.ts`); um perfil só, em `/perfil`, e o nome
  dela se grava só em `/perfil/editar`, pelas regras da Comunidade
  (`perfil-unico.test.ts`); "fase parecida" nasce desligada, como o
  `fase-parecida.ts` do site exige. ⚠️ **O app NÃO registra token de push, de
  propósito**: o servidor manda os avisos sociais por APNs, mas pelo mesmo
  canal sai o aviso semanal da Vercel (`/api/push-weekly-tick`) com o texto do
  bebê do SITE, inclusive o clínico. Ligar o push social é decisão do dono —
  ver o diário, "28/10 — fase 3, a rede social no centro: o plano".
- **Os Termos e a Privacidade são do app (fase 4, builds 42–44):** o texto
  mora em `mobile/src/lib/juridico/`, sai das telas `/termos` e `/privacidade`,
  e o aceite é por versão (`VERSAO_DOS_TERMOS`). Mudou o que o app coleta (uma
  tabela, uma permissão, um SDK, um canal do SOS)? A Privacidade muda junto, e
  a versão também. As cópias de `docs/juridico/` saem de
  `bun mobile/scripts/gerar-juridico.ts`, e o workflow `paginas-juridicas.yml`
  as publica no GitHub Pages (`clovisbacha.github.io/doutorclovis/`: suporte,
  `privacidade.html`, `termos.html`). ⚠️ Essas URLs vão para o App Store
  Connect: não renomeie os arquivos nem o repositório, e nunca publique a pasta
  `docs` inteira (o diário mora lá).

## Stack

- **React 19** + **TanStack Start / Router** (SSR, file-based routing)
- **Tailwind CSS 4** + **shadcn/ui** (componentes em `src/components/ui`)
- **Supabase** (auth + banco Postgres)
- **AI SDK** (`ai`) para o chatbot
- **Vite 7** com `@lovable.dev/vite-tanstack-config` (preset de build)
- **Bun** como gerenciador de pacotes

## Comandos

```bash
bun install            # instalar dependências
bun run dev            # servidor de dev (porta 8080)
bun run build          # build de produção
bun run preview        # preview do build
bun run lint           # eslint
bun run format         # prettier --write
```

> **Ambiente sandbox (Claude Code na web):** o Vite tenta escutar em IPv6
> (`:::8080`), que não é suportado aqui. Rode com `bun run dev --host
127.0.0.1 --port 8080`.

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha os segredos:

```bash
cp .env.example .env
```

- `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` (+ versões `VITE_`): públicas,
  já preenchidas no `.env.example` (vão para o bundle do navegador).
- `SUPABASE_SERVICE_ROLE_KEY`: **secreto**, usado server-side.
- `GOOGLE_GENERATIVE_AI_API_KEY`: **secreto**, usado pelo chatbot e pela triagem
  de sintomas (ver abaixo).
- `CHAT_MODEL`: opcional, modelo do chatbot (padrão `gemini-2.5-flash`).
- `ADMIN_EMAILS`: e-mails (separados por vírgula) que acessam o **Painel do
  médico** (`/painel`) e recebem aviso de novos agendamentos.
- `RESEND_API_KEY` / `MAIL_FROM`: opcionais, envio de e-mail de confirmação de
  consulta via Resend. Sem a chave, o agendamento funciona, mas não envia e-mail.

O `.env` está no `.gitignore` — nunca commite chaves reais.

> **Banco em dia (ago/2026).** O dono aplicou todos os `APLICAR_*.sql`.
> Conferido por sondagem ao PostgREST: `doctor_slots`, `doctor_blocks`,
> `appointment_reminders` e `private_consultations` respondem 200, e
> `clinical_acks` responde 401 (existe, e a RLS barra o anon — o esperado).
>
> Os `APLICAR_*.sql` continuam idempotentes: rodar de novo é seguro, e é o que
> se faz depois de acrescentar uma migration.
>
> ⚠️ **O nome da tabela é `preconsulta_forms`**, não `pre_consultation_forms`.
> Escrever o segundo custou um pedido de pré-consulta que nunca era enviado, sem
> erro nem log — o chamador tratava a falha de leitura como "todas já
> responderam". `src/lib/tabelas-que-existem.test.ts` confere cada `.from()`
> contra o schema e contra os `APLICAR_*.sql`.

## Deploy (Vercel)

O build usa o preset **vercel** do Nitro e gera `.vercel/output` (Build Output
API), que a Vercel detecta automaticamente. Configurado em `vite.config.ts` e
`vercel.json` (`buildCommand: bun run build`).

Passo a passo (uma vez):

1. Acesse https://vercel.com e entre com o GitHub
2. **Add New → Project** e importe `clovisbacha/doutorclovis`
3. Em **Environment Variables**, adicione as chaves do `.env` (todas as
   `VITE_*` são necessárias no build; `GOOGLE_GENERATIVE_AI_API_KEY` e
   `SUPABASE_SERVICE_ROLE_KEY` no runtime)
4. **Deploy**

Depois disso, cada `git push` atualiza o site: a branch de produção vira a URL
principal e as outras branches ganham uma URL de **preview** automática.

> **Push só do app não monta o site (pedido do dono, 23/11/2026).** O
> `ignoreCommand` do `vercel.json` compara o commit com o último deploy
> (`VERCEL_GIT_PREVIOUS_SHA`) e pula o build quando só mudaram `mobile/`,
> `docs/` ou o `CLAUDE.md`: o site no ar fica intocado. Qualquer outro arquivo
> monta como antes, e na dúvida (commit que o clone não tem) também monta.

> ⚠️ **MEDIDO EM AGO/2026: `www.obstetrica.com.br` ESTÁ SERVINDO A BRANCH DE
> TRABALHO `claude/determined-edison-XSh9l`, e não a `main`.** Conferido contra
> a fonte primária, e não deduzido do painel: `/pub/<CODIGO>` é uma rota que
> existe SÓ nesta branch, e a produção responde 200 com o texto dela; e
> `origin/main` não contém os commits. A PR #117 está ABERTA e EM RASCUNHO.
>
> Isso muda três coisas para quem trabalhar aqui:
>
> 1. **Não existe preview.** Todo push desta branch vai ao ar para as pacientes
>    no minuto seguinte — não há degrau entre "empurrei" e "está em produção".
> 2. **O `APLICAR_*.sql` chega DEPOIS do código, sempre e para valer.** Não é
>    hipótese de sala de aula: é o estado normal desta produção. Os degraus de
>    recuo são a única coisa entre uma coluna que falta e um recurso antigo
>    apagado em silêncio.
> 3. **A régua de "posso empurrar isto?" fica mais dura**: o que estiver pela
>    metade fica pela metade NA MÃO DA PACIENTE, não numa URL de teste.
>
> ⚠️ **E A CI NÃO BARRA O DEPLOY — MEDIDO EM SET/2026.** São dois sistemas
> independentes: o GitHub Actions roda os testes, a Vercel constrói e publica, e
> nenhum dos dois consulta o outro. A linha do tempo do commit `b467f1a`:
>
> | 11:41:01 | o job `Testes` REPROVOU |
> | 11:41:54 | a Vercel publicou `www.obstetrica.com.br` — **o mesmo commit** |
>
> Cinquenta e três segundos. Ou seja: **`bun run verificar` verde é a ÚNICA
> coisa entre um defeito e a paciente** — a CI é um segundo par de olhos que
> chega TARDE, e a varredura de bancadas, que é a checagem mais valiosa que
> existe aqui, termina depois de o código já estar no ar.
>
> Isso muda a régua de "posso empurrar isto?" mais uma vez: não basta o portão
> local passar; o que estiver em dúvida não deve ser empurrado esperando que a
> CI pegue, porque quando ela pegar já é tarde.
>
> Quem quiser fechar isto: exigir os checks no GitHub e ligar a proteção de
> branch, ou apontar a Vercel para publicar só depois deles. É configuração do
> dono, nos dois painéis — não se resolve pelo repositório.

> Se a intenção era que a produção seguisse a `main`, quem conserta é o dono, no
> painel da Vercel (a branch de produção do projeto, ou o domínio apontado para
> esta branch). Não mexa nisso pelo repositório.
>
> ⚠️ **E ISSO DESTAPA UM BURACO DE VERIFICAÇÃO QUE JÁ EXISTIA:** a varredura de
> bancadas da CI abre o servidor de DESENVOLVIMENTO, nunca o build de produção.
> Enquanto havia preview isso era aceitável; sem preview, o build que a paciente
> recebe é o único que ninguém abre num navegador.
>
> O que dá para conferir daqui, e foi conferido (ago/2026): as seis rotas
> públicas respondem 200 e o HTML do SSR não traz a fronteira de erro ("Algo deu
> errado"). O que **NÃO** dá: hidratação no build de produção — o Chromium não
> atravessa o proxy do agente (`ERR_CONNECTION_RESET`), e o preset do Nitro é
> `vercel`, cuja saída o `vite preview` não serve. Um `useSyncExternalStore`
> devolvendo `[]` novo já deixou este app SEM ABRIR, e essa classe de defeito
> mora exatamente aí.
>
> Quem quiser fechar o buraco: um preset `node-server` paralelo, servido em
> 127.0.0.1 (que não passa pelo proxy), com a mesma varredura por cima. Não fiz
> porque mexe na configuração de build para uma capacidade que ninguém pediu —
> fica escrito para ser uma decisão, e não um esquecimento.

## Estrutura

```
src/
  routes/              # páginas (file-based routing do TanStack)
    index.tsx          # home
    sobre, agendamento, gestacao, batimentos, dpp, calculadora,
    hospitais, lives, mural, depoimentos, mitos, bastidores,
    primeira-consulta, tamanho-real, cards, modo-acompanhante...
    _authenticated/    # rotas que exigem login (minha-conta)
    api/chat.ts        # endpoint do chatbot (streaming)
    __root.tsx         # shell, head/SEO, error boundary, layout
  components/          # componentes do site
    ui/                # shadcn/ui
  integrations/supabase/  # client (browser), client.server, auth middleware
  lib/                 # utils, gestacao, appointments, ai-gateway, config
  server.ts            # wrapper de SSR com tratamento de erro
  start.ts             # middlewares (auth + erro)
supabase/migrations/   # schema do banco
```

## Banco de dados (Supabase)

Tabelas (ver `supabase/migrations/`):
`appointment_requests`, `patient_profiles`, `journal_entries`,
`kick_sessions`, `checklist_items`, `health_logs`, `doctor_questions`,
`companion_invites`.

## Chatbot (AI)

`src/routes/api/chat.ts` usa o **Google Gemini** via Vercel AI SDK
(`streamText` + `@ai-sdk/google`). Configuração em
`src/lib/ai-gateway.server.ts`. Requer `GOOGLE_GENERATIVE_AI_API_KEY`; o modelo
é definido por `CHAT_MODEL` (padrão `gemini-2.5-flash`).

## Conteúdo diário da jornada (Caminho)

Cada dia da jornada tem **duas** peças de conteúdo, ambas indexadas pelo dia
gestacional `D = semana * 7 + diaDaSemana` (0–6):

| Peça                          | Arquivo                              | Cobertura                                                          |
| ----------------------------- | ------------------------------------ | ------------------------------------------------------------------ |
| **Aula da professora** (quiz) | `src/lib/daily-quizzes.data.json`    | gestação D 7–300 (semanas 1–42), 294 dias, 1331 perguntas          |
| **Desafio do dia**            | `src/lib/daily-challenges.data.json` | gestação D 7–300 + pós-parto D 7–90 (12 semanas de vida), 378 dias |

No pós-parto, `D = idade do bebê em dias + 7`.

Ritmo pedagógico por `D % 7` — vale para as duas peças:
`0 bebê · 1 corpo · 2 nutrição · 3 sinais · 4 exames · 5 vínculo · 6 revisão`.

`challengeForDay` / `challengeForPosDay` (em `gestacao-path.tsx`) leem a tabela
primeiro; as listas `CHALLENGES_T1/T2/T3/POSDATA/POS_*` só entram como rede de
segurança para dias fora da faixa (DUM corrigida, gestação além de 42s).

**Desenho da trilha:** todo dia é um nó, inclusive os anteriores à entrada na
jornada — o que separa grátis de premium é o portão da aula (`quizPremium`),
nunca o desenho. A cada 7 dias entra uma `WeekBar` (barra da semana com fruta,
marco, placar de 7 pontinhos), e é nela que mora o álbum da semana — antes era
uma moeda "memória" solta na trilha.

Ao editar o conteúdo, rode a auditoria antes de commitar — ela cobra cobertura
completa, gabarito dentro da faixa, "marque todos" sem todas as alternativas
corretas e enunciado repetido dentro de 14 dias:

```bash
bun run audit:conteudo
```

## Fluxo unificado de eventos clínicos (jul/2026)

O painel do médico enxergava **seis** tabelas. Triagem de sintomas, contrações,
SOS, exames, glicemia, biometria fetal, EPDS e a série pós-parto inteira eram
gravados pela paciente e nunca lidos por ninguém.

Agora existe um contrato só: a view **`clinical_events`** une onze fontes em
`(fonte, fonte_id, user_id, ocorrido_em, especie, dados jsonb, texto)`.

- **É view, não tabela.** Metade das fontes é escrita direto do navegador com a
  chave anon, então materializar a gravidade exigiria trigger em SQL — e a régua
  clínica passaria a viver em dois lugares. A view entrega números CRUS; a
  gravidade sai de `src/lib/sinais-clinicos.ts`, a mesma régua do app da
  paciente. **Nunca duplique um limite clínico fora desse arquivo.**
- **É montada dinamicamente** (`DO` + `to_regclass`): produção tem menos tabelas
  que o repo, e `CREATE VIEW` sobre tabela ausente falharia inteiro. Rode o SQL
  de novo depois de aplicar migrations — a view se amplia sozinha.
- **`security_invoker = true`**: a view respeita a RLS de quem consulta.
- `clinical_acks` guarda o DESFECHO que o médico registra ("já cuidei"), não a
  leitura.
- ⚠️ **Um contrato só quer dizer UMA LEITURA por fonte.** O painel ainda tinha
  `listarTriagens`, um segundo caminho para `triage_logs`: buscava a cada
  abertura, guardava a lista em estado e NENHUMA tela a desenhava — só o
  sinalizador de falha sobrevivia, pondo "alertas de sintomas" na faixa de
  fontes com problema sobre um dado que chegava inteiro por `clinical_events`.
  Saiu (ago/2026). Se a triagem merecer tela própria, ela nasce da view.

Leitura: `src/lib/clinical.functions.ts` (`eventosQuePedemOlhar`,
`prontuarioDaPaciente`, `fichaClinica`, `registrarDesfecho`, `serieDe`).
Tela: `src/components/prontuario-paciente.tsx`.
Recorte: **sempre** pelo vínculo ATUAL (`patient_profiles.doctor_id`), nunca por
`doctor_id` carimbado na linha de origem.

**Aplicar no Supabase:** `supabase/APLICAR_EVENTOS_CLINICOS.sql` (idempotente).
Ele também traz seis índices que faltavam, as faixas plausíveis (CHECK) e o
`ON DELETE CASCADE` — sem o qual apagar a conta de uma paciente falhava com
violação de chave, tornando a LGPD inexequível.

A IA lê as medidas em `buildMedidasBlock` (`src/routes/api/chat.ts`): última
pressão, última glicemia e até três registros alterados dos últimos 14 dias.
Contexto, não conduta — o portão de cobertura do cérebro continua mandando.

## ⚠️ TELA NOVA A PARTIR DE UMA REFERÊNCIA: use `/tela` (ago/2026)

Pedido do dono depois de duas telas saírem "completamente diferentes e
desconexas" da referência que ele desenhou: pesquisar o que existe para isso não
se repetir.

O que a pesquisa achou é que **a falha não era de capacidade, era de
verificação** — e a própria documentação do Claude Code nomeia o defeito
("trust-then-verify gap": _se você não consegue verificar, não entregue_) e
prescreve o conserto: **fotografar o resultado e compará-lo com a referência,
listando as diferenças, antes de dizer que acabou.** Eu nunca tinha feito isso.

- **`.claude/skills/tela/SKILL.md`** é o processo, e ele abre com os quatro
  erros concretos que criaram o problema (reconstruir arte em CSS · trocar dado
  que falta por genérico em silêncio · nunca comparar lado a lado · acrescentar
  o que ninguém pediu).
- **`scripts/comparar-com-referencia.mjs`** é a verificação: monta a foto lado a
  lado e imprime altura relativa, paleta dominante e tinta por faixa. ⚠️ Os
  números apontam onde olhar; **não substituem olhar**.
  - `--seletor=` fotografa só o componente. Sem ele a bancada traz cabeçalho e
    rodapé do site e todo número vira ruído — a primeira execução acusou "3,33×
    mais alta" comparando página inteira com componente.
  - `--recorte=y0,y1` apara barra de status e navbar do mockup.
  - **A área segura é injetada por padrão** (59px): o Chromium devolve zero em
    `env(safe-area-inset-*)`, e foi por isso que os controles da Loja passaram
    meses embaixo do relógio do iOS sem ninguém ver.

**O conector do Figma existe e NÃO está instalado** (`get_design_context`,
`get_screenshot`, `get_variable_defs`, `create_design_system_rules`). Ele é a
resposta padrão do mercado — mas só compensa se as referências passarem a nascer
no Figma. Hoje elas nascem como IMAGEM, e para imagem o que resolve é a colagem
mais a comparação acima.

## Como trabalhar neste repositório (as regras que valem sempre)

O diário de bordo com o porquê de cada decisão está em `docs/diario/` (ver a
última seção deste arquivo). O que segue é o que não muda de sessão para
sessão. Cada linha aqui já custou um defeito em produção; a história de cada
uma está no diário, e `grep` acha.

**Antes de commitar**

- `bash scripts/verificar.sh` é o portão único: tsc, lint, `bun test src/`,
  cobertura de arquivos e a conferência de que a árvore não está atrás do
  remoto. Ele sai com erro se qualquer passo falhar. Vermelho não se commita;
  um portão de cada vez (dois juntos dão tsc vermelho falso e suíte pela
  metade).
- As bancadas (`/preview-*`) são o portão dinâmico: `cp .env.example .env`,
  `bun run dev --host 127.0.0.1 --port 8080`, depois `bun run varrer:bancadas`
  e `bun run varrer:interacao`. O CI roda as duas. `bun run acessibilidade`
  e `bun run audit:conteudo` complementam.
- Mensagem de commit em português, dizendo o porquê. Nunca `git add -A &&
commit` numa árvore que o contêiner restaurou de instantâneo antigo: o hook
  de início e o portão avisam.

**Código**

- Tela nova a partir de uma referência visual: use `/tela`
  (`.claude/skills/tela`), nunca de memória.
- `src/routes/_authenticated/minha-conta.tsx` é a rota da paciente e tem
  15 mil linhas: aba nova vai em arquivo próprio, atrás de `lazy()`, e não
  inline. `GestacaoPath`, `RedeNoApp`, `CantinhoTab` e `SonsParaDormir` já são
  assim, por medição.
- "Hoje" no cliente é `ymdLocal()`; carimbo de data no servidor é
  `ymdBrasilia()`. Nunca `toISOString().slice(0, 10)` para "hoje": das 21h à
  meia-noite ele já está em amanhã (`data-civil.test.ts` proíbe nas telas).
- Limite clínico mora só em `src/lib/sinais-clinicos.ts`. Nunca duplique um
  limite fora dele.
- Recorte de pacientes é sempre pelo vínculo ATUAL
  (`patient_profiles.doctor_id`), nunca por histórico de consulta.
- Vazio não é falha: leitura que falhou mostra `NaoConsegueLer`, nunca uma
  lista vazia que afirma algo. Escrita que falhou nunca mostra sucesso — o
  servidor devolve `{ ok: false }` numa resposta 200 normal, então `try/catch`
  sozinho não pega.
- Modo Cuidado (`patient_profiles.care_mode`): as telas param de FALAR DO
  BEBÊ, nunca de socorrer. O SOS e o cronômetro de contrações ficam; o
  contador de movimentos, o batimento e as artes do bebê saem.
- Bancada injeta dados nos MESMOS `useState` da produção, nunca num desenho à
  parte. Parâmetro booleano de bancada lê-se
  `q.x === true || String(q.x ?? "") === "1"` (o router faz JSON-parse da
  query; `q.x === "1"` nunca é verdade).
- Testes: regra de negócio vira função pura com teste; catraca que lê o fonte
  passa por `semComentarios()`. O fuso dos testes é `America/Sao_Paulo`
  (`bunfig.toml`). Zero testes renderizam componentes hoje — a rede dinâmica
  são as bancadas.

**Banco e servidor**

- `APLICAR_*.sql` (idempotentes) chegam DEPOIS do código, e o dono os roda à
  mão no SQL Editor. O app tem recuos ("o banco do app ainda não aceita…") e
  `/admin → Banco` diz qual falta. O nome da tabela é `preconsulta_forms`, e
  `tabelas-que-existem.test.ts` confere cada `.from()`.
- `src/integrations/supabase/types.ts` cobre 27 de ~128 tabelas: o `tsc` não
  pega nome de coluna errado. Regenerar com `supabase gen types` antes de
  refatorar.
- Funções de servidor validam o token com `auth.getUser` uma a uma; agregar
  chamadas da abertura é melhoria, não regressão.

**Casca nativa (Capacitor)**

- Só `cap sync`, nunca `cap add`: o projeto nativo tem mão humana
  (permissões, `Info.plist`, `AppDelegate`). O CI `App nativo` compila os
  dois alvos a cada push que toca `ios/`, `android/` ou o config.
- Plugins entram por `import()` dinâmico em `src/lib/nativo.ts`;
  `Capacitor.Plugins` não existe na ponte injetada. `ehNativo()` é a pergunta
  certa (PWA instalado não é nativo).
- A classe `.nativo` no `<html>` (posta antes de hidratar) esconde o cromo do
  site; `src/lib/voltar.ts` é a pilha do voltar; toda folha registra
  `useVoltar`.
- Alvo de toque mínimo 44 px (`min-h-11`, classe `.press`), letra mínima 13 px,
  cores pelos tokens da marca. A casca carrega o site publicado
  (`capacitor.config.ts`, `server.url`); o pacote local é o destino, não o
  presente.

**LGPD**

- Cache da Comunidade só em memória; caches locais por `uid`, limpos no
  `signOut`. Exportar dados e excluir conta existem e funcionam para a
  paciente; a do médico passa pelo suporte.

## Estado em 24/09/2026

- Site e app da paciente em produção na Vercel; a casca nativa compila no CI e
  nunca foi assinada nem rodou num iPhone (sem Team, sem entitlements).
- **App React Native em `mobile/` (out/2026)**: Expo 57 + expo-router, o mesmo
  Supabase e as mesmas funções de servidor (por HTTP, `src/servidor/ponte.ts`),
  regras puras importadas de `../src/lib`. Foco em gestantes, sem médico na
  v1. Portão próprio: `bash mobile/scripts/verificar.sh` (e o job "App React
  Native" da CI). Nunca rodou num iPhone. Ver `docs/diario/2026-out.md`.
- Avaliação completa do app contra o padrão de um app iOS bem feito feita em
  23/09 (35 itens, com esforço): o que reprova na loja, o que denuncia site
  embrulhado, e o que falta de recurso. Lotes 1 a 4 saíram como PRs
  (#119, #120, #121 e o seguinte): bugs de código puro, casca em arquivos de
  texto, volta ao app, e polimento da casca.
- Pendências que só o dono destrava: conta Apple e entitlements (push, Sign
  in with Apple, universal links), produtos e IAP, os SQL de setembro, o cron
  dos três ticks, conta de demonstração e capturas para a revisão.
- Decisões em aberto: `WKAppBoundDomains` (service worker na casca), esconder
  as portas de compra até o IAP existir, e o áudio em segundo plano por
  plugin.

## O diário de bordo

O histórico de cada decisão, medição e defeito (jul a set/2026, ~17.800
linhas) está em `docs/diario/2026-jul-set.md`. Foi movido para cá em 24/09/2026
sem uma linha editada: dentro do `CLAUDE.md` ele entrava inteiro em toda sessão
e consumia o contexto antes de o trabalho começar. Sessões novas registram no
diário (a partir de out/2026, em `docs/diario/2026-out.md`), não aqui; este
arquivo guarda só o que vale sempre e o estado atual.
