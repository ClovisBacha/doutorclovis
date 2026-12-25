/**
 * PREPARA OS ITENS RAROS DA CASA (22/12/2026): as artes do Higgsfield viram os
 * itens e as CAMADAS que se mexem (a roda que gira, a gôndola, o peixe, o trem,
 * a pipoca que pula). Um item raro faz alguma coisa quando ela o toca, e para
 * isso cada parte que anda é uma imagem à parte.
 *
 * Entrada: a pasta com as artes brutas (`cabana.png` e `cabana-a.png`, a mesma
 * arte ACESA, editada da primeira). O gerador devolve a acesa menor e às vezes
 * alguns pixels fora do lugar: ela é encaixada pela caixa do desenho.
 *
 * Saída em `assets/quartinho/`: `<id>.webp` e `<id>-aceso.webp` (a bandeja, a
 * folha de compra e, quando nada anda por baixo, o cômodo), e em
 * `assets/quartinho/raros/` as camadas. Imprime a geometria (`RAROS_NA_CENA`,
 * em `lib/quartinho/raros.ts`): se a arte mudar, os números mudam junto.
 *
 *   node mobile/scripts/preparar-raros.mjs <pasta-das-artes> [<pasta-de-prova>] [--so=roda,lua]
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const [bruto, prova] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
/* `--so=roda,lua`: refaz só esses (a arte dos outros não precisa estar lá). */
const SO = process.argv
  .find((a) => a.startsWith("--so="))
  ?.slice(5)
  .split(",");
const faz = (n) => !SO || SO.includes(n);
if (!bruto) {
  console.error(
    "uso: node preparar-raros.mjs <pasta-das-artes> [<pasta-de-prova>] [--so=roda,lua]",
  );
  process.exit(1);
}
const DESTINO = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "quartinho");
const url = (n) =>
  "data:image/png;base64," + readFileSync(join(bruto, `${n}.png`)).toString("base64");
const tmp = mkdtempSync(join(tmpdir(), "raros-"));

function gravar(nome, png, q = 90) {
  const arq = join(tmp, `${nome.replace("/", "_")}.png`);
  writeFileSync(arq, Buffer.from(png, "base64"));
  if (prova)
    writeFileSync(join(prova, `${nome.replace("/", "_")}.png`), Buffer.from(png, "base64"));
  execFileSync("cwebp", [
    ...["-quiet", "-q", String(q), "-alpha_q", "100", "-m", "6"],
    ...[arq, "-o", join(DESTINO, `${nome}.webp`)],
  ]);
}

const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const pag = await nav.newPage();
await pag.evaluate(() => {
  const F = {};
  F.carregar = (s) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = s;
    });
  F.tela = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.round(w);
    c.height = Math.round(h);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high";
    return [c, g];
  };
  /* Tira a névoa do gerador: o que tem alfa < 128 sem nada opaco a 4 px dali. */
  F.semNevoa = (i) => {
    const [c, g] = F.tela(i.width, i.height);
    g.drawImage(i, 0, 0);
    const [L, A, R] = [c.width, c.height, 4];
    const im = g.getImageData(0, 0, L, A);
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
  F.caixa = (c, [X0, Y0, X1, Y1] = [0, 0, c.width, c.height], t = 128) => {
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0];
    for (let y = Math.round(Y0); y < Y1; y++)
      for (let x = Math.round(X0); x < X1; x++)
        if (d[(y * c.width + x) * 4 + 3] > t) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  };
  /* O pedaço `q` da arte, no tamanho pedido (lado maior). */
  F.pedaco = (c, q, lado) => {
    const k = Math.min(1, lado / Math.max(q[2], q[3]));
    const [o, g] = F.tela(q[2] * k, q[3] * k);
    g.drawImage(c, ...q, 0, 0, o.width, o.height);
    return o;
  };
  F.reduzir = (c, lado) => F.pedaco(c, [0, 0, c.width, c.height], lado);
  F.png = (c) => c.toDataURL("image/png").split(",")[1];
  /* Só o que está dentro do caminho, com a borda macia (`px`). */
  F.recortar = (c, desenhar, px = 1) => {
    const [m, gm] = F.tela(c.width, c.height);
    gm.filter = `blur(${px}px)`;
    gm.fillStyle = "#000";
    gm.beginPath();
    desenhar(gm);
    gm.fill();
    const [o, g] = F.tela(c.width, c.height);
    g.drawImage(c, 0, 0);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(m, 0, 0);
    return o;
  };
  window.F = F;
});

