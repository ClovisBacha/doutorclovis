/**
 * A MIGRAÇÃO DA LOJINHA PARA O QUARTINHO (24/11/2026) — sem tela, testada pelo
 * bun.
 *
 * O dono: "a trilha customizada não vai mais existir [...] todos os itens que
 * têm na nossa trilha, você deve tentar passar para o quartinho. O que não
 * der, a gente vai excluir do nosso jogo [...] os itens de fato comprados têm
 * que ser ali na aba do quartinho".
 *
 * Cada item do catálogo (`src/lib/cantinho.ts`, o do site, que não muda) tem
 * UM destino aqui, e a catraca `migracao.test.ts` cobra que nenhum fique sem:
 *
 * - `no-quarto`: já é um item do quartinho, com arte e lugar (`ITENS`, em
 *   `quarto.ts`), no quarto, no banho ou na cozinha, e se compra ali
 *   mesmo.
 * - `no-ar`: vira o AR do quarto (pétalas, bolhas, peninhas caindo), desenhado
 *   por código: não precisa de arte (`AR_DO_QUARTO`).
 * - `vem-para-o-quarto`: cabe num quarto de bebê e vai entrar quando a arte
 *   dele existir, no estilo da cartela do quarto (a receita está em
 *   `docs/proposta-quartinho-e-itens.md`). Até lá não se vende — o ícone 3D
 *   da lojinha (144 px, outro estilo) destoaria no quarto pintado.
 * - `fora`: não cabe num quarto (os cenários e as bolinhas da trilha, a
 *   fontinha, os fogos): sai do jogo. Quem já comprou continua dona no
 *   servidor; o app só não o mostra.
 */
import { CANTINHO_ITEMS } from "@/lib/cantinho";
import type { Apoio, Categoria, IdDoItem, REGUA_DA_LUZ } from "./quarto";

export type IdDoAr =
  | "petalas"
  | "bolhas"
  | "peninhas"
  | "folhas"
  | "neve"
  | "poeira"
  /* Os seis de 17/12/2026 (o dono: "no ar, tem 3, eu acho que a gente poderia
     acrescentar mais"): presentes da Bolha, sem item na lojinha. */
  | "coracoes"
  | "borboletas"
  | "vaga-lumes"
  | "notas"
  | "dente-de-leao"
  | "confete";

export type Proposta = {
  /** O nome dele no quarto (o da lojinha pode mudar: "Cogumelinho" vira abajur). */
  nome: string;
  categoria: Categoria;
  apoio: Apoio;
  /** O degrau da régua da luz, ou `null` (não emite luz). */
  luz: keyof typeof REGUA_DA_LUZ | null;
  /** Onde ele mora no quarto, em palavras, para a arte e o lugar. */
  onde: string;
};

export type Destino =
  | { tipo: "no-quarto"; item: IdDoItem }
  | { tipo: "no-ar"; ar: IdDoAr }
  | { tipo: "vem-para-o-quarto"; proposta: Proposta }
  | { tipo: "fora"; motivo: string };

const quarto = (item: IdDoItem): Destino => ({ tipo: "no-quarto", item });
const ar = (a: IdDoAr): Destino => ({ tipo: "no-ar", ar: a });
const vem = (
  nome: string,
  categoria: Categoria,
  apoio: Apoio,
  onde: string,
  luz: Proposta["luz"] = null,
): Destino => ({ tipo: "vem-para-o-quarto", proposta: { nome, categoria, apoio, luz, onde } });
const fora = (motivo: string): Destino => ({ tipo: "fora", motivo });

const CENARIO = "era o fundo da trilha, que agora é o céu da hora";
const PREMIO = "virou prêmio de missão no quartinho; nunca foi à venda no app";
const BOLINHAS = "era a pele das bolinhas da trilha, que não se personaliza mais";

