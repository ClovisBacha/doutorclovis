import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PRESENTE_DO_PLANO } from "~/lib/assinatura/bonus";
import { sqlDoPresente } from "~/lib/assinatura/bonus-sql";
import { PLANOS, PRODUTOS } from "~/lib/assinatura/plano";

describe("o SQL do presente de quem assina", () => {
  const sql = sqlDoPresente();
  test("o arquivo está em dia com a régua (rode scripts/gerar-bonus-sql.ts)", () => {
    const f = join(import.meta.dir, "../../../supabase/APLICAR_PRESENTE_DO_PLUS.sql");
    expect(readFileSync(f, "utf8")).toBe(sql);
  });
  test("cada plano vale no banco o que a tela diz", () => {
    for (const p of PLANOS) expect(sql).toContain(`('${PRODUTOS[p]}', ${PRESENTE_DO_PLANO[p]}, `);
  });
  test("só a chave de serviço credita, devolve ou refaz", () => {
    for (const f of ["creditar", "devolver", "refazer"])
      for (const [ordem, quem] of [
        ["REVOKE ALL", "FROM PUBLIC, anon, authenticated"],
        ["GRANT EXECUTE", "TO service_role"],
      ])
        expect(sql).toMatch(
          new RegExp(`${ordem} ON FUNCTION public\\.${f}_presente_do_plus\\([^)]*\\)\\s+${quem}`),
        );
    expect(sql).not.toMatch(/TO (anon|authenticated)/);
    expect(sql.match(/SECURITY DEFINER SET search_path = public/g)).toHaveLength(3);
  });
  test("credita a diferença, pela conta e pela assinatura, e o que ela gastou conta", () => {
    expect(sql).toContain("SUM(sementinhas - debitadas)");
    expect(sql).toContain("WHERE user_id = p_user OR original = p_original");
    expect(sql).toContain("GREATEST(0, v_presente.sementinhas - v_ja)");
  });
  test("roda de novo sem estragar nada: nenhum DROP nem DELETE", () => {
    expect(sql).not.toMatch(/\bDROP\b|\bDELETE FROM\b|\bTRUNCATE\b/);
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.presentes_recebidos");
    expect(sql).toContain("ON DELETE SET NULL");
  });
});
