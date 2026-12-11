# Auditoria da trilha: todos os achados confirmados

Gerado em 10/12/2026. 201 achados das aulas e 89 das atividades. Cada um passou por um revisor que tentou derrubá-lo; nem todos foram conferidos em fonte externa. O resumo está em `auditoria-da-trilha.md`.

## Atividades

## Mexer (13)

### geral · grave · seguranca · mobile/src/app/jornada/mexer.tsx:338-381 (tela de abertura) e a sessão inteira

> Vá no seu ritmo e pule o que não for confortável para você.

- **Problema:** O Mexer ensina assoalho pélvico, agachamento e posições de quatro apoios a qualquer gestante sem uma linha sobre quando não fazer (repouso indicado, placenta prévia, sangramento, perda de líquido, ameaça de parto prematuro, colo curto/cerclagem, pré-eclâmpsia) nem sinais gerais para parar. Cada movimento tem só um 'Pare se' local; o SOS está desligado, o pé da tela não tem o aviso médico (a aula e o bebê têm) e saiu até a ressalva sobre panturrilha quente/inchada. Foi uma decisão do dono (21/10 e 23/11: não lembrar de emergência); precisa ser revista por ele como obstetra, ainda mais com público de alto risco.
- **Correção:** Sem voltar com 192 no dia a dia: um cartão calmo só antes do primeiro Mexer (e relido pelo Perfil), com o aceite 'Se pediram repouso ou não liberaram exercício, deixe para depois' e a lista curta de quando parar. Somar o aviso médico curto com 'Fontes' no pé da tela. Tudo em mobile/.
- **Fonte ou base:** ACOG Committee Opinion 804 (2020): avaliação antes de começar, contraindicações e sinais de parada (texto integral não aberto nesta auditoria); MotherToBaby, Exercise in pregnancy (parar com tontura, dor no peito, contrações, menos movimentos); NHS, Exercise in pregnancy.

### geral · média · gamificacao · mobile/src/app/jornada/mexer.tsx:750-756 (pular) e 213-224 (terminar)

> pular() leva ao próximo; no fim, concluirMomento marca e paga sem olhar o tempo feito

- **Problema:** Tocar em 'Pular' até o fim conclui o Mexer em poucos segundos, paga as sementinhas e acende a chama. Contraria a regra do dono de 26/11 ('as contagens do fogo só devem aumentar se a pessoa fizer os exercícios').
- **Correção:** Contar o tempo realmente rodado e só marcar o momento com pelo menos metade da sessão (ou metade dos movimentos sem pular); abaixo disso, fim gentil sem marcar, com 'quer voltar depois?'. Pular continua livre.
- **Fonte ou base:** Código do app (mexer.tsx, componentes/jornada/fim.tsx concluirMomento); CLAUDE.md, regra da chama.

### geral · média · seguranca · src/lib/exercicios.ts:149 (quadril), 343 (piriforme), 229 (torcao), 504 (agachamento), 524 (circulos-bola); mobile/src/app/jornada/mexer.tsx (sem opção)

> Sentada, solas dos pés juntas... / apoie o tornozelo direito sobre o joelho esquerdo / pés bem afastados

- **Problema:** Quem tem dor na cintura pélvica (cerca de 1 em 5 gestantes) recebe borboleta no chão, perna cruzada, torção sentada e pés afastados, justamente o que a fisioterapia obstétrica manda evitar; 111 dos 252 dias de 5 min têm borboleta ou perna cruzada. Desde que a escolha por queixa saiu, ela só pode pular um a um, e o 'Pare se' da perna cruzada no app não fala do osso da frente.
- **Correção:** Um liga-desliga sem linguagem de tratamento, como o 'sem chão': 'Hoje sem abrir ou cruzar as pernas', que tira quadril, piriforme, torção, agachamento e círculos e deixa o resto. O dono, como obstetra, deve conferir a lista.
- **Fonte ou base:** Royal Berkshire NHS, Pregnancy related pelvic girdle pain (revisto em fev/2025): evitar cruzar as pernas, sentar no chão, sentar torcida, ficar numa perna só e afastar as pernas.

### geral · média · figura-x-semana · mobile/src/lib/jornada/figura-desenho.ts:519-660 (tronco e barrigaDePerfil) e figura-poses.ts

> A mesma personagem, de barriga grande, em todas as semanas

- **Problema:** A figura tem barriga de fim de gestação em qualquer semana, desde o começo. Quem está no 1º trimestre vê um corpo que não é o dela, e a atividade parece não ser para a semana dela.
- **Correção:** Três volumes de barriga (até 13, 14-27, 28 em diante) passados ao desenhoDoMovimento pela fase; o resto da pose não muda.
- **Fonte ou base:** Renderização das 24 figuras a partir do código; altura uterina: o útero só passa a ser palpável acima do púbis por volta de 12 semanas.

### D142 (semana 20) · média · estrutura-da-sessao · src/lib/exercicios.ts sessaoDoDia (rodízio e assoalho), usado por mobile/src/lib/jornada/mexer.ts:260

> 20 semanas, 5 min: assoalho-rapido, piriforme, assoalho-soltar, assoalho-lento

- **Problema:** O 'um assoalho por sessão' não se cumpre: o resto da fila é um pedaço seguido do catálogo, onde os assoalhos são vizinhos. 86 dos 252 dias (5 min) e 175 (10 min) trazem 2 ou mais; há '5 min de Mexer o corpo' com 3 de 4 movimentos de assoalho, começando pelas fechadas rápidas antes de aprender a segurar. Também há sessões sem nenhum aquecimento, e a mudança de um dia para o outro é de uma posição na fila.
- **Correção:** Montar a sessão no app por blocos: aquecimento (ombros/tornozelo), mobilidade/força, no máximo um assoalho (rápidas só depois de segurar/soltar) e um final calmo, com rodízio dentro de cada bloco.
- **Fonte ou base:** Simulação com montarSessao para D 42-293.

### D254 (semana 36) · média · voz · mobile/src/lib/audio/vozes.ts:10-20 e mobile/src/app/jornada/mexer.tsx (efeito da voz)

> VOZ_DO_MOVIMENTO tem 9 movimentos; as regravadas são só mov-balanco e mov-tornozelo

- **Problema:** 15 dos 24 movimentos não têm voz, entre eles os três de assoalho pélvico, o agachamento e a respiração (os que ela faria sem olhar para a tela). Em 94 dos 252 dias a sessão de 5 min fica inteira muda, e a de 10 min em 36 semanas e 2 dias também, com o botão de voz aparecendo ligado.
- **Correção:** Gravar as 14 falas alcançáveis na gestação (nome + dica, receita de docs/regravacao, voz Isabella) e, de preferência, uma contagem para assoalho e respiração ('fecha... solta'). Até lá, esconder o botão de voz quando o movimento não tem gravação.
- **Fonte ou base:** Código do app (vozes.ts, regravadas.ts, narracaoNoApp) e simulação das sessões.

### D275 (semana 39) · média · bug-funcional · mobile/src/lib/jornada/mexer.ts:260 (montarSessao) sobre src/lib/exercicios.ts:820-831 (quantosCabem)

> const custo = m.secs + 6; if (soma + custo > alvo && n > 0) break;

- **Problema:** A sessão não tem o tempo escolhido. Em '2 min' a média é 86 s e há 40 dos 252 dias com 60 s ou menos; em 39 semanas e 2 dias é um único movimento de 30 s (torção) e vale a sessão inteira. '5 min' dá em média 4 min e '10 min' 8,4 min. Causa: a conta soma 6 s de troca por movimento (no app a troca é zero) e para no primeiro que não cabe.
- **Correção:** Montar o corte no app (mobile/src/lib/jornada/mexer.ts), contando TROCA_SEGUNDOS e pulando o que não cabe em vez de parar, até chegar a pelo menos 90% do tempo escolhido; catraca de teste para todos os dias.
- **Fonte ou base:** Simulação com montarSessao para D 42-293 (2, 5 e 10 min).

### geral · leve · figura-x-texto · mobile/src/lib/jornada/figura-poses.ts:636-720 (deitadaDeLado desenha o tapete no chão)

> assoalho-lento, assoalho-soltar, respirar-para-baixo, ativar-transverso e travesseiro: deitada num tapete

- **Problema:** A partir de 37 semanas, e com 'Hoje eu não desço ao chão' ligado (a tela promete 'cama, sofá ou de pé, sem tapete'), esses movimentos continuam na sessão e a figura a mostra deitada num tapete no chão.
- **Correção:** Variante da figura em cama ou sofá (ou sentada, que os passos já permitem) quando semChao ou semana >= 37.
- **Fonte ou base:** Código (elegiveis; chao:false nesses movimentos) e figuras renderizadas.

### geral · leve · figura-x-texto · mobile/src/lib/jornada/figura.ts:72-110 e 313-341 (QUADROS/USOS)

> pescoco 5 s; respira 6 s em respirar-para-baixo; tornozelo peAcenaPonta; assoalho-lento 'fecha'

- **Problema:** A animação contradiz os passos: no pescoço troca de lado a cada 2,5 s (o texto pede 15 s parados); em 'Respirar para baixo' infla e solta em 3 s + 3 s (o texto pede 4 e 8); em 'Círculos de tornozelo' o pé só sobe e desce; em 'Segurar e soltar' o tronco inteiro encolhe, quando o passo diz que bunda, coxa e barriga ficam quietas.
- **Correção:** Pescoço e torção: ir, segurar e voltar em 30 s. Respiração: ciclo de 12 s, um terço inspirando. Tornozelo: pé em círculo. Assoalho: sinal discreto na base da pelve em vez de encolher a barriga.
- **Fonte ou base:** Quadros do código comparados com os passos; figuras renderizadas.

### geral · leve · tempo · src/lib/exercicios.ts:386, 457, 524, 544 (secs); mobile pode sobrepor em movimentoNoApp

> travesseiro: 10 x 5 s em 50 s; punho: ~65 s em 40 s; respirar para baixo: 6 x 12 s em 60 s

- **Problema:** O anel acaba antes das repetições escritas: travesseiro não deixa descanso nenhum, punho e dedos pede cerca de 65 s em 40, 'Respirar para baixo' 72 s em 60, os círculos na bola (10 para cada lado mais o vai e vem) não cabem em 50 s.
- **Correção:** Ajustar no app o tempo (travesseiro 80 s, punho 60 s, respiração 75 s) ou reduzir as repetições do texto.
- **Fonte ou base:** Conta direta sobre os passos e os secs.

### geral · leve · promessa-x-comportamento · mobile/src/app/jornada/mexer.tsx:170 e mobile/src/lib/jornada/bolha-nos-cuidados.ts:36-37

> sintoma: energia === "cansada" ? "cansaco" : null / 'Eu separo os movimentos mais calmos.'

- **Problema:** 'Com energia' não muda nada na sessão. 'Cansada' só põe 2 a 4 movimentos na frente; o resto é o mesmo catálogo, inclusive quatro apoios no chão e assoalho (T1, 10 min cansada: 13 movimentos), apesar de a Bolha prometer os mais calmos.
- **Correção:** Cansada: lista fechada de movimentos sentada/de lado, sem chão nem agachamento. Com energia: priorizar em pé e força leve. Se não for fazer, tirar a pergunta.
- **Fonte ou base:** Código e simulação.

### geral · leve · lacuna · src/lib/exercicios.ts (catálogo de 24 movimentos)

> Mexer o corpo: só alongamento, mobilidade, assoalho e respiração

- **Problema:** Não há nada de caminhada/aeróbico nem de força leve (o único agachamento só aparece a partir de 36 semanas, embora agachamento apoiado caiba antes). Quem fizer o 'Mexer' todo dia pode achar que isso é o exercício da gestação.
- **Correção:** Somar no app uma 'caminhada com a Bolha' (cronômetro, sem meta de batimento) e 3 ou 4 movimentos de força leve (empurrar a parede, sentar e levantar da cadeira, elevar braços) do 1º ao 3º trimestre, sem prometer efeito.
- **Fonte ou base:** ACOG CO 804 (150 min/semana de atividade moderada e fortalecimento); NHS, Exercise in pregnancy (caminhada e força 2 vezes por semana).

### geral · leve · execucao · mobile/src/lib/jornada/mexer.ts:182-187 (ativar-transverso, parar)

> site: 'Se aparecer uma saliência no meio da barriga, diminua a força' -> app: 'Se incomodar, diminua a força ou pare.'

- **Problema:** Saiu a única pista de execução do exercício da barriga: a crista no meio (diástase) é o sinal de força demais e não costuma incomodar, então 'se incomodar' não a pega.
- **Correção:** Voltar como instrução de execução, sem 'conte na consulta': 'Se a barriga fizer uma ponta no meio, use menos força.' (o dono decide como obstetra).
- **Fonte ou base:** Comparação do texto do site com o do app (mexer.ts).

## Meditar, respirar e sons (17)

### geral · média · seguranca · mobile/src/lib/jornada/respiracao.ts (compasso RESPIRO de src/lib/meditacao-sessao.ts) e app/jornada/meditar.tsx (palavra e voz "Segure")

> Inspire 4 s · Segure 4 s · Solte 8 s

- **Problema:** Toda sessão, do programa ou livre, pede para prender o ar 4 s em cada ciclo (3,75 respirações por minuto), sem opção de não segurar. Guia de pré-natal da Cleveland Clinic lista prender o ar durante qualquer atividade entre as coisas a evitar. Não há prova de dano com 4 s: é precaução e conforto, sobretudo no 3º trimestre.
- **Correção:** No app, compasso sem retenção (ex.: entra 4, solta 6), sem a palavra e a voz "Segure", e toques hápticos ajustados. O compasso e o ciclosDe precisam nascer em mobile/ (o src/ do site não muda).
- **Fonte ou base:** Cleveland Clinic, Healthy Pregnancy Guide: https://my.clevelandclinic.org/-/scassets/files/org/obgyn/healthy-pregnancy-guide-20.pdf ; Bolton NHS (inspirar 4, soltar 6; visto no resumo da busca): https://www.boltonft.nhs.uk/services/maternity/information/complementary-therapies/relaxation/

### geral · média · seguranca · src/lib/meditacao-roteiros.ts an-5, via planejarSessao

> Se o ritmo do desenho não servir pra você, respire no seu. Ele é um convite, não uma regra.

- **Problema:** É a fala feita para liberar o ritmo ('respire no seu') e ela nunca toca em combinação nenhuma (peso 1; nos 10 min a janela de ancoragem só comporta an-1 a an-3). Nenhuma tela da sessão diz o mesmo por escrito.
- **Correção:** Texto fixo discreto sob a flor ("No seu ritmo. Se ficar desconfortável, deixe a contagem e respire normal.") e, no plano do app, forçar an-5 na ancoragem (a voz já existe).
- **Fonte ou base:** Simulação exaustiva com src/lib/meditacao-sessao.ts e mobile/src/lib/jornada/meditacao.ts (temas x 1/2/5/10 min x guiada/pouca x programa x fases x luto x pós-parto)

### geral · média · semana-nao-adapta · plano da sessão (acolhimento por fase)

> fase-1a, fase-1b, fase-2a, fase-2b, fase-3a, fase-3b

- **Problema:** As falas da fase da gestação só tocam em 10 min "guiada" (e uma no dia 5 do programa). Em 1, 2 e 5 min (o padrão é 5) e em "pouca voz" a meditação é igual na semana 6 e na 38. E são só 2 falas por trimestre.
- **Correção:** No plano do app, incluir uma fala de fase também em 2 e 5 min; escrever mais falas por fase (ou por mês).
- **Fonte ou base:** Simulação exaustiva com src/lib/meditacao-sessao.ts e mobile/src/lib/jornada/meditacao.ts (temas x 1/2/5/10 min x guiada/pouca x programa x fases x luto x pós-parto)

### geral · média · texto-quebrado · src/lib/meditacao-roteiros.ts coragem-2-3 (junto das regravadas coragem-2-1/2/4/5)

> Você não precisa dar conta do todo. Só da que estiver acontecendo.

- **Problema:** O "da" se referia a "onda", palavra que saiu quando coragem-2-1 foi regravada; hoje a frase não tem sentido claro, em voz alta. Além disso, a leitura 2 inteira de "Coragem pro parto" virou respiração genérica e não fala mais de parto.
- **Correção:** Regravar: "Você não precisa dar conta de tudo. Só deste respiro." E pôr uma fala que volte ao tema sem prometer: "Pensar no parto pode dar um frio na barriga. Tudo bem, ele pode ficar aqui com você."
- **Fonte ou base:** src/lib/meditacao-roteiros.ts + mobile/src/lib/audio/regravadas-texto.ts

### geral · média · inadequado-ao-objetivo · tema "Não consigo dormir" (Sono tranquilo): falas de volta, fim da sessão e pausa em segundo plano

> Vamos voltar devagar. Comece mexendo os dedos das mãos.

- **Problema:** A meditação para dormir termina acordando: pede para mexer os dedos (e, em 10 min, alongar o pescoço), vibra o aviso de sucesso e abre "Como você está agora?". E, se ela apaga o celular para dormir, a sessão pausa (AppState background).
- **Correção:** No tema Sono: sem falas de volta, sem vibração de fim, terminar em silêncio com o som baixando, e tocar com a tela apagada (como em "Para dormir"). A pergunta fica para quando ela reabrir.
- **Fonte ou base:** app/jornada/meditar.tsx (Sessao) + simulação

### geral · média · fato-impreciso-3o-tri · src/lib/meditacao-roteiros.ts ac-1 (abre toda sessão); historias-para-dormir.ts trem-01

> Não existe posição certa — existe a que o seu corpo pede hoje.

- **Problema:** É a primeira frase de toda sessão, inclusive a de dormir no 3º trimestre; a orientação para adormecer a partir de 28 semanas é de lado. trem-01 ("hoje serve a posição possível") também não sugere o lado (mar-13 sugere).
- **Correção:** Regravar ac-1 como convite, sem ordem: "Se acomode com conforto, bem apoiada. De lado, abraçando um travesseiro, costuma ser gostoso." Em trem-01, a mesma imagem do lado com travesseiro.
- **Fonte ou base:** Tommy's: https://www.tommys.org/Sleep ; Red Nose: https://rednose.org.au/safe-sleep-and-safer-pregnancy/pregnancy-to-birth/sleep-on-your-side-during-pregnancy/ ; Cleveland Clinic, Healthy Pregnancy Guide: https://my.clevelandclinic.org/-/scassets/files/org/obgyn/healthy-pregnancy-guide-20.pdf

### geral · média · repetido · plano da sessão: acolhimento, ancoragem e volta fixos; 3 leituras por tema

> ac-1, an-1, an-2, volta-1

- **Problema:** Em 90 dias de 5 min com o tema do dia, essas quatro falas tocaram nas 90 sessões; cada tema tem só 3 leituras. Ao longo de 294 dias a sessão padrão soa sempre igual.
- **Correção:** Alternar acolhimento, ancoragem e volta pelo número do dia (ac-2, ac-3, an-4 já gravadas) e escrever 4ª e 5ª leituras, começando pelos temas do luto e do sono.
- **Fonte ou base:** Simulação exaustiva com src/lib/meditacao-sessao.ts e mobile/src/lib/jornada/meditacao.ts (temas x 1/2/5/10 min x guiada/pouca x programa x fases x luto x pós-parto)

### geral · média · conteudo-que-nunca-toca · src/lib/meditacao-roteiros.ts e meditacao-programa.ts, via pesoMinimo

> Quando estiver pronta, abra os olhos sem pressa. / A partir de agora eu vou falar menos.

- **Problema:** 27 das 186 falas nunca tocam: an-5, an-6, volta-4 ("abra os olhos") e 24 das 42 do programa de 7 dias, entre elas prog-3-6 e prog-6-4, que foram regravadas. Nos dias 6 e 7 só 2 falas do dia são ditas.
- **Correção:** No app, peso próprio para os temas prog-\* (tocar o dia inteiro) e volta-4 garantida no fim.
- **Fonte ou base:** Simulação exaustiva com src/lib/meditacao-sessao.ts e mobile/src/lib/jornada/meditacao.ts (temas x 1/2/5/10 min x guiada/pouca x programa x fases x luto x pós-parto)

### D30 (semana 4) · média · tema-do-dia-fora-de-hora · mobile/src/lib/jornada/meditacao.ts indiceDoTemaDoDia (D % 8) e meditar.tsx (selo "Do dia")

> Estou com medo do parto · Coragem pro parto · Do dia

- **Problema:** O tema pré-marcado roda pelo resto de D por 8, sem olhar semana nem hora: "Estou com medo do parto" vem marcado na semana 4+2 (D30), 5+3, 6+4 e assim por diante, e "Não consigo dormir" vem marcado às 10 da manhã. Depois do programa de 7 dias, o botão Começar inicia esse tema.
- **Correção:** Sugerir pelo contexto: Coragem só da 28ª semana em diante (como o casal) e nunca como "Do dia" antes disso; Sono só nas horas do céu da noite (19h às 5h); os demais giram.
- **Fonte ou base:** Código do app + simulação

### geral · leve · promessa-de-efeito · src/lib/meditacao-roteiros.ts coragem-1-3

> Só precisa ter no dia, e no dia ela vem.

- **Problema:** Promete que a coragem virá no parto; o próprio roteiro diz que nenhuma fala promete.
- **Correção:** Regravar: "Você não precisa estar pronta hoje. Hoje é só respirar."
- **Fonte ou base:** Regra do app (CLAUDE.md)

### geral · leve · promessa-de-efeito · src/lib/meditacao-roteiros.ts an-3

> É ela que avisa o corpo de que pode desligar.

- **Problema:** Afirma um efeito do exercício sobre o corpo, que o app se propôs a não prometer.
- **Correção:** Regravar: "A saída do ar pode ser mais longa que a entrada, se for confortável. Sem forçar."
- **Fonte ou base:** Regra do app (CLAUDE.md)

### geral · leve · promessa-de-efeito · src/lib/historias-para-dormir.ts mar-23

> E amanhã você vai estar mais descansada para olhar para isso.

- **Problema:** Promete descanso, numa fase em que acordar várias vezes é comum.
- **Correção:** Regravar: "E amanhã, se quiser, você olha para isso."
- **Fonte ou base:** Regra do app (CLAUDE.md)

### geral · leve · bug-repeticao · mobile/src/lib/jornada/meditacao.ts planoDaSessao (semente: registro.minutos)

> rechamadas re-1 a re-20

- **Problema:** Quem faz 10 min por dia ouve só 6 das 20 rechamadas (re-1, 2, 3, 11, 12, 13): os minutos somados, módulo 20, só dão 0 ou 10. Visto em simulação de 180 dias.
- **Correção:** No app, usar o número de dias meditados como semente (ex.: dias.length \* 3).
- **Fonte ou base:** Simulação de 180 dias

### geral · leve · repetido · app/jornada/dormir.tsx e historias-para-dormir.ts

> A casa junto ao mar · O trem da noite

- **Problema:** São só 2 histórias (11 e 9 min), palavra por palavra, para a gestação inteira.
- **Correção:** Escrever mais histórias em blocos (uma nova por mês já muda a sensação), sem bebê, para servirem também no Modo Cuidado.
- **Fonte ou base:** Código

### geral · leve · luto · app/jornada/dormir.tsx (const cuidado)

> cuidado = dia.modo !== "carregando" && dia.modo !== "falhou" && dia.cuidado

- **Problema:** Enquanto o perfil carrega, ou se a leitura falhar, a tela assume que não há Modo Cuidado e mostra "Ritmo de ninar" e "Ventre" a quem pode estar de luto; o resto do app (sessao.cuidado) assume o contrário.
- **Correção:** Usar useSessao().cuidado, que já é verdadeiro enquanto não se sabe.
- **Fonte ou base:** mobile/src/lib/sessao.tsx linha 243

### D46 (semana 6) · leve · fato-errado · src/lib/meditacao-roteiros.ts coragem-1-2

> Ele já vem fazendo há meses, sem instrução nenhuma.

- **Problema:** O tema é oferecido (e sugerido) desde o 1º trimestre; na semana 6+4 não se passaram meses.
- **Correção:** Resolver com o corte do tema antes da 28ª semana, ou regravar: "Desde o começo, sem instrução nenhuma."
- **Fonte ou base:** Idade gestacional

### D98 (semana 14) · leve · semana-errada · src/lib/meditacao-roteiros.ts fase-2a

> Você chegou no meio do caminho.