/** A apagada e a acesa de um item, na mesma caixa. */
async function par(nome, id, lado = 1024) {
  const r = await pag.evaluate(
    async ([a, b, lado]) => {
      const saida = [];
      let q0 = null;
      for (const s of [a, b]) {
        const c = F.semNevoa(await F.carregar(s));
        const q = F.caixa(c);
        q0 ??= q;
        const k = Math.min(1, lado / Math.max(q0[2], q0[3]));
        const [o, g] = F.tela(q0[2] * k, q0[3] * k);
        g.drawImage(c, ...q, 0, 0, o.width, o.height);
        saida.push(o);
      }
      window.P = window.P ?? {};
      return { pngs: saida.map(F.png), prop: `${saida[0].height} / ${saida[0].width}` };
    },
    [url(nome), url(`${nome}-a`), lado],
  );
  if (id) {
    gravar(id, r.pngs[0]);
    gravar(`${id}-aceso`, r.pngs[1]);
    console.log(id, "proporcao:", r.prop);
  }
  return r;
}
const deTela = (b) => "data:image/png;base64," + b;

/* ── Os que são a arte inteira, com a luz por cima ── */
if (faz("cabana")) await par("cabana", "cabaninha");
if (faz("casa")) await par("casa", "casa-de-bonecas");
if (faz("banheira")) await par("banheira", "banheira-concha");
if (faz("dossel")) await par("dossel", "dossel-de-estrelas");
if (faz("pipoca")) await par("pipoca", "carrinho-de-pipoca");

/* ── A vitrola: o rótulo do disco gira (os sulcos são iguais em toda volta) ── */
const ROTULO = [0.4955, 0.6105, 0.1125]; /* o meio (x, y) e o raio, este da largura */
if (faz("vitrola")) {
  const v = await par("vitrola", "vitrola");
  const [a, b] = await pag.evaluate(
    async ([fs, [x, y, r]]) => {
      const o = [];
      for (const f of fs) {
        const i = await F.carregar(f);
        const [cx, cy, R] = [x * i.width, y * i.height, r * i.width];
        const L = Math.ceil(R + 1) * 2;
        const [c, g] = F.tela(L, L);
        g.drawImage(i, L / 2 - cx, L / 2 - cy);
        o.push(F.png(F.recortar(c, (m) => m.arc(L / 2, L / 2, R - 0.6, 0, 7), 0.7)));
      }
      return o;
    },
    [v.pngs.map(deTela), ROTULO],
  );
  gravar("raros/rotulo", a);
  gravar("raros/rotulo-aceso", b);
}

/* ── O balanço da lua: o suporte fica, o resto balança ── */
if (faz("lua")) {
  const v = await par("lua", "balanco-da-lua");
  const r = await pag.evaluate(async (fs) => {
    const o = [];
    for (const f of fs) {
      const i = await F.carregar(f);
      const [c, g] = F.tela(i.width, i.height);
      g.drawImage(i, 0, 0);
      const [W, H] = [i.width, i.height];
      /* O suporte de madeira com a bolinha: tudo o que está acima da corda. */
      const suporte = (m) => {
        m.rect(0, -9, W, 0.0815 * H + 9);
        m.moveTo(0.54 * W, 0.0755 * H);
        m.arc(0.4975 * W, 0.0755 * H, 0.0415 * W, 0, 7);
      };
      const so = F.recortar(c, suporte, 0.6);
      const [resto, gr] = F.tela(W, H);
      gr.drawImage(c, 0, 0);
      gr.globalCompositeOperation = "destination-out";
      gr.drawImage(so, 0, 0);
      gr.clearRect(0, 0, W, 0.0805 * H);
      /* O fio do contorno do suporte que sobra entre as duas cordas. */
      gr.clearRect(0.425 * W, 0, 0.15 * W, 0.1 * H);
      gr.clearRect(0, 0, 0.383 * W, 0.09 * H);
      gr.clearRect(0.617 * W, 0, 0.4 * W, 0.09 * H);
      o.push(F.png(so), F.png(resto));
    }
    return o;
  }, v.pngs.map(deTela));
  gravar("raros/lua-suporte", r[0]);
  gravar("raros/lua-balanco", r[1]);
  gravar("raros/lua-balanco-aceso", r[3]);
}

