import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";

/**
 * A BARRA (decisão do dono de 09/12/2026: "o do bebê vai ficar à esquerda
 * primeiro [...] a trilha, os ensinamentos estão no meio, a casa vai ficar à
 * direita [...] se vai excluir a aba das amigas"): Bebê · Trilha · Casa, e o
 * app abre no Bebê. As Amigas moram na trilha (uma página empilhada, `/amigas`),
 * e a Casa é o quartinho. Antes (13/11/2026) era Amigas · Bebê · Trilha. No
 * Modo Cuidado, uma tela só, "Hoje" (18/11/2026: sem a trilha, sem a Casa e
 * sem o Início, que desenhava a mesma TelaDoCuidado), e então sem barra. A
 * Comunidade e o SOS ficam no código, escondidos pelas chaves
 * `COMUNIDADE_NO_APP` e `SOS_NO_APP` de `config.ts`.
 *
 * Esta catraca cobra a ordem das abas, que a Saúde não volte por um link
 * esquecido, e que ninguém EMPURRE uma aba de uma tela empilhada — isso abre
 * uma segunda barra por cima da primeira (`irParaAba`, em `cabecalho.tsx`).
 */

const RAIZ = join(import.meta.dir, "..");

function arquivos(dir: string): string[] {
  const fora: string[] = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) fora.push(...arquivos(p));
    else if (/\.(tsx|ts)$/.test(nome) && !nome.endsWith(".test.ts")) fora.push(p);
  }
  return fora;
}

const FONTES = arquivos(RAIZ).map((p) => ({
  arquivo: relative(RAIZ, p),
  codigo: semComentarios(readFileSync(p, "utf8")),
}));

const BARRA = FONTES.find((f) => f.arquivo === join("app", "(abas)", "_layout.tsx"))!.codigo;

