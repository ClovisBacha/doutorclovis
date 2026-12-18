/**
 * O TETO SEM AS LUZES EMBUTIDAS (17/12/2026).
 *
 * O dono: "hoje tem as luzes no teto, que são luzes fixas [...] se a gente
 * poderia mudar". As luzes embutidas são da pintura: com uma luminária de teto
 * posta, elas precisam sumir. Este script mede o teto em volta de cada ponto e
 * o refaz por dentro (a cor da borda, espalhada até o meio), e guarda só os
 * remendos, numa camada transparente por pintura, do alto até 36% da altura.
 *
 * Saída: `assets/quartinho/teto-liso-<pintura>.webp`. Rode de novo se uma
 * pintura mudar: node mobile/scripts/preparar-teto.mjs
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "quartinho");
/** Os pontos de luz de cada cômodo: os de `COISAS`, em `lib/quartinho/coisas.ts`. */
const PONTOS = {
  quarto: [
    [0.305, 0.227, 0.0234, 0.0048],
    [0.228, 0.098, 0.0358, 0.0099],
    [0.697, 0.227, 0.0234, 0.0048],
    [0.773, 0.098, 0.0358, 0.0099],
  ],
  banho: [
    [0.301, 0.232, 0.0244, 0.0056],
    [0.222, 0.1, 0.0367, 0.0087],
    [0.703, 0.232, 0.0244, 0.0056],
    [0.781, 0.1, 0.0367, 0.0087],
  ],
  cozinha: [
    [0.285, 0.278, 0.0202, 0.004],
    [0.682, 0.278, 0.0202, 0.004],
  ],
};
const PINTURAS = [
  ...["quarto-dia", "quarto-noite", "cozinha-dia", "cozinha-noite"],
  ...["a-a", "b-a", "a-b", "b-b"].flatMap((c) => [`banho-${c}-dia`, `banho-${c}-noite`]),
];

const navegador = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pagina = await navegador.newPage();
const tmp = mkdtempSync(join(tmpdir(), "teto-"));
for (const nome of PINTURAS) {
  const url =
    "data:image/webp;base64," + readFileSync(join(PASTA, `${nome}.webp`)).toString("base64");
  const png = await pagina.evaluate(
    async ([url, pontos]) => {
      const img = new Image();
      await new Promise((ok) => ((img.onload = ok), (img.src = url)));
      const [W, H] = [img.width, img.height];
      const tela = document.createElement("canvas");
      tela.width = W;
      tela.height = Math.round(H * 0.36);
      const fonte = document.createElement("canvas");
      fonte.width = W;
      fonte.height = tela.height;
      const gf = fonte.getContext("2d", { willReadFrequently: true });
      gf.drawImage(img, 0, 0);
      const g = tela.getContext("2d");
      for (const [cx, cy, rx, ry] of pontos) {
        /* O remendo: o ponto, o aro e o halo que a pintura de dia tem em volta. */
        const RX = Math.round(rx * W * 2.3);
        const RY = Math.round(ry * H * 2.9);
        const x0 = Math.round(cx * W) - RX - 8;
        const y0 = Math.max(0, Math.round(cy * H) - RY - 8);
        const w = RX * 2 + 16;
        const h = RY * 2 + 16;
        const K = 4;
        const [pw, ph] = [Math.ceil(w / K), Math.ceil(h / K)];
        const p = document.createElement("canvas");
        p.width = pw;
        p.height = ph;
        const gp = p.getContext("2d", { willReadFrequently: true });
        gp.imageSmoothingQuality = "high";
        gp.drawImage(fonte, x0, y0, w, h, 0, 0, pw, ph);
        const d = gp.getImageData(0, 0, pw, ph);
        const dentro = new Uint8Array(pw * ph);
        for (let y = 0; y < ph; y++)
          for (let x = 0; x < pw; x++) {
            const nx = (x * K + K / 2 - w / 2) / RX;
            const ny = (y * K + K / 2 - h / 2) / RY;
            if (nx * nx + ny * ny < 1) dentro[y * pw + x] = 1;
          }
        for (let c = 0; c < 3; c++) {
          const v = new Float32Array(pw * ph);
          let soma = 0;
          let n = 0;
          for (let i = 0; i < pw * ph; i++) {
            v[i] = d.data[i * 4 + c];
            if (!dentro[i]) ((soma += v[i]), n++);
          }
          for (let i = 0; i < pw * ph; i++) if (dentro[i]) v[i] = soma / n;
          /* A média dos vizinhos, até assentar (a cor da borda chega ao meio). */
          for (let vez = 0; vez < 1600; vez++)
            for (let y = 1; y < ph - 1; y++)
              for (let x = 1; x < pw - 1; x++) {
                const i = y * pw + x;
                if (dentro[i])
                  v[i] += 1.7 * ((v[i - 1] + v[i + 1] + v[i - pw] + v[i + pw]) / 4 - v[i]);
              }
          for (let i = 0; i < pw * ph; i++) d.data[i * 4 + c] = v[i];
        }
        gp.putImageData(d, 0, 0);
        const r = document.createElement("canvas");
        r.width = w;
        r.height = h;
        const gr = r.getContext("2d", { willReadFrequently: true });
        gr.imageSmoothingQuality = "high";
        gr.drawImage(p, 0, 0, pw, ph, 0, 0, pw * K, ph * K);
        const f = gr.getImageData(0, 0, w, h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const q = Math.hypot((x - w / 2) / RX, (y - h / 2) / RY);
            const t = Math.max(0, Math.min(1, (1 - q) / 0.16));
            f.data[(y * w + x) * 4 + 3] = 255 * t * t * (3 - 2 * t);
          }
        gr.putImageData(f, 0, 0);
        g.drawImage(r, x0, y0);
      }
      return tela.toDataURL("image/png").split(",")[1];
    },
    [url, PONTOS[nome.split("-")[0]]],
  );
  const arquivo = join(tmp, "t.png");
  writeFileSync(arquivo, Buffer.from(png, "base64"));
  const saida = join(PASTA, `teto-liso-${nome}.webp`);
  execFileSync("cwebp", ["-quiet", "-q", "88", "-alpha_q", "90", arquivo, "-o", saida]);
  console.log("ok", `quartinho/teto-liso-${nome}.webp`);
}
/* A miniatura das embutidas, para a aba "Teto": um pedaço do próprio teto. */
const amostra = await pagina.evaluate(
  async (url) => {
    const img = new Image();
    await new Promise((ok) => ((img.onload = ok), (img.src = url)));
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 216;
    const g = c.getContext("2d");
    g.beginPath();
    g.roundRect(0, 0, 240, 216, 44);
    g.clip();
    const w = img.width * 0.2;
    g.imageSmoothingQuality = "high";
    g.drawImage(
      img,
      img.width * 0.228 - w / 2,
      img.height * 0.098 - w * 0.45,
      w,
      w * 0.9,
      0,
      0,
      240,
      216,
    );
    return c.toDataURL("image/png").split(",")[1];
  },
  "data:image/webp;base64," + readFileSync(join(PASTA, "quarto-dia.webp")).toString("base64"),
);
writeFileSync(join(tmp, "a.png"), Buffer.from(amostra, "base64"));
execFileSync("cwebp", [
  "-quiet",
  "-q",
  "90",
  join(tmp, "a.png"),
  "-o",
  join(PASTA, "teto-embutidas.webp"),
]);
await navegador.close();
rmSync(tmp, { recursive: true, force: true });