/* ── A folha de figurinhas: os peixes, a pipoca, a gôndola, a nota e a fumaça ── */
const figuras = await pag.evaluate(async (f) => {
  const c = F.semNevoa(await F.carregar(f));
  const nomes = [
    ["peixe-1", "peixe-2", "peixe-3"],
    ["milho-1", "milho-2", "milho-3"],
    ["gondola", "nota", "fumaca"],
  ];
  const o = {};
  for (const [l, linha] of nomes.entries())
    for (const [k, n] of linha.entries()) {
      const u = c.width / 3;
      const q = F.caixa(c, [k * u, l * u, (k + 1) * u, (l + 1) * u]);
      const p = F.pedaco(c, q, n === "gondola" ? 300 : 190);
      o[n] = { png: F.png(p), w: p.width, h: p.height };
    }
  return o;
}, url("folha"));
for (const [n, p] of Object.entries(figuras)) {
  gravar(`raros/${n}`, p.png);
  console.log("figura", n, `${p.h} / ${p.w}`);
}

/* ── O aquário: a água sem os peixes, e a vitrine com eles ── */
const PEIXES = [
  /* o meio (x, y) e a largura, em frações da arte; `-1` olha para a esquerda */
  ["peixe-1", 0.33, 0.25, 0.17, 1],
  ["peixe-2", 0.62, 0.32, 0.14, -1],
  ["peixe-3", 0.44, 0.43, 0.12, 1],
];
if (faz("aquario")) {
  const v = await par("aquario", null);
  gravar("raros/aquario", v.pngs[0]);
  gravar("raros/aquario-aceso", v.pngs[1]);
  const r = await pag.evaluate(
    async ([fs, figs, peixes]) => {
      const o = [];
      for (const f of fs) {
        const i = await F.carregar(f);
        const [c, g] = F.tela(i.width, i.height);
        g.drawImage(i, 0, 0);
        for (const [n, x, y, l, s] of peixes) {
          const p = await F.carregar(figs[n]);
          const w = l * c.width;
          const h = (w * p.height) / p.width;
          g.save();
          g.translate(x * c.width, y * c.height);
          g.scale(s, 1);
          g.drawImage(p, -w / 2, -h / 2, w, h);
          g.restore();
        }
        o.push(F.png(F.reduzir(c, 720)));
      }
      return o;
    },
    [
      v.pngs.map(deTela),
      Object.fromEntries(Object.entries(figuras).map(([n, p]) => [n, deTela(p.png)])),
      PEIXES,
    ],
  );
  gravar("aquario", r[0]);
  gravar("aquario-aceso", r[1]);
  console.log("aquario proporcao:", v.prop);
}

