import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { semComentarios } from "@/lib/sem-comentarios";
import { FONTES_DO_CONTEUDO } from "./fontes";

/**
 * AS FONTES DO CONTEÚDO (02/12/2026, a diretriz 1.4.1 da App Store): onde ler
 * mais, perto de onde a informação de saúde aparece.
 */
const RAIZ = join(import.meta.dir, "..");
const codigo = (...p: string[]) => semComentarios(readFileSync(join(RAIZ, ...p), "utf8"));

describe("as fontes do conteúdo", () => {
  test("cada fonte é oficial, com endereço seguro, e o texto não promete conduta", () => {
    const f = FONTES_DO_CONTEUDO;
    expect(f.fontes.length).toBeGreaterThanOrEqual(3);
    for (const x of f.fontes) {
      /* A curva de peso é o artigo da própria OMS, na revista que o publicou. */
      expect(x.url).toMatch(
        /^https:\/\/(www\.(gov\.br|who\.int|febrasgo\.org\.br)|journals\.plos\.org)\//,
      );
      expect(x.nome.length).toBeGreaterThan(3);
      expect(x.quem.length).toBeGreaterThan(2);
    }
    const tudo = [f.abertura, f.pe].join(" ");
    expect(tudo).not.toMatch(/você deve|reduz|melhora|faz bem|tratamento/i);
    /* Não afirma de onde as aulas vieram: só onde ler mais. */
    expect(f.abertura).not.toMatch(/baseado|a partir d|segundo/i);
    expect(f.pe).toContain("não dá orientação médica");
  });

  test("abrem do pé da aula, da tela do bebê, da aba do bebê e do Perfil", () => {
    expect(codigo("app", "jornada", "aula.tsx")).toMatch(/<AvisoMedico curto fontes \/>/);
    expect(codigo("app", "bebe.tsx")).toMatch(/<AvisoMedico curto fontes \/>/);
    expect(codigo("app", "(abas)", "jornada.tsx")).toMatch(/<AvisoMedico curto fontes \/>/);
    expect(codigo("app", "perfil", "index.tsx")).toMatch(/router\.push\("\/fontes"\)/);
    expect(codigo("componentes", "aviso-medico.tsx")).toMatch(/router\.push\("\/fontes"\)/);
    expect(codigo("app", "_layout.tsx")).toMatch(/name="fontes"/);
  });
});