- **Problema:** A fala toca da semana 14 à 27; na 14 (D98) ela está a um terço, na 27 já passou do meio.
- **Correção:** Texto que valha o trimestre ("Você já está no segundo trimestre.") ou limitar às semanas 18 a 22.
- **Fonte ou base:** trimestreDaSemana em meditacao-roteiros.ts

## Ler para o bebê, cartas e Para vocês dois (19)

### geral · grave · momento-errado · mobile/src/app/jornada/bebe.tsx, cartão de abertura da carta (todo dia do pós-parto)

> Ache um lugar calmo, ponha a mão na barriga e leia em voz alta, devagar.

- **Problema:** O texto não olha at.pos. Quem já está com o bebê no colo é mandada pôr a mão na barriga, toda vez que abre a leitura. É o defeito que o próprio arquivo de cartas diz existir para consertar.
- **Correção:** Ramo do pós-parto: 'Ache um lugar calmo, perto do bebê, e leia em voz alta, devagar. É um minuto só de vocês dois.' Manter a versão da barriga só na gestação.
- **Fonte ou base:** mobile/src/app/jornada/bebe.tsx (Superficie da etapa intro, sem condição de pós-parto); hoje-pos.tsx oferece a atividade 'bonding'

### geral · média · momento-errado · Carta das gratidões (src/lib/gratidao.ts, cartaDasGratidoes), aberta pelo app também no pós-parto

> Enquanto você crescia aqui dentro, aconteceram coisas boas. Eu anotei todas.

- **Problema:** No pós-parto a carta mistura anotações feitas depois do nascimento e as apresenta como de quando o bebê estava na barriga. A leitura das gratidões também não filtra a gestação atual: entra tudo o que ela já anotou.
- **Correção:** No app (sem tocar em src/), trocar a abertura por uma que valha nas duas fases ('Desde que eu soube de você, aconteceram coisas boas. Eu anotei.') e filtrar as gratidões a partir do início desta gestação.
- **Fonte ou base:** src/lib/gratidao.ts (cartaDasGratidoes); mobile/src/app/jornada/bebe.tsx (consulta a journal_entries sem recorte de data nem de fase)

### geral · média · repetido · Acervo de cartas da gestação inteira

> 10 cartas gerais + 3 do 1º tri, 3 do 2º e 4 do 3º

- **Problema:** São 20 cartas para 294 dias, em ciclo de 13 a 14 dias. Quem lê todo dia da 6ª à 40ª semana relê cada carta geral cerca de 18 vezes. Nenhuma carta é da semana: três quartos do que sai são gerais, iguais na 5ª e na 40ª. É o ponto mais fraco de uma atividade do plano pago.
- **Correção:** Escrever cartas novas no app, com janela de semana (marcos: contar a notícia, ultrassom, começo da audição, quarto, mala, reta final, 40+), e escolher a carta do dia fugindo das lidas nas últimas semanas, com o registro que já existe (dc-path-cartas-lidas).
- **Fonte ou base:** src/lib/cartas-do-bebe.ts (poolDaFase, cartaDoDia); contagem feita rodando cartaDoDiaNoApp de D 42 a 280

### geral · média · numero-enganoso · Funil do plano (lib/plano/vitrine.ts e numeros.ts), na montagem e no plano pronto

> 34 cartas para ler em voz alta

- **Problema:** 34 é a soma das cartas de gestação e de pós-parto. A grávida alcança 20 na gestação inteira, e quem está no pós-parto alcança 14 (a tela da lista dirá '14 cartas nesta fase'). A regra do projeto é que todo número do funil seja o que ela de fato recebe.
- **Correção:** Contar por fase em conteudoDoApp (poços da gestação ou do pós-parto) e ajustar a catraca de plano.test.ts, ou tirar o número da peça das cartas.
- **Fonte ou base:** mobile/src/lib/plano/numeros.ts (cartas: CARTAS.length, sem olhar posParto); src/lib/cartas-do-bebe.ts

### D17 (semana 2) · média · semana-errada · Carta geral 'Sua canção falada' (g-cancao): D 17, 30, 43, 56, 69, 82, 95, 108, 121 (semanas 2 a 17)

> Dizem que a minha voz é a sua música preferida

- **Problema:** A carta sai muito antes de o bebê ouvir: as primeiras respostas a som aparecem por volta de 19 semanas, e a preferência pela voz materna é medida perto do termo. A própria tabela do app põe 'Audição se desenvolvendo' na semana 18. O app já trocou a fala da Bolha 'ele reconhece a sua voz' por esse motivo, mas esta linha ficou.
- **Correção:** Em cartas.ts: 'A minha voz vai ser uma das primeiras músicas da sua vida, {bebe}.' (vale em qualquer semana).
- **Fonte ou base:** Hepper e Shahidullah, 1994: https://pubmed.ncbi.nlm.nih.gov/7979483/ ; src/lib/gestacao.ts (semanas 18 e 27)

### D63 (semana 9) · média · semana-errada · Carta 'Do tamanho de uma sementinha' (t1-sementinha): D 63, 76 e 89 (semanas 9, 10 e 12)

> Do tamanho de uma lentilha, de um grão de arroz, de uma sementinha.

- **Problema:** Lentilha é a semana 6. Nesses dias a tela do bebê do próprio app mostra uva (2,3 cm), morango (3,1 cm) e limão (5,4 cm). A mãe vê dois tamanhos diferentes no mesmo dia.
- **Correção:** Em cartas.ts, trocar por uma linha que vale o trimestre todo ('Você ainda cabe, e com folga, na palma da minha mão.'), ou liberar a carta só até a 8ª semana.
- **Fonte ou base:** src/lib/gestacao.ts (BABY_BY_WEEK, semanas 6, 9, 10 e 12); dias calculados com cartaDoDiaNoApp

### D76 (semana 10) · média · momento-errado · Cartas do pós-parto (D = idade em dias + 7): 'Seu primeiro sorriso' em D 20, 34, 48, 62, 76 e 90; 'Nosso primeiro passeio de verdade' em D 12, 26, 40, 54, 68 e 82

> E quando o sorriso vier de verdade, combinado, eu vou estar bem aqui, olhando.

- **Problema:** As cartas narram um 'hoje' e uma 'primeira vez' em rodízio de 14 dias, sem olhar a idade. Com 10 e 12 semanas a mãe lê que o sorriso de verdade ainda não veio (aos 2 meses a maioria já sorri de volta) e lê seis vezes que saiu de casa 'hoje pela primeira vez'. Várias outras afirmam fatos que podem não ter acontecido ('hoje você teve soluço', cabelo torto em bebê careca).
- **Correção:** Dar janela de idade às cartas de marco (sorriso até cerca de 6 semanas, passeio nas primeiras semanas) ou reescrevê-las como lembrança ('Eu lembro do nosso primeiro passeio'), e escrever cartas para 8 a 12 semanas.
- **Fonte ou base:** CDC, marcos de 2 meses: https://cdc.gov/act-early/milestones/2-months.html ; dias calculados com cartaDoDiaNoApp

### D196 (semana 28) · média · fato-errado · Para vocês dois, fala casal-11 (voz gravada, dirigida a quem acompanha), da 28ª semana em diante

> O bebê já reconhece a sua voz há semanas, e reconhece porque você fala perto

- **Problema:** O reconhecimento antes e logo depois do nascimento está demonstrado para a voz da MÃE. O feto reage à voz do pai (o batimento sobe), mas o recém-nascido mostrou preferência só pela voz materna, não pela paterna. 'Reconhece a sua voz há semanas' não se sustenta para o acompanhante, que pode ser avó, irmã ou amiga.
- **Correção:** Regravar casal-11: 'Diga o nome, ou conte o que você fez hoje. O bebê já ouve os sons de fora, e a sua voz pode ser um deles. Não precisa ser bonito.'
- **Fonte ou base:** Lee e Kisilevsky, Developmental Psychobiology, 2014: https://zendy.io/title/10.1002/dev.21084

### geral · leve · tom · Cartas do pós-parto ('A primeira noite', 'Nosso primeiro passeio', 'Quando você dorme no meu peito', 'Nossos dias sem hora')

> a gente saiu de casa pela primeira vez só nós dois

- **Problema:** Todas supõem bebê em casa, em alojamento conjunto, desde o começo. Mãe de prematuro ou de bebê internado (a prematuridade no Brasil fica perto de 12%) recebe a mesma carta e não há como avisar o app.
- **Correção:** Perguntar no registro do nascimento se o bebê já está em casa e, enquanto não, usar um pequeno poço de cartas que falem de voz, espera e presença, sem rotina de casa.
- **Fonte ou base:** Ministério da Saúde, Boletim Epidemiológico v. 55 n. 13, 2024: https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/boletins/epidemiologicos/edicoes/2024/boletim-epidemiologico-volume-55-no-13.pdf

### geral · leve · tom · Cartas 'Obrigada por me escolher' (gestação) e 'Obrigada por ter vindo' (pós-parto)

> Você já é a melhor coisa que eu fiz.

- **Problema:** Supõe primeiro filho. Quem já tem outros, às vezes ouvindo ao lado, não tem como dizer isso em voz alta.
- **Correção:** 'Você já é uma das melhores coisas da minha vida.'
- **Fonte ou base:** src/lib/cartas-do-bebe.ts (g-obrigada, pos-obrigada)

### geral · leve · falta · Carta das gratidões, linhas longas

> corte em 90 caracteres seguido de reticências

- **Problema:** A carta é para ser lida em voz alta, mas anotação com mais de 90 caracteres aparece cortada no meio da ideia. Como a leitura é uma linha por tela, há espaço para a frase inteira.
- **Correção:** No app, partir a anotação longa em duas telas em vez de cortar.
- **Fonte ou base:** src/lib/gratidao.ts (LIMITE_DA_LINHA, encurtar)

### D40 (semana 5) · leve · fato-errado · Carta geral 'O dia em que soubemos de você' (g-soubemos)

> Deixa eu te contar uma história: o dia em que você começou.

- **Problema:** O dia do teste não é o dia em que o bebê começou (a gestação já tinha semanas). A carta ainda supõe teste de farmácia com duas listras, que ela ligou para alguém e, em 'acho que você ouviu daí', que o embrião já ouvia.
- **Correção:** 'Deixa eu te contar o dia em que eu soube de você.' e 'Quando eu descobri, o mundo inteiro mudou de cor.', sem a linha do ouvir.
- **Fonte ou base:** src/lib/cartas-do-bebe.ts (g-soubemos); idade gestacional contada desde a DUM

### D42 (semana 6) · leve · momento-errado · Carta geral 'A sua casa' (g-casa)

> As paredes já sabem o seu nome — eu falo dele todo dia.

- **Problema:** No começo, muitas ainda não sabem o sexo nem escolheram o nome, e o app trata 'sem nome' com 'meu amor' em outras linhas.
- **Correção:** 'As paredes já ouvem falar de você todo dia.' ou usar a linha do nome só quando houver baby_name.
- **Fonte ou base:** src/lib/cartas-do-bebe.ts (g-casa, comNome)

### D101 (semana 14) · leve · repetido · Cartas do 2º trimestre 'A nossa foto de hoje' (D 101 a 192) e 'Seu quarto ganhando forma' (D 102 a 193), 8 vezes cada

> hoje eu tirei uma foto da barriga, de lado, no espelho

- **Problema:** A mãe lê em voz alta, para o bebê, que fez hoje algo que provavelmente não fez, e repete isso a cada duas semanas. A mesma imagem 'feito de espera boa' aparece em 'A sua casa' e no quarto.
- **Correção:** Transformar em convite ('Qualquer dia eu tiro uma foto da barriga, de lado, no espelho') e variar a frase da espera boa. Há espaço para um botão 'guardar a foto' ao fim da carta.
- **Fonte ou base:** mobile/src/lib/jornada/cartas.ts (CARTAS_INTEIRAS_NO_APP) e src/lib/cartas-do-bebe.ts (t2-quarto, g-casa)

### D196 (semana 28) · leve · semana-errada · 'As últimas semanas só nossas' (a partir de D 196, 28s0d) e 'Já, já' (a partir de D 206, 29s3d)

> essas semanas finais são estranhas

- **Problema:** Na 28ª e 29ª semanas ainda faltam 11 a 12 semanas. 'Semanas finais' e 'falta pouco, já já a gente se vê' chegam cedo, e soam mal para quem está sob risco de parto prematuro.
- **Correção:** Dar janela a essas duas cartas (a partir da 35ª ou 36ª semana) e criar duas para as semanas 28 a 34.
- **Fonte ou base:** src/lib/cartas-do-bebe.ts (T3, corte em 28 semanas); dias calculados com cartaDoDiaNoApp

### D196 (semana 28) · leve · falta · Para vocês dois, falas casal-07 e casal-08 (pressão na base das costas)

> Se a pressão estiver boa, não diga nada. Se estiver no lugar errado, leve essa mão com a sua até o ponto certo.

- **Problema:** Pede pressão com o peso do corpo e só prevê o lugar errado. Não diz que ela pode pedir mais leve ou parar, nem que se apoie em algo à frente enquanto é empurrada.
- **Correção:** Regravar casal-08 com 'Se estiver forte demais, diga mais leve. Se quiser parar, é só dizer', e em casal-02 sugerir apoiar os braços numa almofada, na cama ou no encosto da cadeira.
- **Fonte ou base:** src/lib/sessao-do-casal.ts (casal-02, casal-07, casal-08)

### D196 (semana 28) · leve · falta · Para vocês dois (a sessão inteira)

> Estamos os dois aqui

- **Problema:** Sem uma segunda pessoa por perto a sessão não funciona, e não há versão para quem está sozinha hoje ou não tem companhia definida. A Bolha acerta ao dizer 'quem vai estar com você', mas o título e o botão pedem duas pessoas.
- **Correção:** Oferecer 'Hoje estou sozinha': a respiração, a escolha da palavra, apoio em almofada no lugar da mão e um botão para convidar alguém depois.
- **Fonte ou base:** mobile/src/app/jornada/casal.tsx (abertura e blocos)

### D207 (semana 29) · leve · portugues · Carta 'Sua mala vai ficando pronta' (t3-mala)

> É a prova mais concreta que você está mesmo chegando.

- **Problema:** Falta a preposição, numa frase lida em voz alta. A carta também ficou contraditória: abre dizendo que a mala ainda vai ganhando forma e fecha com 'Está tudo esperando por você'.
- **Correção:** Em cartas.ts: 'É a prova mais concreta de que você está mesmo chegando.' e, no fim, 'Aos poucos, tudo vai ficando à sua espera.'
- **Fonte ou base:** src/lib/cartas-do-bebe.ts (t3-mala)

### D289 (semana 41) · leve · semana-errada · Semanas 41 e 42: D 289 'Até já', D 291 'Sua mala vai ficando pronta', D 292 'O que vem depois', D 296 'O mundo que te espera'

> Você não precisa se apressar. Na sua hora, eu estou pronta pra te receber.

- **Problema:** Não há carta para depois da 40ª semana. Com 41 e 42 semanas, fase de acompanhamento próximo e muitas vezes de indução, ela lê 'termina de crescer com calma', 'não precisa se apressar', 'não precisa ter pressa' e que a mala ainda está sendo arrumada.
- **Correção:** Poço próprio para 40 semanas ou mais, sobre a espera e o encontro, sem falar em pressa nem em calma e sem conduta ('Estou aqui, {bebe}, de braços abertos').
- **Fonte ou base:** mobile/src/lib/jornada/cartas.ts; dias calculados com cartaDoDiaNoApp (D 281 a 300)

## Gratidão e humor (13)

### geral · grave · modo-cuidado · mobile/src/app/jornada/gratidao.tsx:175, 267-269, 321-329, 386

> gratidaoParaReler(gratidoes, new Date(), total) e ehDomingoDeResumo(...) sem olhar at.cuidado

- **Problema:** No Modo Cuidado a Gratidão continua acessível (tela de apoio, 'Escrever'), e ela devolve sozinha o que foi escrito na gestação: depois de guardar aparece 'E olha o que você me contou antes' com um registro antigo (a regra prefere os de 21 dias ou mais, ou seja, da gravidez), no domingo abre o resumo da semana antes de qualquer toque, e a Bolha feliz conta 'Já são N coisas boas comigo'. Quem perdeu o bebê pode reler 'Senti o bebê mexer no meio da reunião'.
- **Correção:** Com at.cuidado: sem releitura, sem resumo de domingo, sem contagem nem Bolha comemorando; só 'Guardei. Está no seu diário.'. 'Ver todas' só por escolha dela (ou oculto). Catraca de teste para o caminho inteiro, não só para as perguntas.
- **Fonte ou base:** Código do app (gratidao.tsx; componentes/jornada/fim.tsx:386 renderiza o 'extra' também no Modo Cuidado; componentes/jornada/cuidado.tsx:150 leva à tela); CLAUDE.md, regra do Modo Cuidado.

### geral · média · bug-funcional · mobile/src/app/jornada/gratidao.tsx:158-179 x mobile/src/app/(abas)/jornada.tsx:474-480, 910-913

> .from("journal_entries").select("mood") (o check-in grava só em dc-path-checkin)

- **Problema:** O 'dia difícil' da gratidão nunca é ligado pelo 'Como você está hoje?': o check-in não escreve no diário. Marcar 'Enjoada' ou 'Triste' (pós-parto) não muda nada, e ela recebe 'Qual foi a menor coisa boa de hoje?' com a Bolha dizendo quantas coisas boas já contou. No app, o único gatilho é responder 'Ainda ansiosa' no fim de uma meditação.
- **Correção:** diaDificil também pelo humor do check-in de hoje (Triste, Enjoada e a nova opção de preocupada/triste da gestação), além do diário.
- **Fonte ou base:** Código: HUMORES_DIFICEIS em src/lib/gratidao.ts; únicos escritores de mood no app são gratidao.tsx (🙏) e meditar.tsx (lib/jornada/diario.ts).

### geral · média · sensibilidade · mobile/src/lib/jornada/caminho.ts:53-59 (HUMORES) e mobile/src/lib/bolha/conversa.ts:76

> Ótima · Bem · Normal · Cansada · Enjoada

- **Problema:** Na gestação não há como dizer que está triste, ansiosa ou preocupada, e por isso não existe acolhimento; o pós-parto tem 'Triste' com o CVV. Sofrimento emocional na gravidez é frequente (OMS: cerca de 10% das gestantes têm um transtorno mental, principalmente depressão).
- **Correção:** Acrescentar 'Preocupada' e/ou 'Triste' na gestação, com o mesmo acolhimento sem conduta do pós (CVV 188). O app passa a ter a própria lista (a catraca caminho.test.ts hoje exige que os humores sejam os do site).
- **Fonte ou base:** OMS, Maternal mental health: https://www.who.int/teams/mental-health-and-substance-use/promotion-prevention/maternal-mental-health ; código.

### geral · média · repetido · mobile/src/lib/jornada/gratidao.ts:210-217 e src/lib/gratidao.ts:perguntaDoDia

> lista[dia % lista.length] (16 universais + 6 da fase)

- **Problema:** A roda tem 22 perguntas e repete na mesma ordem a cada 22 dias: são 16 dias seguidos de perguntas genéricas e depois 6 seguidos da fase (ex.: D 44-59 genéricas, D 60-65 do 1º trimestre). Nos 294 dias cada genérica volta 13-14 vezes e cada pergunta de fase só 4-5. Nada muda com a semana nem com o tema do dia; só o trimestre (e só 6 em cada 22 dias).
- **Correção:** Intercalar as de fase (dia sim, dia não), criar perguntas próprias para semanas marcantes (12, 20, 28, 36, 40) e casar com o ritmo D%7 (bebê, corpo, vínculo, revisão: no sétimo dia, 'qual foi o melhor momento da semana?').
- **Fonte ou base:** Simulação de perguntaDoDiaNoApp para D 7-300.

### geral · média · fato-errado · src/lib/gratidao.ts:cartaDasGratidoes, usada em mobile/src/app/jornada/bebe.tsx:153-156 e gratidao.tsx:261

> Enquanto você crescia aqui dentro, aconteceram coisas boas. Eu anotei todas.

- **Problema:** A carta existe também no pós-parto e usa todos os registros: coisas escritas depois do nascimento ('Uma careta', 'Tomar banho') são lidas ao bebê como ocorridas enquanto ele crescia na barriga.
- **Correção:** Versão da carta no app (sem mexer em src/): no pós-parto separar pelos registros antes e depois de birth_date, ou usar uma moldura que sirva aos dois ('Desde que você começou a chegar...').
- **Fonte ou base:** Código: nem bebe.tsx nem a função olham posParto ou a data do nascimento.

### geral · média · modo-cuidado · mobile/src/lib/jornada/gratidao.ts:207 (DE_QUALQUER_DIA), pergunta u-corpo

> O que o seu corpo fez hoje que você nem percebeu? · Aguentou firme 💪

- **Problema:** A roda do luto inclui uma pergunta sobre o corpo. Depois de uma perda gestacional, o corpo costuma ser tema doloroso (culpa, sensação de falha), e 'o que o seu corpo fez' pode ferir. Volta a cada 16 dias.
- **Correção:** Tirar u-corpo da roda do Modo Cuidado.
- **Fonte ou base:** Simulação (u-corpo está nas 16 do luto); juízo clínico/editorial.

### geral · média · funcionalidade · mobile/src/lib/jornada/caminho.ts:84-91 (novoCheckin) e componentes/caminho/caminho-pos.tsx:498

> return { last: dataLocal(hoje), streak, mood: humor } · linha 'Como você estava' só com um ✓

- **Problema:** A Bolha responde 'Anotei aqui', mas só o último humor é guardado e é apagado no dia seguinte (o dia fica apenas com 'humor: true'). Não há histórico: a linha 'Como você estava' do pós mostra um ✓, sem o humor. Ela não recebe nada de volta.
- **Correção:** Gravar o valor no dia e devolver sem interpretar: a carinha na folha do dia e uma faixa 'sua semana' com os 7 dias, junto das coisas boas guardadas.
- **Fonte ou base:** Código.

### D105 (semana 15) · média · bug-funcional · mobile/src/app/jornada/gratidao.tsx:225 e 528-537; src/lib/gratidao.ts:cartaDasGratidoes

> content: "Gratidão: " + texto (ficha 'O medo 💛' para 'O que ficou mais leve nas últimas semanas?')

- **Problema:** A resposta é guardada sem a pergunta, e a ficha de um toque vira um fragmento sem sentido: no diário fica 'O medo 💛' ou 'A cabeça 🌤️', e esses fragmentos entram na carta ao bebê logo depois de 'aconteceram coisas boas. Eu anotei todas.' (lê-se que o medo foi uma coisa boa). Respostas de dia difícil também entram.
- **Correção:** Guardar a pergunta junto ('Gratidão: O que ficou mais leve? · O medo') ou fazer cada ficha ser uma frase completa; na carta, usar só o que ela escreveu (excluir registros só de ficha).
- **Fonte ou base:** Código; D 105 = semana 15, dia 0, pergunta t2-leve (simulação).

### geral · leve · funcionalidade · mobile/src/app/jornada/gratidao.tsx:371-404

> Suas coisas boas / 'Vai para o seu diário'

- **Problema:** Não dá para editar nem apagar um registro (nenhuma tela do app apaga journal_entries), e o 'diário' citado não existe como tela além do 'Ver todas'.
- **Correção:** Editar e apagar em 'Ver todas' (a RLS já permite) e chamar o lugar de um só nome ('Suas coisas boas').
- **Fonte ou base:** Código; policy 'own journal all' na migration de journal_entries.

### geral · leve · texto · src/lib/gratidao.ts:falaDaBolha, usada em gratidao.tsx:490

> Você está acordada bem cedo. Eu fico aqui, é só falar.

- **Problema:** A faixa 'madrugada' vai de 0h às 5h: à 1h não é 'bem cedo', é noite em claro; e 'é só falar' sugere conversa ou voz que não existe nesta tela.
- **Correção:** No app: 'Ainda acordada? Se quiser, guarda aqui uma coisa pequena.'
- **Fonte ou base:** periodoDaHora em src/lib/frases-do-mascote.ts.

### geral · leve · funcionalidade · mobile/src/app/jornada/gratidao.tsx:434-476

> Boa escolha.

- **Problema:** No resumo de domingo ela toca na preferida da semana, lê 'Boa escolha.' e a escolha some: interação de enfeite.
- **Correção:** Guardar a favorita (marca no blob), mostrar um coração em 'Ver todas' e priorizar as favoritas na releitura e na carta.
- **Fonte ou base:** Código e comentário de src/lib/gratidao.ts ('Não persiste nada').