/* ── A vila do trenzinho: a vila, os morros da frente e o trem ── */
const MORROS = [
  [
    [0.4, 80],
    [0.4, 66],
    [1, 60.5],
    [2.4, 55.6],
    [4.4, 52.5],
    [6.8, 51.2],
    [9.6, 50.6],
    [12.2, 50.9],
    [14.6, 52.2],
    [17, 55],
    [19, 58.6],
    [20.6, 62.4],
    [22, 66.6],
    [23.4, 71],
    [24, 80],
  ],
  [
    [75, 80],
    [75.6, 71],
    [77, 67.2],
    [78.4, 63.2],
    [80, 59.4],
    [82, 55.8],
    [84.4, 52.9],
    [87, 50.9],
    [89.8, 50.1],
    [92.6, 50.9],
    [95.2, 53.2],
    [97.4, 57],
    [98.8, 62],
    [99.6, 70],
    [99.6, 80],
  ],
];
const TREM = { baixo: 0.667, largura: 0.31, meio: 0.5 };
if (faz("vila")) {
  const v = await par("diorama", null);
  gravar("raros/vila", v.pngs[0]);
  gravar("raros/vila-acesa", v.pngs[1]);
  const r = await pag.evaluate(
    async ([fs, trem, MORROS, TREM]) => {
      const t0 = F.semNevoa(await F.carregar(trem));
      const t = F.pedaco(t0, F.caixa(t0), 640);
      const o = { trem: F.png(t), propDoTrem: `${t.height} / ${t.width}`, morros: [], vitrine: [] };
      for (const f of fs) {
        const i = await F.carregar(f);
        const [c, g] = F.tela(i.width, i.height);
        g.drawImage(i, 0, 0);
        const [W, H] = [c.width, c.height];
        const m = F.recortar(
          c,
          (gm) => {
            for (const p of MORROS)
              p.forEach(([x, y], k) => gm[k ? "lineTo" : "moveTo"]((x / 100) * W, (y / 100) * H));
          },
          0.8,
        );
        o.morros.push(F.png(m));
        const w = TREM.largura * W;
        const h = (w * t.height) / t.width;
        g.drawImage(t, TREM.meio * W - w / 2, TREM.baixo * H - h, w, h);
        g.drawImage(m, 0, 0);
        o.vitrine.push(F.png(F.reduzir(c, 800)));
      }
      return o;
    },
    [v.pngs.map(deTela), url("trem"), MORROS, TREM],
  );
  gravar("raros/trem", r.trem);
  gravar("raros/morros", r.morros[0]);
  gravar("raros/morros-acesos", r.morros[1]);
  gravar("trenzinho", r.vitrine[0]);
  gravar("trenzinho-aceso", r.vitrine[1]);
  console.log("trenzinho proporcao:", v.prop, "| trem", r.propDoTrem);
}

/* ── A roda-gigante: o pé, a roda e as gôndolas ── */
if (faz("roda")) {
  const r = await pag.evaluate(
    async ([roda, rodaAcesa, pe, gondola]) => {
      const R0 = F.semNevoa(await F.carregar(roda));
      const R1 = F.semNevoa(await F.carregar(rodaAcesa));
      const P = F.semNevoa(await F.carregar(pe));
      const G = await F.carregar(gondola);
      /* O meio e o raio do aro, medidos: a borda de fora entre os ganchos. */
      const medir = (c) => {
        const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
        const U = c.width;
        const borda = (cx, cy, a) => {
          for (let r = U * 0.49; r > U * 0.3; r -= 0.5) {
            const x = Math.round(cx + r * Math.cos(a));
            const y = Math.round(cy + r * Math.sin(a));
            if (d[(y * U + x) * 4 + 3] > 128) return [x, y];
          }
          return null;
        };
        let [cx, cy, r] = [U / 2, U / 2, 0];
        for (let vez = 0; vez < 12; vez++) {
          const ps = [];
          for (let k = 0; k < 64; k++) {
            const a = (k / 64) * 2 * Math.PI;
            const q = ((a * 180) / Math.PI) % 45;
            if (q < 9 || q > 36) continue;
            const p = borda(cx, cy, a);
            if (p) ps.push(p);
          }
          r = ps.reduce((t, [x, y]) => t + Math.hypot(x - cx, y - cy), 0) / ps.length;
          cx +=
            (ps.reduce((t, [x, y]) => t + (x - cx) * (1 - r / Math.hypot(x - cx, y - cy)), 0) /
              ps.length) *
            1.6;
          cy +=
            (ps.reduce((t, [x, y]) => t + (y - cy) * (1 - r / Math.hypot(x - cx, y - cy)), 0) /
              ps.length) *
            1.6;
        }
        return { cx, cy, r };
      };
      const m0 = medir(R0);
      const m1 = medir(R1);
      /* O pé, em unidades de 700: o eixo em (350, 68), a plataforma em 575. */
      const UN = 700;
      const cp = F.caixa(P);
      const u = P.width / UN;
      const eixo = [0.5 * P.width, (68 / UN) * P.width];
      const RAIO = 352 * u; /* do meio à bolinha onde a gôndola pende */
      const GW = 128 * u;
      const GH = (GW * G.height) / G.width;
      const folga = 6 * u;
      const esq = eixo[0] - RAIO - GW / 2 - folga / 2;
      const larg = 2 * RAIO + GW + folga;
      const topo = eixo[1] - RAIO - 13 * u;
      const alt = cp[1] + cp[3] - topo;
      const K = 1024 / Math.max(larg, alt);
      const [W, H] = [Math.round(larg * K), Math.round(alt * K)];
      const cx = (eixo[0] - esq) * K;
      const cy = (eixo[1] - topo) * K;
      const raio = RAIO * K;
      const lado = Math.ceil((raio + 14 * u * K) * 2);
      const disco = (c, m) => {
        /* O raio medido é o da borda de fora do aro; a bolinha fica nela. */
        const k = raio / m.r;
        const [o, g] = F.tela(lado, lado);
        g.translate(lado / 2, lado / 2);
        g.scale(k, k);
        g.drawImage(c, -m.cx, -m.cy);
        /* Sem os ganchos: a gôndola tem o dela. */
        return F.recortar(o, (q) => q.arc(lado / 2, lado / 2, raio + 7.5 * u * K, 0, 7), 0.8);
      };
      const d0 = disco(R0, m0);
      const d1 = disco(R1, m1);
      const [pc, pg] = F.tela(W, H);
      pg.drawImage(P, -esq * K, -topo * K, P.width * K, P.height * K);
      const gw = GW * K;
      const gh = GH * K;
      const inteira = (d) => {
        const [c, g] = F.tela(W, H);
        g.drawImage(d, cx - lado / 2, cy - lado / 2);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * 2 * Math.PI;
          g.drawImage(
            G,
            cx + raio * Math.sin(a) - gw / 2,
            cy - raio * Math.cos(a) - gh * 0.045,
            gw,
            gh,
          );
        }
        g.drawImage(pc, 0, 0);
        return c;
      };
      return {
        medidas: [m0, m1],
        disco: F.png(d0),
        discoAceso: F.png(d1),
        pe: F.png(pc),
        vitrine: [d0, d1].map((d) => F.png(F.reduzir(inteira(d), 820))),
        geo: {
          prop: `${H} / ${W}`,
          eixo: [cx / W, cy / H],
          raio: raio / W,
          lado: lado / W,
          gondola: gw / W,
        },
      };
    },
    [url("roda"), url("roda-a"), url("pe"), deTela(figuras.gondola.png)],
  );
  gravar("raros/roda", r.disco);
  gravar("raros/roda-acesa", r.discoAceso);
  gravar("raros/pe-da-roda", r.pe);
  gravar("roda-gigante", r.vitrine[0]);
  gravar("roda-gigante-aceso", r.vitrine[1]);
  console.log("roda-gigante", JSON.stringify(r.geo), JSON.stringify(r.medidas));
}

