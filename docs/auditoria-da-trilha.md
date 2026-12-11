# Auditoria da trilha (10/12/2026)

## Em resumo

O conteúdo é, no geral, verdadeiro e sem conduta médica. Os pontos fracos são
as **perguntas** (muitas só testam a memória) e **a mãe aparece pouco**. Há um
punhado de afirmações erradas e alguns defeitos do app para corrigir antes de
qualquer melhoria.

| Nota média dos auditores (0 a 10) |     |
| --------------------------------- | --- |
| É verdade?                        | 8,7 |
| Condiz com a semana?              | 6,2 |
| Ajuda a mãe?                      | 5,7 |
| As perguntas ensinam?             | 5,4 |

**Como foi feito:** as 294 aulas (1.331 perguntas) tiveram duas leituras por
bloco de três semanas, uma de fatos e outra de semana e utilidade, e um revisor
que tentou derrubar cada achado. Também foram lidos Mexer, meditação e sons,
leituras e cartas, gratidão, pós-parto e a tabela de cada semana. Sobraram
**290 achados confirmados** (10 marcados como graves), 114 foram derrubados e
26 ficaram em dúvida. A lista inteira está em
[auditoria-da-trilha-achados.md](auditoria-da-trilha-achados.md).

## Cada aula condiz?

- **Com a realidade:** na maioria, sim. Nenhum gabarito invertido, nenhuma
  conduta, nenhum "ele" ou "ela" para o bebê.
- **Com a semana:** o que fala do bebê bate com a tabela. Mas muita aula
  serviria em qualquer semana (nomes, compras, curiosidades), e quase nada fala
  do que ela está vivendo naquela fase.
- **Com o dia:** o dia da semana, em si, não muda nada no bebê. As revisões do
  7º dia conferem com os seis dias anteriores. Há repetição entre dias.
- **Ajuda?** Há ótimos momentos (a matrescência no D22, a foto da barriga no
  D16, a mala, as cartas). O resto ensina pouco que ela leve consigo.

## Corrigir primeiro: o que ensina errado