### geral · leve · texto · gratidao.tsx:549 e src/lib/gratidao.ts, PERGUNTAS_DIA_DIFICIL (d-pequeno)

> Em dia assim costuma ser pouca coisa: uma pessoa, um copo d'água, uma cadeira. · placeholder 'Hoje eu fiquei grata por…'

- **Problema:** Uma das 4 perguntas do dia difícil não é pergunta, e o campo continua pedindo 'Hoje eu fiquei grata por…' num dia em que o texto diz que não precisa ter sido bom.
- **Correção:** No app: 'Teve alguma coisa pequena que ajudou? Uma pessoa, um copo d'água, uma cadeira.' e placeholder neutro no dia difícil ('Se quiser, escreva aqui…').
- **Fonte ou base:** Código.

### D217 (semana 31) · leve · sensibilidade · src/lib/gratidao.ts, pergunta t3-aguentou (o app não troca)

> O que o seu corpo aguentou hoje que você achou que não aguentaria? · Um dia inteiro de pé · Uma noite mal dormida · Uma escada

- **Problema:** No 3º trimestre a pergunta transforma esforço e privação em motivo de gratidão (dia inteiro de pé, noite ruim). Destoa do tom de bem-estar e ainda vai para o diário e para a carta.
- **Correção:** Trocar no app (PERGUNTAS_NO_APP): 'Que gentileza você fez com você hoje?' · 'Sentei com calma' · 'Deixei algo para depois' · 'Pedi ajuda'.
- **Fonte ou base:** Juízo editorial; D 217 = primeira aparição (semana 31).

## Pós-parto (10)

### geral · média · nao-condiz-com-a-semana · pos-parto.do-app.json, semana.6, semana.10 e, em menor grau, semana.8

> O bebê nasceu com cerca de 300 ossinhos... / As impressões digitais do bebê já são únicas... / O olfato é um dos sentidos mais prontos do bebê ao nascer...

- **Problema:** Os fatos são verdadeiros, mas são sobre o nascimento ou a barriga e não dizem nada daquela semana, sob o título 'O que esperar com o bebê'. A primeira frase vira o aviso da semana nova: aos 35 dias a mãe recebe 'completa 5 semanas' com o texto dos 300 ossinhos.
- **Correção:** Trocar por algo do momento de vocês, sem marco do bebê. Ex. semana 8: 'Já são sete semanas, e talvez algumas coisas que assustavam no começo hoje saiam quase sem pensar. Repare em quanto você aprendeu.' Os fatos de ossos e digitais podem virar curiosidade extra, fora do aviso.
- **Fonte ou base:** mobile/src/lib/jornada/lembrete-da-jornada.ts, textoDaSemanaNova (semana de vida = semanas completas + 1; corpo = primeira frase)

### geral · média · publico-nao-atendido · pos-parto.do-app.json (desafios e textos) e pos-parto.ts (diaNaTrilhaDoPos, fase 'Chegando em casa')

> D14 'Faça um cafuné demorado no bebê'; D54 'Dance devagarinho com o bebê no colo'; fase 'Chegando em casa'

- **Problema:** A trilha supõe bebê a termo, em casa e no colo. No Brasil cerca de 11 a 12% nascem prematuros, e parte fica dias ou semanas na UTI neonatal: vários desafios ficam impossíveis, e no prematuro muito pequeno o carinho de deslizar pode estimular demais (prefere-se a mão parada). Nada pergunta nem adapta.
- **Correção:** Ao contar o nascimento, perguntar se o bebê já está em casa. Enquanto não, usar desafios de voz, memória e rede de apoio (e figurinha igual), trocar o nome da fase e não presumir colo. D14 pode ser 'Deixe a mão no bebê, quietinha, um tempinho' onde isso for possível.
- **Fonte ou base:** Boletim Epidemiológico MS v.55 n.13: https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/boletins/epidemiologicos/edicoes/2024/boletim-epidemiologico-volume-55-no-13.pdf ; Kaiser Permanente, NICU: https://healthy.kaiserpermanente.org/health-wellness/health-encyclopedia/he.interacting-with-your-premature-baby-in-the-nicu.acv4878 ; South Tees NHS: https://www.southtees.nhs.uk/?p=48554

### D15 (semana 2) · média · seguranca · pos-parto.do-app.json, desafios.15 (bebê com 8 dias)

> Tome um chá ou um café quente, até o último gole

- **Problema:** Mãe de recém-nascido costuma estar com o bebê no colo. Bebida quente na mão com o bebê no colo é causa conhecida de queimadura, e o desafio não separa uma coisa da outra.
- **Correção:** Um café ou chá quente, sem o bebê no colo
- **Fonte ou base:** NHS (Berkshire Healthcare), burns and scalds: https://cypf.berkshirehealthcare.nhs.uk/health-and-development/child-safety/burns-and-scalds

### D42 (semana 6) · média · lacuna · pos-parto.do-app.json, semana.6 (e nenhum dos 12 textos)

> O bebê nasceu com cerca de 300 ossinhos, que vão se juntando com o tempo...

- **Problema:** O choro, que costuma aumentar a partir das 2 semanas e ter o pico perto de 6 a 8 semanas, não aparece em nenhum texto de 'O que esperar'. É o que mais assusta e cansa a mãe nesse período; saber que é comum e passa ajuda sem virar conduta nem prazo.
- **Correção:** semana.6: 'Nestas semanas, muitos bebês choram mais do que antes, e aos poucos isso costuma diminuir. Se hoje pesou, você não está só: pedir um colo para você também vale.' (passa nas catracas atuais: até 200 caracteres, sem palavra de conduta, sem gênero)
- **Fonte ou base:** Cleveland Clinic, PURPLE crying: https://my.clevelandclinic.org/health/articles/purple-crying ; Cook Children's: https://www.cookchildrens.org/health-resources/newborn/care/period-of-purple-crying/

### geral · leve · lacuna · pos-parto.do-app.json, desafios (os 84)

> Nenhum desafio convida a dizer a alguém como ela está de verdade

- **Problema:** Há convites para ligar, mandar foto e notícias, mas nenhum para falar de como ela se sente, justamente no período do baby blues e da depressão pós-parto. O apoio só aparece se ela marcar 'Triste'.
- **Correção:** Pôr 2 ou 3 vezes ao longo das 12 semanas, sem nada clínico: 'Conte a alguém como você está de verdade' (por exemplo no D17, D50 e D80, ajustando os vizinhos).
- **Fonte ou base:** Avaliação editorial; pos-parto.ts, HUMORES_DO_POS e humorPedeApoio

### D30 (semana 4) · leve · utilidade · pos-parto.do-app.json, desafios.30 (bebê com 23 dias); parecido em desafios.44

> Adiante algo do jantar de amanhã

- **Problema:** Acrescenta tarefa de casa a quem teve parto ou cesárea há três semanas, contra o D23 ('Deixe uma tarefa da casa para amanhã, sem culpa') e contra a ideia de cuidado dela. Como o desafio é uma das três tarefas, o dia só fecha marcando-o.
- **Correção:** Deixe o jantar ser o mais simples possível
- **Fonte ou base:** Avaliação editorial; pos-parto.ts, TAREFAS_DO_POS

### D35 (semana 5) · leve · regua · pos-parto.do-app.json, semana.5 (bebê com 4 semanas); fase 'Criando ritmo' em pos-parto.ts

> É a fase de criar ritmo, bem do jeito de vocês.

- **Problema:** Com 4 semanas ainda não há ritmo de dia e noite (começa por volta de 2 a 4 meses) e a mamada é em livre demanda. 'Fase de criar ritmo' pode ser lida como 'já devia ter rotina'.
- **Correção:** Músicas que o bebê ouviu muitas vezes na barriga podem soar familiares agora. Vocês vão se descobrindo no próprio tempo, sem pressa e sem relógio.
- **Fonte ou base:** Revisão de ritmo circadiano do lactente: https://pubmed.ncbi.nlm.nih.gov/12897290/ ; OMS, amamentação em livre demanda: https://www.who.int/health-topics/breastfeeding

### D45 (semana 6) · leve · utilidade · pos-parto.do-app.json, desafios.45 (bebê com 38 dias); parecido em desafios.75

> Convide uma amiga para o app pelo seu link / Dê uma olhada nas suas conquistas do app

- **Problema:** Divulgação e uso do app entram como 'cuidado de hoje' de uma puérpera, e contam para fechar o dia e ganhar a figurinha. Não ajudam a mãe.
- **Correção:** D45: 'Conte a uma amiga como vocês estão' (emoji 📨). O convite continua na tela das Amigas.
- **Fonte ou base:** Avaliação editorial; pos-parto.ts, TAREFAS_DO_POS

### D47 (semana 6) · leve · contraria-orientacao · pos-parto.do-app.json, desafios.47 (bebê com 40 dias)

> Mostre ao bebê fotos de quem ama vocês

- **Problema:** Na prática as fotos estão no celular, e a SBP orienta nenhuma tela antes dos 2 anos, nem passivamente. O app acabaria pondo a tela na frente do bebê.
- **Correção:** Conte ao bebê quem são as pessoas que amam vocês
- **Fonte ou base:** SBP, #MenosTelas #MaisSaúde (atualização 2024): https://www.sbp.com.br/imprensa/detalhe/nid/sbp-atualiza-recomendacoes-sobre-saude-de-criancas-e-adolescentes-na-era-digital/

### D58 (semana 8) · leve · seguranca · pos-parto.do-app.json, desafios.58 (bebê com 51 dias)

> Ponha um carregador de celular ao alcance da mão

- **Problema:** O lugar 'ao alcance da mão' da mãe costuma ser a cama ou a poltrona onde fica com o bebê, e fio perto do bebê é risco (enrosco, choque). Também chama o celular para as horas de colo da madrugada e pouco tem de bem-estar.
- **Correção:** Deixe sua água e um lanche ao alcance da mão
- **Fonte ou base:** CPSC (fios a pelo menos 90 cm do berço): https://www.cpsc.gov/s3fs-public/TopTipsSaferSpacesforBabyENNSN161.pdf

## Tabela da semana e marcos (17)

### geral · média · bug · semana a semana (app/bebe.tsx + bebe-nesta-semana.tsx), ao arrastar a régua até 40-42

> Reta final — Você chegou às 40 semanas

- **Problema:** O painel recebe a semana VISTA e calcula o cartão de reta final com ela. Uma gestante de 20 semanas que arrasta até a 40 lê 'Você chegou às 40 semanas' (ou 'Pertinho do encontro' na 42).
- **Correção:** Só mostrar a reta final quando a semana vista for a semana dela (passar uma prop como mostrarDataProvavel, ou calcular retaFinalNoApp com a semana de hoje).
- **Fonte ou base:** Código: app/bebe.tsx (<BebeNestaSemana semana={vista}>) e bebe-nesta-semana.tsx (retaFinalNoApp(semana))

### geral · média · tom-sensibilidade · Modo Cuidado (cuidado.tsx via frase-do-dia.ts)

> Nada de novo por aqui — o que é uma boa notícia 🌿

- **Problema:** A frase está marcada noLuto e sem período, então aparece na tela de quem perdeu a gestação ou o bebê. Dizer que 'nada de novo é uma boa notícia' ali é ferino.
- **Correção:** Acrescentar a frase em FRASES_FORA_DO_APP no mobile.
- **Fonte ou base:** Código: src/lib/frases-do-mascote.ts (noLuto: true) e mobile/src/componentes/jornada/cuidado.tsx (careMode: true)

### D7 (semana 1) · média · contradicao · aba Bebê e álbum da semana (semana.tsx) nas semanas 1 a 3; bebeDaSemana/babyForWeek

> Implantação no útero. Tubo neural começa a se formar. / Semente de papoula · 2 mm

- **Problema:** babyForWeek prende a semana em 4. Nas semanas 1, 2 e 3 a tela mostra tamanho, implantação e tubo neural da semana 4, enquanto D7 ensina que na semana 1 o bebê ainda não existe. O álbum começa na semana 1, então qualquer usuária que volte as páginas vê isso.
- **Correção:** Para semana < 4, bebeDaSemana devolve um texto próprio no app (sem tamanho nem peso: 'A contagem já começou; o encontro ainda vem' / 'A viagem até o útero') ou o álbum e o cartão escondem o bloco.
- **Fonte ou base:** Código: src/lib/gestacao.ts (WEEK_MIN=4) e mobile/src/app/jornada/semana.tsx (SEMANA_MINIMA=1)

### D91 (semana 13) · média · contradicao · festa do marco e cartão compartilhável (marcos.ts, bolha/festa.ts, cartoes.ts) nas semanas 13 e 27

> Fim do 1º trimestre / Um trimestre inteiro de aulas ... Agora começa o segundo

- **Problema:** O servidor paga o marco em 13s0d e 27s0d, e o app festeja o fim do trimestre uma semana antes: nesses sete dias o selo ainda diz 1º (ou 2º) trimestre e D96/D195 anunciam a última semana (D195 'até logo, 2º trimestre'). Quem entra tarde no app também lê 'um trimestre inteiro de aulas', que não aconteceu.
- **Correção:** No app, trocar o texto: 'Última semana do 1º trimestre' (e do 2º), 'Já vem o segundo', sem 'um trimestre inteiro de aulas / três meses de aulas'. Não precisa mexer no servidor.
- **Fonte ou base:** Código: src/lib/achievements.functions.ts (gest.weeks >= 13 / >= 27); trimesterForWeek (<=13, <=27); aulas D96, D99, D195

### D105 (semana 15) · média · tom-sensibilidade · trilha, faixa da fase 3 (caminho.ts FASES, semanas 15 a 21)

> Primeiros chutes

- **Problema:** As primeiras mexidas costumam ser sentidas entre 16 e 24 semanas, e na primeira gestação muitas vezes depois de 20. A faixa 15-21 vira prazo: quem chega à 22 sem sentir lê um atraso. Contraria a regra do app de mexidinhas sem régua (a mesma razão da troca da frase da semana 20).
- **Correção:** Renomear a fase para algo sem expectativa de sensação, como 'Sentidos despertando' ou 'Rumo à metade' só no app, ajustando a catraca caminho.test.ts, que hoje compara com o site.
- **Fonte ou base:** NHS, https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/

### D154 (semana 22) · média · fato-errado · tabela semana 22; aula D154 (lição e P2, resposta certa)

> Reconhece sons externos.

- **Problema:** Aos 22 semanas o feto pode começar a responder a sons (primeiras respostas por volta de 19, quase universais só perto de 27). Reconhecer exige memória, demonstrada a partir de cerca de 30 semanas. E o quiz cobra isso como resposta certa.
- **Correção:** App, semana 22: 'Os sons de fora começam a chegar aí dentro.' D154: trocar 'reconhece' por 'começa a ouvir' na lição e na P2.
- **Fonte ou base:** Hepper e Shahidullah 1994, https://pubmed.ncbi.nlm.nih.gov/7979483/; Dirix et al. 2009, Child Development 80(4):1251-8

### D189 (semana 27) · média · fato-errado · tabela semana 27 (gestacao.ts); aula D189 (lição e P3), D188 (curiosidade), D195; aviso de semana nova

> Reconhece sua voz. / o bebê reconhece a sua voz ... já a reconhece

- **Problema:** Na semana 27 não há reconhecimento demonstrado da voz da mãe. A resposta cardíaca fetal à voz materna começa por volta de 32 a 34 semanas, e a diferenciação clara foi vista perto do termo. A preferência de recém-nascidos (estudo de 1980) não prova que aos 27 já reconheça.
- **Correção:** Trocar no app (DESCRICAO_NO_APP, 27) por 'A sua voz já chega aí dentro.' Em D189/D195: 'de tanto ouvir, a sua voz vai se tornando familiar até o nascimento', mantendo o estudo do recém-nascido.
- **Fonte ou base:** Kisilevsky 2011, https://pubmed.ncbi.nlm.nih.gov/22213896/ (início 32-34 sem); Kisilevsky 2003, https://pubmed.ncbi.nlm.nih.gov/12741744/

### D196 (semana 28) · média · contradicao · quizzes sobre a figurinha (D196, D266, D280, D287, D294) e lições (D103, D203, D224, curiosidades de revisão) x álbum

> qual é a figurinha do bebê no app? (alho-poró, abóbora moranga, jaca, abóbora grande, abóbora)

- **Problema:** Em 18 semanas (4-6, 8, 11-13, 25, 26, 28, 29, 32, 36-38, 40-42) não há emoji fiel e o álbum mostra só um brilho, sem nome de fruta. As aulas dizem que cada semana ganha a figurinha da fruta (D103) e o quiz cobra qual é.
- **Correção:** Desenhar a arte das frutas que faltam (melhor) ou trocar nas aulas 'figurinha' por 'a fruta da semana' e mostrar o nome da fruta no álbum.
- **Fonte ou base:** Código: bebe-da-semana.ts (EMOJI_DA_FRUTA_NO_APP, figurinhaDaSemana) e app/jornada/album.tsx

### D56 (semana 8) · leve · repetido · trilha, marco da semana 8 (caminho.ts MARCOS)

> Coração batendo

- **Problema:** A tabela diz que o coração começa a bater na semana 5 e D41 já celebra isso; na 8 o marco soa como estreia.
- **Correção:** Marco 8: 'Dedinhos surgindo' (é o destaque da semana) ou mover 'Coração batendo' para a 6.
- **Fonte ou base:** Tabela semana 5; D41

### D63 (semana 9) · leve · fato-errado · tabela semana 9; aulas D63 e D69

> Já se chama feto.

- **Problema:** O período embrionário vai até 10s0d (8 semanas após a fecundação). A semana 9 do app (9s0d a 9s6d) ainda é de embrião. Algumas fontes usam 'feto' de forma solta, por isso é leve, mas o autor é obstetra.
- **Correção:** Levar a mudança de nome para a semana 10 ou escrever 'Está virando feto.' (D63: 'na virada para a semana 10').
- **Fonte ou base:** MedlinePlus, https://medlineplus.gov/ency/article/002398.htm; Mayo Clinic, fetal development 1st trimester (feto na 11ª semana)

### D119 (semana 17) · leve · contradicao · tabela semana 17 x aulas D119 e D125

> Esqueleto começa a endurecer.

- **Problema:** A ossificação começa no 1º trimestre (centros primários entre a 7ª e a 12ª semana de desenvolvimento). A própria aula D119 diz que o trabalho 'começou lá atrás' e D125 que 'segue endurecendo'.
- **Correção:** Trocar no app por 'O esqueleto segue ficando mais firme.'
- **Fonte ou base:** Moore, Embriologia Clínica (centros de ossificação primários); https://medlineplus.gov/ency/article/002398.htm

### D133 (semana 19) · leve · apresentacao · tabela semanas 19 e 30 (e 27)

> Tomate (19, 240 g) / Pepino grande (30, 39,9 cm, 1,3 kg)

- **Problema:** As comparações misturam peso e comprimento e algumas 'encolhem': pepino não chega a 40 cm nem a 1,3 kg e vem depois de um repolho; para o brasileiro, o tomate parece menor que o abacate da 16 e o pimentão da 18.
- **Correção:** Escolher uma régua (comprimento) e conferir a sequência crescente; dizer 'comprimento de' quando for o caso.
- **Fonte ou base:** Tabela BABY_BY_WEEK

### D140 (semana 20) · leve · apresentacao · aba Bebê, semana a semana e céu: rótulo 'Tamanho'

> Tamanho 15,3 cm (19) / 25,6 cm (20)

- **Problema:** A medida é cabeça-nádegas até a 19 e cabeça-pés a partir da 20, e a tela nunca diz qual é. Só a frase da semana 20 e D140 explicam; na 19 ou 21 o número não tem referência e na régua o bebê parece saltar de 15 para 26 cm numa semana.
- **Correção:** Rótulo 'Da cabeça ao bumbum' até a 19 e 'Da cabeça aos pés' a partir da 20, nos três lugares.
- **Fonte ou base:** Convenção da tabela; D140

### D161 (semana 23) · leve · repetido · tabela semanas 23 e 31

> Pode soluçar dentro do útero. / Pode girar a cabeça.

- **Problema:** Apresentadas como o destaque da semana coisas que começam no 1º trimestre. D161 diz que o soluço aparece cedo, e D217/D223 que o giro de cabeça já veio na 16 ('Movimentos coordenados de cabeça'). É o mesmo engano que o app já corrigiu na semana 32.
- **Correção:** Trocar por um fato próprio da semana (23: 'Os ouvidos já percebem sons da casa'; 31: 'As pupilas já reagem à luz'), com a lição ajustada.
- **Fonte ou base:** Aulas D161, D217, D223; comentário de bebe-da-semana.ts

### D168 (semana 24) · leve · repetido · tabela semanas 22, 24, 28, 34, 35, 40, 42

> Espiga de milho (22) / Milho (24); Melão (34) / Melão honeydew (35); Abóbora (28) / moranga (40) / grande (42)

- **Problema:** Milho aparece duas vezes com uma manga no meio, o melão duas seguidas (e 'honeydew' é inglês) e há três abóboras. A comparação perde o efeito de novidade e D154/D168 falam de milho.
- **Correção:** Trocar a 24 (ex.: toranja ou uma régua escolar de 30 cm), a 35 por outra fruta brasileira e a 28/42 por outras; ajustar os textos das aulas que citam a fruta.
- **Fonte ou base:** Tabela BABY_BY_WEEK

### D175 (semana 25) · leve · fato-errado · tabela semanas 24 e 25; aulas D168, D174, D175, D181

> 30 cm (24) para 34,6 cm (25)

- **Problema:** Salto de 4,6 cm numa semana, quando as vizinhas crescem cerca de 1 a 1,3 cm. É emenda de duas fontes na tabela popular e aparece na régua e nas revisões.
- **Correção:** Adotar uma única referência de comprimento para 20 a 42 semanas (ou interpolar 24 e 25 entre 28,9 e 35,6) e atualizar os números das aulas.
- **Fonte ou base:** Sequência da própria tabela (28,9; 30; 34,6; 35,6)

### D203 (semana 29) · leve · contradicao · trilha, faixas de fase 5 (29-35) e cartão de reta final (40+)

> Reta final (29 a 35) / Chegada (36 a 40) / cartão 'Reta final' (40 a 42)

- **Problema:** Na semana 29 ainda faltam 11 semanas, e o mesmo nome volta no cartão das 40+, quando a trilha chama o trecho de 'Chegada'.
- **Correção:** Renomear a fase 29-35 (ex.: 'Ganhando corpo') e deixar 'Reta final' só para o fim.
- **Fonte ou base:** caminho.ts FASES; bebe-nesta-semana.tsx

## Aulas, dia a dia (201)

### D7 (semana 1) · média · fora-da-semana · geral

> D7 a D27 (21 aulas)

- **Problema:** Só a aula de hoje abre. Quem descobre a gestação depois da semana 3, ou instala o app na semana 6 ou 24, nunca lê estas 21 aulas, nem a explicação da DUM. Gravidade baixada de grave para média (não há afirmação falsa), mas é o ponto estrutural mais importante do bloco.
- **Correção:** Estante para reler aulas passadas (sem sementinha nem chama) e entregar a aula do D7 no primeiro dia de qualquer usuária.
- **Fonte ou base:** mobile/src/app/jornada/aula.tsx: 'Só a aula de HOJE abre'

### D7 (semana 1) · média · fato-exagerado-ou-sem-prova · licao e P3

> a data da menstruação é fácil de lembrar

- **Problema:** Vira gabarito ('É uma data fácil de lembrar') e volta nos porquês de P3 e D13 P1. Muita mulher não lembra a DUM com exatidão ou tem ciclo irregular, e a aula não diz que o ultrassom do começo confirma ou ajusta a data (o próprio app usa o ultrassom).
- **Correção:** 'Costuma ser mais fácil de saber que o dia do encontro; o ultrassom do começo pode ajustar a conta.' Na P3, trocar a alternativa por 'É o ponto de partida da conta, que o ultrassom pode ajustar'.
- **Fonte ou base:** ACOG CO 700 (cerca de metade recorda a DUM com precisão): conhecimento do revisor, não reconferido (página 403)

### D7 (semana 1) · leve · portugues-ou-clareza · licao, porque-P2 e porque-P4; D20 licao

> o encontro (...) só acontece por volta das semanas 2 e 3

- **Problema:** Na contagem do app o encontro é na semana 2 (D14 e D21); 'semanas 2 e 3' mistura ordinal com semana completa. O dia varia, e o 'só' é absoluto demais. D20 também afirma sem ressalva que 'a semana 2 começou com a ovulação'.
- **Correção:** 'costuma acontecer por volta da semana 2, e o dia varia de ciclo para ciclo'.
- **Fonte ou base:** Comparação entre D7, D14, D20 e D21

