/**
 * GERA as cópias dos documentos jurídicos do app em `docs/juridico/`: o
 * Markdown (para a revisão do advogado), as páginas HTML e a página de suporte
 * (`index.html`). O texto mora em `src/lib/juridico/`; o app mostra o mesmo
 * texto em telas próprias.
 *
 * As páginas vão ao ar sozinhas: o workflow `paginas-juridicas.yml` publica
 * esta pasta no GitHub Pages a cada push que a muda.
 *
 *   bun scripts/gerar-juridico.ts
 *
 * `juridico.test.ts` cobra que as cópias estão em dia com o texto do app.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CONTATO_EMAIL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../src/config";
import { DATA_DOS_TERMOS } from "../src/lib/juridico/aceite";
import { paraHtml, paraMarkdown, paraSuporte } from "../src/lib/juridico/documento";
import { paraConfirmado, paraNovaSenha } from "../src/lib/juridico/paginas-da-conta";
import { PRIVACIDADE } from "../src/lib/juridico/privacidade";
import { TERMOS } from "../src/lib/juridico/termos";

const PASTA = join(import.meta.dir, "..", "..", "docs", "juridico");
mkdirSync(PASTA, { recursive: true });
for (const [nome, doc] of [
  ["termos", TERMOS],
  ["privacidade", PRIVACIDADE],
] as const) {
  writeFileSync(join(PASTA, `${nome}.md`), paraMarkdown(doc, DATA_DOS_TERMOS, CONTATO_EMAIL));
  writeFileSync(join(PASTA, `${nome}.html`), paraHtml(doc, DATA_DOS_TERMOS, CONTATO_EMAIL));
}
writeFileSync(join(PASTA, "index.html"), paraSuporte(DATA_DOS_TERMOS, CONTATO_EMAIL));
/* As páginas dos links do e-mail (confirmar a conta, trocar a senha). */
writeFileSync(join(PASTA, "confirmado.html"), paraConfirmado(CONTATO_EMAIL));
writeFileSync(
  join(PASTA, "nova-senha.html"),
  paraNovaSenha(CONTATO_EMAIL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY),
);
/* Sai já formatado: sem isto, cada geração brigaria com o formatador do commit. */
execFileSync(
  join(import.meta.dir, "..", "..", "node_modules", ".bin", "prettier"),
  [
    "--write",
    ...["termos", "privacidade"].flatMap((n) =>
      [`${n}.md`, `${n}.html`].map((f) => join(PASTA, f)),
    ),
    join(PASTA, "index.html"),
    join(PASTA, "confirmado.html"),
    join(PASTA, "nova-senha.html"),
  ],
  { stdio: "ignore" },
);
console.log(`docs/juridico: suporte, termos e privacidade (${DATA_DOS_TERMOS}).`);