| Dias                         | O app diz                                           | O problema                                                                                                | Conserto                                                             |
| ---------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| D154, D160 (semana 22)       | o bebê "reconhece sons externos" (é resposta certa) | nessa fase a audição está começando; reconhecer só aparece bem mais perto do fim                          | "começa a perceber os sons"; trocar também a frase da aba do Bebê    |
| D189, D195 (semana 27)       | "já reconhece a sua voz"                            | a resposta à voz da mãe aparece por volta de [32 a 34 semanas](https://pubmed.ncbi.nlm.nih.gov/22213896/) | "a sua voz já faz companhia"                                         |
| D273, D279 (semana 39)       | os fios da cabeça "ficam", porque não são penugem   | é comum o [cabelo de nascença cair](https://healthline.com/health/baby/newborn-hair) nos primeiros meses  | dizer que sobrancelhas e cílios seguem, e que o cabelinho ainda muda |
| D66                          | acompanhar o "Cantinho" e os enfeites das amigas    | isso saiu do app                                                                                          | citar só o que a tela mostra                                         |
| D12                          | cita o conto "As Cegonhas", de Andersen             | no conto, as aves levam um bebê morto a um menino                                                         | tirar a menção                                                       |
| Pós-parto, "Ler para o bebê" | "ponha a mão na barriga"                            | o bebê já nasceu                                                                                          | "perto do bebê"                                                      |

Outros que valem o conserto: D29 promete um desafio que não existe; D46 e D48
dizem que o líquido amniótico só aumenta; D83 diz que os reflexos "surgem" na
semana 12; D93 (origem do "corte império"); D100 (censo antigo); D119 ("o
esqueleto começa a endurecer" na semana 17); D121 (papel, e não papelão,
ondulado); semanas 1 a 3, em que a aba do Bebê mostra os dados da semana 4.

## Defeitos do app que apareceram

Vistos no código; não foram executados. **Estão no build 67, que está na
revisão da Apple.**

Conferidos por mim:

1. **Modo Cuidado (luto):** a Gratidão pode mostrar o resumo de domingo e
   reler anotações antigas, feitas na gestação. Meditar volta a agendar o
   lembrete.
2. **Aula sem sinal:** a tela promete tentar pagar depois, e nunca tenta.
3. **Data corrigida (DUM ou ultrassom):** o progresso é gravado por dia da
   gestação e fica desalinhado (dia já "feito", ou buraco que zera a chama).
4. **Mexer, "Pular":** pular tudo conta como feito e acende a chama.
5. **Mexer, tempo:** "2 min" dura em média 87 s (em 47 dias, um movimento só);
   "5 min" dura cerca de 4; "10 min", cerca de 8,5.
6. **Bolha:** promete "cinco perguntas" em dias que têm quatro.

Apontados pelos auditores, que não conferi: 15 dos 24 movimentos não têm voz;
a respiração pede para prender o ar 4 s sem opção; algumas animações do Mexer
não seguem o ritmo do texto.

## Por que as perguntas são o ponto fraco

- 514 das 1.331 citam "a aula", "a curiosidade" ou "a lição".
- 79 perguntam sobre o próprio app (fruta, figurinha, tabela).
- Em 203 das 211 "marque todas" de cinco opções, as certas são exatamente três.
- Muitas alternativas erradas são absurdas ("um tipo de chapéu").
- Só há dois formatos, e a pergunta errada nunca volta.

## O que depende de decisão sua

- **Temas que não existem em nenhuma das 294 aulas:** amamentação, pele a
  pele, acompanhante, licença, trabalho de parto, contrações, bebê conforto.
  Parte saiu de propósito (sem conduta; o pós-nascimento só de leve).
- **Semanas 40 a 42:** nenhuma aula reconhece que a data provável passou.
- **Mexer:** não há nenhuma ressalva sobre quando não fazer (repouso, placenta
  prévia, sangramento), e quem tem dor pélvica recebe borboleta e torção.
- **Pesos das semanas 28 a 31:** ficam abaixo da mediana da curva da OMS. São
  os valores usados em muitos apps; manter ou trocar é escolha de referência.

## 10 sugestões

| #   | Sugestão                           | O que muda                                                                                                                                                                     | Esforço                             |
| --- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| 1   | **Perguntas que ensinam**          | Cada pergunta cobra uma ideia sobre o bebê, ela ou o vínculo; alternativas plausíveis; número de certas variado; sem fruta e sem "segundo a aula". Piloto nas semanas 20 a 24. | grande (texto)                      |
| 2   | **Errou, volta; e relembrar**      | As erradas voltam antes da festa. No 7º dia, duas perguntas de semanas atrás, e a figurinha passa a ser ganha. Os erros ficam só no aparelho.                                  | pequeno a médio                     |
| 3   | **Palpite antes de ler**           | "Quanto você acha que o bebê mede hoje?", arrastando; a fruta cresce e a lição abre. Sem nota.                                                                                 | pequeno                             |
| 4   | **Exercícios com as mãos**         | Pôr em ordem o que se forma, ligar pares, tocar na parte certa de um desenho.                                                                                                  | médio a grande                      |
| 5   | **Lição em cartões**               | Dois ou três cartões com figura, no lugar do bloco de texto; "voltar à lição"; título curto escrito à mão (hoje 63 saem cortados).                                             | médio                               |
| 6   | **A aula termina num gesto**       | "Guardar no meu diário", "Perguntar a quem está comigo", "Respirar agora", "Ler para o bebê". Sempre opcional.                                                                 | pequeno a médio                     |
| 7   | **Dia que passou não morre**       | Ler qualquer aula já aberta (sem pagar nem acender a chama); quem chega no meio vê "antes de você chegar", e não cinza; anel parcial no dia incompleto.                        | pequeno a médio                     |
| 8   | **Uma semana que fala dela**       | Um ritmo visível (o bebê, você, vínculo, casa, curiosidade, revisão); trocar dias de enfeite por corpo, emoções e direitos; acolher a espera nas semanas 40 a 42.              | grande                              |
| 9   | **Mexer e respirar do jeito dela** | Respirar sem prender o ar; "hoje sem abrir ou cruzar as pernas"; cumprir o tempo escolhido; só contar o que foi feito; voz em todos; cartões por semana nas leituras.          | médio                               |
| 10  | **Confiança**                      | "Para ler mais" em cada aula; "Achei um erro" (e-mail com o número do dia); um teste que varre aulas, títulos e cartas atrás de afirmações cedo demais.                        | pequeno (código), médio (curadoria) |

**Ordem que eu seguiria:** primeiro os erros e os defeitos acima; depois 7, 2 e
3 (código, rápidos); em paralelo 1 e 8 (texto, em lotes que você revisa); por
fim 6, 5, 9, 4 e 10.

## O que não foi verificado

- Nada rodou no iPhone nem no simulador (o pedido de acesso ficou sem
  resposta). A trilha foi vista na versão web de teste.
- As vozes gravadas não foram ouvidas.
- A busca na web acabou no meio da auditoria, e muita coisa foi conferida de
  memória ou numa página específica. Estimativa: menos de um quarto das
  afirmações teve fonte aberta. Uma amostra de 10 dias, relida depois, não
  achou erro grave que tivesse escapado, mas é uma amostra pequena.