/** O destino de cada item do catálogo, pelo id da lojinha. */
export const DESTINO: Readonly<Record<string, Destino>> = {
  /* ── Os que já estão no quarto ── */
  "objeto-berco": quarto("berco"),
  "objeto-mobile": quarto("mobile"),
  "objeto-poltrona": quarto("poltrona"),
  "objeto-luminaria": quarto("luminaria"),
  "objeto-tapete": quarto("tapete"),
  "objeto-cestinho": quarto("cesto"),
  "objeto-quadrinho": quarto("quadro-urso"),
  "planta-vaso": quarto("planta"),
  "bicho-coelho": quarto("coelhinho"),

  /* ── Os que foram para a cozinha (25/11/2026): o bule no fogão, os vasinhos
     no peitoril da janela, as tulipas e o girassol na bancada ── */
  "objeto-chaleira": quarto("bule"),
  "planta-suculenta": quarto("suculenta"),
  "planta-trevo": quarto("trevo"),
  "planta-hortela": quarto("hortela"),
  "planta-cacto": quarto("cactinho"),
  "planta-tulipa": quarto("tulipas"),
  "planta-girassol": quarto("girassol"),

  /* ── Os que foram para o banho (27/11/2026): o espelho na parede, o
     patinho e o polvinho no chão, perto da banheira ── */
  "objeto-espelho": quarto("espelho"),
  "agua-patinho": quarto("patinho"),
  "agua-polvo": quarto("polvinho"),

  /* ── O primeiro lote que ganhou arte (04/12/2026): os que se compravam
     desde a primeira semana. O pufe é a almofada da lojinha, e o lampião e as
     velinhas foram para o chão e para a cômoda (a ficha dizia prateleira). ── */
  "planta-cerejeira": quarto("cerejeira"),
  "objeto-almofada": quarto("pufe"),
  "luz-lampiao": quarto("lampiao"),
  "luz-vela": quarto("velinhas"),
  "objeto-livrinho": quarto("livrinhos"),
  "bicho-joaninha": quarto("joaninha"),
  "bicho-tartaruga": quarto("tartaruga"),
  "bicho-abelha": quarto("abelhinha"),
  "ceu-passarinhos": quarto("passarinhos"),
  "ceu-nuvem": quarto("nuvem"),

  /* ── O segundo lote (15/12/2026) ── */
  "bicho-gato": quarto("gatinho"),
  "bicho-raposa": quarto("raposinha"),
  "especial-carrossel": fora("o carrossel do quarto é presente da Bolha; este nunca foi à venda"),

  /* ── O terceiro lote (15/12/2026): o resto do que a loja por fase vende ── */
  "objeto-novelo": quarto("cesta-de-trico"),
  "objeto-matrioska": quarto("matrioskas"),
  "bicho-coruja": quarto("corujinha"),
  "planta-cogumelo": quarto("cogumelos"),
  "ceu-lua": quarto("lua-de-parede"),
  "ceu-sol": quarto("quadro-sol"),
  "ceu-pipa": quarto("pipa"),
  "ceu-balao-ar": quarto("balaozinho"),
  "ceu-cometa": quarto("estrela-cadente"),
  "ceu-estrelinhas": quarto("estrelas-de-parede"),
  "ceu-arcoiris": quarto("arco-iris"),
  "bicho-caracol": quarto("caracol"),
  "bicho-lagarta": quarto("lagartinha"),
  "bicho-esquilo": quarto("esquilinho"),
  "bicho-ourico": quarto("ourico"),
  "objeto-fones": quarto("radinho"),
  "bicho-passaro": quarto("cuco"),
  "agua-caranguejo": quarto("caranguejinho"),
  "agua-sapinho": quarto("sapinho"),
  "agua-cisne": quarto("cisne"),
  "agua-golfinho": quarto("golfinho"),
  "agua-peixinho": quarto("peixinho"),
  "especial-primavera": quarto("flores-da-janela"),
  "especial-chuva": quarto("galochas"),
  "luz-pisca": quarto("cordao-de-luzes"),

  /* ── O ar do quarto (por código, sem arte) ── */
  "clima-petalas": ar("petalas"),
  "clima-bolhas": ar("bolhas"),
  "clima-peninhas": ar("peninhas"),
  "clima-folhas": ar("folhas"),
  "clima-neve": ar("neve"),
  "clima-poeira": ar("poeira"),

  /* ── Nunca foram à venda no app: no quarto, são prêmios de missão (15/12/2026) ── */
  "objeto-caixinha": fora(PREMIO),
  "planta-bonsai": fora(PREMIO),
  "planta-roseira": fora(PREMIO),
  "planta-palmeira": fora(PREMIO),
  "bicho-ovelha": fora(PREMIO),
  "agua-foca": fora(PREMIO),
  "especial-vagalume": fora(PREMIO),

  /* ── Os dois que ainda esperam ── */
  /* A borboleta ficou fora do primeiro lote (04/12/2026): a lojinha só a
     vende com 10 troféus, e o quarto ainda não mostra troféu. */
  "bicho-borboleta": vem("Borboletas", "decoracao", "parede", "voando na parede"),
  "luz-lanterna": vem("Lanterninha", "decoracao", "chao", "no chão", "luzNoturna"),

  /* ── O que sai do jogo ── */
  "fundo-simples": fora(CENARIO),
  "fundo-amanhecer": fora(CENARIO),
  "fundo-quartinho": fora(CENARIO),
  "fundo-mar": fora(CENARIO),
  "fundo-estrelas": fora(CENARIO),
  "fundo-aurora": fora(CENARIO),
  "fundo-bosque": fora(CENARIO),
  "fundo-lavanda": fora(CENARIO),
  "fundo-deserto": fora(CENARIO),
  "fundo-neve": fora(CENARIO),
  "fundo-lago": fora(CENARIO),
  "fundo-campo": fora(CENARIO),
  "fundo-nuvens": fora(CENARIO),
  "trilha-jardim": fora(BOLINHAS),
  "trilha-lotus": fora(BOLINHAS),
  "trilha-origami": fora(BOLINHAS),
  "trilha-perolas": fora(BOLINHAS),
  "trilha-constelacao": fora(BOLINHAS),
  "trilha-cristais": fora(BOLINHAS),
  "trilha-planetas": fora(BOLINHAS),
  "trilha-coracao": fora(BOLINHAS),
  "tema-ceu-v1": fora("trocava o céu do site; no app não tinha efeito"),
  "agua-poca": fora("uma poça não cabe num quarto"),
  "agua-fonte": fora("uma fonte não cabe num quarto"),
  "agua-coral": fora("um recife não cabe num quarto"),
  "agua-concha": fora("ficaria solta, sem lugar no quarto"),
  "ceu-carpas": fora("as carpas ao vento são do céu aberto"),
  "ceu-fogos": fora("fogos de artifício não combinam com o quarto do bebê"),
  "especial-colecao": fora("a Coroa era da coleção da lojinha da trilha"),
  "especial-balao": fora("já estava fora de circulação"),
  "especial-cascata": fora("já estava fora de circulação"),
  "especial-arcoiris-duplo": fora("já estava fora de circulação"),
  "luz-estrela-cadente": fora("já estava fora de circulação"),
  "especial-arvore": fora("a árvore que cresce era da trilha"),
  "especial-dianoite": fora("o quarto já tem o dia e a noite de verdade"),
  "especial-outono": fora("era uma estação da trilha"),
  "especial-natal": fora("era uma estação da trilha"),
  "especial-inverno": fora("era uma estação da trilha"),
  "especial-pavao": fora("um pavão não cabe num quarto"),
};

