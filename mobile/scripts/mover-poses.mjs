/**
 * O MOVIMENTO DAS POSES DO MEXER, PELAS JUNTAS (23/12/2026, o dono: "tente
 * realizar os movimentos do personagem cada vez mais fiéis ao movimento do corpo
 * humano").
 *
 * As duas figuras de cada movimento (o começo e o fim) vêm do gerador; o que se
 * vê no meio é feito aqui: cada junta (ombro, cotovelo, quadril, joelho,
 * tornozelo) anda pelo caminho dela, e a figura acompanha. É aqui também que a
 * posição se CORRIGE quando o gerador desenhou algo que o corpo não faz: `ca` e
 * `cb` dizem onde as juntas deviam estar.
 *
 * Uso, no Mac:
 *   node mobile/scripts/mover-poses.mjs <pasta das cruas> <pasta de saída> [nome,nome]
 *
 * As CRUAS são o que `preparar-poses.mjs` grava (guardadas em `mobile/arte/poses`),
 * e a saída é `mobile/assets/poses`.
 * Grava `<nome>-1.webp` e `<nome>-2.webp` (o começo e o fim, já corrigidos),
 * `<nome>-r.webp` (o fim com o peito cheio, para quem fica respirando na posição)
 * e `mov/<nome>.webp` (os quadros do meio, lado a lado, ou um embaixo do outro
 * nas deitadas, com 2 px vazios em volta de cada um), e imprime as medidas para `artes-das-poses.ts`.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { MOVIMENTOS, PAREDE } from "./juntas-das-poses.mjs";

const [cruas, saida, so] = process.argv.slice(2);
if (!saida) {
  console.error("uso: node mover-poses.mjs <pasta das cruas> <pasta de saída> [nome,nome]");
  process.exit(1);
}
const aqui = dirname(fileURLToPath(import.meta.url));
const url = (n) =>
  "data:image/webp;base64," + readFileSync(join(cruas, `${n}.webp`)).toString("base64");
for (const p of ["mov", "pos/mov"]) mkdirSync(resolve(saida, p), { recursive: true });

const fila = MOVIMENTOS.filter((m) => !so || so.split(",").includes(m.nome)).flatMap((m) =>
  (m.corpos ?? ["", "pos/"]).map((pasta) => ({ m, pasta })),
);
const nav = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
let total = 0;
const linhas = [];
async function trabalhar() {
  const pag = await nav.newPage();
  await pag.addScriptTag({ path: join(aqui, "articular-pose.js") });
  for (let vez = fila.shift(); vez; vez = fila.shift()) {
    const { m, pasta } = vez;
    const pos = pasta ? (m.pos ?? {}) : {};
    const a = { ...m.a, ...pos.a };
    const b = { ...a, ...m.b, ...pos.b };
    /* De onde sai a figura: das duas, ou de uma só (`fonte`). */
    const unica = m.fonte;
    const base = unica === "b" ? b : a;
    const ca = { ...base, ...m.ca, ...pos.ca };
    const cb = { ...(unica ? base : b), ...m.cb, ...pos.cb };
    const quantos = m.quadros;
    const alvos = m.ciclo
      ? Array.from({ length: quantos }, (_, i) => ({ ...base, ...m.ciclo(i / quantos, base) }))
      : null;
    const segunda = existsSync(join(cruas, `${pasta}${m.nome}-2.webp`));
    const r = await pag.evaluate(
      async (o) => {
        const ler = async (u) => {
          const img = new Image();
          await new Promise((ok) => ((img.onload = ok), (img.src = u)));
          const c = new OffscreenCanvas(img.width, img.height);
          const g = c.getContext("2d");
          g.drawImage(img, 0, 0);
          return g.getImageData(0, 0, img.width, img.height);
        };
        const { a, b, ca, cb, m, quantos, alvos } = o;
        const folga = m.folga ?? [0, 0, 0, 0]; // alto, direita, baixo, esquerda
        const crua = [o.um && (await ler(o.um)), o.dois && (await ler(o.dois))];
        const { width: l0, height: a0 } = crua[0] ?? crua[1];
        const [L, A] = [l0 + folga[1] + folga[3], a0 + folga[0] + folga[2]];
        /* O furo que o recorte abriu: o outro lado da peça, espelhado. */
        for (const f of m.remendos ?? []) {
          const im = crua[f.figura - 1];
          if (!im) continue;
          const [x0, y0, x1, y1] = f.em;
          for (let y = y0; y <= y1; y++)
            for (let x = x0; x <= x1; x++) {
              const t = (y * im.width + x) * 4;
              const s = (y * im.width + (f.eixo * 2 - x)) * 4;
              if (im.data[t + 3] < 235 && im.data[s + 3] > 235)
                for (let i = 0; i < 4; i++) im.data[t + i] = im.data[s + i];
            }
        }
        /* A parede fica parada e inteira atrás dela: o bege que encosta no corpo
           sai da figura, e a parede limpa entra por baixo. */
        if (m.parede)
          for (const im of crua) {
            if (!im) continue;
            for (let y = 0; y < im.height; y++)
              for (let x = 0; x < m.parede.corte; x++) {
                const k = (y * im.width + x) * 4;
                const [r, g, z] = [im.data[k], im.data[k + 1], im.data[k + 2]];
                const alto = Math.max(r, g, z);
                const sat = alto ? (alto - Math.min(r, g, z)) / alto : 0;
                if (
                  x < m.parede.livre ||
                  (y > (m.parede.alto ?? 0) && sat < 0.45 && alto > 100 && r >= g && g >= z)
                )
                  im.data[k + 3] = 0;
              }
          }
        const limpar = (f) => {
          const im = crua[f.figura - 1];
          if (!im) return;
          for (let y = 0; y < im.height; y++)
            for (let x = 0; x < im.width; x++) {
              const k = (y * im.width + x) * 4;
              // eslint-disable-next-line no-undef
              if (
                im.data[k + 3] &&
                dentroDo(f.poli, x, y) &&
                !(f.menos ?? []).includes(tomDe(im.data[k], im.data[k + 1], im.data[k + 2]))
              )
                im.data[k + 3] = 0;
            }
        };
        (m.limpa ?? []).forEach(limpar);
        if (m.parede) crua.forEach((im) => im && maiorIlha(im)); // eslint-disable-line no-undef
        let fundo = null;
        if (m.parede) {
          const c = new OffscreenCanvas(L, A);
          const g = c.getContext("2d");
          const img = await ler(o.parede.url);
          const so = new OffscreenCanvas(img.width, img.height);
          so.getContext("2d").putImageData(img, 0, 0);
          const [x0, y0, x1, y1] = o.parede.em;
          const [X0, Y0, X1, Y1] = m.parede.em;
          /* Só a metade de baixo está livre da mão dela: a de cima é o espelho. */
          const [meio, h] = [(Y0 + Y1) / 2, (y1 - y0) / 2];
          g.drawImage(so, x0, y0 + h, x1 - x0, h, X0, meio, X1 - X0, Y1 - meio);
          g.save();
          g.translate(0, 2 * meio);
          g.scale(1, -1);
          g.drawImage(so, x0, y0 + h, x1 - x0, h, X0, meio, X1 - X0, Y1 - meio);
          g.restore();
          const p = preparar(g.getImageData(0, 0, L, A)); // eslint-disable-line no-undef
          fundo = p.p;
        }
        /* Cada camada é uma figura à parte: a blusa inteira, o braço inteiro. */
        const figs = m.camadas ? null : crua.map((im) => im && preparar(im)); // eslint-disable-line no-undef
        const partes = m.camadas?.map((c) => ({ ...c, fig: [null, null] }));
        if (partes)
          crua.forEach((im, i) => {
            if (!im) return;
            const lado = i ? "b" : "a";
            const minhas = partes.filter((c) => c[lado]);
            repartir(
              im,
              minhas.map((c) => c[lado]),
            ).forEach((d, n) => {
              // eslint-disable-line no-undef
              minhas[n].fig[i] = preparar(d); // eslint-disable-line no-undef
            });
          });
        const linhas = (J, desl) => [
          ...m.ossos.map(([p, q, r]) => [
            J[p][0] + desl[0],
            J[p][1] + desl[1],
            J[q][0] + desl[0],
            J[q][1] + desl[1],
            r ?? 0,
          ]),
        ];
        const parados = (lista, desl) =>
          (lista ?? []).map(([x, y, X, Y, r]) => [
            x + desl[0],
            y + desl[1],
            X + desl[0],
            Y + desl[1],
            r ?? 0,
          ]);
        const d = [folga[3], folga[0]];
        const peso = (t, propria) => {
          const [i, f] = propria ?? m.passagem ?? [0.36, 0.64];
          const w = Math.min(1, Math.max(0, (t - i) / (f - i)));
          return w * w * (3 - 2 * w);
        };
        const pintarCamadas = (J, t, sopros) => {
          let fora = fundo ?? new Float32Array(L * A * 4);
          for (const c of partes) {
            const osso = (Q, desl, lista) =>
              lista.map(([p, q, r]) => [
                Q[p][0] + desl[0],
                Q[p][1] + desl[1],
                Q[q][0] + desl[0],
                Q[q][1] + desl[1],
                r ?? 0,
              ]);
            const k = peso(t, c.passagem);
            const lados = [0, 1].map((i) => {
              if (!c.fig[i] || c.vazia) return null;
              if (c.so ? c.so !== (i ? "b" : "a") : c.fig[1 - i] && k === (i ? 0 : 1)) return null;
              const ossos = (i ? (c.ossosB ?? c.ossos) : c.ossos) ?? [];
              const alvo = [...osso(J, d, ossos), ...parados(c.fixos, d)];
              const orig = [
                ...osso(i ? b : a, [0, 0], ossos),
                ...parados(i ? (c.fixosB ?? c.fixos) : c.fixos, [0, 0]),
              ];
              /* A perna que desce: tudo antes de `de`, nada depois de `ate`. */
              const q = c.desce;
              const depois =
                q &&
                ((x, y) => {
                  const k = Math.min(1, Math.max(0, (q.ate - x) / (q.ate - q.de)));
                  return [
                    x,
                    y -
                      q.quanto * k * k * (3 - 2 * k) * Math.min(1, Math.max(0, (q.chao - y) / 90)),
                  ];
                });
              return deformar(c.fig[i], orig, alvo, c.quieta ? [] : sopros, L, A, depois); // eslint-disable-line no-undef
            });
            let p =
              lados[0] && lados[1]
                ? lados[0].map((v, n) => v * (1 - k) + lados[1][n] * k)
                : (lados[0] ?? lados[1]);
            /* A que só existe de um lado (o braço que passa para trás das costas). */
            if (!p || (o.so && !o.so.split(",").includes(c.nome))) continue;
            if (c.some) p = p.map((v) => v * (c.fig[0] ? 1 - k : k));
            fora = sobre(p, fora); // eslint-disable-line no-undef
          }
          return fora;
        };
        const pintar = (J, t, sopros) => {
          if (partes) return pintarCamadas(J, t, sopros);
          const alvo = [...linhas(J, d), ...parados(m.fixos, d)];
          const lados = figs.map((f, i) => {
            if (!f) return null;
            const orig = [
              ...linhas(i ? b : a, [0, 0]),
              ...parados(i ? (m.fixosB ?? m.fixos) : m.fixos, [0, 0]),
            ];
            return () => deformar(f, orig, alvo, sopros, L, A); // eslint-disable-line no-undef
          });
          let fig;
          if (lados[0] && lados[1]) {
            const k = peso(t);
            if (k === 0) fig = lados[0]();
            else if (k === 1) fig = lados[1]();
            else {
              const [p, q] = [lados[0](), lados[1]()];
              fig = p.map((v, n) => v * (1 - k) + q[n] * k);
            }
          } else fig = (lados[0] ?? lados[1])();
          return fundo ? sobre(fig, fundo) : fig; // eslint-disable-line no-undef
        };
        const sopros = (t) =>
          (m.sopros ?? []).map((s) => ({
            em: [s.em[0] + d[0], s.em[1] + d[1]],
            raio: s.raio,
            x: s.de[0] + (s.ate[0] - s.de[0]) * t,
            y: s.de[1] + (s.ate[1] - s.de[1]) * t,
          }));
        const emT = (t) =>
          alvos
            ? alvos[Math.round(t * quantos) % quantos]
            : juntasEm(t, ca, cb, m.pais ?? {}, m.passo, m.dobra, o.cru); // eslint-disable-line no-undef
        const giro = (t) => (m.ciclo ? 0.5 - 0.5 * Math.cos(2 * Math.PI * t) : t);
        const tela = (p, w, h) => {
          const c = document.createElement("canvas");
          [c.width, c.height] = [w, h];
          c.getContext("2d").putImageData(imagemDe(p, w, h), 0, 0); // eslint-disable-line no-undef
          return c;
        };
        const meio = m.ciclo ? 0.5 : 1;
        const fora = {
          l: L,
          a: A,
          um: tela(pintar(emT(0), 0, sopros(giro(0))), L, A).toDataURL("image/webp", 0.88),
          dois: tela(pintar(emT(meio), 1, sopros(giro(meio))), L, A).toDataURL("image/webp", 0.88),
        };
        if (m.peito) {
          const s = {
            em: [m.peito.em[0] + d[0], m.peito.em[1] + d[1]],
            raio: m.peito.raio,
            x: m.peito.x ?? 0.035,
            y: m.peito.y ?? 0.02,
          };
          fora.cheio = tela(pintar(emT(meio), 1, [...sopros(giro(meio)), s]), L, A).toDataURL(
            "image/webp",
            0.88,
          );
        }
        const meios = [];
        for (let i = 1; i < quantos - (m.ciclo ? 0 : 1); i++)
          meios.push(i / (m.ciclo ? quantos : quantos - 1));
        if (meios.length) {
          const deitada = L > A;
          const c = document.createElement("canvas");
          /* 2 px vazios em volta de cada um: a borda do vizinho não vaza na tela. */
          const [cl, ca] = [L + 4, A + 4];
          [c.width, c.height] = deitada ? [cl, ca * meios.length] : [cl * meios.length, ca];
          const g = c.getContext("2d");
          meios.forEach((t, i) =>
            g.drawImage(
              tela(pintar(emT(t), t, sopros(giro(t))), L, A),
              2 + (deitada ? 0 : cl * i),
              2 + (deitada ? ca * i : 0),
            ),
          );
          fora.faixa = c.toDataURL("image/webp", 0.7);
          fora.meios = meios.length;
        }
        return fora;
      },
      {
        a,
        b,
        ca,
        cb,
        quantos,
        alvos,
        cru: base,
        m: {
          ...m,
          ciclo: !!m.ciclo,
          ossos: pos.ossos ?? m.ossos,
          fixos: pos.fixos ?? m.fixos,
          fixosB: pos.fixosB ?? m.fixosB,
          sopros: pos.sopros ?? m.sopros,
          peito: pos.peito ?? m.peito,
          parede: m.parede && { ...m.parede, ...pos.parede },
          camadas: m.camadas?.map((c) => (pasta && c.pos ? { ...c, ...c.pos } : c)),
          limpa: pos.limpa ?? m.limpa,
        },
        um: unica === "b" ? null : url(`${pasta}${m.nome}-1`),
        dois: unica === "a" || !segunda ? null : url(`${pasta}${m.nome}-2`),
        parede: { url: url(PAREDE.nome), em: PAREDE.em },
        so: process.env.CAMADA, // para conferir uma camada sozinha
      },
    );
    const gravar = (n, u) => {
      const arq = resolve(saida, `${pasta}${n}.webp`);
      writeFileSync(arq, Buffer.from(u.split(",")[1], "base64"));
      total += statSync(arq).size;
      return Math.round(statSync(arq).size / 1024);
    };
    const kb = [gravar(`${m.nome}-1`, r.um), gravar(`${m.nome}-2`, r.dois)];
    if (r.cheio) kb.push(gravar(`${m.nome}-r`, r.cheio));
    if (r.faixa) kb.push(gravar(`mov/${m.nome}`, r.faixa));
    linhas.push(
      `${pasta}${m.nome} ${r.l} ${r.a} meios=${r.meios ?? 0}${m.ciclo ? " ciclo" : ""}${r.cheio ? " peito" : ""} KB=${kb.join("+")}`,
    );
  }
}
try {
  await Promise.all(Array.from({ length: 5 }, trabalhar));
  console.log(linhas.sort().join("\n"));
  console.log(Math.round(total / 1024), "KB");
} finally {
  await Promise.race([nav.close(), new Promise((r) => setTimeout(r, 2000))]);
}
process.exit(0);
