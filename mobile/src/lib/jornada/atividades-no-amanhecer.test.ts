import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";

/**
 * AS ATIVIDADES NO AMANHECER E SEM RELÓGIO NO JS (18/11/2026, a vistoria de
 * design). Mexer, Meditar, a Carta, a Gratidão, Para vocês dois e Para dormir
 * eram pintados com a paleta Tailwind do site e redesenhavam a tela inteira de
 * 4 a 30 vezes por segundo por um relógio no JS — parte do app "travado".
 *
 * Esta catraca segura o que se perde sem ninguém ver:
 * - nenhum `requestAnimationFrame` e nenhum `setInterval` nas sessões: o
 *   estado muda só nas fronteiras (um `setTimeout`), e o que anda sem parar
 *   anda no motor nativo. O ÚNICO relógio é a contagem do tocador de dormir;
 * - a paleta Tailwind não volta, e a cor de cada atividade segura o AA;
 * - as telas escuras acendem a barra de status, e a folha de sons é a nativa.
 */

const SRC = join(import.meta.dir, "..", "..");
const de = (...p: string[]) => semComentarios(readFileSync(join(SRC, ...p), "utf8"));

function arquivos(dir: string): string[] {
  const fora: string[] = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) fora.push(...arquivos(p));
    else if (/\.(tsx|ts)$/.test(nome) && !nome.endsWith(".test.ts")) fora.push(p);
  }
  return fora;
}

const luminancia = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

const SESSOES = [
  ["app", "jornada", "mexer.tsx"],
  ["app", "jornada", "meditar.tsx"],
  ["app", "jornada", "bebe.tsx"],
  ["app", "jornada", "gratidao.tsx"],
  ["app", "jornada", "casal.tsx"],
  ["app", "jornada", "dormir.tsx"],
  ["componentes", "jornada", "palco-do-movimento.tsx"],
  ["componentes", "jornada", "atividade.tsx"],
] as const;

