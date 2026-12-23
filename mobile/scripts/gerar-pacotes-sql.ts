// Grava mobile/supabase/APLICAR_PACOTES_DE_SEMENTINHAS.sql a partir da régua do
// app (mobile/src/lib/sementinhas/pacotes.ts). Rode depois de mudar um pacote:
//
//   cd mobile && bun scripts/gerar-pacotes-sql.ts
//
// A catraca em pacotes-sql.test.ts reprova o arquivo que divergir da régua.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { sqlDosPacotes } from "../src/lib/sementinhas/pacotes-sql";

const destino = join(import.meta.dir, "..", "supabase", "APLICAR_PACOTES_DE_SEMENTINHAS.sql");
writeFileSync(destino, sqlDosPacotes());
console.log(`✅ ${destino}`);