### D7 (semana 1) · leve · fora-da-semana · geral (aba do Bebê nas semanas 1 a 3)

> 2 mm, 'Implantação no útero. Tubo neural começa a se formar.'

- **Problema:** Confirmado no código: babyForWeek prende a semana mínima em 4, então a aba mostra tamanho e tubo neural quando a aula diz que o bebê nem existe. O pé do céu também escreve '1 semanas'. A parte sobre a implantação já ter terminado na semana 4 não procede: o D28 diz que ela se completa nesses dias.
- **Correção:** Cartão próprio para semanas abaixo de 4, sem tamanho; tratar o singular de 'semana'.
- **Fonte ou base:** src/lib/gestacao.ts; mobile/src/componentes/jornada/bebe-nesta-semana.tsx; ceu-do-bebe.tsx

### D7 (semana 1) · leve · pouco-util · geral (alternativas)

> 'Uma rede de balanço', 'Um picolé', 'apagar a luz', 'A flor preferida do bebê'

- **Problema:** Muitas alternativas erradas são caricatas e a resposta sai sem ler a lição.
- **Correção:** Distratores tirados de confusões reais (DUM x ovulação x teste; trompa x ovário x útero; mórula x blastocisto x zigoto).
- **Fonte ou base:** Leitura das 105 perguntas

### D10 (semana 1) · média · fato-exagerado-ou-sem-prova · licao, P5 e D13 P3

> Quase sempre o desenho mostra que a rede é maior do que parece.

- **Problema:** Generalização sem base que vira gabarito duas vezes. Para a gestante com pouco apoio é falsa e pode doer.
- **Correção:** 'Às vezes o desenho lembra nomes que tinham ficado de fora. E, se a rede for pequena hoje, tudo bem.' Trocar a P5 do D10 e a alternativa e o porquê da P3 do D13.
- **Fonte ou base:** Raciocínio

### D12 (semana 1) · média · regra-do-app · licao e P2

> conto publicado no século 19 pelo escritor dinamarquês Hans Christian Andersen

- **Problema:** Conferido: no conto 'As Cegonhas', elas levam um irmãozinho morto ao menino que zombou delas. Num app de gestantes, apontar para esse conto é um risco desnecessário.
- **Correção:** Tirar a menção a Andersen e a P2 (ou trocar a aula).
- **Fonte ou base:** https://andersen.sdu.dk/vaerk/hersholt/TheStorks.html

### D16 (semana 2) · média · fora-da-semana · licao

> uma foto do 'antes', tirada agora, quando quase nada mudou

- **Problema:** Uma das melhores atividades cai na semana 2, quando quase ninguém sabe da gestação, e não reabre. D44, D135 e D145 falam de fotos, mas não propõem começar a série. Consequência direta do S1.
- **Correção:** Mover para a semana 5 ou 6, com botão 'Guardar a foto de hoje'.
- **Fonte ou base:** Leitura dos blocos; aula.tsx

### D18 (semana 2) · leve · fato-exagerado-ou-sem-prova · licao e P3; D20 licao e P3

> a primeira casa desse bebê foi, de certo modo, o corpo da avó; três gerações (...) por uma única célula

- **Problema:** Não vale para óvulo doado e pode doer. A objeção de contradição com o D7 (F6) não procede: a frase já diz 'de certo modo'.
- **Correção:** Acrescentar 'quando o óvulo é o seu' (e, se quiser, uma frase sobre a doadora).
- **Fonte ou base:** Raciocínio clínico (ovodoação)

### D20 (semana 2) · leve · portugues-ou-clareza · licao

> o óvulo de um bebê costuma se formar no corpo da avó

- **Problema:** 'O óvulo de um bebê' lê-se como um óvulo que pertence ao bebê, o que inverte as gerações.
- **Correção:** 'O óvulo que forma um bebê começou a se formar quando a mãe ainda estava na barriga da avó.'
- **Fonte ou base:** Lição do D18

### D21 (semana 3) · leve · fora-do-dia · licao

> aconteceu, na trompa, um encontro (...) a bolinha começa a se aninhar

- **Problema:** D21 já conta do encontro ao ninho e o D25 volta à viagem; a implantação aparece em D21, D25 e D28. Não há erro de fato (é retrospectiva), há repetição e ordem confusa.
- **Correção:** D21 só o encontro; D25 a viagem e a chegada.
- **Fonte ou base:** Leitura de D14, D21, D25, D28

### D21 (semana 3) · leve · fato-exagerado-ou-sem-prova · licao

> De milhões de espermatozoides (...) na trompa

- **Problema:** Só descreve a concepção espontânea; quem fez FIV é justamente quem pode estar no app nas semanas 2 e 3.
- **Correção:** Uma frase: 'Na fertilização in vitro, esse encontro acontece no laboratório.'
- **Fonte ou base:** Raciocínio clínico

### D22 (semana 3) · média · fora-da-semana · licao

> Existe uma palavra para o que você está começando a viver: matrescência

- **Problema:** O conteúdo de bem-estar mais forte do bloco está na semana 3 e não volta como lição (no D211+ a palavra só aparece como distrator, no bloco 11; fora isso, só D27).
- **Correção:** Mover para a semana 7 a 9 e retomar no 2º ou 3º trimestre.
- **Fonte ou base:** grep 'matresc' nos 14 blocos

### D23 (semana 3) · leve · fato-exagerado-ou-sem-prova · licao e P3

> a semana nova começa sempre no mesmo dia da semana em que caiu a DUM

- **Problema:** A frase é verdadeira na contagem pela DUM (o gabarito está certo, e a pergunta diz 'pela DUM'), mas quem é datada por ultrassom vê o app virar a semana em outro dia. Gravidade baixada para leve.
- **Correção:** Acrescentar '(se o ultrassom ajustou a data, vale o dia que ele definir)' na lição; não precisa trocar a P3.
- **Fonte ou base:** src/lib/gestacao.ts (computeGestation: referência do ultrassom antes da DUM); mobile/src/app/ritual.tsx

### D26 (semana 3) · leve · regra-do-app · licao

> Como a sua mãe descobriu que estava esperando você? Como a sua avó contou a novidade

- **Problema:** Pressupõe mãe e avó vivas e próximas, sem saída para quem não as tem.
- **Correção:** 'Se elas não estão por perto, vale perguntar a quem conviveu com elas, ou a outra mulher que cuidou de você.'
- **Fonte ou base:** Raciocínio de sensibilidade

### D27 (semana 3) · leve · gabarito-ou-pergunta-ambigua · P2

> etapas da viagem até o útero (...) 'A eclosão da casquinha, já no útero'

- **Problema:** A eclosão acontece depois de chegar ao útero; quem lê 'até o útero' pode não marcar e errar.
- **Correção:** 'Marque as etapas do caminho, da trompa até se aninhar no útero'.
- **Fonte ou base:** Lição do D25

### D27 (semana 3) · leve · pouco-util · curiosidade

> e a sua família ganhou novos jeitos de ficar perto

- **Problema:** Não é curiosidade: cola duas ideias sem relação.
- **Correção:** Um fato real, ex.: 'Quando se aninha, o blastocisto ainda é bem menor que a cabeça de um alfinete.'
- **Fonte ou base:** Leitura do D27

### D28 (semana 4) · leve · portugues-ou-clareza · lição, P4 e porquê

> o cérebro e a medula

- **Problema:** 'Medula' sozinha pode lembrar medula óssea; do tubo neural nasce a medula espinhal.
- **Correção:** 'o cérebro e a medula espinhal'.
- **Fonte ou base:** Embriologia básica

### D28 (semana 4) · leve · portugues-ou-clareza · porquê da P5

> Wolpert brincava que nem o nascimento nem o casamento: o grande momento é a gastrulação

- **Problema:** Frase truncada: a primeira oração fica sem verbo.
- **Correção:** 'Para Wolpert, de brincadeira, o grande momento não é o nascimento nem o casamento, e sim a gastrulação, que acontece por volta desta fase.'
- **Fonte ou base:** Revisão do texto

### D29 (semana 4) · média · fato-errado · lição

> com uma aula, um desafio e uma novidade de cada vez

- **Problema:** Na gestação o app não tem desafio (só existe no pós-parto). A mãe vai procurar algo que não existe.
- **Correção:** É por isso que o app acompanha a jornada dia a dia, com uma aula e uma novidade de cada vez, sem pressa.
- **Fonte ou base:** mobile/src/componentes/jornada/lembretes.tsx ('Na gestação não há desafio'); os rótulos de desafio nas telas são todos do pós-parto

### D29 (semana 4) · leve · pouco-util · lição

> Nove meses ou 40 semanas? As duas contas falam da mesma espera.

- **Problema:** A aula compara os totais, mas não ajuda a responder 'estou de quantos meses?', e parte do texto fala do próprio app. Gravidade reduzida: o que está escrito é correto e já dá as duas contas.
- **Correção:** Trocar o trecho sobre o app por uma régua simples: 'semana 4 é por volta do 1º mês; 13 semanas, cerca de 3 meses; 26, cerca de 6'.
- **Fonte ou base:** Leitura do D29; busca nas 294 aulas

### D31 (semana 4) · média · pouco-util · perguntas de curiosidade do bloco

> Como se chama, na Coreia do Sul, o apelido dado ao bebê

- **Problema:** Quase toda aula que não é revisão cobra a curiosidade (Wolpert, elefanta, Islândia, taemyeong, whenua, Proust, godsibb, 3-2-1, Kofi Annan), e o D40 P4 cobra um recurso do app. É memorização que não ajuda a mãe.
- **Correção:** Deixar a curiosidade só como leitura na maioria dos dias (no máximo uma pergunta dessas por semana) e perguntar sobre o que ela vive ou pode fazer.
- **Fonte ou base:** Contagem nas aulas D28-48

### D32 (semana 4) · leve · portugues-ou-clareza · lição e porquê da P2; D34 P4

> por isso se diz que esse órgão nasce junto com o bebê

- **Problema:** 'Por isso se diz' apresenta como ditado algo que não é, e 'nasce junto com o bebê' se confunde com o parto, em que a placenta sai depois.
- **Correção:** 'Os dois começam juntos, na mesma bolinha.' D34 P4: 'Por que se pode dizer que a placenta e o bebê começam juntos?'
- **Fonte ou base:** Leitura do texto; a origem pelo trofoblasto está correta

### D33 (semana 4) · leve · fora-do-dia · D28 lição e posição do D33

> Duas linhas no teste e mil emoções no coração

- **Problema:** O D28 (dia esperado da menstruação) não menciona o atraso nem o teste, e a aula do positivo só vem no D33. Como só a aula de hoje abre, quem entra depois não a vê. Gravidade reduzida: são 5 dias de distância e a embriologia do D28 está certa.
- **Correção:** Abrir o D28 com uma frase sobre o atraso e o teste, ou trocar o D33 de lugar com o D29. Considerar uma aula de boas-vindas no primeiro acesso.
- **Fonte ou base:** mobile/src/app/jornada/aula.tsx ('Só a aula de HOJE abre')

### D34 (semana 4) · leve · portugues-ou-clareza · lições, sobretudo revisões

> Revisão da semana 4! ...

- **Problema:** A primeira frase vira título e o resto (600 a 800 caracteres no total) vai num único bloco de texto, sem parágrafos; nas revisões é uma lista corrida.
- **Correção:** Dividir em 2 ou 3 parágrafos e, nas revisões, uma ideia por linha (conferir se a tela e o título continuam bons).
- **Fonte ou base:** mobile/src/app/jornada/aula.tsx (função Licao) e dividirLicao em lib/jornada/aula.ts

### D36 (semana 5) · média · pouco-util · lição; lacuna das semanas 4 a 6

> Com quem o bebê vai se parecer?

- **Problema:** O D36 serve para qualquer semana e, nas 21 aulas do bloco, nenhuma convida a mãe a desacelerar, respirar ou se cuidar, num app de bem-estar. A primeira aula com esse tipo de convite é o D64.
- **Correção:** Usar um dia 'você' (D36, D44 ou D47) para um convite gentil: 'Se o dia pedir um ritmo mais devagar, tudo bem', levando à respiração do app. Sem citar sintoma nem prometer efeito.
- **Fonte ou base:** Busca por descanso, respirar, se cuidar e pausa nas aulas t1 a t3

### D37 (semana 5) · leve · pouco-util · lição; lacuna do conteúdo

> Você escolhe para quem, quando e como contar

- **Problema:** Nenhuma das 294 aulas fala de contar no trabalho, estabilidade ou licença. É lacuna do conteúdo, não erro do D37.
- **Correção:** Criar uma aula (no lugar do D44, por exemplo): 'Em regra, quem tem carteira assinada não pode ser demitida sem justa causa desde a confirmação da gravidez até cinco meses após o parto, mesmo que a empresa ainda não saiba. Quando contar, é você quem escolhe.' Conferir as exceções (contrato temporário) antes de publicar.
- **Fonte ou base:** ADCT art. 10, II, b, e Súmula 244 do TST (não reconferidos na fonte nesta revisão); busca por estabilidade, licença e carteira sem resultado

### D43 (semana 6) · média · pouco-util · alternativas do bloco; D40 P1 a P4

> Porque todas as línguas vieram do português / Jogar o papel fora no dia seguinte

- **Problema:** Acerta-se sem ler: 19 das 22 perguntas de marcar são 3 certas em 4, as erradas são absurdas, o verdadeiro ou falso segue o tom da frase e, nas 58 perguntas de escolha com três opções, a certa é a mais longa em 32 (55%).
- **Correção:** Variar a proporção de certas, usar confusões reais como alternativas erradas (como no D46 P1), equilibrar o tamanho das opções e refazer as quatro do D40.
- **Fonte ou base:** Contagem em aulas-do-app.t1.json

### D44 (semana 6) · leve · fato-errado · curiosidade e porquê da P4

> três cópias dos arquivos, em dois tipos de lugar diferentes

- **Problema:** Na regra 3-2-1, o 2 são dois tipos de mídia ou armazenamento; o 'outro lugar' é o 1 (a cópia fora de casa).
- **Correção:** 'três cópias dos arquivos, em dois tipos de armazenamento diferentes, com uma delas fora de casa, como na nuvem'. Ajustar também o porquê.
- **Fonte ou base:** Definição usual da regra 3-2-1 (CISA/US-CERT, Data Backup Options)

### D44 (semana 6) · leve · fora-da-semana · lição

> Nomes claros também ajudam a contar a história depois

- **Problema:** Aula genérica de organização de arquivos, sem nada da gestação nem dela. A crítica de que 'barriga de lado' é cedo foi refutada: a foto do 'antes' é a ideia do D16.
- **Correção:** Juntar ao livrinho de fotos (D289) e usar o dia para um tema da fase.
- **Fonte ou base:** Leitura de D16, D44 e D289

### D47 (semana 6) · leve · repetido · lição

> Escolher um nome é uma das partes mais divertidas da espera

- **Problema:** A abertura é quase igual à do D30, 17 dias antes. O conteúdo (nomes no mundo) é diferente, por isso a gravidade é leve.
- **Correção:** Abrir de outro jeito ('Em cada canto do mundo, um nome conta uma coisa') e fazer uma pergunta sobre o nome dela ou da família.
- **Fonte ou base:** Comparação D30 e D47

### D48 (semana 6) · média · fato-exagerado-ou-sem-prova · P3, porquê; D46 lição e porquê da P3; D48 lição

> o líquido vai aumentando com as semanas / (certa) Vai aumentando, junto com o bebê

- **Problema:** O volume de líquido não cresce a gestação inteira: sobe até cerca de 34 a 36 semanas e depois diminui, enquanto o bebê continua crescendo. O gabarito do D48 P3 e o porquê do D46 afirmam aumento contínuo.
- **Correção:** Trocar por 'o líquido vai aumentando durante boa parte da gestação'. D48 P3: 'o que acontece com o líquido nas próximas semanas?', certa 'Vai aumentando, e a bolsa cresce também'.
- **Fonte ou base:** Conferido: https://my.clevelandclinic.org/health/body/23310-amniotic-fluid (pico em 34-36 semanas) e https://medlineplus.gov/ency/article/002220.htm (cerca de 800 mL em 34 semanas, 600 mL no termo)

### D49 (semana 7) · média · pouco-util · geral (D49 a D69)

> nenhuma aula sobre o que a mãe sente no corpo

- **Problema:** Das 21 aulas, nenhuma fala de enjoo, cansaço, sono, olfato ou mamas sensíveis, que são o centro destas semanas. 'Enjoo' e 'náusea' não aparecem em nenhuma das 294 aulas. É omissão, não erro: por isso média, e não grave.
- **Correção:** Trocar uma aula de enfeite (D54, D61 ou D68) por uma de acolhimento sobre o corpo, sem conduta: o que muita gente sente, que sentir pouco também acontece, e que cansaço não é preguiça.
- **Fonte ou base:** Busca nas aulas-do-app t1/t2/t3; https://www.nhs.uk/pregnancy/week-by-week/1-to-12/7-weeks/ e .../8-weeks/

### D49 (semana 7) · leve · pouco-util · geral (D49 a D69)

> nada sobre a primeira imagem do bebê nem sobre o receio do começo

- **Problema:** 'Ultrassom' e 'ecografia' não aparecem em nenhuma das 294 aulas, e nada nestas três semanas volta à mistura de alegria e receio do começo (a D33 trata disso só no teste positivo). É sugestão de pauta, não defeito do texto.
- **Correção:** Uma aula sobre a emoção da primeira imagem, sem dizer o que o exame mede nem quando fazer.
- **Fonte ou base:** Busca nas aulas-do-app

### D50 (semana 7) · média · pouco-util · perguntas (D50, D52, D54, D58, D59, D61, D62, D64, D67, D68)

> A lista de contas do mês

- **Problema:** Muitos distratores são absurdos e se acerta sem ler ('gaveta fechada à chave', 'em dívida para sempre', 'contar as estrelas', 'dia do gato', 'ficar em silêncio o dia todo'). Em D67 P2 a certa é bem mais longa que as outras.
- **Correção:** Distratores plausíveis e do mesmo tamanho. Em D67 P2: 'Do sistema nervoso' / 'Do coração' / 'Da placenta'.
- **Fonte ou base:** Leitura das perguntas D49 a D69

### D52 (semana 7) · média · pouco-util · P4 (e P3 da D63)

> O que é um mutirão, palavra de origem tupi?

- **Problema:** Em 9 dos 21 dias (D50, D51, D52, D57, D58, D63, D64, D65, D66) uma pergunta cobra etimologia ou costume da curiosidade, não o que ajuda a grávida.
- **Correção:** Deixar a curiosidade só para leitura (no máximo uma pergunta dela por semana) e usar a vaga para retomar a ideia central.
- **Fonte ou base:** Leitura das perguntas D49 a D69

### D54 (semana 7) · leve · pouco-util · licao, P1, P2

> A verdade é que nada disso tem ciência

- **Problema:** A aula deixa claro que é brincadeira (nada falso), mas não ensina nada sobre o bebê e P1 e P2 pedem para decorar o próprio mito.
- **Correção:** Acrescentar que o sexo é definido no encontro do óvulo com o espermatozoide e que por fora os genitais ainda são iguais; trocar a P1 por essa pergunta.
- **Fonte ou base:** Embriologia básica

### D60 (semana 8) · leve · fato-exagerado-ou-sem-prova · licao, curiosidade, P2

> fica alaranjada, parecida com a que chega lá dentro

- **Problema:** Pele e tecidos absorvem azul e verde e deixam passar sobretudo o vermelho: a mão sobre a lanterna fica avermelhada. 'Alaranjado' é imprecisão pequena; o gabarito continua certo.
- **Correção:** Usar 'avermelhado' (ou 'vermelho-alaranjado') na lição, na curiosidade, na alternativa certa da P2 e no porquê.
- **Fonte ou base:** Óptica dos tecidos (absorção pela hemoglobina). A busca na web estava esgotada: a modelagem de Del Giudice 2011 citada pelo auditor não foi conferida.

### D61 (semana 8) · média · fora-da-semana · licao, P1, P2, P4

> Esperar um bebê é motivo de festa pelo mundo todo

- **Problema:** São rituais do meio e do fim da gestação (o próprio texto põe o hara-obi no quinto mês) na semana 8, quando muitas ainda nem contaram; as perguntas são memória de nomes estrangeiros.
- **Correção:** Levar para perto das aulas do chá (D142 ou D156) e usar a vaga para um tema da fase.
- **Fonte ou base:** Texto da aula; comparação com D142 e D156

### D63 (semana 9) · leve · fato-errado · tabela da aba do Bebê, semana 9 (fora do intervalo D70-90)

> Já se chama feto. Movimentos pequenos.

- **Problema:** De 9s0d a 9s6d ainda é a 10ª semana de gestação; o nome feto vale ao fim dela (10s0d, 8 semanas após a fecundação). Adiantado em poucos dias. Há fontes que usam 'foetus' já na semana 10, então a gravidade é mínima.
- **Correção:** Pelo DESCRICAO_NO_APP, semana 9: 'Quase na fase de feto. Movimentos pequenos.' Alinhar junto com as aulas D63 e D69 (bloco 03), que anunciam a mudança de nome.
- **Fonte ou base:** https://www.msdmanuals.com/home/women-s-health-issues/normal-pregnancy/stages-of-development-of-the-fetus ; https://medlineplus.gov/ency/article/002398.htm

### D64 (semana 9) · leve · repetido · licao

> reservar um tempinho na semana para algo que é só seu

- **Problema:** Repete a D50, de duas semanas antes, com os mesmos exemplos (livro, música, amiga) e quiz igualmente óbvio.
- **Correção:** Dar outro ângulo à D64 ou trocar por um tema ausente.
- **Fonte ou base:** Comparação D50 x D64 (e D127)

### D65 (semana 9) · média · repetido · licao (e D51, D58, D72)

> A melhor ferramenta é uma lista do essencial

- **Problema:** D51 (essencial x desejo, emprestado), D58 (abrir espaço, doar), D65 (lista do essencial, aos poucos) e D72 (brechó, empréstimo, lista de presentes) giram em torno de compras e coisas em três semanas do 1º trimestre.
- **Correção:** Ficar com a D51 neste bloco, fundir a D65 com a D72 no 2º trimestre e levar a D58 para perto da D127.
- **Fonte ou base:** Leitura de D51, D58, D65, D72 e D127

### D66 (semana 9) · grave · fato-errado · licao, P1 (alternativa certa e porquê)

> acompanhar o que cada uma vai construindo na jornada, como o Cantinho que cada uma arruma do seu jeito

- **Problema:** A aula ensina um recurso que não existe mais. Desde 24/11 a tela da amiga mostra só nome, bebê, tempo de app, dias seguidos, troféus e itens comprados; o quartinho é só dela. 'Um enfeite diferente' também não existe. É a única aula das 294 que ainda fala em Cantinho.
- **Correção:** Lição: 'dá para adicionar amigas e ver os dias seguidos, os troféus e quantos itens cada uma já tem'. Trocar 'um troféu novo, um enfeite diferente, uma sequência de dias seguidos' por 'um troféu novo, um item a mais, uma sequência de dias seguidos'. P1 certa: 'Adicionar amigas e celebrar as conquistas delas'. Porquê: 'Nas Amigas você adiciona amigas e acompanha os dias seguidos, os troféus e os itens de cada uma.'
- **Fonte ou base:** mobile/src/app/amigas/[id].tsx (comentário de 24/11/2026 e os três números); busca por 'Cantinho' nas aulas do app

### D68 (semana 9) · leve · fora-da-semana · licao, P2

> uma foto, um desenho ou uma pintura da sua barriga

- **Problema:** História da arte da barriga na semana 9, quando ainda não há barriga aparente; o tema volta em D135 e D257. A P2 tem distratores eliminados pela data (Piero é do século 15).
- **Correção:** Mover para perto do ensaio de fotos (D135) ou trocar por um tema da semana 9.
- **Fonte ou base:** Comparação com D16, D135 e D257

### D69 (semana 9) · leve · fato-exagerado-ou-sem-prova · curiosidade

> o bebê chega a cerca de 3,1 cm, e os órgãos vitais começam a funcionar

- **Problema:** O coração, órgão vital, já bate desde por volta das semanas 6 a 7, como o próprio app diz na semana 5 da tabela. Dizer que os órgãos vitais 'começam' a funcionar na semana 10 é simplificação que contradiz isso.
- **Correção:** '... e os principais órgãos, já formados, seguem amadurecendo.' A frase da semana 10 da aba do Bebê se troca por DESCRICAO_NO_APP em mobile/src/lib/bebe-da-semana.ts (não mexer em src/).
- **Fonte ou base:** https://medlineplus.gov/ency/article/002398.htm (coração em ritmo regular nas semanas 6 a 7)