describe("as atividades no Amanhecer, sem relógio no JS", () => {
  test("nenhuma sessão redesenha a tela por relógio", () => {
    for (const p of SESSOES) {
      const codigo = de(...p);
      const arquivo = p.join("/");
      expect({ arquivo, quadro: /requestAnimationFrame/.test(codigo) }).toEqual({
        arquivo,
        quadro: false,
      });
      /* Só a contagem do tocador de dormir tem relógio (e só ela se redesenha). */
      const relogios = (codigo.match(/setInterval\(/g) ?? []).length;
      expect({ arquivo, relogios }).toEqual({
        arquivo,
        relogios: arquivo.endsWith("dormir.tsx") ? 1 : 0,
      });
    }
    const dormir = de("app", "jornada", "dormir.tsx");
    const contagem = /function ContagemDoSom[\s\S]*?\n}\n/.exec(dormir)?.[0] ?? "";
    expect(contagem).toMatch(/setInterval\(/);
  });

  test("o fim de cada atividade tem o Continuar preso no pé da tela (23/12/2026)", () => {
    const fim = de("componentes", "jornada", "fim.tsx");
    expect(fim).toMatch(
      /<\/RolagemDaAtividade>\s*<\/View>\s*<RodapeDaAtividade>\s*<BotaoDaAtividade[\s\S]{0,120}rotulo="Continuar"/,
    );
    for (const tela of ["bebe", "mexer", "meditar", "gratidao"]) {
      const fonte = de("app", "jornada", `${tela}.tsx`);
      expect({ tela, tem: /<FimDaAtividade\b/.test(fonte) }).toEqual({ tela, tem: true });
      expect({ tela, solto: /<FimDoMomento\b/.test(fonte) }).toEqual({ tela, solto: false });
    }
  });

  /* Visto no iPhone de verdade do simulador (23/12/2026): a rolagem parava na
     área segura, e o cartão, o esfumado do rodapé e o sol de raios apareciam
     serrados numa linha reta. A web não mostra: lá a área segura é zero. */
  test("a rolagem e o rodapé de toda atividade vão até o vidro do iPhone", () => {
    const moldura = de("componentes", "jornada", "atividade.tsx");
    expect(moldura).toMatch(/<PeDaTela\.Provider value=\{pe\}>\s*<View style=\{\{ flex: 1 \}\}>/);
    expect(moldura).toMatch(/style=\{\[style, \{ marginBottom: -pe \}\]\}/);
    expect(moldura).toMatch(/bottom: -pe, paddingBottom: pe/);
    for (const tela of ["bebe", "mexer", "meditar", "gratidao", "dormir", "casal"]) {
      const fonte = de("app", "jornada", `${tela}.tsx`);
      const presas = [...fonte.matchAll(/<(?:Animated\.)?ScrollView\b\s*(\w+)/g)]
        .map((m) => m[1]!)
        .filter((primeira) => primeira !== "horizontal");
      expect({ tela, presas }).toEqual({ tela, presas: [] });
      expect({ tela, tem: /<RolagemDaAtividade\b/.test(fonte) }).toEqual({ tela, tem: true });
    }
    const fim = de("componentes", "jornada", "fim.tsx");
    const luzes = /<Animated\.View\s*pointerEvents="none"([\s\S]*?)<RolagemDaAtividade/.exec(
      fim,
    )?.[1];
    expect(luzes).toMatch(/<Raios /);
    expect(luzes).toMatch(/<Brilho /);
    for (const tela of ["bebe", "mexer", "meditar", "gratidao"]) {
      const chamada = /<FimDaAtividade\b[\s\S]*?\n {6,10}\/>/.exec(
        de("app", "jornada", `${tela}.tsx`),
      )![0];
      expect({ tela, dentro: /<Brilho\b/.test(chamada) }).toEqual({ tela, dentro: false });
      expect({ tela, tem: /brilho=\{PALETA\.luz\}/.test(chamada) }).toEqual({ tela, tem: true });
    }
    expect(fim).toMatch(/semBotao aoMedirOHeroi=/);
  });

  test("a barra do tempo do Mexer e a figura andam no motor nativo", () => {
    const mexer = de("app", "jornada", "mexer.tsx");
    expect(mexer).toMatch(/Animated\.timing\(anel, \{[\s\S]*?useNativeDriver: true/);
    expect(mexer).not.toMatch(/strokeDashoffset/);
    /* A tela-ponte "Terminou!" (sobra do "Melhorou / Piorou") não volta. */
    expect(mexer).not.toMatch(/"reflexo"\)|etapa === "reflexo"/);
    const figura = de("componentes", "jornada", "palco-do-movimento.tsx");
    expect(figura).toMatch(/useNativeDriver: true/);
    expect(figura).not.toMatch(/useNativeDriver: false|Animated\.loop/);
  });

  test("a paleta Tailwind das atividades não volta", () => {
    const fora = arquivos(SRC)
      .filter((p) =>
        /\bcor(Movimento|Meditacao|Bebe|Gratidao)\b/.test(semComentarios(readFileSync(p, "utf8"))),
      )
      .map((p) => relative(SRC, p));
    expect(fora).toEqual([]);
  });

  test("a cor de cada atividade segura o AA: branco sobre ela, e ela sobre a névoa", () => {
    const tema = de("tema", "index.ts");
    const doTema = (nome: string) => new RegExp(`\\b${nome}: "(#[0-9a-fA-F]{6})"`).exec(tema)![1]!;
    const cores = de("componentes", "jornada", "cores.ts");
    const bloco = /export const corDaAtividade = \{([\s\S]*?)\} as const;/.exec(cores)![1]!;
    const acoes = [...bloco.matchAll(/(\w+): \{ luz: "(#[0-9a-f]{6})", acao: ([^}]+?) \}/gi)].map(
      ([, nome, , acao]) => {
        const a = acao!.trim();
        return { nome: nome!, hex: a.startsWith('"') ? a.slice(1, -1) : doTema(a.split(".")[1]!) };
      },
    );
    expect(acoes.map((a) => a.nome)).toEqual(["mexer", "meditar", "carta", "gratidao"]);
    const fracos = acoes
      .flatMap((a) => [
        { onde: `branco sobre ${a.nome}`, razao: contraste("#ffffff", a.hex) },
        { onde: `${a.nome} sobre a névoa`, razao: contraste(a.hex, doTema("fundo")) },
      ])
      .filter((x) => x.razao < 4.5);
    expect(fracos).toEqual([]);
  });

  test("as atividades moram no céu do app, e o texto se lê até o horizonte", () => {
    /* O fundo quase branco era o "visual muito apagado" (o dono, 23/12/2026). */
    const atividade = de("componentes", "jornada", "atividade.tsx");
    const fundo = atividade.slice(atividade.indexOf("export function FundoDaAtividade"));
    expect(fundo.slice(0, 3000)).toMatch(/<CeuVivo/);
    expect(fundo.slice(0, 3000)).toMatch(/horizonteDaAtividade/);

    const ceu = de("componentes", "ceu-vivo.tsx");
    const doCeu = (fase: string, nome: string) => {
      const bloco = new RegExp(`\\b${fase}: \\{([\\s\\S]*?)\\n  \\}`).exec(ceu)![1]!;
      return new RegExp(`\\b${nome}: "(#[0-9a-f]{6})"`).exec(bloco)![1]!;
    };
    const linhas = [
      ...de("componentes", "jornada", "cores.ts").matchAll(
        /(\w+): \{ dia: "(#[0-9a-f]{6})", noite: "(#[0-9a-f]{6})" \}/gi,
      ),
    ];
    expect(linhas.map((l) => l[1])).toEqual(["mexer", "meditar", "carta", "gratidao"]);
    const fracos = linhas
      .flatMap(([, nome, dia, noite]) =>
        (["tinta", "sec"] as const).flatMap((t) => [
          { onde: `${nome} de dia, ${t}`, razao: contraste(doCeu("amanhecer", t), dia!) },
          { onde: `${nome} de noite, ${t}`, razao: contraste(doCeu("noite", t), noite!) },
        ]),
      )
      .filter((x) => x.razao < 4.5);
    expect(fracos).toEqual([]);
  });

  /* A carta tinha a letra presa na escura: das 19h às 5h ela sumia no céu da noite
     (visto no simulador em 23/12/2026, com a 1.0.5 já em revisão). */
  test("a linha da carta usa a tinta do céu da hora", () => {
    const linha = de("componentes", "jornada", "leitura-da-carta.tsx");
    expect(linha).toContain("const ceu = useCeuDaAtividade();");
    expect(linha).toMatch(/color: ceu\?\.tinta \?\? cor\.texto,/);
    /* A vitrine do Plus põe as mesmas peças no mesmo céu: ali, texto solto é `TextoNoCeu`. */
    const cenas = de("componentes", "assinatura", "cenas.tsx");
    for (const cena of ["CenaDoMovimento", "CenaDaCarta"]) {
      const corpo = cenas.slice(cenas.indexOf(`function ${cena}(`)).split("\n}\n")[0]!;
      expect(corpo).toContain("<TextoNoCeu");
      expect(corpo).not.toMatch(/color: (cor\.texto|paleta\.acao)/);
    }
  });

  test("as telas da noite acendem a barra de status, e a folha de sons é a nativa", () => {
    expect(de("app", "jornada", "casal.tsx")).toMatch(/<StatusBar style="light" animated \/>/);
    const dormir = de("app", "jornada", "dormir.tsx");
    expect(dormir).toMatch(/<StatusBar style="light"[^>]* animated \/>/);
    expect(dormir).toMatch(/<StatusBar style="light" hidden=\{escuro\} animated \/>/);
    /* A barra do som fica por cima da lista: sem o vidro que desfoca, as duas
       letras se liam juntas no iPhone (23/12/2026). */
    expect(dormir).toMatch(/<VidroDaNoite forma=\{canto\.cartao\}[\s\S]{0,420}<FundoDaFolha \/>/);
    expect(de("componentes", "jornada", "atividade.tsx")).toMatch(/presentationStyle="pageSheet"/);
    const folha = de("componentes", "jornada", "folha-de-sons.tsx");
    expect(folha).toMatch(/<FolhaDaAtividade/);
    expect(folha).not.toMatch(/transparent/);
  });
});

/* A Apple recusou o build 67 (2.5.4): o app declarava áudio em segundo plano e
   eles não acharam. Religar pede o vídeo num iPhone de verdade para a revisão. */
test("nada toca com o app fora da tela, e os sons deixam a tela acesa", () => {
  const raiz = join(import.meta.dir, "..", "..", "..");
  const le = (c: string) => readFileSync(join(raiz, c), "utf8");
  expect(le("app.json")).toContain('"enableBackgroundPlayback": false');
  expect(le("src/lib/audio/voz.ts")).toContain("shouldPlayInBackground: false");
  expect(le("src/app/jornada/dormir.tsx")).toContain('<MantemAcesa marca="dc-sons" />');
});
