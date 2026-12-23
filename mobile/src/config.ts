/**
 * Configuração pública do app. Nada aqui é segredo: a URL e a chave
 * "publishable" do Supabase já vão para o navegador em todo deploy do site
 * (estão preenchidas no .env.example versionado). A segurança dos dados é a
 * RLS do banco e o token de cada paciente — nunca esconder a chave anon.
 */
export const SITE = process.env.EXPO_PUBLIC_SITE_URL ?? "https://www.obstetrica.com.br";

export const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? "https://zqmqbnwvrmeabnmaaxfr.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "sb_publishable_j8bs67itJ-3Ud_K2mTTrHA_MvT4CAlu";

/** Telefones de emergência — valem em qualquer cidade e sem internet. */
export const SAMU = "192";
export const BOMBEIROS = "193";
export const CVV = "188";

/**
 * O contato publicado do app — a Apple exige um, à vista, em app com conteúdo
 * de usuárias (diretriz 1.2). É o e-mail do consultório (`DOCTOR.email` em
 * src/lib/doctor.config.ts, que o app não importa: ele usa `import.meta`);
 * `contato.test.ts` confere que os dois são o mesmo.
 */
export const CONTATO_EMAIL = "contato@drclovisbacha.com.br";

/**
 * A IA NO APP — DESLIGADA (decisão do dono, 15/10/2026: "não será o foco").
 *
 * Desliga a nutricionista com IA (a rota /nutricao, o botão na Saúde e o
 * atalho no Início), a reescrita da triagem pela IA (a orientação local, que
 * já dava o nível, continua) e o cartão da permissão de IA no Perfil. Para
 * uma primeira publicação, é o recurso de maior risco na revisão da Apple
 * (app de saúde com IA aconselhando gestante, diretriz 1.4.1).
 *
 * O código fica todo no lugar. Para religar: `true` aqui, e devolver a
 * menção ao prato da nutricionista nos textos de permissão da câmera e das
 * fotos no app.json (a Apple confere se o texto bate com o que o app faz).
 * `ia-desligada.test.ts` cobra as duas coisas juntas.
 */
export const IA_NO_APP = false;

/**
 * O SOS NO APP — DESLIGADO (decisão do dono, 11/11/2026: "tirar o SOS" para
 * lançar o app mais simples, como um Duolingo para gestantes).
 *
 * Some a tela do SOS e o cronômetro de contrações que mora nela, o botão do
 * meio da barra, a pílula vermelha dos cabeçalhos e o cartão de emergência
 * (contato, tipo sanguíneo, alergias, medicações) no Perfil e no cadastro. Onde
 * o app dizia "abra o SOS", ele passa a oferecer ligar para o 192
 * (`lib/socorro.ts`). O nome e o contato do médico continuam, no Bebê.
 *
 * O código fica todo no lugar. Para religar: `true` aqui — e os Termos, a
 * Privacidade, o consentimento do cadastro e o texto da loja voltam a
 * descrever o SOS (a Apple e a LGPD cobram que o texto diga o que o app faz).
 */
export const SOS_NO_APP = false;

/**
 * A COMUNIDADE (O FEED) NO APP — DESLIGADA (decisão do dono, 11/11/2026: "a
 * única comunidade vai ser a da gamificação, como no Duolingo").
 *
 * Some a aba Comunidade, com as publicações, os comentários, a busca, os
 * perfis e o publicar dos cartões; no Perfil ficam só o nome e a foto (que as
 * Amigas mostram). As Amigas ficam: amigas, dupla, chama e convites são a
 * parte social do jogo.
 *
 * O código fica todo no lugar. Para religar: `true` aqui — e os Termos, a
 * Privacidade e a loja voltam a descrever a Comunidade.
 */
export const COMUNIDADE_NO_APP = false;

