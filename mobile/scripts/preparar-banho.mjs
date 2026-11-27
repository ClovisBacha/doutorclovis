/**
 * O BANHO DO BEBÊ: as pinturas do cômodo e o que se troca nele (27/11/2026).
 *
 * O dono: "a pessoa vai poder mudar o chão, vai poder mudar a cor da parede
 * [...] mudar a janela". As artes vêm do Higgsfield, todas da MESMA câmera (a
 * base vazia editada; ver o diário): a parede (a ou b) e a janela (a ou b)
 * são combinações pintadas inteiras — a janela em arco é menor que a de
 * varão, e uma camada deixaria as pontas do varão à mostra —, e o chão b é
 * uma CAMADA recortada no polígono do chão, que vai por cima de qualquer uma.
 *
 * Entrada (uma pasta com os PNGs gerados, em 1536 × 2752):
 *   base-{dia,noite}, parede-b-{dia,noite}, janela-b-{dia,noite},
 *   parede-b-janela-b-{dia,noite}, chao-b-{dia,noite}
 * Saída, em `assets/quartinho/`:
 *   banho-<parede>-<janela>-<dia|noite>.webp   (8 pinturas)
 *   banho-chao-b-<dia|noite>.webp              (a camada do chão, com alfa)
 *   banho-amostra-<chao|parede|janela>-<a|b>.webp (as miniaturas da bandeja)
 *
 * Uso, no Mac:
 *   node mobile/scripts/preparar-banho.mjs <pasta-dos-pngs>
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const DESTINO = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "quartinho");
const ORIGEM = process.argv[2];
if (!ORIGEM) {
  console.error("uso: node preparar-banho.mjs <pasta-dos-pngs>");
  process.exit(1);
}

/* O chão, medido na base (frações): a linha onde ele encontra as paredes. */
export const POLIGONO_DO_CHAO = [
  [0, 0.735],
  [0.19, 0.632],
  [0.81, 0.632],
  [1, 0.735],
  [1, 1],
  [0, 1],
];

const PINTURAS = {
  "a-a": "base",
  "b-a": "parede-b",
  "a-b": "janela-b",
  "b-b": "parede-b-janela-b",
};
/* A combinação parede b + janela b da noite saiu clara (média 153, contra uns
   88 das outras): escurece até a da parede b sozinha, com um pouco de azul. */
const ESCURECER = { "b-b-noite": { fator: 0.6, azul: 1.06 } };

const fontes = {};
for (const nome of [...Object.values(PINTURAS), "chao-b"])
  for (const hora of ["dia", "noite"])
    fontes[`${nome}-${hora}`] =
      "data:image/png;base64," + readFileSync(join(ORIGEM, `${nome}-${hora}.png`)).toString("base64");

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pag = await nav.newPage();
const saidas = await pag.evaluate(
  async ({ fontes, PINTURAS, ESCURECER, POLIGONO_DO_CHAO }) => {
    const img = {};
    await Promise.all(
      Object.entries(fontes).map(
        ([k, s]) =>
          new Promise((ok) => {
            const i = new Image();
            i.onload = () => {
              img[k] = i;
              ok();
            };
            i.src = s;
          }),
      ),
    );
    const W = 1536, H = 2752;
    const tela = (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      return [c, g];
    };
    const png = (c) => c.toDataURL("image/png").split(",")[1];
    const fora = {};

    /* As 8 pinturas. */
    for (const [combo, nome] of Object.entries(PINTURAS))
      for (const hora of ["dia", "noite"]) {
        const [c, g] = tela(W, H);
        g.drawImage(img[`${nome}-${hora}`], 0, 0, W, H);
        const e = ESCURECER[`${combo}-${hora}`];
        if (e) {
          const d = g.getImageData(0, 0, W, H);
          for (let k = 0; k < d.data.length; k += 4) {
            d.data[k] *= e.fator;
            d.data[k + 1] *= e.fator;
            d.data[k + 2] = Math.min(255, d.data[k + 2] * e.fator * e.azul);
          }
          g.putImageData(d, 0, 0);
        }
        fora[`banho-${combo}-${hora}`] = png(c);
      }

    /* A camada do chão b: o polígono, com a borda de cima esfumada (6 px). */
    for (const hora of ["dia", "noite"]) {
      const [c, g] = tela(W, H);
      g.drawImage(img[`chao-b-${hora}`], 0, 0, W, H);
      const [m, gm] = tela(W, H);
      gm.filter = "blur(6px)";
      gm.fillStyle = "#fff";
      gm.beginPath();
      POLIGONO_DO_CHAO.forEach(([x, y], i) => (i ? gm.lineTo(x * W, y * H) : gm.moveTo(x * W, y * H)));
      gm.closePath();
      gm.fill();
      g.globalCompositeOperation = "destination-in";
      g.drawImage(m, 0, 0);
      fora[`banho-chao-b-${hora}`] = png(c);
    }

    /* As miniaturas da bandeja (de dia): um pedaço de cada opção. */
    const amostra = (fonte, [x0, y0, x1, y1]) => {
      const [c, g] = tela(240, 240);
      const w = (x1 - x0) * W, h = (y1 - y0) * H, lado = Math.min(w, h);
      g.drawImage(img[fonte], x0 * W + (w - lado) / 2, y0 * H + (h - lado) / 2, lado, lado, 0, 0, 240, 240);
      return png(c);
    };
    fora["banho-amostra-chao-a"] = amostra("base-dia", [0.3, 0.78, 0.7, 0.96]);
    fora["banho-amostra-chao-b"] = amostra("chao-b-dia", [0.3, 0.78, 0.7, 0.96]);
    fora["banho-amostra-parede-a"] = amostra("base-dia", [0.2, 0.38, 0.36, 0.62]);
    fora["banho-amostra-parede-b"] = amostra("parede-b-dia", [0.2, 0.38, 0.36, 0.62]);
    fora["banho-amostra-janela-a"] = amostra("base-dia", [0.28, 0.28, 0.72, 0.56]);
    fora["banho-amostra-janela-b"] = amostra("janela-b-dia", [0.28, 0.28, 0.72, 0.56]);
    return fora;
  },
  { fontes, PINTURAS, ESCURECER, POLIGONO_DO_CHAO },
);
await nav.close();

const tmp = mkdtempSync(join(tmpdir(), "banho-"));
for (const [nome, b64] of Object.entries(saidas)) {
  writeFileSync(join(tmp, "i.png"), Buffer.from(b64, "base64"));
  const camada = nome.includes("chao-b");
  const amostra = nome.includes("amostra");
  execFileSync("cwebp", [
    "-quiet",
    "-q",
    amostra ? "88" : "86",
    ...(camada ? ["-alpha_q", "100"] : []),
    "-m",
    "6",
    join(tmp, "i.png"),
    "-o",
    join(DESTINO, `${nome}.webp`),
  ]);
  console.log("ok", `quartinho/${nome}.webp`);
}
rmSync(tmp, { recursive: true });
