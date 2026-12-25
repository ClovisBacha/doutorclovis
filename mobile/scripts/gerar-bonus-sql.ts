// Grava mobile/supabase/APLICAR_PRESENTE_DO_PLUS.sql a partir da régua do
// app (mobile/src/lib/assinatura/bonus.ts). Rode depois de mudar um presente:
//
//   cd mobile && bun scripts/gerar-bonus-sql.ts
//
// A catraca em bonus-sql.test.ts reprova o arquivo que divergir da régua.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { sqlDoPresente } from "../src/lib/assinatura/bonus-sql";

const destino = join(import.meta.dir, "..", "supabase", "APLICAR_PRESENTE_DO_PLUS.sql");
writeFileSync(destino, sqlDoPresente());
console.log(`✅ ${destino}`);
