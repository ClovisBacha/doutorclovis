/**
 * UMA POSE NOVA DA BOLHA gerada no Higgsfield (16/12/2026): tira o brilho que o
 * gerador deixa em volta (nada acompanha a Bolha) e a põe na mesma moldura das
 * outras, com o MESMO diâmetro e o mesmo centro da `feliz`: no céu as poses
 * trocam no lugar, e ela não pode mudar de tamanho.
 *
 * Uso, no Mac: node mobile/scripts/pose-da-bolha.mjs <arte.png> <pose>
 * Grava `mobile/assets/bolha/<pose>.webp` (960). Depois, para o céu:
 *   node mobile/scripts/bolha-do-ceu.mjs <pose>
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const [arte, pose] = process.argv.slice(2);
if (!arte || !pose) {
  console.error("uso: node pose-da-bolha.mjs <arte.png> <pose>");
  process.exit(1);
}
const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const feliz = join(app, "..", "src", "assets", "bolha", "feliz.webp");
const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const tmp = mkdtempSync(join(tmpdir(), "pose-da-bolha-"));
try {
  const pag = await nav.newPage();
  const { png, medidas } = await pag.evaluate(
    async ([nova, modelo]) => {
      const ler = async (url) => {
        const img = new Image();
        await new Promise((ok) => {
          img.onload = ok;
          img.src = url;
        });
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        return { c, g, im: g.getImageData(0, 0, c.width, c.height) };
      };
      /* A bolha é a maior corrida opaca: o diâmetro, o meio dela e a linha. */
      const bolha = ({ im }) => {
        const opaco = (x, y) => im.data[(y * im.width + x) * 4 + 3] > 100;
        let m = { n: 0 };
        for (let y = 0; y < im.height; y++) {
          let de = -1;
          for (let x = 0; x <= im.width; x++) {
            const o = x < im.width && opaco(x, y);
            if (o && de < 0) de = x;
            if (!o && de >= 0) {
              if (x - de > m.n) m = { n: x - de, x: de + (x - de) / 2, y };
              de = -1;
            }
          }
        }
        return m;
      };
      const [a, f] = [await ler(nova), await ler(modelo)];
      const [ba, bf] = [bolha(a), bolha(f)];
      /* O brilho: fica o opaco e o que está a 4 px dele (a borda suave). */
      const [L, A, R] = [a.im.width, a.im.height, 4];
      let m = new Uint8Array(L * A);
      for (let k = 0; k < m.length; k++) m[k] = a.im.data[k * 4 + 3] >= 128 ? 1 : 0;
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
      ]) {
        const v = new Uint8Array(m);
        for (let y = 0; y < A; y++)
          for (let x = 0; x < L; x++)
            if (m[y * L + x])
              for (let r = -R; r <= R; r++) {
                const [X, Y] = [x + r * dx, y + r * dy];
                if (X >= 0 && X < L && Y >= 0 && Y < A) v[Y * L + X] = 1;
              }
        m = v;
      }
      for (let k = 0; k < m.length; k++) if (!m[k]) a.im.data[k * 4 + 3] = 0;
      a.g.putImageData(a.im, 0, 0);
      const e = bf.n / ba.n;
      const reduzida = await createImageBitmap(a.c, {
        resizeWidth: Math.round(L * e),
        resizeHeight: Math.round(A * e),
        resizeQuality: "high",
      });
      const s = document.createElement("canvas");
      s.width = f.im.width;
      s.height = f.im.height;
      s.getContext("2d").drawImage(
        reduzida,
        Math.round(bf.x - ba.x * e),
        Math.round(bf.y - ba.y * e),
      );
      return { png: s.toDataURL("image/png").split(",")[1], medidas: { ba, bf, e } };
    },
    [
      "data:image/png;base64," + readFileSync(arte).toString("base64"),
      "data:image/webp;base64," + readFileSync(feliz).toString("base64"),
    ],
  );
  console.log(medidas);
  writeFileSync(join(tmp, "p.png"), Buffer.from(png, "base64"));
  execFileSync("cwebp", [
    ...["-quiet", "-q", "92", "-alpha_q", "100", "-m", "6", "-sharp_yuv"],
    ...[join(tmp, "p.png"), "-o", join(tmp, "p.webp")],
  ]);
  const pronto = readFileSync(join(tmp, "p.webp"));
  const destino = join(app, "assets", "bolha", `${pose}.webp`);
  writeFileSync(destino, pronto);
  if (statSync(destino).size !== pronto.length) throw new Error("gravou pela metade");
  console.log(`${pose}: ${(pronto.length / 1024).toFixed(0)} KB`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
  await nav.close();
}