/* ── A floresta encantada: as duas pinturas do quarto e a amostra da bandeja ── */
if (faz("floresta")) {
  const r = await pag.evaluate(
    async (fs) => {
      const o = { pinturas: [], amostras: [] };
      for (const f of fs) {
        const i = await F.carregar(f);
        const [c, g] = F.tela(1536, 2752);
        g.drawImage(i, 0, 0, 1536, 2752);
        o.pinturas.push(F.png(c));
        /* A parede do fundo, numa moldura redonda, como uma amostra de papel. */
        const [x0, y0, w, h] = [0.25 * 1536, 0.273 * 2752, 0.548 * 1536, 0.26 * 2752];
        const [a, ga] = F.tela(w, h);
        ga.beginPath();
        ga.roundRect(0, 0, w, h, 70);
        ga.clip();
        ga.drawImage(c, x0, y0, w, h, 0, 0, w, h);
        ga.lineWidth = 26;
        ga.strokeStyle = "#f3d9a4";
        ga.beginPath();
        ga.roundRect(0, 0, w, h, 70);
        ga.stroke();
        o.amostras.push(F.png(F.reduzir(a, 640)));
        o.prop = `${Math.round((h * 640) / w)} / 640`;
      }
      return o;
    },
    [url("floresta-dia"), url("floresta-noite")],
  );
  gravar("quarto-floresta-dia", r.pinturas[0], 86);
  gravar("quarto-floresta-noite", r.pinturas[1], 86);
  gravar("floresta-encantada", r.amostras[0]);
  gravar("floresta-encantada-aceso", r.amostras[1]);
  console.log("floresta-encantada proporcao:", r.prop);
}

rmSync(tmp, { recursive: true, force: true });
/* O Chrome às vezes não responde ao fechar: espera um pouco e sai. */
await Promise.race([nav.close(), new Promise((r) => setTimeout(r, 3000))]);
process.exit(0);
