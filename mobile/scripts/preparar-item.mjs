/**
 * PREPARA UM ITEM DO QUARTINHO gerado no Higgsfield (27/11/2026): recorta a
 * sobra transparente em volta, reduz para o tamanho que a tela usa e grava em
 * `assets/quartinho/<id>.webp`. Imprime a proporção (altura / largura), que
 * vai na ficha do item (`proporcao`).
 *
 * Para o que ACENDE (`acende: true`), passe as duas artes: elas são recortadas
 * na MESMA caixa (a união das duas), para a acesa cair exatamente em cima da
 * apagada na troca, e a acesa vai para `<id>-aceso.webp`.
 *
 * A NÉVOA (15/12/2026): o gerador deixa em volta de algumas artes um véu quase
 * transparente (a palmeirinha tinha um halo claro), que vira mancha na sombra
 * tingida. O que é translúcido e está longe do desenho (4 px) sai antes.
 *
 * Uso, no Mac (usa o Chrome pelo Playwright, como os outros scripts de arte):
 *   node mobile/scripts/preparar-item.mjs <id> <arte.png> [<arte-acesa.png>]
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

/* O lado maior do item pronto. Desde 15/12/2026 ela AMPLIA os itens (até 2,5
   vezes): o berço ocupa 380 px num iPhone de 3x e, ampliado, mais de 900. Era
   640; o `expo-image` reduz na leitura, então o maior não pesa na memória. */
const LADO_MAXIMO = 1024;
const DESTINO = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "quartinho");

const [id, apagada, acesa] = process.argv.slice(2);
if (!id || !apagada) {
  console.error("uso: node preparar-item.mjs <id> <arte.png> [<arte-acesa.png>]");
  process.exit(1);
}
const url = (p) => "data:image/png;base64," + readFileSync(p).toString("base64");

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pag = await nav.newPage();
const { pngs, proporcao } = await pag.evaluate(
  async ({ fontes, LADO_MAXIMO }) => {
    const imgs = await Promise.all(
      fontes.map(
        (s) =>
          new Promise((ok) => {
            const i = new Image();
            i.onload = () => ok(i);
            i.src = s;
          }),
      ),
    );
    /* Tira a névoa: o que tem alfa < 128 sem nada opaco a 4 px dali. */
    const semNevoa = (i) => {
      const c = document.createElement("canvas");
      const [L, A] = [(c.width = i.width), (c.height = i.height)];
      const g = c.getContext("2d");
      g.drawImage(i, 0, 0);
      const im = g.getImageData(0, 0, L, A);
      const R = 4;
      let m = new Uint8Array(L * A);
      for (let k = 0; k < m.length; k++) m[k] = im.data[k * 4 + 3] >= 128 ? 1 : 0;
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
      ]) {
        const n = new Uint8Array(m);
        for (let y = 0; y < A; y++)
          for (let x = 0; x < L; x++)
            if (m[y * L + x])
              for (let r = -R; r <= R; r++) {
                const [X, Y] = [x + r * dx, y + r * dy];
                if (X >= 0 && X < L && Y >= 0 && Y < A) n[Y * L + X] = 1;
              }
        m = n;
      }
      for (let k = 0; k < m.length; k++) if (!m[k]) im.data[k * 4 + 3] = 0;
      g.putImageData(im, 0, 0);
      return c;
    };
    imgs.splice(0, imgs.length, ...imgs.map(semNevoa));
    /* A caixa do que tem tinta (alfa > 12), unida entre as artes. */
    let x0 = Infinity,
      y0 = Infinity,
      x1 = 0,
      y1 = 0;
    for (const i of imgs) {
      const c = document.createElement("canvas");
      c.width = i.width;
      c.height = i.height;
      const g = c.getContext("2d");
      g.drawImage(i, 0, 0);
      const d = g.getImageData(0, 0, i.width, i.height).data;
      for (let y = 0; y < i.height; y++)
        for (let x = 0; x < i.width; x++)
          if (d[(y * i.width + x) * 4 + 3] > 12) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
    }
    const w = x1 - x0 + 1,
      h = y1 - y0 + 1;
    const k = Math.min(1, LADO_MAXIMO / Math.max(w, h));
    const W = Math.round(w * k),
      H = Math.round(h * k);
    const pngs = imgs.map((i) => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(i, x0, y0, w, h, 0, 0, W, H);
      return c.toDataURL("image/png").split(",")[1];
    });
    return { pngs, proporcao: `${H} / ${W}` };
  },
  { fontes: [apagada, acesa].filter(Boolean).map(url), LADO_MAXIMO },
);
await nav.close();

const tmp = mkdtempSync(join(tmpdir(), "item-"));
for (const [i, nome] of [id, `${id}-aceso`].entries()) {
  if (!pngs[i]) continue;
  writeFileSync(join(tmp, "i.png"), Buffer.from(pngs[i], "base64"));
  execFileSync("cwebp", [
    "-quiet",
    "-q",
    "90",
    "-alpha_q",
    "100",
    "-m",
    "6",
    join(tmp, "i.png"),
    "-o",
    join(DESTINO, `${nome}.webp`),
  ]);
  console.log("ok", `quartinho/${nome}.webp`);
}
rmSync(tmp, { recursive: true });
console.log("proporcao:", proporcao);
