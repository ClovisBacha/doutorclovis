// @ts-nocheck: roda no Deno do Supabase, fora do TypeScript do app.
import { atender } from "./atender.ts";

Deno.serve((req) =>
  atender(req, {
    url: Deno.env.get("SUPABASE_URL") ?? "",
    chave: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  }),
);
