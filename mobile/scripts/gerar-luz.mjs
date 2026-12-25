/**
 * O FUNDO DAS TELAS DE DENTRO (`assets/luz.webp`, `componentes/luz.tsx`), feito
 * do céu do dia: `node scripts/gerar-luz.mjs`, na pasta `mobile`.
 *
 * É a pintura de `assets/ceu/amanhecer.webp`, desfocada e lavada com branco: a
 * cor do app fica, e o texto escuro se lê em qualquer altura (a rolagem passa
 * por cima dela inteira). O script imprime o contraste do ponto mais escuro.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const raiz = fileURLToPath(new URL("..", import.meta.url));
/** Quanto de branco entra, do alto ao pé: o alto do céu é o ponto escuro. */
const VEU = [0.61, 0.5, 0.42, 0.58];
const TINTAS = { apagado: "#584f77", texto: "#231942", primariaEscura: "#a8164f" };

const nav = await chromium.launch({ channel: "chrome" });
const p = await nav.newPage();
const ceu = readFileSync(`${raiz}assets/ceu/amanhecer.webp`).toString("base64");
const { url, piores } = await p.evaluate(
  async ({ ceu, VEU, TINTAS }) => {
    const im = new Image();
    im.src = `data:image/webp;base64,${ceu}`;
    await im.decode();
    const [L, A] = [440, 952];
    const c = new OffscreenCanvas(L, A);
    const g = c.getContext("2d");
    const k = Math.max(L / im.width, A / im.height) * 1.06;
    g.filter = "blur(5px) saturate(1.35)";
    g.drawImage(im, (L - im.width * k) / 2, (A - im.height * k) / 2, im.width * k, im.height * k);
    g.filter = "none";
    const veu = g.createLinearGradient(0, 0, 0, A);
    VEU.forEach((v, i) => veu.addColorStop(i / (VEU.length - 1), `rgba(255,255,255,${v})`));
    g.fillStyle = veu;
    g.fillRect(0, 0, L, A);
    const d = g.getImageData(0, 0, L, A).data;
    const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    let menor = 9;
    for (let i = 0; i < d.length; i += 64) menor = Math.min(menor, lum(d[i], d[i + 1], d[i + 2]));
    const piores = {};
    for (const [n, h] of Object.entries(TINTAS)) {
      const l = lum(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
      piores[n] = +((menor + 0.05) / (l + 0.05)).toFixed(2);
    }
    const b = await c.convertToBlob({ type: "image/webp", quality: 0.86 });
    const url = await new Promise((r) => {
      const f = new FileReader();
      f.onload = () => r(f.result);
      f.readAsDataURL(b);
    });
    return { url, piores };
  },
  { ceu, VEU, TINTAS },
);
await nav.close();
writeFileSync(`${raiz}assets/luz.webp`, Buffer.from(url.split(",")[1], "base64"));
console.log("contraste no ponto mais escuro:", piores);