/**
 * A ASSINATURA NO APP — LIGADA em 22/12/2026, para a versão 1.0.4 (o Mãe
 * Esperta Plus, com anual, mensal e vitalício, vendido pela Apple). O dono
 * decidiu ligar sem período de cortesia para quem já usava o app.
 *
 * Desligada, nada muda para quem usa o app: todas as atividades abrem, nenhum
 * portão aparece, a rota `/assinatura` segue para o destino seguinte, o Perfil
 * não mostra o plano e o StoreKit nunca é chamado. O que é grátis e o que é do
 * Plus mora numa lista só (`lib/assinatura/plano.ts`).
 *
 * Os três produtos existem no App Store Connect desde 22/12/2026 (os IDs em
 * `lib/assinatura/plano.ts`). Para desligar: `false` aqui, e mudam junto a
 * versão dos Termos, a Privacidade e o texto da loja (a Apple e o
 * Código de Defesa do Consumidor cobram que o texto diga o que se vende, o
 * preço, a renovação e como cancelar). `assinatura.test.ts` cobra os Termos.
 */
export const ASSINATURA_NO_APP = true;

/**
 * OS PACOTES DE SEMENTINHAS — DESLIGADOS até o dono ligar (22/12/2026).
 *
 * Desligada, ninguém vê a página `/sementinhas`, nem as portas dela na Casa e
 * nas Recompensas, e o StoreKit não é perguntado sobre os pacotes. O que falta
 * ANTES de ligar, nesta ordem (`docs/proposta-venda-de-sementinhas.md`, "Ligar
 * a venda"):
 *
 * 1. `supabase/APLICAR_LOJA_POR_FASE.sql` e `supabase/APLICAR_PACOTES_DE_SEMENTINHAS.sql`
 *    rodados no banco: sem os raros, não há o que comprar com um pacote;
 * 2. a função `sementinhas` publicada no Supabase: é ela que confere a compra
 *    com a Apple e põe as sementinhas na conta. Sem ela, a Apple cobra e nada chega;
 * 3. os três consumíveis no App Store Connect (os ids em `lib/sementinhas/pacotes.ts`)
 *    e a URL dos avisos do servidor da Apple (o reembolso);
 * 4. `true` aqui, com a `VERSAO_DOS_TERMOS` nova e as cópias dos Termos e da
 *    Privacidade geradas de novo (os dois textos já mudam por esta chave);
 * 5. um build novo, com os três produtos anexados à versão, e "Compras" no
 *    rótulo de privacidade do app (App Store Connect, Privacidade do App).
 */
export const SEMENTINHAS_A_VENDA = false;

/**
 * AS SEMENTINHAS DE PRESENTE DE QUEM ASSINA — DESLIGADAS até o servidor saber
 * entregar (23/12/2026). Desligada, a tela do Plus não fala em sementinhas e
 * nenhum recibo sai do aparelho: prometer e não entregar seria o pior começo
 * para quem acabou de pagar. Os tamanhos: `lib/assinatura/bonus.ts`.
 *
 * O que falta ANTES de ligar, nesta ordem (`docs/proposta-venda-de-sementinhas.md`,
 * "O presente de quem assina"):
 *
 * 1. no banco: `supabase/APLICAR_LOJA_POR_FASE.sql` (os raros, que a tela mostra),
 *    `APLICAR_PACOTES_DE_SEMENTINHAS.sql` e `APLICAR_PRESENTE_DO_PLUS.sql`;
 * 2. a função `sementinhas` publicada no Supabase (a mesma dos pacotes), e a URL
 *    dela nos avisos do servidor da Apple (o reembolso e a primeira cobrança
 *    depois dos dias grátis chegam por ali);
 * 3. as descrições dos três planos no App Store Connect (`docs/loja-textos.md`);
 * 4. `true` aqui, com a `VERSAO_DOS_TERMOS` nova e as cópias dos Termos e da
 *    Privacidade geradas de novo (os textos já mudam por esta chave);
 * 5. um build novo, com "Compras" no rótulo de privacidade do app.
 */
export const PRESENTE_DO_PLUS = false;