### D70 (semana 10) · média · pouco-util · geral (D70-D90)

> 21 aulas sem o corpo dela

- **Problema:** Nas semanas 10 a 12, nenhuma lição fala do que ela costuma viver no corpo (sono, cansaço). Busca nos 294 dias: não há aula sobre cansaço ou sono dela ('cansada' só aparece como distrator na D78). Também não há aula sobre licença, estabilidade ou trabalho.
- **Correção:** Uma aula de validação, sem conduta, sobre o cansaço do começo ('muitas gestantes contam que...', tratar sem culpa, convite a respirar com a Bolha), no lugar de D75 ou D89. Falar de enjoo exige o dono rever a lista PROIBIDAS.
- **Fonte ou base:** Busca em mobile/src/lib/jornada/aulas-do-app.t1/t2/t3.json; aulas-do-app.test.ts

### D70 (semana 10) · leve · pouco-util · P4 das aulas diárias

> as sementinhas do lado de fora do morango são os frutinhos de verdade

- **Problema:** Em 17 das 18 aulas diárias do bloco (todas menos D77), a P4 cobra o box de curiosidade: um quarto da nota é almanaque.
- **Correção:** Na maioria dos dias, a P4 retoma a ideia principal ou uma aplicação; a curiosidade fica para leitura.
- **Fonte ou base:** Contagem das P4 de D70 a D89

### D71 (semana 10) · média · gabarito-ou-pergunta-ambigua · P2 e o bloco todo

> Da quimera, criatura da mitologia formada por partes de seres diferentes

- **Problema:** Recontado: a certa é a opção mais longa em 35 de 54 perguntas de escolha (65%) e a mais curta em 8. Dá para acertar sem ler. A catraca só mede o trimestre inteiro.
- **Correção:** Igualar o tamanho das opções e a catraca medir também por janela de 3 semanas.
- **Fonte ou base:** Script de contagem sobre o bloco; aulas-do-app.test.ts

### D71 (semana 10) · leve · fato-exagerado-ou-sem-prova · curiosidade e porquê da P4

> encontraram células de bebês no sangue de mães 27 anos depois do parto

- **Problema:** 27 anos é o limite máximo observado no estudo, e a frase no plural sugere que todas as mães as tinham tanto tempo depois. A maior parte das células fetais some após o parto; algumas persistem.
- **Correção:** '...encontraram células de um filho no sangue de mães até 27 anos depois do parto.' No porquê: 'Algumas células podem ficar por muitos anos.'
- **Fonte ou base:** Bianchi et al., PNAS 1996 (resumo não reaberto: a página do PubMed não carregou; conferido de memória)

### D72 (semana 10) · média · repetido · lição e P1

> Roupinhas de bebê costumam servir por pouco tempo

- **Problema:** D65, sete dias antes, é a aula de enxoval com a mesma ideia ('bebês crescem muito depressa'); D65.P2 e D72.P1 perguntam quase a mesma coisa. Brechó já aparecia em D58.
- **Correção:** Levar brechó, empréstimo e lista de presentes para D65 e dar a D72 um tema ausente (cansaço da fase ou direitos no trabalho). Ajustar a revisão D76.
- **Fonte ou base:** aulas-do-app.t1.json D58, D65, D72

### D72 (semana 10) · leve · repetido · fecho da lição (D72, D73, D80, D87)

> E vale perguntar a amigas e vizinhas que já foram mães

- **Problema:** A mesma frase de fecho ('vale ... amigas que já são mães') quatro vezes em 16 dias (também em D52), soa como remendo e supõe que ela tem amigas mães. Os auditores citaram só nas notas.
- **Correção:** Tirar das quatro ou deixar em no máximo uma, ligada às Amigas do app.
- **Fonte ou base:** Busca nas lições do app

### D78 (semana 11) · leve · regra-do-app · lição, P2 (enunciado e porquê)

> Parece pouco, mas muda o tom do dia

- **Problema:** Promete efeito sobre como ela se sente, repetido no enunciado e no porquê da P2.
- **Correção:** Lição: 'Parece pouco, mas é um jeito mais gentil de falar consigo.' P2: 'Qual troca de frase esta aula sugeriu para falar consigo com mais gentileza?' Porquê no mesmo tom.
- **Fonte ou base:** CLAUDE.md: nunca promessa de efeito

### D78 (semana 11) · leve · regra-do-app · lição

> Parece pouco, mas muda o tom do dia

- **Problema:** Duplicado de F4.
- **Correção:** Ver F4.
- **Fonte ou base:** CLAUDE.md

### D79 (semana 11) · leve · fato-exagerado-ou-sem-prova · porquê da P4

> a regra das cores já foi bem diferente

- **Problema:** A citação de 1918 não prova que a regra era o inverso: há pesquisador (Del Giudice) que não acha inversão consistente, e Paoletti fala em falta de padrão. O texto da curiosidade se sustenta; o porquê exagera.
- **Correção:** Porquê: 'Em 1918, uma revista do comércio de artigos infantis disse que o rosa combinava mais com meninos: naquela época, ainda não havia um combinado sobre as cores.'
- **Fonte ou base:** https://en.wikipedia.org/wiki/Gendered_associations_of_pink_and_blue (o PDF de Del Giudice 2017 e a Smithsonian deram 403)

### D79 (semana 11) · leve · repetido · geral (3º dia das semanas 8 a 12)

> Um cantinho bem pensado

- **Problema:** D58, D65, D72, D79 e D86: cinco semanas seguidas com casa, compras ou festa no mesmo dia da semana, todas no 1º trimestre; o cantinho volta em D114, D240 e D269.
- **Correção:** Mover D79 para perto da D114 e dar ao dia um tema de bem-estar dela.
- **Fonte ou base:** Índice de aulas e busca

### D80 (semana 11) · leve · pouco-util · geral

> Ler em voz alta pode virar um dos rituais

- **Problema:** A lição não leva à prática correspondente do app: aula.tsx mostra lição, curiosidade e perguntas, e o fim só tem 'Continuar'. D80 não leva ao ler para o bebê, D73 aos sons, D78 à respiração. É melhoria de produto, não erro de conteúdo.
- **Correção:** No fim da aula, um botão opcional ligado ao tema (D73 sons, D78 respirar, D80 ler para o bebê).
- **Fonte ou base:** mobile/src/app/jornada/aula.tsx (Licao); componentes/jornada/fim.tsx

### D83 (semana 11) · leve · fato-errado · curiosidade (e frase da semana 12 na aba do Bebê)

> e surgem os reflexos: os dedinhos já abrem e fecham

- **Problema:** As primeiras respostas ao toque, ao redor da boca, aparecem muito antes da semana 12 (7 a 8 semanas). A própria D74 diz que a região já fica sensível na semana 10, e D84 usa a forma certa (os reflexos ganham força). D90 também diz 'ganhou reflexos novos'.
- **Correção:** D83: 'e os reflexos ganham força: os dedinhos já abrem e fecham.' Mesma frase em DESCRICAO_NO_APP[12] (mobile/src/lib/bebe-da-semana.ts), sem mexer em src/.
- **Fonte ou base:** https://pmc.ncbi.nlm.nih.gov/articles/PMC5974044/ (citando Hooker 1952)

### D83 (semana 11) · leve · fato-exagerado-ou-sem-prova · curiosidade

> e surgem os reflexos

- **Problema:** Duplicado de F1.
- **Correção:** Ver F1.
- **Fonte ou base:** Ver F1.

### D84 (semana 12) · leve · portugues-ou-clareza · curiosidade

> Pequeno e cheio de suco, do jeitinho do bebê desta semana

- **Problema:** A comparação lê-se como se o bebê fosse 'cheio de suco'; frase estranha.
- **Correção:** 'No Brasil, o limão mais comum na feira, o taiti, é chamado pelos botânicos de lima ácida. E é ele que mostra o tamanho do bebê nesta semana.'
- **Fonte ou base:** Leitura do trecho

### D86 (semana 12) · leve · fora-da-semana · lição

> Que tal começar a sonhar com o chá de bebê?

- **Problema:** Chá de bebê na semana 12 é cedo e o tema volta em D142, D156 e D247. A aula admite que é só sonhar, por isso baixei de média para leve.
- **Correção:** Fundir os formatos de chá na D142 e usar D86 para um tema da semana (como contar ao círculo maior, no ritmo dela). Ajustar D90 (texto e P2).
- **Fonte ou base:** aulas-do-app D86, D142, D156, D247

### D87 (semana 12) · leve · pouco-util · P1 e outras

> A previsão do tempo

- **Problema:** Distratores que entregam a resposta: 'A previsão do tempo', 'Fotossíntese', 'Um celular novinho', 'Para não ganhar nenhum presente', 'Uns 10 metros', 'Os primeiros passinhos', 'Uma lei antiga do século passado' (menos óbvio).
- **Correção:** Distratores plausíveis que exijam ter lido (ex.: D71.P1 'Mosaicismo'; D88.P4 'Uns 60 a 80 cm').
- **Fonte ou base:** Leitura das perguntas

### D92 (semana 13) · média · repetido · P4/P5 dos 18 dias que não são revisão

> segundo a curiosidade desta aula

- **Problema:** Conferido: nos 18 dias não revisionais do bloco, uma pergunta cobra a caixa de curiosidade (etimologias, ministro francês, datas), e as três aberturas de semana cobram fruta e centímetros.
- **Correção:** Deixar a curiosidade como leitura em parte dos dias e usar a vaga (o número de perguntas precisa ser o mesmo) para o ponto central da lição ou uma escolha dela.
- **Fonte ou base:** Contagem no bloco-05.md

### D92 (semana 13) · leve · pouco-util · D92 P2; D106 P2/P3; D108 P3/P4; também D100 P2, D101 P5 e D102 P3

> Um aceno de despedida / Um aperto de mão cerimonioso

- **Problema:** Alternativas erradas absurdas e verdadeiro/falso sem chance de erro: acerta-se sem ler (votação entre os vizinhos, viagem à praia, soprar bolhinhas de ar).
- **Correção:** Usar distratores plausíveis ou perguntar por uma situação (ex.: 'Alguém estende a mão no elevador; o que a aula sugeriu oferecer?').
- **Fonte ou base:** Leitura do bloco

### D93 (semana 13) · leve · fato-errado · curiosidade (e porquê da P5)

> O corte império ... ganhou esse nome na França de Napoleão

- **Problema:** O estilo vem da França do fim do século 18 e do Império, mas o nome 'império' surgiu mais de um século depois, no começo do século 20, na Inglaterra.
- **Correção:** 'O corte império, com a cintura logo abaixo do busto, leva esse nome por causa da moda do Império de Napoleão, na França.' Ajustar o porquê da P5 do mesmo jeito.
- **Fonte ou base:** https://en.wikipedia.org/wiki/Empire_silhouette (conferido)

### D94 (semana 13) · leve · portugues-ou-clareza · licao (e D97 P4)

> a chama que vocês seguram juntas soma

- **Problema:** A chama a duas é da 'dupla' (convite e aceite próprios, uma por pessoa); só adicionar a amiga não a cria. A tela de convite do app também resume assim, daí a gravidade leve.
- **Correção:** 'Se quiser, chame uma amiga de sempre para as Amigas do app e formem a dupla: a chama de vocês duas soma, sem substituir o encontro de verdade.'
- **Fonte ou base:** supabase/APLICAR_DUPLAS.sql; mobile/src/componentes/amigas/pecas.tsx

### D96 (semana 13) · média · pouco-util · licao, P3, P4, P5 (e D97 P5)

> lembrar as frutas que o app mostrou

- **Problema:** Metade da aula é uma lista de 10 frutas, e quatro perguntas cobram a ordem delas e a conta '37 vezes'. É decoreba sobre o app; quem entrou há pouco nunca as viu.
- **Correção:** Citar o crescimento em uma frase e usar as perguntas para o ritual de fim de trimestre (o que ela guardaria: carta, foto, jantar).
- **Fonte ou base:** Leitura do bloco

### D96 (semana 13) · leve · fora-do-dia · licao

> Chegou a última semana do primeiro trimestre!

- **Problema:** A frase é verdadeira, mas chega no 6º dia da semana 13. Gravidade rebaixada de média para leve.
- **Correção:** 'O primeiro trimestre está se despedindo!'
- **Fonte ou base:** D = semana\*7 + dia (91 é o 1º dia da semana 13)

### D99 (semana 14) · leve · fora-do-dia · licao (e abertura do D98)

> Bem-vinda ao 2º trimestre!

- **Problema:** O 2º trimestre começa em D98 (14s0d), e as boas-vindas só vêm no dia seguinte.
- **Correção:** Abrir o D98 com 'Semana 14: bem-vinda ao 2º trimestre!' e o D99 com 'Agora que o 2º trimestre começou, que tal três intenções?'.
- **Fonte ou base:** Cálculo de D do app

### D100 (semana 14) · leve · desatualizado · curiosidade e P5

> Naquele censo, o nome mais comum do país era Maria, com mais de 11 milhões

- **Problema:** O dado de 2010 está certo, mas o IBGE publicou o 'Nomes no Brasil' do Censo 2022 em 04/11/2025.
- **Correção:** 'No Censo 2022, Maria seguia como o nome mais comum do Brasil, com cerca de 12,2 milhões de pessoas. Dá para pesquisar qualquer nome na ferramenta Nomes no Brasil, do IBGE.' P5: 'Censo 2022' (resposta segue Maria).
- **Fonte ou base:** https://agenciagov.ebc.com.br/noticias/202511/um-pais-de-marias-joses-silvas-e-santos-ibge-lanca-nova-edicao-do-nomes-no-brasil (conferido: 12.224.470)

### D101 (semana 14) · leve · pouco-util · P1, P2 e P5

> Em qual destes animais é o pai que gesta

- **Problema:** A aula é sobre quem está ao lado dela, mas três das cinco perguntas são sobre cavalo-marinho e pinguim. Gravidade rebaixada.
- **Correção:** Manter uma pergunta de animal e fazer as outras sobre como a pessoa ao lado participa.
- **Fonte ou base:** Leitura do bloco

### D103 (semana 14) · média · fato-errado · licao e P1 do D103; P2 do D104

> No álbum do app, toda semana da jornada ganha uma figurinha com a fruta daquela semana

- **Problema:** Conferido no código: só há fruta quando existe emoji fiel (limão, vagem, papoula, gergelim, lentilha, framboesa e figo mostram um brilho); a figurinha só é guardada quando ela abre a tela da semana; e na gestação não há botão para a tela 'álbum' (só no pós-parto).
- **Correção:** 'Toque na barra da semana, na trilha, para guardar a figurinha daquela semana. A coleção cresce junto com o bebê.' Ajustar D103 P1 e D104 P2 (sem prometer fruta).
- **Fonte ou base:** mobile/src/lib/bebe-da-semana.ts (EMOJI_DA_FRUTA_NO_APP, figurinhaDaSemana); mobile/src/app/jornada/semana.tsx (94-118); mobile/src/app/(abas)/jornada.tsx (aoVerAlbum só no pós)

### D104 (semana 14) · leve · repetido · P1

> Já abre os olhinhos para espiar / Já pesa por volta de meio quilo

- **Problema:** As duas alternativas erradas repetem quase igual as do D98 P3, seis dias antes.
- **Correção:** Distratores novos: 'Já escuta a sua voz', 'Já ganhou cabelo comprido'.
- **Fonte ou base:** Comparação com D98 P3

### D107 (semana 15) · média · fato-errado · licao, P2 e P3 do D107; licao, P2 e P4 do D111

> o pagão é o casaquinho ... junto com o mijão, forma o conjunto pagão

- **Problema:** O conjunto pagão tradicional tem três peças (camisetinha ou body, casaquinho e calça). A aula o apresenta com duas e define 'pagão' como só o casaquinho, marcado como certo em D107 P2. O uso nas lojas varia, mas a lista montada pela aula fica incompleta.
- **Correção:** 'O conjunto pagão costuma ter três pecinhas: uma camisetinha fina (ou body), um casaquinho aberto na frente e o mijão, que é a calça.' Refazer D107 P2 e P3 e D111 P2.
- **Fonte ou base:** https://blog.babyenxoval.com.br/compras/decifrando-o-enxoval-qual-a-diferenca-entre-mijao-pagao-e-cueiro ; https://www.portalsaofrancisco.com.br/biologia/enxoval-do-bebe (conferidos)

### D107 (semana 15) · leve · fato-errado · licao e P1/P2 (porquê) do D107; D111 P4

> O mijão é a calça com pezinho

- **Problema:** O mijão pode ter pé ou não.
- **Correção:** 'O mijão é a calça comprida de malha, com ou sem pezinho.' No D111 P4: 'A calça, com ou sem pezinho'.
- **Fonte ou base:** https://blog.babyenxoval.com.br/compras/decifrando-o-enxoval-qual-a-diferenca-entre-mijao-pagao-e-cueiro (conferido)

### D110 (semana 15) · média · fora-da-semana · licao inteira (e P1, P2, P4, P5)

> Primeiros marcos dos bebês pelo mundo

- **Problema:** A aula é sobre o bebê já nascido (1º aniversário, 105 e 210 dias de vida), sem ligação com a semana 15, e contraria a regra do próprio app para as aulas da gestação ('saem cenas do bebê nascido ou crescido (aniversários...)').
- **Correção:** Trocar por um tema da fase (descobrir o sexo ou guardar a surpresa, sem falar de exame) ou por um marco da própria espera. Refazer D111 (lição e P5) junto.
- **Fonte ou base:** docs/diario/2026-out.md, fase 2b, 'O depois do nascimento entra pouco e de leve' (conferido)

### D110 (semana 15) · leve · lacuna · geral (lacuna do bloco)

> Nenhuma aula sobre descobrir o sexo ou guardar a surpresa

- **Problema:** Conferido por busca nos três JSON: há crendices (D54/D55) e contar a gestação (D37/D38), nada sobre revelar o sexo ou chá revelação. É lacuna de pauta, não erro.
- **Correção:** Aula entre as semanas 14 e 20 sobre 'descobrir ou guardar a surpresa' e como lidar com palpites; a vaga do D110 serve.
- **Fonte ou base:** Busca nos três JSON de aulas do app

### D111 (semana 15) · leve · pouco-util · P5

> por volta de quantos dias de vida o bebê encosta os pezinhos no chão

- **Problema:** A revisão cobra um número de uma tradição balinesa já cobrada na véspera.
- **Correção:** Perguntar algo ligado a ela na semana, como o que o diafragma faz quando ela respira fundo (ou o tema que entrar no D110).
- **Fonte ou base:** Leitura do bloco

### D112 (semana 16) · leve · fato-exagerado-ou-sem-prova · licao, P2 e revisão D118

> A novidade desta semana tem muita graça: os movimentos de cabeça ficam coordenados.

- **Problema:** Os movimentos de cabeça aparecem no 1o trimestre e os 16 padrões já foram vistos até 15 semanas. 'Novidade' só vale como refinamento; a frase vem da tabela do app. A lição não diz que a cabeça começa a se mexer agora, por isso leve (o auditor de fatos pedia média).
- **Correção:** 'Nesta semana o app olha para a cabecinha: os movimentos, que começaram lá atrás, vão ficando cada vez mais coordenados.' Em P2, trocar 'que novidade o bebê mostra' por 'o que o app destaca'. Na D118, 'vai coordenando cada vez melhor os movimentos de cabeça'.
- **Fonte ou base:** https://www.baillement.com/fetal-behaviour.html (de Vries, Visser e Prechtl; conferido)

### D112 (semana 16) · leve · fato-exagerado-ou-sem-prova · geral (pesos das semanas 16 a 18)

> semana 16: 100 g, semana 17: 140 g, semana 18: 190 g

- **Problema:** São números de tabelas leigas muito usadas, mas ficam abaixo da curva da OMS (percentil 50: 144, 179 e 222 g). A diferença vai de 15% a 30%, e ela pode comparar com o laudo. Os textos dizem 'cerca de' e 'por volta de'. É decisão do obstetra.
- **Correção:** Ou ajustar a tabela no app (e as aulas que repetem os números) para cerca de 145, 180 e 220 g, ou dizer na aba do Bebê que são médias aproximadas e que cada bebê tem o seu peso.
- **Fonte ou base:** https://pmc.ncbi.nlm.nih.gov/articles/PMC5261648/ (OMS, Kiserud 2017, tabela 11; conferido)

### D112 (semana 16) · leve · pouco-util · P5 de quase todo dia e revisão D132 P5

> De que língua vem a palavra 'abacate'?

- **Problema:** Uma pergunta por dia cobra a curiosidade (etimologias, Newton, data da ONU, cartolas, Virginia Woolf), pura memória sem relação com a gravidez; a revisão D132 ainda cobra o ano do livro. Os fatos estão certos; é escolha de formato, por isso leve.
- **Correção:** Deixar a curiosidade sem cobrança e usar a 5a pergunta para o ponto principal da aula, ou uma pergunta de escolha pessoal que conte como acerto (o número de perguntas precisa ser mantido).
- **Fonte ou base:** Contagem no bloco 06

### D113 (semana 16) · média · pouco-util · geral (semanas 16 a 18)

> nesta fase em que tanta coisa muda

- **Problema:** Nenhuma das 21 aulas fala do que ela vive nestas semanas (a barriga começando a aparecer, a roupa que muda, expectativas). O dia 'dela' vira brincadeira de infância (D113), gratidão (D120) e canto da casa (D127), que serviriam para qualquer semana.
- **Correção:** Reescrever ao menos a D113 sobre este momento (a barriga que os outros começam a notar, a primeira roupa que não fecha, sentimentos misturados), sem sintoma e sem conduta, mantendo o número de perguntas. A brincadeira pode ficar como fecho.
- **Fonte ou base:** Leitura das lições D112 a D132

### D117 (semana 16) · média · gabarito-ou-pergunta-ambigua · P1 e outras 'marque o que a aula citou' (D122 P2, D123 P3, D124 P4, D127 P2, D131 P2)

> O primeiro chá de bebê

- **Problema:** O gabarito não está errado (a pergunta diz 'citadas na aula'), mas marca como erro coisas verdadeiras na vida (chá de bebê, coleira nova, cheiro de mar, cofrinho dos avós, rede no quintal). Ela erra por não decorar a lista, e o padrão se repete em vários dias.
- **Correção:** Perguntar a ideia em vez da lista, ou usar como distratores afirmações contrárias ao texto (ex.: 'precisa ficar pronta de uma vez'). Manter a quantidade de perguntas.
- **Fonte ou base:** Leitura das perguntas

### D117 (semana 16) · leve · pouco-util · geral (D113, D117, D120, D121, D128, D129, D131)

> Que tal reunir esses momentos numa lista e ir preenchendo aos poucos?

- **Problema:** 7 das 18 aulas de conteúdo pedem para listar ou escrever, quase sempre fora do app; a tarefa se repete e nada fica guardado.
- **Correção:** Um campo curto na própria aula, guardado e relembrado na revisão, e variar o tipo de convite (foto, escolha, conversa).
- **Fonte ou base:** Leitura do bloco

### D119 (semana 17) · média · fato-errado · geral (frase da semana 17 na aba do Bebê)

> Esqueleto começa a endurecer.

- **Problema:** A ossificação começa muito antes (fim da 8a semana após a concepção, cerca de 10 semanas de gestação). Contradiz as próprias aulas (D70: o esqueleto 'começa a endurecer aos poucos' na semana 10; D119: 'o trabalho que começou lá atrás'). A lição da D119 está certa; o erro é a frase da tabela.
- **Correção:** Em mobile/src/lib/bebe-da-semana.ts (DESCRICAO_NO_APP, semana 17), trocar por 'O esqueleto segue ficando mais firme.' O site não muda.
- **Fonte ou base:** https://training.seer.cancer.gov/anatomy/skeletal/growth.html (conferido)

### D120 (semana 17) · leve · pouco-util · geral

> Também cabe no momento de gratidão do app.

- **Problema:** A aula não leva a nenhuma atividade: o fim dela só tem 'Continuar'. É oportunidade de melhoria, não erro; as atividades já existem entre os cuidados do dia (por isso leve).
- **Correção:** No fim da aula, um botão para a atividade ligada ao tema (D120 Gratidão, D126 Ler para o bebê, D127 Meditar), sem prometer efeito.
- **Fonte ou base:** mobile/src/app/jornada/aula.tsx e componentes/jornada/fim.tsx

