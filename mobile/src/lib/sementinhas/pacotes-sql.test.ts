import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACOTES } from "~/lib/sementinhas/pacotes";
import { sqlDosPacotes } from "~/lib/sementinhas/pacotes-sql";

describe("o SQL dos pacotes", () => {
  const sql = sqlDosPacotes();
  test("o arquivo está em dia com a régua (rode scripts/gerar-pacotes-sql.ts)", () => {
    const f = join(
      import.meta.dir,
      "..",
      "..",
      "..",
      "supabase",
      "APLICAR_PACOTES_DE_SEMENTINHAS.sql",
    );
    expect(readFileSync(f, "utf8")).toBe(sql);
  });
  test("cada pacote vale no banco o que a tela diz", () => {
    for (const p of PACOTES) expect(sql).toContain(`('${p.produto}', ${p.sementinhas}, `);
  });
  test("só a chave de serviço credita, devolve ou refaz", () => {
    for (const f of ["creditar", "devolver", "refazer"]) {
      expect(sql).toMatch(
        new RegExp(
          `REVOKE ALL ON FUNCTION public\\.${f}_sementinhas_compradas\\([^)]*\\)\\s+FROM PUBLIC, anon, authenticated`,
        ),
      );
      expect(sql).toMatch(
        new RegExp(
          `GRANT EXECUTE ON FUNCTION public\\.${f}_sementinhas_compradas\\([^)]*\\)\\s+TO service_role`,
        ),
      );
    }
    expect(sql).not.toMatch(/TO (anon|authenticated)/);
    expect(sql.match(/SET search_path = public/g)).toHaveLength(3);
  });
  test("roda de novo sem estragar nada: nenhum DROP nem DELETE", () => {
    expect(sql).not.toMatch(/\bDROP\b|\bDELETE FROM\b|\bTRUNCATE\b/);
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.compras_de_sementinhas");
    expect(sql).toContain("ON DELETE SET NULL");
  });
});
