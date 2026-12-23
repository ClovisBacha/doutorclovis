/**
 * PREPARA AS POSES DO MEXER (23/12/2026): a personagem de feltro, no desenho da
 * Casa, com uma figura para o COMEÇO e outra para o FIM de cada movimento.
 *
 * Corta cada figura da folha do Higgsfield (pelas ilhas opacas, e não pela grade
 * exata: o gerador não respeita as linhas), tira a névoa, e ALINHA o par: desliza
 * a segunda até a cadeira, o tapete ou os pés caírem em cima dos da primeira.
 * Sem isso, a troca de uma para a outra pulava. As duas saem na mesma caixa.
 *
 * Uso, no Mac (o Chrome pelo Playwright, como os outros scripts de arte):
 *   node mobile/scripts/preparar-poses.mjs <pasta das folhas> <receita.json> <pasta em assets>
 *
 * A receita: { "folhas": { "f1": "3x3" }, "poses": [
 *   { "nome": "ombros", "quadros": ["f2:0", "f2:1"], "espelhar": true } ] }
 * (`virarCabeca`: só na segunda figura. `espelhar`: a deitada vira para o lado ESQUERDO, o que os passos pedem.)
 * `cores` tinge os tecidos e `marcas` (por figura) resolve o que o matiz não
 * decide: ver `tingir-poses.js`.
 * Grava `<nome>-1.webp` e `<nome>-2.webp` (ou só `<nome>-1.webp`) e imprime a
 * proporção de cada caixa.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const [pastaDasFolhas, arquivoDaReceita, pasta] = process.argv.slice(2);
if (!pasta) {
  console.error("uso: node preparar-poses.mjs <pasta das folhas> <receita.json> <pasta em assets>");
  process.exit(1);
}
const receita = JSON.parse(readFileSync(arquivoDaReceita));
const destino = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", pasta);
mkdirSync(destino, { recursive: true });

const folhas = Object.entries(receita.folhas).map(([id, grade]) => ({
  id,
  grade: grade.split("x").map(Number),
  url:
    "data:image/png;base64," + readFileSync(join(pastaDasFolhas, `${id}.png`)).toString("base64"),
}));

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  const pag = await nav.newPage();
  await pag.addScriptTag({
    path: join(dirname(fileURLToPath(import.meta.url)), "tingir-poses.js"),
  });
  const saida = await pag.evaluate(
    async ({ folhas, poses, cores }) => {
      const R = 2; // o que fica em volta do opaco, em px
      const MARGEM = 6;
      const celulas = {};
      for (const f of folhas) {
        const img = new Image();
        await new Promise((ok) => {
          img.onload = ok;
          img.src = f.url;
        });
        const [L, A] = [img.width, img.height];
        const c = new OffscreenCanvas(L, A);
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        const im = g.getImageData(0, 0, L, A);
        const dono = new Int16Array(L * A).fill(-1);
        const visto = new Uint8Array(L * A);
        /* A névoa do gerador chega a ~200 de alfa, e numa folha veio um halo
           BRANCO e opaco: o branco neutro que encosta no vazio também sai. */
        const fundo = new Uint8Array(L * A);
        const neutro = (k) => {
          const [r, v, b] = [im.data[k * 4], im.data[k * 4 + 1], im.data[k * 4 + 2]];
          return Math.min(r, v, b) > 222 && Math.max(r, v, b) - Math.min(r, v, b) < 17;
        };
        const fila = [];
        for (let k = 0; k < fundo.length; k++)
          if (im.data[k * 4 + 3] < 236) {
            fundo[k] = 1;
            fila.push(k);
          }
        /* E o que ficou preso entre os braços e as pernas da cadeira. */
        for (let y = 3; y < A - 3; y += 2)
          for (let x = 3; x < L - 3; x += 2) {
            const k = y * L + x;
            if (fundo[k] || !neutro(k)) continue;
            let todo = true;
            for (let d = -3; d <= 3 && todo; d++) todo = neutro(k + d) && neutro(k + d * L);
            if (!todo) continue;
            fundo[k] = 1;
            fila.push(k);
          }
        for (let q = 0; q < fila.length; q++) {
          const p = fila[q];
          const x = p % L;
          for (const v of [x ? p - 1 : -1, x < L - 1 ? p + 1 : -1, p - L, p + L])
            if (v >= 0 && v < fundo.length && !fundo[v] && neutro(v)) {
              fundo[v] = 1;
              fila.push(v);
            }
        }
        const opaco = (k) => !fundo[k];
        const [col, lin] = f.grade;
        for (let k = 0; k < visto.length; k++) {
          if (visto[k] || !opaco(k)) continue;
          const ilha = [k];
          visto[k] = 1;
          let [x0, y0, x1, y1] = [L, A, 0, 0];
          for (let q = 0; q < ilha.length; q++) {
            const p = ilha[q];
            const x = p % L;
            const y = (p - x) / L;
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
            for (const v of [x ? p - 1 : -1, x < L - 1 ? p + 1 : -1, p - L, p + L])
              if (v >= 0 && v < visto.length && !visto[v] && opaco(v)) {
                visto[v] = 1;
                ilha.push(v);
              }
          }
          if (ilha.length < 200) continue; // o pingo solto do gerador
          const n =
            Math.min(lin - 1, Math.floor(((y0 + y1) / 2 / A) * lin)) * col +
            Math.min(col - 1, Math.floor(((x0 + x1) / 2 / L) * col));
          for (const p of ilha) dono[p] = n;
        }
        for (let n = 0; n < col * lin; n++) {
          let [x0, y0, x1, y1] = [L, A, -1, -1];
          for (let k = 0; k < dono.length; k++)
            if (dono[k] === n) {
              const x = k % L;
              const y = (k - x) / L;
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y);
            }
          if (x1 < 0) continue;
          x0 = Math.max(0, x0 - R);
          y0 = Math.max(0, y0 - R);
          x1 = Math.min(L - 1, x1 + R);
          y1 = Math.min(A - 1, y1 + R);
          const [l, a] = [x1 - x0 + 1, y1 - y0 + 1];
          const d = new ImageData(l, a);
          for (let y = 0; y < a; y++)
            for (let x = 0; x < l; x++) {
              let perto = false;
              for (let dy = -R; dy <= R && !perto; dy++)
                for (let dx = -R; dx <= R && !perto; dx++) {
                  const [X, Y] = [x + x0 + dx, y + y0 + dy];
                  if (X >= 0 && X < L && Y >= 0 && Y < A && dono[Y * L + X] === n) perto = true;
                }
              if (!perto) continue;
              const s = ((y + y0) * L + x + x0) * 4;
              if (fundo[s / 4] && neutro(s / 4)) continue;
              const t = (y * l + x) * 4;
              for (let i = 0; i < 4; i++) d.data[t + i] = im.data[s + i];
            }
          celulas[`${f.id}:${n}`] = { d, l, a };
        }
      }

      const espelhada = (c) => {
        const d = new ImageData(c.l, c.a);
        for (let y = 0; y < c.a; y++)
          for (let x = 0; x < c.l; x++)
            for (let i = 0; i < 4; i++)
              d.data[(y * c.l + x) * 4 + i] = c.d.data[(y * c.l + c.l - 1 - x) * 4 + i];
        return { ...c, d };
      };

      /* O gerador fez a torção com a cabeça virada para o lado CONTRÁRIO do
         tronco: a cabeça se espelha em volta do pescoço (a linha mais fina). */
      const cabecaVirada = (c) => {
        let fina = { l: Infinity };
        for (let y = Math.round(c.a * 0.24); y < c.a * 0.33; y++) {
          let [x0, x1] = [c.l, -1];
          for (let x = 0; x < c.l; x++)
            if (c.d.data[(y * c.l + x) * 4 + 3] > 128) {
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
            }
          if (x1 - x0 < fina.l) fina = { l: x1 - x0, y, soma: x0 + x1 };
        }
        const d = new ImageData(new Uint8ClampedArray(c.d.data), c.l, c.a);
        for (let y = 0; y <= fina.y; y++)
          for (let x = 0; x < c.l; x++) {
            const X = fina.soma - x;
            const t = (y * c.l + x) * 4;
            for (let i = 0; i < 4; i++)
              d.data[t + i] = X >= 0 && X < c.l ? c.d.data[(y * c.l + X) * 4 + i] : 0;
          }
        return { ...c, d };
      };

      /* Quanto a segunda destoa da primeira, deslizada (dx, dy): a parte que não
         se mexe manda, porque a diferença de cada ponto tem teto. */
      const destoa = (a, b, dx, dy, passo) => {
        let s = 0;
        for (let y = 0; y < a.a; y += passo)
          for (let x = 0; x < a.l; x += passo) {
            const i = (y * a.l + x) * 4;
            const [X, Y] = [x - dx, y - dy];
            const dentro = X >= 0 && Y >= 0 && X < b.l && Y < b.a;
            const j = dentro ? (Y * b.l + X) * 4 : 0;
            const [pa, pb] = [a.d.data[i + 3] > 128, dentro && b.d.data[j + 3] > 128];
            if (pa !== pb) s += 90;
            else if (pa)
              s += Math.min(
                90,
                Math.abs(a.d.data[i] - b.d.data[j]) +
                  Math.abs(a.d.data[i + 1] - b.d.data[j + 1]) +
                  Math.abs(a.d.data[i + 2] - b.d.data[j + 2]),
              );
          }
        return s;
      };
      const alinhar = (a, b) => {
        /* Começa pelos pés: a base das duas na mesma linha. */
        const base = a.a - b.a;
        let melhor = { s: Infinity, dx: 0, dy: base };
        const procurar = (x0, x1, y0, y1, salto, passo) => {
          for (let dy = y0; dy <= y1; dy += salto)
            for (let dx = x0; dx <= x1; dx += salto) {
              const s = destoa(a, b, dx, dy, passo);
              if (s < melhor.s) melhor = { s, dx, dy };
            }
        };
        const largo = Math.max(60, Math.abs(a.l - b.l) + 40);
        procurar(-largo, largo, base - 24, base + 24, 6, 6);
        melhor.s = Infinity;
        procurar(melhor.dx - 6, melhor.dx + 6, melhor.dy - 6, melhor.dy + 6, 1, 3);
        return melhor;
      };

      const fora = [];
      for (const p of poses) {
        const q = p.quadros.map((k) => {
          if (!celulas[k]) throw new Error(`${p.nome}: não achei ${k}`);
          return p.espelhar ? espelhada(celulas[k]) : celulas[k];
        });
        if (p.virarCabeca) q[1] = cabecaVirada(q[1]);
        const lugar = [{ dx: 0, dy: 0 }];
        if (q[1]) lugar.push(alinhar(q[0], q[1]));
        const x0 = Math.min(...lugar.map((v) => v.dx)) - MARGEM;
        const y0 = Math.min(...lugar.map((v) => v.dy)) - MARGEM;
        const x1 = Math.max(...lugar.map((v, i) => v.dx + q[i].l)) + MARGEM;
        const y1 = Math.max(...lugar.map((v, i) => v.dy + q[i].a)) + MARGEM;
        for (let i = 0; i < q.length; i++) {
          const c = document.createElement("canvas");
          c.width = x1 - x0;
          c.height = y1 - y0;
          const so = new OffscreenCanvas(q[i].l, q[i].a);
          so.getContext("2d").putImageData(q[i].d, 0, 0);
          c.getContext("2d").drawImage(so, lugar[i].dx - x0, lugar[i].dy - y0);
          if (cores) {
            const g = c.getContext("2d");
            const im = g.getImageData(0, 0, c.width, c.height);
            g.putImageData(tingirPose(im, cores, p.marcas?.[i]), 0, 0); // eslint-disable-line no-undef
          }
          fora.push({
            nome: `${p.nome}-${i + 1}`,
            l: c.width,
            a: c.height,
            url: c.toDataURL("image/webp", 0.88),
          });
        }
      }
      return fora;
    },
    { folhas, poses: receita.poses, cores: receita.cores },
  );
  let total = 0;
  for (const s of saida) {
    const arq = join(destino, `${s.nome}.webp`);
    writeFileSync(arq, Buffer.from(s.url.split(",")[1], "base64"));
    total += statSync(arq).size;
    if (s.nome.endsWith("-1")) console.log(s.nome.slice(0, -2), s.l, s.a, (s.l / s.a).toFixed(4));
  }
  console.log(saida.length, "figuras,", Math.round(total / 1024), "KB");
} finally {
  await nav.close();
}