### D121 (semana 17) · leve · fato-errado · curiosidade, P5, porquê e D125 P2

> O papelão ondulado, de que são feitas muitas caixas, foi patenteado na Inglaterra em 1856.

- **Problema:** Em 1856 patenteou-se na Inglaterra o papel ondulado (plissado), forro de cartolas. O papelão ondulado, com folhas lisas coladas, é americano (1871 e 1874).
- **Correção:** 'O papel ondulado, avô do papelão de muitas caixas, foi patenteado na Inglaterra em 1856, e servia para forrar cartolas.' Ajustar D121 P5 e o porquê, e a alternativa e o porquê da D125 P2.
- **Fonte ou base:** https://en.wikipedia.org/wiki/Corrugated_fiberboard (conferido)

### D122 (semana 17) · leve · gabarito-ou-pergunta-ambigua · P1 e outras (D113 P1, D120 P1, D123 P1, D132 P3)

> Nenhum: a espera é só das pessoas da casa

- **Problema:** Distratores absurdos deixam a resposta óbvia sem ler. O exemplo da D114 P2 ('Uma só', 'Doze') não procede: são distratores numéricos normais.
- **Correção:** Usar distratores plausíveis, tirados de confusões reais, com tamanhos parecidos.
- **Fonte ou base:** Leitura das perguntas

### D122 (semana 17) · leve · pouco-util · licao

> quem divide a casa com um pet sabe que esse amigo tem um lugar na história da família

- **Problema:** Quem não tem bicho passa o dia sem nada para ela: a lição e as cinco perguntas são sobre o pet.
- **Correção:** Acrescentar uma saída: 'Sem bichinho? Escreva a cartinha com a voz da casa, da planta ou da janela preferida.'
- **Fonte ou base:** Leitura da D122

### D124 (semana 17) · leve · pouco-util · licao

> Em inglês, quando alguém nasce em berço de ouro, dizem que nasceu 'com uma colher de prata na boca'.

- **Problema:** A aula é quase só curiosidade (expressão inglesa, sapatinho de bronze, colheres dos apóstolos) e fica no mesmo assunto de presentes e enxoval de D121 e D128. A lacuna apontada também procede: nenhuma aula trata de como ela se sente ao saber, ou preferir não saber, o sexo (D54 e D55 só falam de crendices).
- **Correção:** Trocar a D124 por 'Saber ou guardar a surpresa' (sentimentos e jeitos de contar, sem falar de exame e sem dar gênero ao bebê), mantendo o número de perguntas. Se a D124 ficar, ligar mais o presente à história dela.
- **Fonte ou base:** Leitura do bloco e busca nas aulas t1, t2 e t3

### D133 (semana 19) · leve · pouco-util · geral (D133 a D153)

> três semanas sem aula sobre o corpo dela, calma, respiração ou movimento

- **Problema:** Lacuna de currículo, confirmada em parte: nenhuma das 21 aulas fala de corpo, descanso, respiração ou movimento. Mas o auditor subestimou o cuidado com ela (D134, D141, D145 e D148 olham para ela, e D145 reserva meio dia só dela). Não é erro de nenhuma aula.
- **Correção:** Em uma das semanas, dedicar um dia a um momento dela sem conduta (um minuto de pausa, um autorretrato da metade) e, se o formato permitir, fechar com um atalho para uma atividade do app.
- **Fonte ou base:** Leitura do bloco

### D134 (semana 19) · leve · pouco-util · quizzes do D134 (P1, P3, P4), D143 (P1 a P3), D149 (P1, P3, P4), D150 (P1, P3) e D152 (P2 a P4)

> Quem tiver mais seguidores na família / Uma surpresa cara / Para guardar os documentos da casa / Apagar da memória

- **Problema:** Juntados num só: várias alternativas erradas são tão fora de propósito que a pergunta se acerta sem ler a aula. É um padrão de qualidade do quiz, não erro factual nem gabarito errado.
- **Correção:** Usar como erradas os enganos que as pessoas cometem de verdade (no D143: 'Calma, vai dar tudo certo' ou 'Deixa eu contar o meu') e preferir pequenas situações. Manter o número de perguntas, que o servidor paga por dia.
- **Fonte ou base:** Leitura do bloco

### D135 (semana 19) · média · fora-da-semana · licao

> Que tal um ensaio de fotos da barriga em casa?

- **Problema:** Na semana 19 a barriga costuma ser discreta; o ensaio de gestante é tradicionalmente feito no 3º trimestre (por volta de 28 a 36 semanas). É a única aula dedicada ao ensaio, então na época certa ele não volta. A faixa de semanas é costume do ramo e não foi conferida por busca nesta revisão.
- **Correção:** Trocar de lugar com uma aula de preparação das semanas 28 a 32. Se ficar aqui, abrir como plano: 'O ensaio costuma ser marcado mais adiante, quando a barriga está bem redondinha; hoje dá para juntar ideias'.
- **Fonte ou base:** Costume; leitura das aulas D16, D57, D68 e D135

### D137 (semana 19) · leve · pouco-util · licao

> uma voz grave, a batida grave de uma música ou o ronco de um motor chegam mais inteiros

- **Problema:** Falta o dado mais afetivo e bem documentado: a voz dela chega reforçada lá dentro (cerca de 5 dB), enquanto vozes de fora chegam um pouco atenuadas, porque a dela também viaja pelo corpo. O que a aula diz não é falso.
- **Correção:** 'E a sua voz tem um atalho: além de vir pelo ar, viaja pelo seu corpo, e chega mais forte lá dentro que as vozes de fora.' Sem promessa de efeito.
- **Fonte ou base:** https://pubmed.ncbi.nlm.nih.gov/1635729/

### D137 (semana 19) · leve · repetido · geral

> Como soa o mundo lá dentro?

- **Problema:** Há sobreposição real entre D137, D154 e D157 (sons de fora abafados chegam lá dentro), com D126 antes. Os ângulos são diferentes (caminho do som, graves, sons da casa, melodia), e o D144 é sobre equilíbrio, não audição.
- **Correção:** Opcional: no D137, ficar com graves e a voz dela; evitar repetir a imagem do 'abafado' no D154 e no D157.
- **Fonte ou base:** Comparação de D126, D137, D154 e D157

### D138 (semana 19) · leve · fato-exagerado-ou-sem-prova · curiosidade, P5

> man yue: ao pé da letra, 'lua cheia', um jeito bonito de dizer mês completo

- **Problema:** 满月 tem os dois sentidos: como substantivo, lua cheia; como verbo, completar um mês (o sentido usado na festa do bebê). Dizer que o nome da festa é 'ao pé da letra, lua cheia' troca um sentido pelo outro. O gabarito não induz erro grave porque não há alternativa 'mês completo'.
- **Correção:** Curiosidade: 'a festa de um mês do bebê se chama man yue, algo como mês completo; as mesmas palavras também querem dizer lua cheia'. P5: 'Além de mês completo, o que as palavras man yue também querem dizer?' (Lua cheia), com o porquê ajustado.
- **Fonte ou base:** https://en.wiktionary.org/wiki/%E6%BB%BF%E6%9C%88

### D140 (semana 20) · média · repetido · P1 e P4; D145 P1; D146 P5

> O bebê tem o comprimento de uma banana

- **Problema:** Quatro das cinco perguntas do D140 giram em torno da fruta e da régua, e a banana é cobrada quatro vezes na semana 20 (D140 P1, D140 P4, D145 P1, D146 P5).
- **Correção:** No D140, manter a P3 (o salto) e trocar a P1 ou a P4 por uma pergunta sobre a metade ou sobre ela; no D145, trocar a P1 da fruta por outra da festa da metade.
- **Fonte ou base:** Leitura do bloco

### D140 (semana 20) · leve · pouco-util · licao

> Metade do caminho e uma régua nova!

