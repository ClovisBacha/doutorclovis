/**
 * PREPARA AS FIGURAS geradas no Higgsfield (16/12/2026): as frutas das semanas,
 * as carinhas da Bolha, as fichas das fases, as cenas da trilha e a Bolha que
 * mora na casa. Corta a folha em células (`--grade=3x3`), tira a névoa que o
 * gerador deixa em volta, recorta a sobra e grava cada figura num quadrado,
 * centrada, no tamanho da tela.
 *
 *   --lado=256     o lado do quadrado, em px
 *   --junto        todas as artes recortadas na MESMA caixa (a Bolha acordada e
 *                  a dormindo trocam no mesmo lugar)
 *   --inteira      sem o quadrado: a figura recortada, com a proporção dela
 *                  (impressa), e o lado maior em `--lado`
 *
 * Uso, no Mac (o Chrome pelo Playwright, como os outros scripts de arte):
 *   node mobile/scripts/preparar-figuras.mjs <pasta em assets> --grade=3x3 \
 *     --lado=256 folha.png nome1,nome2,nome3,...
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const opcao = (nome, padrao) => {
  const a = process.argv.find((x) => x.startsWith(`--${nome}=`));
  return a ? a.slice(nome.length + 3) : padrao;
};
const tem = (nome) => process.argv.includes(`--${nome}`);
const [pasta, ...pares] = process.argv.slice(2).filter((x) => !x.startsWith("--"));
if (!pasta || pares.length < 2 || pares.length % 2) {
  console.error(
    "uso: node preparar-figuras.mjs <pasta> [--grade=3x3] [--lado=256] arte.png nomes ...",
  );
  process.exit(1);
}
const [colunas, linhas] = opcao("grade", "1x1").split("x").map(Number);
const lado = Number(opcao("lado", "256"));
const destino = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", pasta);
mkdirSync(destino, { recursive: true });

const artes = [];
for (let i = 0; i < pares.length; i += 2)
  artes.push({
    url: "data:image/png;base64," + readFileSync(pares[i]).toString("base64"),
    nomes: pares[i + 1].split(","),
  });

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pag = await nav.newPage();
const tmp = mkdtempSync(join(tmpdir(), "figuras-"));
try {
  const figuras = await pag.evaluate(
    async ({ artes, colunas, linhas, lado, junto, inteira }) => {
      /* Cada célula, já sem a névoa: fica o opaco e o que está a 4 px dele. */
      const celulas = [];
      for (const a of artes) {
        const img = new Image();
        await new Promise((ok) => {
          img.onload = ok;
          img.src = a.url;
        });
        const [L, A] = [Math.floor(img.width / colunas), Math.floor(img.height / linhas)];
        for (let n = 0; n < colunas * linhas; n++) {
          const nome = a.nomes[n];
          if (!nome || nome === "-") continue;
          const c = document.createElement("canvas");
          c.width = L;
          c.height = A;
          const g = c.getContext("2d", { willReadFrequently: true });
          g.drawImage(img, -(n % colunas) * L, -Math.floor(n / colunas) * A);
          const im = g.getImageData(0, 0, L, A);
          const R = 4;
          let m = new Uint8Array(L * A);
          for (let k = 0; k < m.length; k++) m[k] = im.data[k * 4 + 3] >= 128 ? 1 : 0;
          /* Pingos soltos (menos de 40 px juntos) são sujeira do gerador. */
          const visto = new Uint8Array(L * A);
          const ilhas = [];
          for (let k = 0; k < m.length; k++) {
            if (!m[k] || visto[k]) continue;
            const ilha = [k];
            visto[k] = 1;
            for (let q = 0; q < ilha.length; q++) {
              const p = ilha[q];
              const x = p % L;
              for (const v of [x ? p - 1 : -1, x < L - 1 ? p + 1 : -1, p - L, p + L])
                if (v >= 0 && v < m.length && m[v] && !visto[v]) {
                  visto[v] = 1;
                  ilha.push(v);
                }
            }
            if (ilha.length < 40) for (const p of ilha) m[p] = 0;
            ilhas.push(ilha);
          }
          /* A lasca do vizinho: encostada na borda da célula e pequena perto da
             figura. Sem isto, a árvore vinha com um risco do lado. */
          const maior = Math.max(...ilhas.map((i) => i.length));
          for (const ilha of ilhas)
            if (
              ilha.length < maior * 0.05 &&
              ilha.some((p) => p % L < 3 || p % L > L - 4 || p < L * 3 || p >= L * (A - 3))
            )
              for (const p of ilha) m[p] = 0;
          let [x0, y0, x1, y1] = [L, A, 0, 0];
          for (let y = 0; y < A; y++)
            for (let x = 0; x < L; x++)
              if (m[y * L + x]) {
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
              }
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
          for (let k = 0; k < m.length; k++) if (!m[k]) im.data[k * 4 + 3] = 0;
          g.putImageData(im, 0, 0);
          celulas.push({ nome, c, x0: x0 - 2, y0: y0 - 2, x1: x1 + 3, y1: y1 + 3 });
        }
      }
      if (junto) {
        const u = {
          x0: Math.min(...celulas.map((c) => c.x0)),
          y0: Math.min(...celulas.map((c) => c.y0)),
          x1: Math.max(...celulas.map((c) => c.x1)),
          y1: Math.max(...celulas.map((c) => c.y1)),
        };
        for (const c of celulas) Object.assign(c, u);
      }
      return celulas.map(({ nome, c, x0, y0, x1, y1 }) => {
        const [l, a] = [x1 - x0, y1 - y0];
        const e = lado / Math.max(l, a);
        const f = document.createElement("canvas");
        f.width = inteira ? Math.round(l * e) : lado;
        f.height = inteira ? Math.round(a * e) : lado;
        const g = f.getContext("2d");
        g.imageSmoothingQuality = "high";
        /* Reduz pela metade até perto do alvo, para não serrilhar. */
        let fonte = document.createElement("canvas");
        fonte.width = l;
        fonte.height = a;
        fonte.getContext("2d").drawImage(c, -x0, -y0);
        while (fonte.width * 0.5 > l * e * 1.1) {
          const metade = document.createElement("canvas");
          metade.width = Math.round(fonte.width / 2);
          metade.height = Math.round(fonte.height / 2);
          const h = metade.getContext("2d");
          h.imageSmoothingQuality = "high";
          h.drawImage(fonte, 0, 0, metade.width, metade.height);
          fonte = metade;
        }
        g.drawImage(fonte, (f.width - l * e) / 2, (f.height - a * e) / 2, l * e, a * e);
        return { nome, proporcao: a / l, png: f.toDataURL("image/png").split(",")[1] };
      });
    },
    { artes, colunas, linhas, lado, junto: tem("junto"), inteira: tem("inteira") },
  );
  for (const f of figuras) {
    const bruto = join(tmp, "f.png");
    writeFileSync(bruto, Buffer.from(f.png, "base64"));
    execFileSync("cwebp", [
      ...["-quiet", "-q", "90", "-alpha_q", "100", "-m", "6", "-sharp_yuv"],
      ...[bruto, "-o", join(tmp, "f.webp")],
    ]);
    /* Grava e confere: numa pasta sincronizada, o `cwebp` direto no destino
       deixou dois arquivos vazios. */
    const pronto = readFileSync(join(tmp, "f.webp"));
    const arquivo = join(destino, `${f.nome}.webp`);
    for (let t = 0; t < 3; t++) {
      writeFileSync(arquivo, pronto);
      if (statSync(arquivo).size === pronto.length) break;
    }
    if (statSync(arquivo).size !== pronto.length) throw new Error(`${f.nome}: gravou pela metade`);
    console.log(f.nome, "proporcao", f.proporcao.toFixed(3));
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
  await nav.close();
}
