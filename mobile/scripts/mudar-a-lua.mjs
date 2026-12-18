/**
 * MUDA A LUA DE LUGAR nos dois céus (16/12/2026). As artes do céu são do site
 * (`src/assets/ceu/`, que não muda), e a lua fica no alto, à direita: na aba do
 * Bebê ela encostava no número da semana ("24"). Aqui ela desce para a altura
 * em que as três abas têm a beirada livre, e a cópia do app mora em
 * `assets/ceu/`.
 *
 * Nada é repintado: o céu atrás da lua é refeito pela beirada da região (a
 * membrana de Laplace, o mesmo princípio do pincel de recuperação), e a lua é a
 * DIFERENÇA entre a arte e esse céu, somada no lugar novo. O brilho em volta
 * vai junto, e a emenda não aparece.
 *
 * Uso, no Mac (o Chrome pelo Playwright, como os outros scripts de arte):
 *   node mobile/scripts/mudar-a-lua.mjs
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const AQUI = dirname(fileURLToPath(import.meta.url));
const ORIGEM = join(AQUI, "..", "..", "src", "assets", "ceu");
const DESTINO = join(AQUI, "..", "assets", "ceu");

/* O centro da lua na arte, o raio que leva o brilho inteiro e o lugar novo (em
   frações da arte; a tela mostra a arte 1,08 vez maior, a partir do centro). */
const CEUS = [
  { nome: "amanhecer", x: 0.864, y: 0.326, raio: 0.155, paraX: 0.87, paraY: 0.437 },
  { nome: "anoitecer", x: 0.866, y: 0.199, raio: 0.19, paraX: 0.87, paraY: 0.43 },
];

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pag = await nav.newPage();
const tmp = mkdtempSync(join(tmpdir(), "lua-"));
mkdirSync(DESTINO, { recursive: true });
try {
  for (const c of CEUS) {
    const fonte =
      "data:image/webp;base64," + readFileSync(join(ORIGEM, `${c.nome}.webp`)).toString("base64");
    const png = await pag.evaluate(
      async ({ fonte, c }) => {
        const img = new Image();
        await new Promise((ok) => {
          img.onload = ok;
          img.src = fonte;
        });
        const [L, A] = [img.width, img.height];
        const tela = document.createElement("canvas");
        tela.width = L;
        tela.height = A;
        const g = tela.getContext("2d");
        g.drawImage(img, 0, 0);
        const im = g.getImageData(0, 0, L, A);
        const px = im.data;
        const r = Math.round(c.raio * L);
        const [cx, cy] = [Math.round(c.x * L), Math.round(c.y * A)];
        const n = 2 * r + 1;
        const dentro = (i, j) => (i - r) ** 2 + (j - r) ** 2 < r * r;
        const existe = (i) => cx - r + i >= 0 && cx - r + i < L;
        const delta = new Float32Array(n * n * 3);
        for (let k = 0; k < 3; k++) {
          const v = new Float32Array(n * n);
          let soma = 0;
          let quantos = 0;
          for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++)
              if (existe(i)) {
                v[j * n + i] = px[((cy - r + j) * L + cx - r + i) * 4 + k];
                const d = Math.hypot(i - r, j - r);
                if (d > r && d < r + 3) {
                  soma += v[j * n + i];
                  quantos++;
                }
              }
          const media = soma / quantos;
          const orig = v.slice();
          /* O ponto de partida: a interpolação entre as duas beiradas da linha. */
          for (let j = 0; j < n; j++) {
            const meia = Math.sqrt(Math.max(0, r * r - (j - r) ** 2));
            const [e, d] = [Math.floor(r - meia), Math.ceil(r + meia)];
            const ve = existe(e) ? orig[j * n + Math.max(0, e)] : media;
            const vd = existe(d) && d < n ? orig[j * n + d] : ve;
            for (let i = 0; i < n; i++)
              if (dentro(i, j) && existe(i))
                v[j * n + i] = ve + ((vd - ve) * (i - e)) / (d - e || 1);
          }
          const w = 1.97;
          for (let t = 0; t < 1400; t++)
            for (let j = 1; j < n - 1; j++)
              for (let i = 1; i < n - 1; i++) {
                if (!dentro(i, j) || !existe(i)) continue;
                const p = j * n + i;
                const dir = existe(i + 1) ? v[p + 1] : v[p - 1];
                const esq = existe(i - 1) ? v[p - 1] : v[p + 1];
                v[p] += w * ((dir + esq + v[p - n] + v[p + n]) / 4 - v[p]);
              }
          for (let p = 0; p < n * n; p++) delta[p * 3 + k] = orig[p] - v[p];
        }
        /* O céu de trás (com um fio de grão, para não ficar liso demais), e a
           lua somada no lugar novo. */
        for (let j = 0; j < n; j++)
          for (let i = 0; i < n; i++) {
            if (!dentro(i, j) || !existe(i)) continue;
            const p = ((cy - r + j) * L + cx - r + i) * 4;
            const grao = (Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1.6;
            for (let k = 0; k < 3; k++) px[p + k] -= delta[(j * n + i) * 3 + k] + grao;
          }
        const [nx, ny] = [Math.round(c.paraX * L), Math.round(c.paraY * A)];
        for (let j = 0; j < n; j++)
          for (let i = 0; i < n; i++) {
            const X = nx - r + i;
            if (!dentro(i, j) || !existe(i) || X < 0 || X >= L) continue;
            const p = ((ny - r + j) * L + X) * 4;
            for (let k = 0; k < 3; k++) px[p + k] += delta[(j * n + i) * 3 + k];
          }
        g.putImageData(im, 0, 0);
        return tela.toDataURL("image/png").split(",")[1];
      },
      { fonte, c },
    );
    const bruto = join(tmp, `${c.nome}.png`);
    writeFileSync(bruto, Buffer.from(png, "base64"));
    execFileSync("cwebp", [
      "-quiet",
      "-q",
      "90",
      "-m",
      "6",
      "-sharp_yuv",
      bruto,
      "-o",
      join(DESTINO, `${c.nome}.webp`),
    ]);
    console.log(c.nome, "pronto");
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
  await nav.close();
}