- **Problema:** A aula da metade é quase toda sobre a mudança de medida; explicar o salto é útil, mas não há uma linha para ela. A correção do auditor (altura do útero no umbigo) foi rejeitada: vira régua de comparação e pode assustar quem não está igual.
- **Correção:** Encurtar a régua e acrescentar: 'E você, como se vê nesta metade? Que tal guardar uma frase sobre hoje?'. Não mencionar altura uterina.
- **Fonte ou base:** Leitura do bloco; a altura do fundo do útero por volta de 20 semanas existe (https://my.clevelandclinic.org/health/diagnostics/22294-fundal-height), mas não deve entrar na aula

### D142 (semana 20) · leve · pouco-util · geral (semanas 19 a 21)

> nenhuma aula sobre saber ou não o sexo e o chá revelação

- **Problema:** Busca nas 294 aulas: há só as crendices (D54) e o 'contar a novidade' (D37/D38). Nada sobre querer saber, esperar ou revelar. É sugestão de conteúdo, não defeito.
- **Correção:** Uma aula 'Menino, menina ou surpresa' nas semanas 19 a 21: saber agora ou depois, contar a quem quiser, tudo bem guardar. Sem citar exame, sem gênero para o bebê e sem pressupor que ela já sabe.
- **Fonte ou base:** Busca nos aulas-do-app.t1/t2/t3.json

### D142 (semana 20) · leve · pouco-util · licao

> o convite, que pede poucas informações: a data, a hora, o endereço

- **Problema:** A aula fala em escolher a data com antecedência mas não diz quando o chá costuma ser feito; só o D86 diz 'nos últimos meses'. Uma frase tornaria a aula mais útil.
- **Correção:** 'Muitas famílias fazem o chá nos últimos meses, em geral por volta do 7º ou do 8º mês.' Como costume, sem regra.
- **Fonte ou base:** Leitura do D86 e do D142; costume brasileiro

### D144 (semana 20) · leve · fato-exagerado-ou-sem-prova · licao

> Aqui fora, é esse mesmo sentido que ajuda uma bailarina a girar e parar sem perder o rumo.

- **Problema:** Exemplo infeliz: o estudo com bailarinas mostra que o treino faz o cérebro abafar o sinal dos órgãos do equilíbrio para não dar tontura no giro (e há também a fixação do olhar). O equilíbrio participa, por isso não é falsidade completa, e é um detalhe lateral: gravidade baixada de média para leve.
- **Correção:** 'Aqui fora, é esse mesmo sentido que faz o mundo parecer rodar depois de um rodopio. As bailarinas treinam anos para o cérebro dar menos atenção a esse recado.'
- **Fonte ou base:** https://www.imperial.ac.uk/news/130786/ballet-dancers-brains-adapt-stop-them/

### D153 (semana 21) · média · fato-exagerado-ou-sem-prova · curiosidade do D153; tabela da semana 22 (src/lib/gestacao.ts, exibida pelo app sem troca); também D154 e D160

> semana 22: frase 'Reconhece sons externos.'

- **Problema:** Com cerca de 19 semanas há as primeiras reações a um tom grave (500 Hz); a resposta à voz da mãe só começa por volta de 32 a 34 semanas e os agudos ficam para 33 a 35. 'Reconhece' na semana 22 afirma mais do que se sabe.
- **Correção:** Acrescentar a semana 22 em DESCRICAO_NO_APP (mobile/src/lib/bebe-da-semana.ts, sem tocar em src/): app 'Os sons de fora começam a chegar.'. Atualizar junto o D154 (lição e a pergunta cuja certa é 'Reconhece sons externos') e o D160, que citam a frase.
- **Fonte ou base:** https://pubmed.ncbi.nlm.nih.gov/7979483/ ; https://pubmed.ncbi.nlm.nih.gov/22213896/

### D154 (semana 22) · grave · fato-errado · lição e P2

> o bebê reconhece sons externos / (CERTA) Reconhece sons externos

- **Problema:** Na semana 22 o ouvido está começando a responder a sons (os graves primeiro). Reconhecer um som de casa só foi demonstrado bem mais perto do fim. A lição afirma o reconhecimento já, a P2 o ensina como gabarito e o estudo da novela, de recém-nascidos, é usado como se valesse agora.
- **Correção:** Lição: 'Os ouvidos do bebê já começam a perceber alguns sons, principalmente os graves. Reconhecer o que é de casa vem mais para o fim da gestação.' P2 certa: 'Começa a perceber sons'. Acrescentar a semana 22 em DESCRICAO_NO_APP (site 'Reconhece sons externos.', app 'Os ouvidos já começam a captar sons.').
- **Fonte ou base:** https://pmc.ncbi.nlm.nih.gov/articles/PMC1061088/ (Hepper e Shahidullah: primeira resposta a 500 Hz com 19 semanas); https://www.cirp.org/library/psych/hepper1/ (reação à música conhecida com 37 e não com 30 semanas); https://bps.org.uk/psychologist/unravelling-our-beginnings

### D154 (semana 22) · grave · fato-errado · P2

> (CERTA) Reconhece sons externos

- **Problema:** Duplicado de F1.
- **Correção:** Ver F1.
- **Fonte ou base:** Ver F1

### D154 (semana 22) · grave · fora-da-semana · lição

> o bebê reconhece sons externos

- **Problema:** Duplicado de F1.
- **Correção:** Ver F1.
- **Fonte ou base:** Ver F1

### D154 (semana 22) · média · pouco-util · geral (D154 a D174)

> semanas 22 a 24

- **Problema:** Em 21 dias, nada sobre o corpo dela nesta fase, descanso, pausa ou emoções além de D155; D159, D169 e D171 tocam nela só de leve. Nenhuma aula convida a Respirar, Mexer ou Ler para o bebê.
- **Correção:** Usar um ou dois dias de enfeite (D165, D173) para uma aula sem conduta sobre o corpo desta fase e outra de pausa, com convite à atividade do app.
- **Fonte ou base:** Leitura do bloco; CLAUDE.md (bem-estar materno)

### D154 (semana 22) · média · pouco-util · geral

> P5 sobre a curiosidade; origem de palavras

- **Problema:** As 18 aulas que não são revisão gastam uma pergunta com a curiosidade; há 8 perguntas de origem de palavras em 21 dias (D156, D158, D159, D162, D164, D169, D171, D172).
- **Correção:** Trocar parte delas por perguntas de reflexão ou aplicação e limitar etimologia a uma por semana.
- **Fonte ou base:** Contagem no bloco

### D154 (semana 22) · média · pouco-util · geral

> Uma mensagem lida em silêncio / Um campeonato de futebol do bairro

- **Problema:** Muitas alternativas erradas são absurdas e entregam a resposta sem ler (D154 P3, D157 P3, D158 P1, D164 P3, D166 P2 e P4, D167 P3 e P5). Não é ambiguidade: é pergunta fácil demais.
- **Correção:** Distratores plausíveis (D154: 'ouve os agudos melhor que os graves'; D158: 'equilíbrio', 'tato').
- **Fonte ou base:** Leitura das perguntas

### D154 (semana 22) · leve · portugues-ou-clareza · lição e P2 de D154; D160 e D174 (curiosidade); D161 (lição); D167 (curiosidade)

> a tabela do app traz um destaque / na tabela marca

- **Problema:** Achado novo: 'tabela do app' é linguagem de bastidor; a mãe não vê tabela nenhuma, vê a aba do Bebê.
- **Correção:** 'Na aba do Bebê...' ou só dar o fato ('Nesta semana, o destaque é...').
- **Fonte ou base:** Leitura do bloco

### D159 (semana 22) · leve · fato-exagerado-ou-sem-prova · lição (e P2)

> a mãe segurava o bebê no colo, escondida debaixo de um pano

- **Problema:** Era geralmente a mãe, mas podia ser o pai, a babá ou o ajudante do fotógrafo.
- **Correção:** '...quase sempre a mãe segurava o bebê no colo...'
- **Fonte ou base:** https://en.wikipedia.org/wiki/Hidden_mother_photography

### D160 (semana 22) · grave · fato-errado · lição e porquê da P1

> reconhece sons externos: as conversas, a música e até a porta batendo já fazem parte do mundo lá dentro

- **Problema:** A revisão repete que o bebê de 22 semanas reconhece sons, na lição e também no porquê da P1 (este não apontado pelos auditores).
- **Correção:** Lição: 'O bebê, do tamanho de uma espiga de milho, começa a perceber sons: o que é grave e forte, como uma porta batendo, já pode chegar lá dentro.' Porquê da P1: tirar 'e reconhece sons externos'.
- **Fonte ou base:** Ver F1

### D160 (semana 22) · leve · portugues-ou-clareza · curiosidade

> a novidade é sobre os soluços

- **Problema:** Anuncia como novidade o soluço, que a aula do dia seguinte diz existir desde o 1º trimestre; contraria a regra do app.
- **Correção:** '...e o assunto da vez são os soluços.'
- **Fonte ou base:** Lição D161; CLAUDE.md

### D165 (semana 23) · leve · fato-exagerado-ou-sem-prova · lição, P2 e porquê

> termina de crescer ali, mamando, por cerca de dois meses

- **Problema:** O gambá não termina de crescer no marsúpio: sai e segue com a mãe, nas costas, mamando e crescendo.
- **Correção:** '...e continua a se formar ali, mamando, por cerca de dois meses.' P2: 'Onde o filhote do gambá continua a se formar depois de nascer?'
- **Fonte ou base:** https://en.wikipedia.org/wiki/Virginia_opossum (gênero Didelphis)

### D165 (semana 23) · leve · pouco-util · lição

> Cada filhote espera num mundo diferente

- **Problema:** Não tem relação com a semana 23 e ajuda pouco a mãe; as cinco perguntas cobram detalhes dos bichos. Como curiosidade lúdica não faz mal.
- **Correção:** Candidata a ser substituída (ver S3) ou reduzida a curiosidade.
- **Fonte ou base:** Leitura do bloco

### D168 (semana 24) · média · repetido · geral (D154, D160, D167, D168)

> mais ou menos o tamanho de um milho

- **Problema:** Semana 22 'Espiga de milho' (27,8 cm, 430 g) e semana 24 'Milho' (30 cm, 600 g): mesmo objeto e mesmo emoji para dois tamanhos.
- **Correção:** Trocar no app a fruta da semana 22 por 'Batata-doce' (a que o NHS usa; a 24 fica com o milho, que o NHS também usa). Exige sobrepor a fruta em bebe-da-semana.ts, incluir o emoji e ajustar D154 (lição, curiosidade, P1, P5), D160 (lição, P1), D161 P1 e D167 (curiosidade).
- **Fonte ou base:** https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/2nd-trimester/week-22/ ; https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/2nd-trimester/week-24/

### D168 (semana 24) · média · repetido · lição

> mais ou menos o tamanho de um milho

- **Problema:** Duplicado de F4.
- **Correção:** Ver F4.
- **Fonte ou base:** Ver F4

### D168 (semana 24) · leve · portugues-ou-clareza · P2

> as formas vão ficando mais arredondadas

- **Problema:** Só em parte: a falta de '(marque todas)' é refutada, porque a tela já escreve 'Marque todas as certas' (app/jornada/aula.tsx). Fica que o enunciado pergunta sobre o bebê 'nesta semana' e uma alternativa certa é dita na aula como das próximas semanas.
- **Correção:** 'Marque o que a aula contou sobre o corpinho do bebê:'
- **Fonte ou base:** Lição D168; mobile/src/app/jornada/aula.tsx

### D173 (semana 24) · leve · pouco-util · lição, P1

> Cada mês tem a sua pedra e a sua flor

- **Problema:** Sem ligação com a semana 24 nem com bem-estar; perguntas de decorar. Os fatos conferem.
- **Correção:** Candidata a substituição (ver S3).
- **Fonte ou base:** Leitura do bloco

### D174 (semana 24) · leve · fato-errado · curiosidade

> a figurinha do app vira a couve-flor

- **Problema:** Couve-flor não está em EMOJI_DA_FRUTA_NO_APP: o álbum mostra um brilho e a ficha, uma régua. Não existe figurinha de couve-flor.
- **Correção:** 'Na semana que vem, a fruta do app vira a couve-flor...'
- **Fonte ou base:** mobile/src/lib/bebe-da-semana.ts (EMOJI_DA_FRUTA_NO_APP, figurinhaDaSemana)

### D174 (semana 24) · leve · pouco-util · P5

> Em que ano joalheiros ... pedras do mês?

- **Problema:** A revisão cobra um ano (1812, 1912, 2012), sem valor para a mãe.
- **Correção:** 'No retrato de um dia comum, o que importa?' (certa: contar o dia do jeitinho que foi).
- **Fonte ou base:** Leitura do bloco

### D176 (semana 25) · média · pouco-util · D175 a D195 (lacuna)

> Já pensou em escrever o manual de você?

- **Problema:** Nenhuma das 21 aulas fala do corpo ou do que ela vive agora. Busca nas aulas do app (t1 a t3 e pós-parto) não acha amamentação, colostro, licença-maternidade, curso de gestante, visita à maternidade nem bebê conforto. Parte disso saiu de propósito quando o curso de pré-natal do site foi trocado, então a reposição tem de ser informativa e sem conduta. Gravidade baixada de grave: é lacuna, não afirmação falsa.
- **Correção:** Trocar um ou dois dias de lembrancinha (D176, D180) por aulas sobre o corpo nesta fase (colostro, barriga que subiu, uma pausa no Respirar) e, como informação, licença-maternidade e curso de gestante. Decisão do dono.
- **Fonte ou base:** grep nas aulas-do-app.t1/t2/t3.json e pos-parto.do-app.json

### D177 (semana 25) · leve · gabarito-ou-pergunta-ambigua · D176 P1, D177 P1/P3, D179 P2, D185 P1/P2, D187 P3, D188 P4, D190 P3, D191 P1

> Uma brincadeira de trenzinho no chá de bebê

- **Problema:** Várias alternativas erradas são tão absurdas que se acerta sem ler a aula. Não há gabarito errado.
- **Correção:** Usar erradas plausíveis (D177 P1: 'Cozinhar e congelar tudo antes', 'Uma vaquinha para pedir entregas'); no D188 P4, trocar o telefone sem fio por uma pergunta sobre as emoções ou os olhos.
- **Fonte ou base:** Leitura das perguntas

### D178 (semana 25) · leve · repetido · P1, P2, P3

> Como a sua história fica para quem está chegando, segundo a aula?

- **Problema:** As três perguntas testam a mesma ideia (não dar regras), e D181 P3 repete a P2.
- **Correção:** Trocar a P3 por uma pergunta sobre outro ponto, como as histórias que ela pode dividir ou o momento desta semana que contaria.
- **Fonte ou base:** Leitura das perguntas

### D180 (semana 25) · leve · pouco-util · P4 de quase todos os dias; D180 P4 e D181 P4

> Em que ano o pau-brasil, que deu nome ao país, foi declarado árvore nacional?

- **Problema:** Em 17 dos 18 dias de aula nova do bloco a P4 cobra a curiosidade (exceção: D185). O pior caso é decorar um ano (1978), que volta na revisão. O fato está certo (Lei 6.607/1978); o formato curiosidade com pergunta é escolha de jogo, por isso baixado para leve.
- **Correção:** No mínimo, tirar a data do pau-brasil de D180 P4 e D181 P4 e perguntar sobre a ideia do dia; em parte dos dias, usar a P4 para o tema da aula.
- **Fonte ou base:** Contagem no bloco

### D180 (semana 25) · leve · conduta-ou-seguranca · lição (achado do revisor)

> plantada nesta espera, como uma página viva da história de vocês

- **Problema:** A atividade convida a plantar muda ou árvore na gestação. Mexer em terra é via de toxoplasmose, e o NHS orienta gestantes a usar luvas. A aula sugere chamar quem tem mão boa, mas não deixa claro que a terra fica com essa pessoa.
- **Correção:** Sem virar conduta: 'Você escolhe a muda e o lugar e escreve a plaquinha; quem põe a mão na terra é a pessoa de mão boa para plantas.'
- **Fonte ou base:** https://www.nhs.uk/pregnancy/keeping-well/infections-that-may-affect-your-baby/ ; https://www.cdc.gov/toxoplasmosis/prevention/index.html

### D181 (semana 25) · média · fato-errado · D181 e D195, curiosidade

> a figurinha do app vira o pé de alface / vira uma abóbora

- **Problema:** figurinhaDaSemana devolve um brilho nas semanas 26 e 28: alface e abóbora ficam fora do mapa de emojis de propósito. O álbum não mostra alface nem abóbora. O mesmo molde aparece em outros blocos (couve-flor em D174, repolho, aipo, acelga etc.) e em D196.
- **Correção:** Trocar 'a figurinha do app vira' por 'a fruta da semana no app passa a ser', nos 2 dias, e varrer o mesmo molde no app inteiro.
- **Fonte ou base:** mobile/src/lib/bebe-da-semana.ts (EMOJI_DA_FRUTA_NO_APP, figurinhaDaSemana); mobile/src/app/jornada/album.tsx

### D182 (semana 26) · leve · repetido · D179, D182, D193 e D196

> as pálpebras, que passaram meses fechadinhas, começam a se separar

- **Problema:** Os olhos são o assunto de D179, D182, parte de D193 e de novo de D196, que repete que já abrem e fecham.
- **Correção:** Dar a D196 outro destaque da fase (a entrada 28 da tabela também pode mudar), conferindo a semana.
- **Fonte ou base:** Índice das aulas e D196

### D183 (semana 26) · leve · pouco-util · lição e P2

> a expectativa pelo que vem, uma nostalgia de outros tempos

- **Problema:** A lista de emoções às portas do 3º trimestre não tem medo nem preocupação, muito comuns ('ansiedade' e 'preocupação' não aparecem em nenhuma aula; 'medo' só em duas). O 'hoje' do título contra a 'semana que passou' é detalhe.
- **Correção:** Incluir 'um friozinho de medo do que vem', com acolhimento ('tudo bem sentir').
- **Fonte ou base:** grep nas aulas do app

### D184 (semana 26) · média · regra-do-app · D177, D184, D185, D187

> Quem vai saber primeiro da chegada do bebê?

- **Problema:** A regra de 25/10 diz que o depois do nascimento entra pouco e de leve, e que planos para depois do parto como tarefa saem. Aqui há quatro tarefas de pós-parto: refeições (D177) e, em três dos seis dias novos da semana 26, anúncio, visitas e caixa dos primeiros dias.
- **Correção:** Levar anúncio e visitas para as semanas 32 a 36 (conferindo com D219 e D220) e pôr temas do presente na 26; ou o dono revê a regra.
- **Fonte ou base:** docs/diario/2026-out.md, '25/10 - build 33'

### D186 (semana 26) · leve · fato-exagerado-ou-sem-prova · lição e P3

> Lá dentro, isso aparece no jeito de se mexer

- **Problema:** Liga a precisão crescente dos movimentos no útero à mielina, e a P3 cobra isso como certo. O trato que comanda os movimentos finos só começa a se mielinizar por volta de 36 semanas. A frase geral (o sistema nervoso amadurece, a mielina segue até a idade adulta) está certa.
- **Correção:** 'Essa obra ajuda o sistema nervoso a amadurecer aos poucos, e continua por muitos anos.' Na P3, trocar a alternativa dos movimentos por 'Começa antes do nascimento e continua depois'.
- **Fonte ou base:** https://neurologicexam.med.utah.edu/pediatric/html/dev_anatomy.html

### D189 (semana 27) · grave · fato-exagerado-ou-sem-prova · D189 lição e P3; D193 lição; D195 lição e P1; D188 curiosidade; frase da semana 27 na tabela

> de tanto ouvir a sua voz todos os dias, já a reconhece

- **Problema:** O reconhecimento da voz aos 27 semanas é dito como certo, é o título da semana e é gabarito (D189 P3, D195 P1). Kisilevsky e Hains 2011 (fetos de 29 a 40 semanas) só acharam resposta à voz da mãe a partir de 32 a 34 semanas (46%), chegando a 83% no termo; o estudo de 2003 é com fetos a termo e o de 1980 com recém-nascidos. A página do NHS da semana 27 não fala em reconhecer a voz.
- **Correção:** D189: 'Semana 27: a sua voz faz companhia. O bebê já ouve, e a sua é uma voz muito presente lá dentro. Mais perto do fim da gestação, estudos mostram que o coração do bebê reage a ela, e recém-nascidos preferem ouvir a voz da mãe.' P3: 'Qual voz costuma estar mais presente para o bebê lá dentro?' / 'A sua'. D193 e D195 (lição, alternativa certa e porquê): 'a sua voz já faz companhia'. Entrada 27 em DESCRICAO_NO_APP (site 'Reconhece sua voz.' -> app 'A sua voz já faz companhia lá dentro.') e ajustar a curiosidade de D188 se preciso.
- **Fonte ou base:** https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=22213896,12741744,7375928&rettype=abstract&retmode=text ; https://www.nhs.uk/pregnancy/week-by-week/13-to-27/27-weeks/

### D191 (semana 27) · média · pouco-util · lição

> escolher a roupa com que o bebê sai da maternidade

- **Problema:** A aula da saída da maternidade não cita o bebê conforto, e nenhuma aula do app cita. O CTB exige dispositivo de retenção adequado, no banco de trás, para crianças pequenas.
- **Correção:** Acrescentar: 'Se a volta for de carro, o bebê vai no bebê conforto, no banco de trás, como pede a lei. Dá para escolher e treinar a instalação com calma.' Pode virar a P4 no lugar do nome em inglês.
- **Fonte ou base:** https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/l14071.htm (art. 64 do CTB)

### D194 (semana 27) · média · repetido · D176, D180, D187, D190, D192, D194

> Cada gravação vira uma lembrança de como vocês estavam

- **Problema:** Seis dos 18 dias novos pedem registrar, plantar, gravar ou guardar uma lembrança, logo depois do retrato e do mural da semana 24.
- **Correção:** Trocar dois deles (por exemplo D180 e D187) por temas de bem-estar da fase: descanso, uma pausa com o Respirar ou o Mexer, quem está ao lado.
- **Fonte ou base:** Leitura do bloco

### D196 (semana 28) · média · fato-errado · geral (D196, D202, D203, D209, D210, D216 e tabela do bebê)

> Com cerca de 37,6 cm e 1 kg

- **Problema:** Os pesos de 28 a 31 semanas (1,0 / 1,15 / 1,3 / 1,5 kg) ficam perto do percentil 10 da OMS, não do meio. A mediana da OMS é 1,19 / 1,35 / 1,52 / 1,71 kg e o percentil 10 na semana 28 é 1,03 kg. Quem tem um bebê com peso mediano pode achar que está grande, e quem está no limite de baixo lê o número como típico.
- **Correção:** Na tabela do app (sem mexer no site): 28 semanas cerca de 1,2 kg; 29, 1,35 kg; 30, 1,5 kg; 31, 1,7 kg. Atualizar lições, perguntas, porquês e revisões juntos, e conferir a curva nas demais semanas. O dono escolhe a referência.
- **Fonte ou base:** OMS, Kiserud et al., PLOS Medicine 2017, Tabela 11: https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1002220 (conferido pelo revisor)

### D196 (semana 28) · média · pouco-util · geral (D196 a D216)

> Semanas 28 a 30 inteiras

- **Problema:** A abertura do 3º trimestre não fala de acompanhante, licença-maternidade, pediatra nem amamentação, e nenhum dos 14 blocos usa essas palavras. É omissão, não afirmação falsa: gravidade baixada de grave para media.
- **Correção:** Trocar 2 a 4 aulas de curiosidade por temas informativos, sem conduta: direito a acompanhante (Lei 11.108/2005 para o parto no SUS; a Lei 14.737/2023 estendeu a toda mulher, em serviço público e privado; citar só a de 2005, como propôs o auditor, está desatualizado); licença pela CLT, que pode começar a partir do 28º dia antes do parto (vale para quem é CLT; a catraca do app proíbe a palavra 'médico'); quem estará ao lado no dia; a lista da maternidade.
- **Fonte ou base:** https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14737.htm (conferido); CLT art. 392 §1º (de memória); grep nos 14 blocos

### D196 (semana 28) · leve · repetido · licao

> Lembra da semana 26, quando as pálpebras começaram a se separar?

- **Problema:** A única aula sobre o bebê da semana 28 quase não traz novidade: os olhos já vinham da D182 e os cílios são de antes. O conteúdo está correto e condiz com a tabela; gravidade baixada para leve.
- **Correção:** Acrescentar um fato próprio de 27 a 30 semanas: o sistema nervoso já controla algumas funções do corpo, ou os pulmões produzem surfactante (se não for usado na D203). Manter o número de perguntas.
- **Fonte ou base:** https://medlineplus.gov/ency/article/002398.htm (conferido)

### D197 (semana 28) · leve · pouco-util · licao

> Bem-vinda ao 3º trimestre! Que tal abrir esta fase com um jogo de escritora?

- **Problema:** A aula que dá as boas-vindas ao 3º trimestre é só um jogo de títulos e não diz o que vem nesta reta. Ligado a S1.
- **Correção:** Abrir com 2 ou 3 frases de panorama sem conduta (o bebê ganhando peso, preparativos como mala e acompanhante, a contagem regressiva) e deixar os títulos depois. Se citar pesos, usar os de F1.
- **Fonte ou base:** Leitura do bloco

### D199 (semana 28) · média · repetido · licao (com D197 e D202)

> Os capítulos da sua espera, numa conversa

- **Problema:** D197 e D199, com dois dias de intervalo, são a mesma atividade (títulos dos capítulos), que volta na revisão D202. O dia da rede fica sem assunto próprio.
- **Correção:** Dar à D199 outro tema de rede, por exemplo quem estará ao lado no nascimento (com o direito a acompanhante). Atualizar a revisão D202 e o índice de assuntos.
- **Fonte ou base:** D197, D199, D202

### D199 (semana 28) · leve · pouco-util · perguntas (D199 P1, D205 P4, D207 P4, D209 P5, D211 P1, D213 P3, D216 P1)

> Quantas sementinhas você juntou na trilha do app

- **Problema:** Distratores que ninguém marcaria (carteiro, rádio, binóculo e mapa) e verdadeiro ou falso óbvio deixam acertar sem ler.
- **Correção:** Usar alternativas plausíveis do mesmo tema, mantendo o número de perguntas e o equilíbrio de tamanho que a catraca cobra.
- **Fonte ou base:** Leitura das perguntas

### D203 (semana 29) · leve · pouco-util · licao

> Semana 29: músculos e pulmões amadurecem

- **Problema:** O título e a tabela prometem músculos e pulmões, e só os pulmões são explicados, nesta aula e na revisão.
- **Correção:** Acrescentar: 'Os músculos também vão ganhando volume e firmeza.' Opcional: os pulmões vão produzindo surfactante, que ajuda os saquinhos de ar a se encherem depois do nascimento.
- **Fonte ou base:** https://medlineplus.gov/ency/article/002398.htm (surfactante, semanas 27 a 30; conferido)

### D205 (semana 29) · leve · pouco-util · licao

> As roupinhas são a parte principal: bodies, macacões, meias

- **Problema:** Falta o dado mais útil: muitas maternidades têm lista própria do que levar. Os distratores fracos estão em S21.
- **Correção:** Acrescentar: 'Muitas maternidades têm a própria lista do que levar: vale pedir antes de arrumar.'
- **Fonte ou base:** Raciocínio

### D206 (semana 29) · leve · fato-exagerado-ou-sem-prova · licao e P3 (e porquê de D209 P3)

> cada pessoa tem a sua linguagem preferida, e que o amor chega melhor quando é dito na língua de quem recebe

- **Problema:** A atribuição a Chapman está correta, mas a ideia não tem apoio na pesquisa (nem uma linguagem principal, nem exatamente cinco, nem ganho por 'combinar'), e a aula não avisa. Duplicado: F3 e S13.
- **Correção:** Acrescentar: 'É uma ideia popular, boa para puxar conversa, mas a pesquisa não confirmou que cada pessoa tenha uma linguagem só: quase todo mundo gosta um pouco de todas.'
- **Fonte ou base:** Impett, Park e Muise 2024; https://www.utoronto.ca/news/little-evidence-linking-five-love-languages-healthy-relationships-researchers-say (conferido)

### D207 (semana 29) · leve · pouco-util · licao e perguntas (D207; mesmo padrão em D200)

> As mãozinhas do bebê e os pés da lagartixa

- **Problema:** Nos dias 'mundo do bebê' das semanas 28 e 29, quase tudo é zoologia (amniotas, lagartixa) e quase nada é do bebê desta fase. Os fatos conferem; a lagartixa é uma curiosidade válida, por isso leve. Duplicado: S7 e S14.
- **Correção:** Ancorar esse dia num fato do bebê da fase (olhos que já abrem, cérebro e sistema nervoso) e deixar o bicho como gancho curto, com pelo menos metade das perguntas sobre o bebê ou a mãe.
- **Fonte ou base:** D200, D207; MedlinePlus 002398

### D212 (semana 30) · leve · fato-exagerado-ou-sem-prova · curiosidade, P4, porquê P4 e porquê D216 P2

> o americano Clarence Birdseye criou o congelamento rápido

- **Problema:** Birdseye não inventou o congelamento rápido: já havia patentes de congelamento de peixe no século 19. Ele criou um processo que o tornou comercial.
- **Correção:** 'Nos anos 1920, o americano Clarence Birdseye ajudou a levar o congelamento rápido dos alimentos para a indústria.' P4: 'Quem ajudou a popularizar o congelamento rápido, nos anos 1920?'. Ajustar os porquês.
- **Fonte ou base:** https://www.ebsco.com/research-starters/history/birdseye-invents-quick-frozen-foods (conferido)

### D215 (semana 30) · leve · pouco-util · P5

> Com que imagem a aula descreve o jeito como o namkaran entrega o nome?

- **Problema:** A pergunta cobra decorar uma metáfora do texto e não ensina nada.
- **Correção:** 'Quem sussurra o nome ao ouvido do bebê, segundo a aula?', com a certa 'Alguém da família' e distratores 'Um vizinho' e 'Um convidado qualquer'.
- **Fonte ou base:** D215

### D216 (semana 30) · leve · pouco-util · P2 e P1

> Marque as pessoas que apareceram nas aulas da semana 30

- **Problema:** P2 é só memória de nomes e P1 tem distratores absurdos ('vértebras', 'papilas'). Revisar é esperado, mas assim não fixa nada útil; gravidade baixada para leve.
- **Correção:** P2: 'Marque as ideias da semana' (porções congeladas, etiqueta com data, olhar o céu). P1: perguntar o que é uma sinapse, com alternativas plausíveis.
- **Fonte ou base:** D216

### D217 (semana 31) · média · fora-da-semana · licao, P2 e revisão D223

> Semana 31: a cabecinha gira para os lados.

- **Problema:** A abertura da semana 31 apresenta como destaque um movimento que não é novo: a cabeça já se move desde a primeira metade da gestação, e o próprio app ensina o 'sim' e o 'não' no D112 (semana 16). A lição admite isso. O dia fica entre repetição e vértebras. A frase vem da tabela ('Pode girar a cabeça'). A frase 'Lembra da semana 16?', sozinha, não é defeito.
- **Correção:** Abrir a semana com algo desta fase, por exemplo 'por volta das semanas 31 a 34, as pupilas passam a reagir à luz' (conferir a fonte antes de escrever). Trocar junto P2, a revisão D223 e a frase da semana 31 no app (override em mobile/src/lib/bebe-da-semana.ts, não no site).
- **Fonte ou base:** D112 do app; de Vries et al., Early Hum Dev 1982 (movimentos de cabeça precoces, citado de memória); reflexo pupilar: embriologia de Moore e Robinson e Fielder 1990, não reconferidos nesta revisão (busca esgotada, PubMed exigiu cookies).

### D217 (semana 31) · leve · pouco-util · P1/P2 de D217, D224, D231, D230.P1; D218.P4, D226.P5, D228.P2, D232.P4

> qual é a figurinha do app na semana 31?

- **Problema:** Muitas perguntas cobram memória da figurinha, de 'a tabela do app', de ano ou de nome próprio, sem utilidade para a mãe.
- **Correção:** No máximo uma pergunta de fruta por semana (na revisão), sem citar 'a tabela do app'; trocar anos e nomes por perguntas sobre o fato (em D231: o que as células aprendem no timo).
- **Fonte ou base:** Leitura das perguntas do bloco.

### D220 (semana 31) · leve · pouco-util · P1 e P4; D230.P3, D232.P1, D234.P2/P3, D237.P3

> Um contrato assinado com os combinados

- **Problema:** Distratores caricatos fazem a resposta sair sem ler. Rebaixado para leve: é qualidade de quiz, sem informação errada.
- **Correção:** Alternativas plausíveis, e trocar os verdadeiro ou falso óbvios (D220.P4, D234.P3) por perguntas de conteúdo.
- **Fonte ou base:** Leitura das perguntas do bloco.

### D221 (semana 31) · leve · pouco-util · licao

> O gato sente o mundo pelos bigodes.

- **Problema:** Curiosidade de bicho que serviria em qualquer semana; o gancho com o tato repete D74 e D193 e as cinco perguntas são sobre o gato. Os fatos estão corretos.
- **Correção:** Trocar por um tema da fase (o toque agora, o espaço mais justo) ou reduzir o gato a curiosidade de rodapé.
- **Fonte ou base:** D74, D193 do app.

### D223 (semana 31) · média · fora-da-semana · geral (D217 a D237)

> Revisão da semana 31: do coco à pêssanka.

- **Problema:** Em três semanas do 3º trimestre não há aula sobre o parto, a amamentação, o corpo e o descanso dela nem direitos. Conferido nos três bancos de aulas: zero 'colostro', 'amament', 'mamar' e 'anticorpo'; 'parto' só em arte e no sentido de depois do parto. Rebaixado de grave: é lacuna, não afirmação falsa. A retirada do conteúdo clínico foi decisão registrada (diário, build 33), então voltar ao tema é escolha do dono e sem conduta. A parte sobre não convidar a respirar, mexer ou ler não procede: são atividades próprias do app.
- **Correção:** Um dia por semana sobre ela, só como informação: colostro (o primeiro leite, que começa na gestação), desejos para o dia do nascimento a lápis, licença (CLT 392, a partir de 28 dias antes do parto, com atestado) e acompanhante (Lei 14.737/2023), nomear o que sente na reta final.
- **Fonte ou base:** Busca nos arquivos aulas-do-app.t1/t2/t3.json; docs/diario/2026-out.md, 25/10; https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14737.htm (conferida); CLT art. 392, §1º (conhecimento).

### D224 (semana 32) · média · repetido · licao

> Semana 32: as unhas dos pés, formadinhas.

- **Problema:** A novidade da semana 32 repete as unhas já ensinadas em D77 e D83 (semana 11): começo, ordem mãos e pés e crescimento. D230 ainda pergunta duas vezes sobre elas.
- **Correção:** Deixar as unhas numa frase e centrar em algo novo (anticorpos que passam pela placenta, ou ossos do crânio ainda macios sem repetir D119/D125). Atenção: D245 cita 'a queratina das unhas da semana 32' e precisa acompanhar.
- **Fonte ou base:** D77, D83, D119, D125, D245 do app; MedlinePlus 002398 (ossos formados e ainda macios nas semanas 31 a 34), conferida.

### D226 (semana 32) · leve · pouco-util · licao

> A mala da maternidade também tem a sua parte, com o que faz você se sentir em casa

- **Problema:** A aula se declara a parte do conforto, mas é o dia da mala dela e nenhuma aula do app lembra documento ou Caderneta da Gestante. Rebaixado para leve: a lição não diz ser a lista completa.
- **Correção:** Uma frase antes dos mimos: 'Primeiro, a pasta com documento, Caderneta da Gestante e exames; a maternidade costuma ter a própria lista.'
- **Fonte ou base:** Busca por 'caderneta' e 'documento' nos bancos de aulas; conhecimento consolidado (Ministério da Saúde, Caderneta da Gestante).

### D228 (semana 32) · média · pouco-util · licao

> Luz no escuro do mar.

- **Problema:** Aula inteira sobre bioluminescência na semana 32; a ligação (penumbra) é forçada e já dita em D60. As perguntas cobram estudo, bichos e cor da luz. Os fatos estão corretos.
- **Correção:** Trocar por um tema da fase (o que o bebê percebe de luz agora, a partir do D60, ou um momento de calma) e deixar o mar como curiosidade curta.
- **Fonte ou base:** D60 do app; Martini e Haddock, Sci Rep 2017 (cerca de 76%), conhecimento.

### D230 (semana 32) · leve · repetido · P1 e P2

> Pela tabela do app, qual é o destaque da semana 32?

- **Problema:** As unhas são perguntadas em D224.P2, D230.P1 e D230.P2, enquanto mala e cartas dividem uma pergunta.
- **Correção:** Manter uma só na revisão e usar a outra para a mala, as cartas ou o tema novo.
- **Fonte ou base:** D224 e D230.

### D232 (semana 33) · média · pouco-util · licao

> Hoje o convite é escolher a sua preferida e contar para alguém

- **Problema:** Aula sobre o próprio app, sem relação com a semana 33, com perguntas sobre o convite e os tipos de curiosidade. Quem entrou há pouco quase não tem o que escolher.
- **Correção:** Usar o dia para um tema da fase (ela, o descanso, o colostro) e levar o 'conte a alguém' para uma linha da revisão D237, ajustando D237 (texto e P2).
- **Fonte ou base:** Leitura de D232 e D237.

### D233 (semana 33) · leve · portugues-ou-clareza · licao; D237; D230

> Depois, mande para a rede, e quem é bom de ferramenta escolhe

- **Problema:** 'Mandar para a rede' se lê como publicar na internet fotos da casa; 'consertos da rede' e 'cartas escritas pela rede' soam estranhos.
- **Correção:** 'mande para o grupo da sua rede de apoio'; D237: 'os pequenos consertos ganharam fotos, com a ajuda de gente querida'; D230: 'escritas por amigas e família'.
- **Fonte ou base:** Uso corrente do português do Brasil.

### D234 (semana 33) · leve · portugues-ou-clareza · P4 e curiosidade

> Como se chamam, entre si, os pais de um casal?

- **Problema:** 'Os pais de um casal' é impreciso e pode ser lido como pais de um casal de filhos, ou como os próprios pais de um dos dois. A definição de consogro está certa e o gabarito se resolve pelas opções.
- **Correção:** P4: 'Como se chamam, entre si, os pais de um e os pais do outro, num casal?' Curiosidade: '...uma palavra para os seus pais e os pais do seu par se chamarem entre si: consogro e consogra.'
- **Fonte ou base:** Uso corrente do português do Brasil.

### D236 (semana 33) · leve · pouco-util · licao

> amarra num galho seco, bonito, que vai enfeitar o cantinho do bebê

- **Problema:** Sugere um galho com fitas soltas no cantinho do bebê sem dizer onde. Fita e cordão ao alcance do berço são risco de enroscar. Não é erro de fato.
- **Correção:** '...um galho seco, pendurado bem no alto e longe do berço, que vai enfeitar o cantinho do bebê.'
- **Fonte ou base:** Orientação usual de ambiente seguro do bebê (sem cordões ao alcance do berço); conhecimento consolidado.

### D238 (semana 34) · média · gabarito-ou-pergunta-ambigua · P3 multi (padrão de todo o app)

> Marque o que esta aula contou sobre os rins do bebê (marque todas):

- **Problema:** Recontado: no bloco, 21 de 22 múltiplas de 5 opções têm exatamente 3 certas; no app, 203 de 211 (96%). O padrão deixa acertar sem ler.
- **Correção:** Variar o número de certas (2, 3, 4) e pôr catraca em aulas-do-app.test.ts.
- **Fonte ou base:** Script sobre aulas-do-app.t1/t2/t3.json

### D238 (semana 34) · leve · pouco-util · lição

> os filtrinhos vêm sendo montados aos poucos

- **Problema:** A aula fala dos filtrinhos e não diz o que fazem pelo bebê: o xixi que renova a piscina, já visto em D81.
- **Correção:** Acrescentar: 'É deles que vem boa parte da água da piscina: o bebê engole, os rins filtram e o xixi volta para a bolsa.'
- **Fonte ou base:** Fisiologia fetal clássica; D81

### D239 (semana 34) · leve · pouco-util · lição

> para outras, a relação é distante ou difícil

- **Problema:** Não acolhe quem já perdeu a mãe ou quem a criou, situação em que esse olhar costuma vir com saudade.
- **Correção:** Acrescentar: 'E há quem olhe com saudade, porque essa pessoa já partiu.'
- **Fonte ou base:** Raciocínio de acolhimento

### D240 (semana 34) · leve · fato-exagerado-ou-sem-prova · curiosidade, P4.porquê

> o de Pazyryk, tem mais de 2.400 anos

- **Problema:** A datação revista é séculos 4 e 3 a.C.; a página do Silk Road (peças do Hermitage) dá 252 a 238 a.C. para o tapete, cerca de 2.270 anos. Há fontes que ainda dizem século 5, mas 'mais de 2.400' não se sustenta como certo.
- **Correção:** 'tem mais de 2.200 anos', na curiosidade e no porquê da P4.
- **Fonte ou base:** https://depts.washington.edu/silkroad/museums/shm/shmpazyryk.html ; https://en.wikipedia.org/wiki/Pazyryk_burials

### D240 (semana 34) · leve · gabarito-ou-pergunta-ambigua · P3

> Verdadeiro ou falso: às vezes, o toque final é tirar uma peça, e não pôr mais uma.

- **Problema:** Afirmação com 'às vezes' é sempre verdadeira; responde-se sem ler.
- **Correção:** Trocar por pergunta de escolha pessoal em que toda resposta vale.
- **Fonte ou base:** Leitura do item

### D241 (semana 34) · leve · gabarito-ou-pergunta-ambigua · P1 e distratores do bloco (D251.P2, D255.P2, D257.P2, D258.P2/P4)

> Qual foi a última nota que você tirou na escola?

- **Problema:** Várias alternativas erradas se denunciam (nota da escola, frases de famosos, esperar ter talento, aviso de azar, quadro de conchinhas): acerta-se pelo bom senso.
- **Correção:** Usar erradas plausíveis, tiradas de ideias reais de outras aulas.
- **Fonte ou base:** Leitura das perguntas; 'conchinha' e 'maquete' só aparecem em D258

### D245 (semana 35) · média · pouco-util · P4 dos 18 dias comuns, D251.P4, D248

> Em inglês, o que quer dizer honeydew, o nome do melão desta semana?

- **Problema:** Nos 18 dias que não são revisão, a P4 cobra a curiosidade solta (honeydew, Snoopy, Michelin, Pazyryk, Degas, Franklin). A revisão D251 gasta a P4 com arigatô, Voyager e Michelin. Decorar isso não ensina nada sobre a gestação. A pergunta da fruta no dia 1 foi aceita: reforça o tema da semana.
- **Correção:** Manter a curiosidade como leitura e trocar a P4 por pergunta sobre a lição ou de reflexão em que toda resposta vale, mantendo o número de perguntas (o servidor paga por acerto). É decisão de desenho do dono.
- **Fonte ou base:** Contagem no bloco

### D249 (semana 35) · leve · pouco-util · lição, P2

> Água dentro e água fora: um bebê feito de água, vivendo na água

- **Problema:** Fato correto, mas o dia não tem nada próprio da semana 35 nem algo que ela use, e as erradas são absurdas ('um adulto, com quase tudo de água'). Rebaixado para leve: é a vaga do 'mundo do bebê', com um fato verdadeiro.
- **Correção:** Ligar a um gesto (um som de chuva nos sons da noite) ou dar o lugar a um tema da mãe (ver S1).
- **Fonte ou base:** Leitura do texto

### D252 (semana 36) · leve · portugues-ou-clareza · lição (também D242, D245, D248 e revisões)

> Na semana 17, você viu que boa parte do esqueleto começa como cartilagem

- **Problema:** Afirma que ela viu aulas antigas; quem entra no meio da gestação não viu. As referências em si conferem (D46, D119, D122, D133, D224).
- **Correção:** 'Boa parte do esqueleto começa como cartilagem (a aula da semana 17 conta essa história).'
- **Fonte ou base:** JSON das aulas

### D254 (semana 36) · leve · pouco-util · lição

> As faixas, molhadas, vão sendo sobrepostas em camadas; o gesso firma em pouco tempo

- **Problema:** O resumo do passo a passo omite a vaselina na pele antes das faixas (sem ela o gesso gruda nos pelos) e ficar sentada ou apoiada enquanto firma. Leve porque a aula remete ao passo a passo do kit.
- **Correção:** 'Antes, passe vaselina ou um creme grosso na pele, como o kit orientar, e fique bem apoiada, sem pressa.'
- **Fonte ou base:** https://en.wikipedia.org/wiki/Belly_cast (vaselina; firma em 20 a 30 minutos). O apoio é raciocínio

### D256 (semana 36) · leve · portugues-ou-clareza · lição, curiosidade, P4

> Crisálida não é casulo: casulo é a capinha de seda que muitas mariposas tecem

- **Problema:** O texto não diz o que é a crisálida e nunca escreve 'borboleta' (acréscimo do revisor): quem não sabe não entende o que sai dali, e a P4 pergunta a diferença explicando só o casulo. Trocar o dia inteiro é preferência; a analogia com o bebê é honesta.
- **Correção:** Dizer na lição que a crisálida é a lagarta virando borboleta, dentro de uma casca do próprio corpo. P4 certa: 'O casulo é de seda e fica por fora; a crisálida é o próprio bicho'.
- **Fonte ou base:** Biologia básica dos lepidópteros; leitura do texto

### D258 (semana 36) · média · pouco-util · geral (semanas 34 a 36)

> Uma semana de detalhes firmes e de gestos que passam adiante.

- **Problema:** Nos 21 dias não há descanso, corpo pesando nem expectativa do parto ou do encontro; só D239 (filha e mãe) e D253 (forças) olham para ela por dentro. Rebaixado de grave para média: é lacuna, não afirmação falsa. A frase 'no app inteiro não há pergunta sobre medo' é um pouco forte (D33 cita medo numa opção).
- **Correção:** Trocar 1 ou 2 dias de enfeite por semana por temas de bem-estar emocional da reta final, sem conduta (o que imagino para o dia do encontro; pausa também é preparo). Os 'primeiros dias' esbarram na regra de 25/10 (depois do nascimento só de leve): decisão do dono.
- **Fonte ou base:** Leitura do bloco; busca nos JSON de aulas; docs/diario/2026-out.md, build 33

### D259 (semana 37) · média · pouco-util · lição e P1

> É a proporção que a tabela do app destaca nesta semana

- **Problema:** Nenhuma das 294 aulas usa a palavra 'termo' nem diz o que muda às 37 semanas (conferido no texto). É lacuna, não afirmação falsa: por isso média, e não grave.
- **Correção:** Acrescentar em D259, em linguagem simples: 'Das 37 até completar 42 semanas, a gestação é chamada de a termo.' Trocar P1 (qual a fruta) por pergunta sobre isso. Sem conduta e sem tranquilizar sobre passar da data.
- **Fonte ou base:** Busca no texto das aulas; definição de termo (37 a 41 semanas e 6 dias) de conhecimento obstétrico (ACOG CO 579), não aberta agora.

### D259 (semana 37) · leve · portugues-ou-clareza · lição e curiosidade

> mais ou menos o tamanho de uma acelga, a fruta da semana no app.

- **Problema:** Acelga não é fruta, e a curiosidade se chama 'da fruta'. D266 já usa 'figurinha' para o alho-poró.
- **Correção:** 'a figurinha da semana no app' e 'Curiosidade da figurinha'.
- **Fonte ou base:** Consistência com D266 e D273.

### D260 (semana 37) · média · pouco-util · lição, P1 e P4

> um palpite bem pensado, e não um encontro marcado com dia e hora.

- **Problema:** A lição repete uma só ideia com etimologia e jornal de 1861. Falta o fato útil: poucos bebês nascem no dia exato e há uma janela de semanas.
- **Correção:** 'A data marca as 40 semanas. Poucos bebês nascem exatamente nesse dia: ela é uma referência dentro de um período de algumas semanas.' Trocar P1 e P4 por perguntas sobre isso.
- **Fonte ou base:** Conhecimento obstétrico consolidado; NHS (gestação de 37 a 42 semanas), conferido pelo auditor.

### D262 (semana 37) · média · pouco-util · semanas 37 a 39 (D262, D270, D276)

> Uma noite de jogos em família.

- **Problema:** Nas 21 aulas da reta final nenhuma trata do dia do nascimento, de quem acompanha no atendimento ou da espera ansiosa e do 'já nasceu?'. A palavra 'acompanhante' não aparece nas 294 aulas. Ressalvas: o app já tem quem avisar primeiro (D184), visitas (D188) e a mala de quem vai junto (D226), e a regra editorial mantém o depois do nascimento só de leve. Gravidade rebaixada de grave (omissão, não erro).
- **Correção:** Trocar até três dias, sem repetir D184/D188/D226 e sem aula de parto clínica: (1) o direito a acompanhante (Lei 14.737/2023); (2) o que você quer guardar daquele dia, como desejos e não roteiro; (3) quando perguntam se já nasceu, com convite ao Respirar, sem prometer efeito. Não incluir comportamento do recém-nascido.
- **Fonte ou base:** https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14737.htm (conferida pelo auditor); grep nas aulas do repositório.

### D263 (semana 37) · média · pouco-util · D263, D270, D277 e perguntas do bloco

> O bagre foi mais longe: tem botões do gosto espalhados pela pele inteira

- **Problema:** 31 das 73 perguntas fora das revisões testam curiosidade para decorar (recontado). Os três dias 'mundo do bebê' (D263, D270, D277) têm as 12 perguntas sobre bagre, abelha e chuva, nenhuma sobre o bebê ou a mãe.
- **Correção:** No máximo uma pergunta de curiosidade por dia; as demais sobre a ideia do dia, o bebê ou ela. Nesses dias, trazer o bicho como comparação curta e perguntar sobre o bebê (voz e cheiro já foram contados em D154 e D123; sabores no líquido são um tema possível, sem falar de dieta).
- **Fonte ou base:** Contagem nas 85 perguntas do bloco.

### D269 (semana 38) · leve · repetido · D269 (e D260, D261, D275, D278)

> Não precisa estar pronto para ganhar uma foto

- **Problema:** O cantinho aparece em 38 das 294 lições e em 6 das 21 do bloco (D260, D261, D269, D272, D275, D278), uma delas revisão. P1 de D269 já vem respondida pelo título.
- **Correção:** Tirar menções automáticas ao cantinho em D260, D261, D275 e D278; reescrever P1 de D269.
- **Fonte ou base:** Contagem no texto das lições.

### D271 (semana 38) · leve · repetido · lição

> Cada pessoa escolhe uma cor, pinta a palma da mão e carimba a folha.

- **Problema:** Terceira aula de reunir pessoas para deixar uma marca de lembrança (D166 caderno de mensagens, D229 camiseta assinada).
- **Correção:** Juntar com D229 ou trocar por outro tema.
- **Fonte ou base:** Texto de D166, D229 e D271.

### D273 (semana 39) · grave · fato-errado · D273 lição, P2, P3; D279 lição e P1

> Os fios da cabeça, das sobrancelhas e dos cílios não fazem parte do casaquinho: são de outro tipo, e ficam.

- **Problema:** A penugem pode cobrir também o couro cabeludo e o rosto, e é comum o cabelo com que o bebê nasce cair nos primeiros meses. A afirmação de que os fios da cabeça ficam é ensinada como fato, vira gabarito (D273 P2, D279 P1) e porquê. Junta os quatro achados, inclusive a alternativa de D273 P3 que trata como errado a penugem incluir sobrancelhas e cílios. Gravidade elevada de média para grave pela régua (afirmação falsa e gabarito), embora o dano seja baixo.
- **Correção:** D273: 'Mas o rostinho segue enfeitado: as sobrancelhas e os cílios continuam por lá. E o cabelinho tem o jeito de cada bebê, com muito ou pouco, e ainda pode mudar com o tempo.' P2: 'Segundo a aula, o que segue enfeitando o rostinho?' certa 'As sobrancelhas e os cílios'. P3: trocar 'Inclui os cílios e as sobrancelhas' por 'Levou junto os cílios e as sobrancelhas'. D279: lição 'as sobrancelhas e os cílios seguem no rostinho'; refazer P1 do mesmo modo, sem 'são de outro tipo, e ficam'.
- **Fonte ou base:** https://medlineplus.gov/ency/article/002301.htm (lanugo pode cobrir couro cabeludo e rosto e some nas primeiras semanas); a queda do cabelo do recém-nascido é conhecimento de pediatria, sem página conferida agora.

### D274 (semana 39) · leve · repetido · lição

> Pense no dia em que você soube da gestação: onde estava, o que fazia, o que passou pela sua cabeça.

- **Problema:** O roteiro é quase o de D40, e é mais um recado para si depois de D96 e D208. Está 33 semanas distante de D40: por isso leve.
- **Correção:** Virar o recado para a frente: o que você quer reler daqui a um tempo sobre quem você é nesta semana.
- **Fonte ou base:** Texto de D40, D96, D208 e D274.

### D276 (semana 39) · leve · pouco-util · D276 P1; D278 P3; D264 P2; D262 P2; D261 P2; D269 P1

> Só com um crítico de cinema

- **Problema:** Alternativas erradas que ninguém marcaria: a resposta sai sem ler a aula.
- **Correção:** Reescrever com alternativas plausíveis ou cortar a pergunta.
- **Fonte ou base:** Leitura das perguntas.

### D277 (semana 39) · leve · fato-exagerado-ou-sem-prova · D277 lição e P2; D279 lição e P3

> nos dias secos, algumas plantas soltam óleos que ficam guardados na terra e nas pedras

- **Problema:** O petricor é uma mistura: óleos de plantas e também geosmina e outros compostos feitos por bactérias do solo. As aulas atribuem o cheiro só aos óleos.
- **Correção:** 'Parte do cheiro vem de óleos de algumas plantas, guardados na terra e nas pedras; outra parte vem da geosmina, feita por bactérias do solo.' Em P2 e na D279: 'Vem, em parte, de óleos das plantas'.
- **Fonte ou base:** https://en.wikipedia.org/wiki/Petrichor

### D278 (semana 39) · leve · fato-exagerado-ou-sem-prova · curiosidade

> para que os cavaleiros, de rosto escondido pelo elmo, fossem reconhecidos de longe nos torneios

- **Problema:** A origem é sobretudo militar, os torneios espalharam o costume, e a explicação pelo elmo fechado tem pouco apoio segundo a fonte. A frase conta como certa uma versão simplificada.
- **Correção:** 'Os brasões surgiram na Idade Média como desenhos para identificar quem os usava, e fizeram muito sucesso nos torneios.'
- **Fonte ou base:** https://en.wikipedia.org/wiki/Heraldry

### D279 (semana 39) · leve · portugues-ou-clareza · lição (também D265 e D272)

> Você pensou num recado para quem você era no comecinho

- **Problema:** Achado do revisor: as revisões afirmam que ela fez as atividades da semana ('você pensou', 'escreveu a lista', 'dobrou barquinhos'), mesmo que só tenha lido a ideia ou pulado o dia.
- **Correção:** Falar da ideia, não do feito: 'A semana trouxe um recado para o comecinho e barquinhos de papel.'
- **Fonte ou base:** Texto de D272 e D279.

### D280 (semana 40) · média · pouco-util · semanas 40 a 42

> Semana 40: um desenho em cada olhinho

- **Problema:** Não há nada sobre a chegada e as primeiras horas. Busca nas 294 aulas: zero para pele a pele, colostro, amamentação/mamada, trabalho de parto, acompanhante e pós-parto. Reduzi de grave para media: é lacuna, não erro.
- **Correção:** Trocar alguns dias decorativos por aulas informativas sem conduta: como o bebê costuma chegar (vérnix, cabecinha moldada), o que percebe ao nascer, pele a pele, colostro, direito a acompanhante (Lei 11.108/2005), emoções dos primeiros dias.
- **Fonte ou base:** Busca por termos em aulas-do-app.t1/t2/t3.json.

### D280 (semana 40) · leve · pouco-util · D280 P3; D280 P1, D287 P1, D294 P1

> em que tempo o encontro de vocês se aproxima?

- **Problema:** P3 cobra o slogan da tabela; três perguntas de figurinha testam enfeite do app. Reduzi para leve.
- **Correção:** Trocar D280 P3 por pergunta do conteúdo da aula; no máximo uma de figurinha no bloco.
- **Fonte ou base:** Leitura.

### D281 (semana 40) · média · pouco-util · semanas 40 a 42

> A espera também é feita disso: de momentos que valem por si

- **Problema:** Falta nomear o fim de gestação: impaciência, ansiedade, o 'e aí, nasceu?', cansaço. 'Ansied/ansios' não aparece em nenhuma aula; 'impaci' só em D183; 'meditar' em nenhuma. D281 e D290 só passam perto.
- **Correção:** Aulas como 'Quando todo mundo pergunta: e aí?' e 'Tudo bem estar cansada de esperar', com convite a respirar ou ouvir os sons do app, sem prometer efeito.
- **Fonte ou base:** Busca por termos nas 294 aulas.

### D281 (semana 40) · média · pouco-util · perguntas do bloco

> Onde nasceu o movimento Cittaslow

- **Problema:** Cerca de 29 das 98 perguntas são de curiosidade, figurinha ou sabiá (contagem conferida), sem proveito para a mãe. D296 P3 e P4 cobram detalhes de colagem.
- **Correção:** Curiosidade só como leitura, ou no máximo uma pergunta dela na revisão; 3 ou 4 perguntas por dia sobre a lição.
- **Fonte ou base:** Contagem própria das perguntas.

### D284 (semana 40) · leve · portugues-ou-clareza · licao

> Lá na semana 1, você viu que o português antigo chamava o útero de madre ou matriz

- **Problema:** Afirma que ela viu uma aula (D11) que quase nenhuma usuária pôde abrir. D32 ('Lembra do blastocisto') se explica sozinho, e o porquê do D132 não diz que ela viu: nesses dois o problema é mínimo.
- **Correção:** Tirar o 'Lá na semana 1, você viu que'.
- **Fonte ou base:** bloco-14 (D284); aula.tsx

### D285 (semana 40) · leve · portugues-ou-clareza · lição D285

> 'cantinho', de tanto falar do cantinho do bebê

- **Problema:** O exemplo é circular e soa como troca automática de palavra.
- **Correção:** Tirar o item ou escrever 'a palavra que mais se repete aí em casa'.
- **Fonte ou base:** Leitura.

### D287 (semana 41) · média · fora-da-semana · lição D287

> Hoje a curiosidade mora nos joelhinhos

- **Problema:** O fato é verdadeiro (patela cartilaginosa, sesamoide), mas vale igual antes e anos depois do parto. É a única aula sobre o corpo do bebê da semana 41 e não é própria dela.
- **Correção:** Trocar por 'o que o bebê já sabe fazer na chegada': sugar, agarrar o dedo, reconhecer a voz, olhar de pertinho.
- **Fonte ou base:** Anatomia: a patela começa a ossificar por volta dos 3 a 6 anos (conhecimento próprio).

### D288 (semana 41) · leve · fora-da-semana · lição D288

> talvez você repare em coisas que antes passavam batido

- **Problema:** Ver barrigas por toda parte é vivência mais do começo da gestação; a redação retrospectiva ('desde que a espera começou') atenua. Reduzi para leve.
- **Correção:** Levar para as semanas 12 a 20 e usar o dia para tema do fim da espera.
- **Fonte ou base:** Julgamento de fase.

### D290 (semana 41) · leve · gabarito-ou-pergunta-ambigua · D283 P3, D289 P4, D290 P4, D295 P3, D297 P3, D299 P4

> tudo bem ter dias de mais gente e dias de mais silêncio

- **Problema:** Verdadeiro ou falso previsível e distratores risíveis ('almoço para vinte pessoas', 'Hakuna matata', 'Desistir'): dá para acertar sem ler. O gabarito não está errado.
- **Correção:** Trocar por escolhas com três alternativas plausíveis da própria aula.
- **Fonte ou base:** Leitura das perguntas.

### D291 (semana 41) · leve · fato-exagerado-ou-sem-prova · D291 lição e P4; D293

> o rostinho do bebê segue se desenhando, no seu tempo, traço por traço

- **Problema:** Com 41 semanas os traços já estão formados há muito tempo; o que muda é sobretudo gordura e crescimento. É licença poética, mas vira gabarito. Reduzi 'fato-errado' para exagero. Juntei F2 e S9.
- **Correção:** 'Aí dentro, o rostinho já está formado, do jeitinho que é só do bebê, com as bochechas redondinhas.' Ajustar P4 ('Já está formado, com um jeitinho próprio') e D293.
- **Fonte ou base:** Embriologia (face formada no 1º trimestre), conhecimento próprio.

### D292 (semana 41) · leve · fora-da-semana · lição D292 e P2

> a do chá de bebê, se teve

- **Problema:** Na semana 41, a flor de um chá de semanas atrás já não serve para prensar como a aula ensina (salvo se foi guardada).
- **Correção:** 'Uma flor que você ganhar ou colher nestes dias' ou 'a que você guardou do chá'.
- **Fonte ou base:** Raciocínio.

### D294 (semana 42) · média · fora-da-semana · D287 a D299

> a tabela diz que o encontro de vocês está pertinho

- **Problema:** Nenhuma aula das semanas 41 e 42 reconhece que a data provável passou. Reduzi de grave para media: não há afirmação falsa, a aula D260 explica que a data é estimativa e o cartão de reta final do app (semana 40) também fala nisso.
- **Correção:** Em D287 e D294, abrir com acolhimento de quem passou da data, sem conduta nem prazo: 'A data era um palpite, e muita gente chega até aqui. A sua equipe acompanha vocês nesta reta.'
- **Fonte ou base:** Leitura das 21 aulas; bebe-da-semana.ts (RETA_FINAL_NO_APP).

### D294 (semana 42) · média · repetido · D294 P2 e P4, D300 P1

> Já têm quase o mesmo tamanho dos seus

- **Problema:** O mesmo fato (tamanho quase adulto) é cobrado três vezes, duas na mesma aula (P2 e P4). O assunto ossinhos já veio na semana 13 (D95, D97); o dado do tamanho, porém, é novo em D294.
- **Correção:** Manter uma só pergunta sobre o tamanho em D294 e trocar a P4; de preferência, usar D294 para o tema da data que passou.
- **Fonte ou base:** Leitura do bloco e busca por 'estribo' (D95, D294, D300).

### D296 (semana 42) · leve · fora-da-semana · lição D296

> Comece pelo molde: num pedaço de papelão

- **Problema:** Artesanato longo de decoração às 42 semanas, retomando bandeirolas (D114, semana 16) e o cantinho (D240, D269). Reduzi para leve: passatempo na espera é aceitável.
- **Correção:** Mover para as semanas 16 a 28.
- **Fonte ou base:** D114, D240 e D269 conferidos.

### D297 (semana 42) · leve · repetido · lição D297, última frase

> E a curiosidade de hoje conta que, numa carta de agradecimento

- **Problema:** A última frase da lição repete a curiosidade exibida logo abaixo.
- **Correção:** Apagar a frase final da lição.
- **Fonte ou base:** Texto do bloco.

### D298 (semana 42) · média · pouco-util · lição e 5 perguntas

> O sabiá-laranjeira, de barriga alaranjada

- **Problema:** Dia inteiro de cultura geral às 42 semanas, ligado à gestação só pela última frase; as perguntas são de decorar (ano do decreto, verso do Hino). Os fatos estão certos.
- **Correção:** Mover para o meio da gestação como convite a ouvir os sons da manhã, ou trocar por conteúdo da chegada.
- **Fonte ou base:** Decreto de 3/10/2002 conferido no Planalto.

### D300 (semana 42) · média · regra-do-app · D280 (lição e P3), D284, D286 (título), D287, D300 (fecho)

> Que a espera siga leve, do seu jeito, no tempo do bebê.

- **Problema:** O mote 'no tempo do bebê' se repete até 42s6d. Não é conduta nem fato falso, mas nessa fase sugere que basta esperar o bebê escolher a hora, quando indução costuma ser oferecida a partir de 41 semanas. Prioridade alta; o tom é decisão do obstetra. O cartão da semana 42 em bebe-da-semana.ts usa o mesmo mote (fora deste bloco). Juntei F1 e S2.
- **Correção:** Das 41 semanas em diante, tirar o mote ligado à hora do nascimento (ex. D300: 'Que a espera siga leve, do seu jeito, um dia de cada vez.'). Rever D287 e o cartão de reta final da semana 42.
- **Fonte ou base:** NHS, Inducing labour (conferido): indução oferecida às 41 semanas por risco maior de natimorto.

### D300 (semana 42) · leve · pouco-util · lição D300

> Cada curiosidade, cada atividade e cada sementinha do caminho continua com você

- **Problema:** O último dia da trilha não tem despedida nem ponte para o depois. Reduzi para leve: a aba do Bebê já mostra '{bebê} nasceu?' a partir da semana 37 e, passadas as 42 semanas, uma tela com 'Contar o nascimento'.
- **Correção:** Uma frase de despedida e ponte: 'Quando o bebê chegar, conte o nascimento no app: a jornada continua com vocês.'
- **Fonte ou base:** jornada.tsx (PortaDoNascimento, AlertaDas42Semanas).
