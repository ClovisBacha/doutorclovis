/**
 * AS PEÇAS DO AR DA CASA (17/12/2026): cada miniatura de `assets/quartinho/ar/`
 * traz um grupinho (três corações, duas borboletas). Este script separa as
 * figuras que não se encostam e guarda cada uma sozinha, do tamanho em que cai
 * na tela, em `assets/quartinho/ar/soltas/<ar>-<n>.webp` (a maior é a 1).
 *
 * Também limpa a lasca da figura vizinha que sobra na beirada de uma miniatura
 * (`--limpar=<arquivo>`: fica só a figura maior).
 *
 * Uso: node mobile/scripts/preparar-ar.mjs
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const AQUI = dirname(fileURLToPath(import.meta.url));
const AR = join(AQUI, "..", "assets", "quartinho", "ar");
/** Quantas figuras tirar de cada ar. */
const QUANTAS = {
  bolhas: 1,
  petalas: 3,
  peninhas: 2,
  folhas: 3,
  neve: 1,
  coracoes: 3,
  borboletas: 2,
  notas: 3,
  "dente-de-leao": 1,
  "vaga-lumes": 1,
};
const limpar = process.argv.find((a) => a.startsWith("--limpar="))?.slice(9);
const navegador = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pagina = await navegador.newPage();
const tmp = mkdtempSync(join(tmpdir(), "ar-"));

async function figuras(arquivo, n, lado) {
  const url = "data:image/webp;base64," + readFileSync(arquivo).toString("base64");
  return pagina.evaluate(
    async ([url, n, lado]) => {
      const img = new Image();
      await new Promise((ok) => ((img.onload = ok), (img.src = url)));
      const [W, H] = [img.width, img.height];
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, W, H);
      const dono = new Int32Array(W * H).fill(-1);
      const caixas = [];
      for (let i = 0; i < W * H; i++) {
        if (dono[i] >= 0 || d.data[i * 4 + 3] < 28) continue;
        const b = { n: 0, x0: W, y0: H, x1: 0, y1: 0, id: caixas.length };
        const fila = [i];
        dono[i] = b.id;
        while (fila.length) {
          const j = fila.pop();
          const [x, y] = [j % W, (j / W) | 0];
          b.n++;
          b.x0 = Math.min(b.x0, x);
          b.x1 = Math.max(b.x1, x);
          b.y0 = Math.min(b.y0, y);
          b.y1 = Math.max(b.y1, y);
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const [a, e] = [x + dx, y + dy];
            const k = e * W + a;
            if (a < 0 || e < 0 || a >= W || e >= H || dono[k] >= 0 || d.data[k * 4 + 3] < 28)
              continue;
            dono[k] = b.id;
            fila.push(k);
          }
        }
        caixas.push(b);
      }
      caixas.sort((a, b) => b.n - a.n);
      return caixas.slice(0, n).map((b) => {
        const [w, h] = [b.x1 - b.x0 + 1, b.y1 - b.y0 + 1];
        const so = document.createElement("canvas");
        so.width = W;
        so.height = H;
        const gs = so.getContext("2d");
        const s = g.createImageData(W, H);
        for (let i = 0; i < W * H; i++)
          if (dono[i] === b.id) for (let k = 0; k < 4; k++) s.data[i * 4 + k] = d.data[i * 4 + k];
        gs.putImageData(s, 0, 0);
        const r = document.createElement("canvas");
        const L = lado ?? W;
        r.width = L;
        r.height = lado ? L : H;
        const gr = r.getContext("2d");
        gr.imageSmoothingQuality = "high";
        if (!lado) gr.drawImage(so, 0, 0);
        else {
          const e = (L - 4) / Math.max(w, h);
          gr.drawImage(so, b.x0, b.y0, w, h, (L - w * e) / 2, (L - h * e) / 2, w * e, h * e);
        }
        return r.toDataURL("image/png").split(",")[1];
      });
    },
    [url, n, lado],
  );
}
const gravar = (png, saida) => {
  const a = join(tmp, "a.png");
  writeFileSync(a, Buffer.from(png, "base64"));
  execFileSync("cwebp", ["-quiet", "-q", "90", "-alpha_q", "100", a, "-o", saida]);
  console.log("ok", saida.split("assets/")[1]);
};
if (limpar) {
  const [png] = await figuras(limpar, 1);
  gravar(png, limpar);
} else {
  mkdirSync(join(AR, "soltas"), { recursive: true });
  for (const [ar, n] of Object.entries(QUANTAS)) {
    const todas = await figuras(join(AR, `${ar}.webp`), n, 96);
    todas.forEach((png, i) => gravar(png, join(AR, "soltas", `${ar}-${i + 1}.webp`)));
  }
}
await navegador.close();
rmSync(tmp, { recursive: true, force: true });