/** Os itens do catálogo, com o destino de cada um (a catraca usa). */
export const ITENS_DO_CATALOGO = CANTINHO_ITEMS.map((i) => i.id);

/** O ar do quarto: o que vem de um item da lojinha (`lojinha`) e os presentes. */
export const AR_DO_QUARTO: Readonly<Record<IdDoAr, { lojinha?: string; nome: string }>> = {
  coracoes: { nome: "Corações" },
  borboletas: { nome: "Borboletas" },
  "vaga-lumes": { nome: "Vaga-lumes" },
  notas: { nome: "Notas de música" },
  "dente-de-leao": { nome: "Dente-de-leão" },
  confete: { nome: "Confete" },
  petalas: { lojinha: "clima-petalas", nome: "Pétalas" },
  bolhas: { lojinha: "clima-bolhas", nome: "Bolhinhas" },
  peninhas: { lojinha: "clima-peninhas", nome: "Peninhas" },
  folhas: { lojinha: "clima-folhas", nome: "Folhinhas" },
  neve: { lojinha: "clima-neve", nome: "Neve" },
  poeira: { lojinha: "clima-poeira", nome: "Poeira de estrelas" },
};

/** Quantos itens em cada destino (para o relatório e a catraca). */
export function contarDestinos(): Record<Destino["tipo"], number> {
  const c = { "no-quarto": 0, "no-ar": 0, "vem-para-o-quarto": 0, fora: 0 };
  for (const id of ITENS_DO_CATALOGO) {
    const d = DESTINO[id];
    if (d) c[d.tipo] += 1;
  }
  return c;
}
