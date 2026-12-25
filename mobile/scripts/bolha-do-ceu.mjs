/**
 * A BOLHA DO CÉU, em cada pose, no tamanho EXATO em que aparece (212 pt): as
 * cópias de 212, 424 e 636 px de `assets/bolha/ceu/`, reduzidas da arte de 960
 * com o filtro de alta qualidade. Ver `BOLHA_DO_CEU`, em `componentes/artes.ts`
 * (a de 960 direto na tela sai borrada no iPhone).
 *
 * Uso, no Mac: node mobile/scripts/bolha-do-ceu.mjs comemorando dormindo …
 * A original vem de `mobile/assets/bolha/`; sem ela lá, da do site.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const LADO = 212;
const poses = process.argv.slice(2);
if (!poses.length) {
  console.error("uso: node bolha-do-ceu.mjs <pose> [pose ...]");
  process.exit(1);
}
const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const original = (pose) =>
  [join(app, "assets", "bolha"), join(app, "..", "src", "assets", "bolha")]
    .map((d) => join(d, `${pose}.webp`))
    .find(existsSync);

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const tmp = mkdtempSync(join(tmpdir(), "bolha-do-ceu-"));
try {
  const pag = await nav.newPage();
  for (const pose of poses) {
    const de = original(pose);
    if (!de) throw new Error(`não achei a arte da pose ${pose}`);
    const url = "data:image/webp;base64," + readFileSync(de).toString("base64");
    for (const vezes of [1, 2, 3]) {
      const px = LADO * vezes;
      const b64 = await pag.evaluate(
        async ({ url, px }) => {
          const arte = await (await fetch(url)).blob();
          const m = await createImageBitmap(arte, {
            resizeWidth: px,
            resizeHeight: px,
            resizeQuality: "high",
          });
          const c = new OffscreenCanvas(px, px);
          c.getContext("2d").drawImage(m, 0, 0);
          const b = new Uint8Array(await (await c.convertToBlob()).arrayBuffer());
          let s = "";
          for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
          return btoa(s);
        },
        { url, px },
      );
      /* O cwebp escreve na pasta temporária: direto na sincronizada, saía vazio. */
      const png = join(tmp, "a.png");
      const webp = join(tmp, "a.webp");
      writeFileSync(png, Buffer.from(b64, "base64"));
      execFileSync("cwebp", ["-quiet", "-q", "95", "-m", "6", "-alpha_q", "100", png, "-o", webp]);
      const destino = join(
        app,
        "assets",
        "bolha",
        "ceu",
        `${pose}${vezes > 1 ? `@${vezes}x` : ""}.webp`,
      );
      writeFileSync(destino, readFileSync(webp));
      if (!statSync(destino).size) throw new Error(`${destino} saiu vazio`);
      console.log(`${pose} ${px} px · ${Math.round(statSync(destino).size / 1024)} KB`);
    }
  }
} finally {
  await nav.close();
  rmSync(tmp, { recursive: true, force: true });
}
