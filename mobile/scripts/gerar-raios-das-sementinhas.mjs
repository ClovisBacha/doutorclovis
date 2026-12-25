/**
 * OS RAIOS DOURADOS da página das sementinhas (22/12/2026), desenhados por código
 * (sem crédito): o clarão e os raios que giram atrás do item em vista. Uma
 * imagem só, para o iPhone apenas girá-la (sem sombra nem degradê a cada quadro).
 *
 *   node mobile/scripts/gerar-raios-das-sementinhas.mjs
 */
import { statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const destino = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "assets",
  "sementinhas",
  "raios.webp",
);
const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  const pag = await nav.newPage();
  const url = await pag.evaluate(async () => {
    const L = 900;
    const c = new OffscreenCanvas(L, L);
    const x = c.getContext("2d");
    x.translate(L / 2, L / 2);
    const RAIOS = 14;
    for (let i = 0; i < RAIOS; i++) {
      const a = (i / RAIOS) * Math.PI * 2;
      /* Um largo e um fino, alternados: por igual, vira roda de bicicleta. */
      const meia = (i % 2 ? 0.055 : 0.105) * 1.1;
      const alto = (i % 2 ? 0.4 : 0.5) * L;
      const g = x.createRadialGradient(0, 0, L * 0.05, 0, 0, alto);
      g.addColorStop(0, "rgba(255,226,150,0.55)");
      g.addColorStop(0.45, "rgba(255,205,110,0.26)");
      g.addColorStop(1, "rgba(255,190,90,0)");
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, alto, a - meia, a + meia);
      x.closePath();
      x.filter = "blur(5px)";
      x.fill();
    }
    x.filter = "none";
    const b = x.createRadialGradient(0, 0, 0, 0, 0, L * 0.34);
    b.addColorStop(0, "rgba(255,232,170,0.7)");
    b.addColorStop(0.4, "rgba(255,205,120,0.3)");
    b.addColorStop(1, "rgba(255,190,90,0)");
    x.fillStyle = b;
    x.beginPath();
    x.arc(0, 0, L * 0.34, 0, Math.PI * 2);
    x.fill();
    const blob = await c.convertToBlob({ type: "image/webp", quality: 0.86 });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = "";
    for (const v of buf) s += String.fromCharCode(v);
    return btoa(s);
  });
  writeFileSync(destino, Buffer.from(url, "base64"));
  console.log(destino, Math.round(statSync(destino).size / 1024), "KB");
} finally {
  await nav.close();
}