describe("a barra: Bebê · Trilha · Casa", () => {
  test("as abas, nesta ordem; a Comunidade e o SOS só com as chaves ligadas", async () => {
    const abas = [...BARRA.matchAll(/<Tabs\.Screen\s+name="(\w+)"/g)].map((m) => m[1]);
    expect(abas).toEqual(["jornada", "trilha", "quartinho", "inicio", "comunidade"]);
    expect(BARRA).toContain('name="jornada" options={{ title: cuidado ? "Hoje" : "Bebê" }}');
    expect(BARRA).toMatch(/title: "Trilha", \.\.\.\(cuidado \? \{ href: null \} : \{\}\)/);
    expect(BARRA).toMatch(/title: "Casa", \.\.\.\(cuidado \? \{ href: null \} : \{\}\)/);
    /* O bebê, o caminho e a casa. */
    expect(BARRA).toMatch(/jornada: Baby,\s+trilha: LivroDaTrilha,\s+quartinho: House,/);
    expect(BARRA).toContain(
      '<Tabs.Screen name="inicio" options={{ title: "Início", href: null }} />',
    );
    expect(BARRA).toMatch(/COMUNIDADE_NO_APP \? \{\} : \{ href: null \}/);
    expect(BARRA).toContain("{SOS_NO_APP ? <BotaoDoSos /> : null}");
    const { COMUNIDADE_NO_APP, SOS_NO_APP } = await import("~/config");
    expect([COMUNIDADE_NO_APP, SOS_NO_APP]).toEqual([false, false]);
    const pastaDasAbas = readdirSync(join(RAIZ, "app", "(abas)"))
      .filter((n) => n !== "_layout.tsx")
      .map((n) => n.replace(/\.tsx$/, ""))
      .sort();
    expect(pastaDasAbas).toEqual([...abas].sort());
  });

  test("a aba Saúde não existe mais, e nenhum caminho leva até ela", () => {
    expect(existsSync(join(RAIZ, "app", "(abas)", "saude.tsx"))).toBe(false);
    const quem = FONTES.filter((f) => /["'`]\/saude["'`?]/.test(f.codigo)).map((f) => f.arquivo);
    expect(quem).toEqual([]);
  });

  test("as Amigas moram na trilha: uma página empilhada, com o botão e o selo (09/12/2026)", () => {
    expect(existsSync(join(RAIZ, "app", "(abas)", "amigas.tsx"))).toBe(false);
    expect(existsSync(join(RAIZ, "app", "amigas", "index.tsx"))).toBe(true);
    expect(existsSync(join(RAIZ, "app", "amigas", "[id].tsx"))).toBe(true);
    /* Empilhada, a página volta para a trilha. */
    const pagina = FONTES.find((f) => f.arquivo === join("app", "amigas", "index.tsx"))!.codigo;
    expect(pagina).toContain('<BotaoVoltar voltarPara="/trilha" />');
    /* O botão no alto da trilha (gestação e pós-parto) e o número no placar. */
    const aba = FONTES.find((f) => f.arquivo === join("app", "(abas)", "jornada.tsx"))!.codigo;
    expect(aba).toMatch(/function CabecalhoDaTrilha[\s\S]{0,1400}<BotaoDasAmigas /);
    expect(aba).toContain('const aoAbrirAmigas = useCallback(() => ir("/amigas"), []);');
    const caminho = FONTES.find(
      (f) => f.arquivo === join("componentes", "caminho", "caminho.tsx"),
    )!.codigo;
    expect(caminho).toContain('<ItemDaFaixa rotulo="Abrir as amigas" aoTocar={aoAbrirAmigas}>');
    const botao = FONTES.find(
      (f) => f.arquivo === join("componentes", "amigas", "botao-das-amigas.tsx"),
    )!.codigo;
    expect(botao).toContain("{selo ? <SeloDasAmigas texto={selo} /> : null}");
    /* O selo dos pedidos vai na aba da Trilha. */
    expect(BARRA).toMatch(/rota\.name === "trilha" \? selos\.amigas/);
  });

  test("as Amigas não são aba: ninguém troca de aba para elas", () => {
    const trocam = FONTES.filter((f) =>
      /\birParaAba\(\s*(?:rota\()?["'`]\/amigas/.test(f.codigo),
    ).map((f) => f.arquivo);
    expect(trocam).toEqual([]);
  });

  test("ninguém empurra uma aba (de uma tela empilhada, isso abre outra barra)", () => {
    const empurram = FONTES.filter((f) =>
      /\b(?:router\.push|ir)\(\s*(?:rota\()?["'`]\/(?:jornada|trilha|quartinho)["'`?]/.test(
        f.codigo,
      ),
    ).map((f) => f.arquivo);
    expect(empurram).toEqual([]);
  });

  test("o app abre no Bebê, a primeira aba — e o Bebê é a tela do bebê, não a trilha", () => {
    expect(BARRA).toContain('initialRouteName: "jornada"');
    const porta = FONTES.find((f) => f.arquivo === join("app", "index.tsx"))!.codigo;
    expect(porta).toContain('<Redirect href="/jornada" />');
    const aba = FONTES.find((f) => f.arquivo === join("app", "(abas)", "jornada.tsx"))!.codigo;
    expect(aba).toContain('<JornadaDaGestacao dia={dia} loja={loja} vista="hoje" />');
    expect(aba).toContain("<BebeNestaSemana");
    const trilha = FONTES.find((f) => f.arquivo === join("app", "(abas)", "trilha.tsx"))!.codigo;
    expect(trilha).toContain('<JornadaDaGestacao dia={dia} loja={loja} vista="aba" />');
    /* "Ver a trilha" troca de aba; empurrar a trilha abriria outra barra. */
    expect(aba).toContain('irParaAba("/trilha")');
    expect(aba).not.toMatch(/\bir\(\s*["'`]\/jornada\/trilha["'`]/);
  });

  test("a barra fala iOS: tabPress no segundo toque, toque de seleção, o caminho na Trilha", () => {
    /* Sem o `tabPress`, nenhuma tela consegue rolar ao topo quando ela toca
       de novo na aba aberta (`useScrollToTop`). */
    expect(BARRA).toMatch(
      /navigation\.emit\(\{\s*type: "tabPress",\s*target: rota\.key,\s*canPreventDefault: true/,
    );
    expect(BARRA).toMatch(/if \(ativo \|\| evento\.defaultPrevented\) return;\s*selecao\(\);/);
    /* O broto é a sementinha (a moeda): a Trilha é o livro com coração (09/12/2026, escolha do dono). */
    expect(BARRA).toMatch(/trilha: LivroDaTrilha,/);
    expect(BARRA).toContain('import LivroDaTrilha from "lucide-react-native/icons/book-heart";');
    expect(BARRA).not.toMatch(/\bSprout\b/);
    /* Uma aba só (o luto: o Início se juntou ao Hoje) não é barra. */
    expect(BARRA).toMatch(/const semBarra = rotas\.length <= 1;/);
    expect(BARRA).toContain("if (semBarra) return null;");
  });

  test("o céu das abas: a barra de status pela cor dele, e nada de céu no Modo Cuidado", () => {
    expect(BARRA).toMatch(/<StatusBar style=\{claro \? "dark" : "light"\} animated \/>/);
    expect(BARRA).toMatch(/<BarraDeStatusDoCeu claro=\{CEUS\[fase\]\.claro\} \/>/);
    /* O céu, a paralaxe e a hora moram num filho que o luto nem monta. */
    expect(BARRA).toContain(
      "return cuidado ? <LuzDasAbas>{abas}</LuzDasAbas> : <CeuDasAbas>{abas}</CeuDasAbas>;",
    );
    const luto = BARRA.slice(BARRA.indexOf("function LuzDasAbas"));
    expect(luto.slice(0, luto.indexOf("\n}\n"))).toMatch(
      /<FundoDeLuz \/>[\s\S]*<CeuCompartilhado\.Provider value=\{null\}>/,
    );
    const principal = BARRA.slice(BARRA.indexOf("export default function LayoutDasAbas"));
    expect(principal.slice(0, principal.indexOf("\n}\n"))).not.toMatch(
      /useParalaxe|useFaseDoCeu|<CeuVivo/,
    );
  });

  test("as abas escondidas não redesenham (freezeOnBlur)", () => {
    expect(BARRA).toMatch(/<Tabs\s+screenOptions=\{\{[^<]*freezeOnBlur: true,[^<]*tabBar=/);
  });

  test("os selos: a barra lê ao voltar para o app, e não no Modo Cuidado", () => {
    expect(BARRA).toMatch(/useSelosDaBarra\(\s*!!sessao && !cuidado/);
    expect(BARRA).toContain('AppState.addEventListener("change"');
    expect(BARRA).toContain("zerarSelos()");
  });
});
