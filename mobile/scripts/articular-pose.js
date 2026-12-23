/* global OffscreenCanvas, ImageData */
/**
 * O MOTOR DAS JUNTAS (roda na página do Chrome, chamado por `mover-poses.mjs`).
 *
 * Uma figura parada vira movimento pelo ESQUELETO: cada osso é uma linha entre
 * duas juntas; o quadro do meio põe as juntas no lugar (girando em torno da
 * junta de cima, como o corpo faz) e deforma a figura para acompanhar os ossos
 * (Beier e Neely, 1992). A primeira figura anda para a frente, a segunda anda
 * para trás, e as duas só se misturam na passagem.
 */

const GRADE = 3; // a deformação se calcula a cada 3 px e se interpola

/** Tira o serrilhado do recorte: a borda amacia, e a cor vaza para o vazio. */
// eslint-disable-next-line no-unused-vars
function preparar({ data, width: l, height: a }) {
  const n = l * a;
  const cor = new Float32Array(n * 3);
  const alfa = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    alfa[k] = data[k * 4 + 3] / 255;
    for (let i = 0; i < 3; i++) cor[k * 3 + i] = data[k * 4 + i];
  }
  /* A cor dos opacos se espalha 4 px para fora: sem halo quando a borda anda. */
  let cheio = Uint8Array.from(alfa, (v) => (v > 0.86 ? 1 : 0));
  for (let volta = 0; volta < 4; volta++) {
    const novo = Uint8Array.from(cheio);
    for (let y = 1; y < a - 1; y++)
      for (let x = 1; x < l - 1; x++) {
        const k = y * l + x;
        if (cheio[k]) continue;
        let s = 0;
        const c = [0, 0, 0];
        for (const v of [k - 1, k + 1, k - l, k + l, k - l - 1, k - l + 1, k + l - 1, k + l + 1])
          if (cheio[v]) {
            s++;
            for (let i = 0; i < 3; i++) c[i] += cor[v * 3 + i];
          }
        if (!s) continue;
        for (let i = 0; i < 3; i++) cor[k * 3 + i] = c[i] / s;
        novo[k] = 1;
      }
    cheio = novo;
  }
  const borrar = (m) => {
    const f = new Float32Array(n);
    for (let y = 1; y < a - 1; y++)
      for (let x = 1; x < l - 1; x++) {
        const k = y * l + x;
        f[k] =
          (4 * m[k] +
            2 * (m[k - 1] + m[k + 1] + m[k - l] + m[k + l]) +
            m[k - l - 1] +
            m[k - l + 1] +
            m[k + l - 1] +
            m[k + l + 1]) /
          16;
      }
    return f;
  };
  const macio = borrar(borrar(alfa));
  /* p: cor já multiplicada pelo alfa, para a amostra entre pontos não sujar. */
  const p = new Float32Array(n * 4);
  for (let k = 0; k < n; k++) {
    const v = Math.min(1, Math.max(0, (macio[k] - 0.3) / 0.5));
    for (let i = 0; i < 3; i++) p[k * 4 + i] = cor[k * 3 + i] * v;
    p[k * 4 + 3] = v;
  }
  return { p, l, a };
}

/** Os lugares das juntas no instante t: em linha reta, ou girando em volta do pai. */
// eslint-disable-next-line no-unused-vars
function juntasEm(t, de, ate, pais, passo, dobra, cru) {
  const fora = {};
  const achar = (n) => {
    if (fora[n]) return fora[n];
    const [p, q] = [de[n], ate[n]];
    const pai = pais[n];
    if (pai) {
      const c = achar(pai);
      const [vx, vy, wx, wy] = [
        p[0] - de[pai][0],
        p[1] - de[pai][1],
        q[0] - ate[pai][0],
        q[1] - ate[pai][1],
      ];
      let g = Math.atan2(wy, wx) - Math.atan2(vy, vx);
      if (g > Math.PI) g -= 2 * Math.PI;
      if (g < -Math.PI) g += 2 * Math.PI;
      const g0 = Math.atan2(vy, vx) + g * t;
      const r = Math.hypot(vx, vy) * (1 - t) + Math.hypot(wx, wy) * t;
      fora[n] = [c[0] + r * Math.cos(g0), c[1] + r * Math.sin(g0)];
    } else fora[n] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    /* O pé que dá o passo sai do chão no meio do caminho. */
    if (passo?.[n]) fora[n][1] -= passo[n] * 4 * t * (1 - t);
    return fora[n];
  };
  Object.keys(de).forEach(achar);
  /* O cotovelo e o joelho: os dois ossos não esticam, e a junta do meio vai para
     onde eles mandam. [raiz, meio, ponta, true se o tamanho é o da figura crua,
     para que lado ela aponta, quanto encurta no meio: o cotovelo que vem para a
     frente]. */
  for (const [r, m, p, daFigura, aponta, encurta] of dobra ?? []) {
    const osso = (J, u, v) => Math.hypot(J[u][0] - J[v][0], J[u][1] - J[v][1]);
    const k = daFigura ? 0 : Math.min(1, t / 0.3);
    const [i, f] = daFigura ? [cru, cru] : [de, ate];
    let l1 = osso(i, r, m) * (1 - k) + osso(f, r, m) * k;
    let l2 = osso(i, m, p) * (1 - k) + osso(f, m, p) * k;
    const curto = 1 - (encurta ?? 0) * 4 * t * (1 - t);
    [l1, l2] = [l1 * curto, l2 * curto];
    const [R, P] = [fora[r], fora[p]];
    const d = Math.max(1, Math.hypot(P[0] - R[0], P[1] - R[1]));
    const estica = Math.max(1, d / (l1 + l2 - 0.5));
    [l1, l2] = [l1 * estica, l2 * estica];
    if (d < Math.abs(l1 - l2) + 1) l1 = l2 = (l1 + l2) / 2;
    const c = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - c * c));
    const [ux, uy] = [(P[0] - R[0]) / d, (P[1] - R[1]) / d];
    const lado = aponta
      ? Math.sign(ux * aponta[1] - uy * aponta[0]) || 1
      : Math.sign(
          (f[p][0] - f[r][0]) * (f[m][1] - f[r][1]) - (f[p][1] - f[r][1]) * (f[m][0] - f[r][0]),
        ) || 1;
    fora[m] = [R[0] + ux * c - uy * h * lado, R[1] + uy * c + ux * h * lado];
  }
  return fora;
}

/** A figura com os ossos de `orig` levados a `dest`. Linhas: [x1, y1, x2, y2, raio]. */
// eslint-disable-next-line no-unused-vars
function deformar(fig, orig, dest, sopros, L, A, depois) {
  const [gl, ga] = [Math.ceil(L / GRADE) + 2, Math.ceil(A / GRADE) + 2];
  const [mx, my] = [new Float32Array(gl * ga), new Float32Array(gl * ga)];
  const pre = dest.map((d, i) => {
    const o = orig[i];
    const [dx, dy, ox, oy] = [d[2] - d[0], d[3] - d[1], o[2] - o[0], o[3] - o[1]];
    const [dl, ol] = [Math.max(1, Math.hypot(dx, dy)), Math.max(1, Math.hypot(ox, oy))];
    /* Um ponto (as duas juntas no mesmo lugar) só leva, não gira. */
    const ponto = Math.hypot(dx, dy) < 1.5 || Math.hypot(ox, oy) < 1.5;
    return { d, o, dx, dy, ox, oy, dl, ol, ponto, r: d[4] ?? 0, f: Math.sqrt(ponto ? 20 : dl) };
  });
  for (let j = 0; j < ga; j++)
    for (let i = 0; i < gl; i++) {
      let [X, Y] = [i * GRADE, j * GRADE];
      for (const s of sopros) {
        const [ux, uy] = [(X - s.em[0]) / s.raio[0], (Y - s.em[1]) / s.raio[1]];
        const q = ux * ux + uy * uy;
        if (q >= 1) continue;
        const w = (1 - q) * (1 - q);
        X = s.em[0] + (X - s.em[0]) / (1 + s.x * w);
        Y = s.em[1] + (Y - s.em[1]) / (1 + s.y * w);
      }
      let [sx, sy, sw] = [0, 0, 0];
      for (const b of pre) {
        const [px, py] = [X - b.d[0], Y - b.d[1]];
        if (b.ponto) {
          const w = Math.pow(b.f / (1.5 + Math.max(0, Math.hypot(px, py) - b.r)), 2.4);
          sx += w * (b.o[0] - b.d[0]);
          sy += w * (b.o[1] - b.d[1]);
          sw += w;
          continue;
        }
        const u = (px * b.dx + py * b.dy) / (b.dl * b.dl);
        const v = (px * -b.dy + py * b.dx) / b.dl;
        const perto =
          u < 0 ? Math.hypot(px, py) : u > 1 ? Math.hypot(X - b.d[2], Y - b.d[3]) : Math.abs(v);
        const w = Math.pow(b.f / (1.5 + Math.max(0, perto - b.r)), 2.4);
        sx += w * (b.o[0] + u * b.ox + (v * -b.oy) / b.ol - X);
        sy += w * (b.o[1] + u * b.oy + (v * b.ox) / b.ol - Y);
        sw += w;
      }
      let [x, y] = sw ? [X + sx / sw, Y + sy / sw] : [X, Y];
      if (depois) [x, y] = depois(x, y);
      mx[j * gl + i] = x;
      my[j * gl + i] = y;
    }
  const fora = new Float32Array(L * A * 4);
  const { p, l, a } = fig;
  for (let y = 0; y < A; y++) {
    const [j, fy] = [Math.floor(y / GRADE), (y % GRADE) / GRADE];
    for (let x = 0; x < L; x++) {
      const [i, fx] = [Math.floor(x / GRADE), (x % GRADE) / GRADE];
      const g = j * gl + i;
      const mix = (m) =>
        (m[g] * (1 - fx) + m[g + 1] * fx) * (1 - fy) +
        (m[g + gl] * (1 - fx) + m[g + gl + 1] * fx) * fy;
      const [X, Y] = [mix(mx), mix(my)];
      const [x0, y0] = [Math.floor(X), Math.floor(Y)];
      if (x0 < 0 || y0 < 0 || x0 >= l - 1 || y0 >= a - 1) continue;
      const [qx, qy] = [X - x0, Y - y0];
      const k = (y0 * l + x0) * 4;
      const [w0, w1, w2, w3] = [(1 - qx) * (1 - qy), qx * (1 - qy), (1 - qx) * qy, qx * qy];
      const t = (y * L + x) * 4;
      for (let c = 0; c < 4; c++)
        fora[t + c] =
          p[k + c] * w0 + p[k + 4 + c] * w1 + p[k + l * 4 + c] * w2 + p[k + l * 4 + 4 + c] * w3;
    }
  }
  return fora;
}

/** `cima` sobre `baixo` (os dois já multiplicados pelo alfa). */
// eslint-disable-next-line no-unused-vars
function sobre(cima, baixo) {
  const f = new Float32Array(baixo.length);
  for (let k = 0; k < f.length; k += 4) {
    const s = 1 - cima[k + 3];
    for (let i = 0; i < 4; i++) f[k + i] = cima[k + i] + baixo[k + i] * s;
  }
  return f;
}

// eslint-disable-next-line no-unused-vars
function imagemDe(p, l, a) {
  const d = new ImageData(l, a);
  for (let k = 0; k < p.length; k += 4) {
    const v = p[k + 3];
    if (v < 0.004) continue;
    for (let i = 0; i < 3; i++) d.data[k + i] = Math.min(255, p[k + i] / v);
    d.data[k + 3] = Math.min(255, v * 255);
  }
  return d;
}

/* ── As camadas: a personagem recortada como boneca articulada ─────────── */

/** O tecido de um ponto, pela cor: é o que separa o braço da blusa. */
function tomDe(r, g, b) {
  const [alto, baixo] = [Math.max(r, g, b), Math.min(r, g, b)];
  const sat = alto ? (alto - baixo) / alto : 0;
  const c = alto - baixo || 1;
  const h =
    alto === r
      ? (60 * ((g - b) / c) + 360) % 360
      : alto === g
        ? 60 * ((b - r) / c) + 120
        : 60 * ((r - g) / c) + 240;
  if (h >= 305 && h < 353 && sat > 0.36) return "rosa";
  if (h >= 225 && h < 305 && sat > 0.25) return "roxo";
  if (h >= 140 && h < 200 && sat > 0.2) return "verde";
  if (alto < 128 && (h < 30 || h > 350)) return "cabelo";
  if (h >= 38 && h < 56 && sat > 0.62) return "amarelo";
  if (sat < 0.38) return "bege";
  return "pele";
}

function dentroDo(poli, x, y) {
  let d = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [poli[i], poli[j]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}

/**
 * Reparte a figura entre as camadas (da de cima para a de baixo) e completa o
 * que ficava escondido: a blusa atrás do braço, a coxa embaixo da barra.
 * `camadas`: [{ partes: [[tons | null, polígono]] | "resto", enche: [polígono],
 * tambem: [[tons | null, polígono]] }] — `tambem` repete na camada um pedaço que é
 * de outra (a bola do joelho está na coxa e na canela); `refaz` apaga e pinta de
 * novo (a sombra que a perna deixou no tapete). Em `enche`, { p, de } só puxa a
 * cor dos tecidos de `de`, { p, cor } pinta dessa cor, e `livre` passa da borda da
 * figura. `espelha` copia o lado direito no esquerdo, e `lixa`
 * alisa também a borda da figura naquele pedaço (o recorte da parede).
 */
// eslint-disable-next-line no-unused-vars
function repartir(im, camadas) {
  const { width: l, height: a, data } = im;
  const dono = new Int8Array(l * a).fill(-1);
  const tons = new Array(l * a);
  for (let k = 0; k < l * a; k++)
    if (data[k * 4 + 3] > 24) tons[k] = tomDe(data[k * 4], data[k * 4 + 1], data[k * 4 + 2]);
  const resto = camadas.findIndex((c) => c.partes === "resto");
  for (let y = 0; y < a; y++)
    for (let x = 0; x < l; x++) {
      const k = y * l + x;
      if (!tons[k]) continue;
      for (let c = camadas.length - 1; c >= 0 && dono[k] < 0; c--) {
        if (c === resto) continue;
        for (const [t, poli] of camadas[c].partes)
          if ((!t || t.includes(tons[k])) && dentroDo(poli, x, y)) {
            dono[k] = c;
            break;
          }
      }
      if (dono[k] < 0) dono[k] = resto >= 0 ? resto : -2;
    }
  /* O ponto solto (a costura, o brilho) fica com quem está em volta. */
  for (let volta = 0; volta < 3; volta++) {
    const novo = Int8Array.from(dono);
    for (let y = 2; y < a - 2; y++)
      for (let x = 2; x < l - 2; x++) {
        const k = y * l + x;
        if (dono[k] === -1) continue;
        const voto = {};
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const v = dono[k + dy * l + dx];
            if (v !== -1) voto[v] = (voto[v] ?? 0) + 1;
          }
        const [melhor, n] = Object.entries(voto).sort((p, q) => q[1] - p[1])[0];
        if (n >= 14) novo[k] = +melhor;
      }
    dono.set(novo);
  }
  /* As ilhas pequenas vão para a camada vizinha. */
  const visto = new Uint8Array(l * a);
  for (let k0 = 0; k0 < l * a; k0++) {
    if (visto[k0] || dono[k0] === -1) continue;
    const eu = dono[k0];
    const ilha = [k0];
    visto[k0] = 1;
    const viz = {};
    for (let q = 0; q < ilha.length; q++)
      for (const v of [ilha[q] - 1, ilha[q] + 1, ilha[q] - l, ilha[q] + l]) {
        if (v < 0 || v >= l * a) continue;
        if (dono[v] === eu) {
          if (!visto[v]) {
            visto[v] = 1;
            ilha.push(v);
          }
        } else if (dono[v] >= 0) viz[dono[v]] = (viz[dono[v]] ?? 0) + 1;
      }
    if (ilha.length > 260) continue;
    const novo = Object.entries(viz).sort((p, q) => q[1] - p[1])[0];
    if (novo) for (const k of ilha) dono[k] = +novo[0];
  }
  let sorte = 7;
  const grao = () => ((sorte = (sorte * 16807) % 2147483647) / 2147483647 - 0.5) * 9;
  return camadas.map((c, n) => {
    const d = new ImageData(l, a);
    const tem = new Uint8Array(l * a);
    const tom = new Array(l * a);
    const so = new Array(l * a);
    const enche = (c.enche ?? []).map((e) => (Array.isArray(e) ? { p: e } : e));
    const vaga = new Uint8Array(l * a); // 1: só a beirada por baixo de quem está em cima; 2: tudo
    for (let y = 0; y < a; y++)
      for (let x = 0; x < l; x++) {
        const k = y * l + x;
        const e = enche.find((q) => dentroDo(q.p, x, y));
        if (dono[k] === -1 && !e?.livre) continue;
        const meu = dono[k] === n;
        const copia =
          !meu &&
          (c.tambem ?? []).some(([t, p]) => (!t || t.includes(tons[k])) && dentroDo(p, x, y));
        if (e) {
          vaga[k] = 2;
          so[k] = e.de;
        } else if (dono[k] > n) vaga[k] = 1;
        if (!meu && !copia) continue;
        if ((c.refaz ?? []).some((p) => dentroDo(p, x, y))) {
          vaga[k] = 2;
          continue;
        }
        tom[k] = tons[k];
        /* A beirada de quem encosta na camada de cima vem suja da cor dela. */
        let suja = false;
        if (meu)
          for (let dy = -3; dy <= 3 && !suja; dy++)
            for (let dx = -3; dx <= 3 && !suja; dx++) {
              const v = dono[k + dy * l + dx];
              suja = v > n || v === -2;
            }
        if (suja) vaga[k] = 2;
        else tem[k] = data[k * 4 + 3] > 200 ? 1 : 0;
        for (let i = 0; i < 4; i++) d.data[k * 4 + i] = data[k * 4 + i];
      }
    /* O lado livre vale pelo que está escondido (a cadeira atrás do braço). */
    if (c.espelha) {
      const { eixo, y0, y1 } = c.espelha;
      for (let y = y0; y < y1; y++)
        for (let x = 0; x < eixo; x++) {
          const [k, v] = [y * l + x, y * l + 2 * eixo - x];
          if (2 * eixo - x >= l) continue;
          [tem[k], vaga[k], so[k], tom[k]] = [tem[v], vaga[v], so[v], tom[v]];
          for (let i = 0; i < 4; i++) d.data[k * 4 + i] = d.data[v * 4 + i];
        }
    }
    const novos = [];
    /* Com `cor`, o pedaço escondido já nasce da cor do tecido (sem mancha). */
    for (const e of enche)
      if (e.cor)
        for (let k = 0; k < l * a; k++) {
          if (tem[k] || !vaga[k] || !dentroDo(e.p, k % l, Math.floor(k / l))) continue;
          tem[k] = 1;
          tom[k] = tomDe(...e.cor);
          d.data.set([...e.cor, 255], k * 4);
          novos.push(k);
        }
    for (let volta = 0; volta < 170; volta++) {
      const entra = [];
      for (let y = 1; y < a - 1; y++)
        for (let x = 1; x < l - 1; x++) {
          const k = y * l + x;
          if (tem[k] || !vaga[k] || (vaga[k] === 1 && volta > 7)) continue;
          let s = 0;
          const m = [0, 0, 0];
          let t;
          for (const v of [k - 1, k + 1, k - l, k + l, k - l - 1, k - l + 1, k + l - 1, k + l + 1])
            if (tem[v] && (!so[k] || so[k].includes(tom[v]))) {
              s++;
              t = tom[v];
              for (let i = 0; i < 3; i++) m[i] += d.data[v * 4 + i];
            }
          if (s) entra.push([k, m[0] / s, m[1] / s, m[2] / s, t]);
        }
      if (!entra.length) break;
      for (const [k, r, g, b, t] of entra) {
        tem[k] = 1;
        tom[k] = t;
        d.data.set([r, g, b, 255], k * 4);
        novos.push(k);
      }
    }
    /* A borda que nasceu do corte (e não a da figura) perde as pontas. */
    if (!c.semLixa) {
      const perto = new Uint8Array(l * a);
      const novo = new Uint8Array(l * a);
      const aLixar = (k) => (c.lixa ?? []).some((p) => dentroDo(p, k % l, Math.floor(k / l)));
      for (const k of novos) novo[k] = 1;
      for (let y = 1; y < a - 1; y++)
        for (let x = 1; x < l - 1; x++) {
          const k = y * l + x;
          if (!tem[k]) continue;
          const corte = [k - 1, k + 1, k - l, k + l].some(
            (v) => !tem[v] && (dono[v] !== -1 || novo[k] || aLixar(k)),
          );
          if (!corte) continue;
          for (let Y = Math.max(0, y - 9); Y <= Math.min(a - 1, y + 9); Y++)
            for (let X = Math.max(0, x - 9); X <= Math.min(l - 1, x + 9); X++) perto[Y * l + X] = 1;
        }
      let m = Float32Array.from(tem);
      for (let volta = 0; volta < 2; volta++)
        for (const passo of [1, l]) {
          const f = new Float32Array(l * a);
          for (let k = 5 * passo; k < l * a - 5 * passo; k++) {
            let q = 0;
            for (let i = -4; i <= 4; i++) q += m[k + i * passo];
            f[k] = q / 9;
          }
          m = f;
        }
      const entra = [];
      for (let k = 0; k < l * a; k++) {
        if (!perto[k]) continue;
        if (tem[k] && m[k] < 0.5) {
          tem[k] = 0;
          d.data[k * 4 + 3] = 0;
        } else if (!tem[k] && m[k] >= 0.5) entra.push(k);
      }
      for (let volta = 0; volta < 14 && entra.length; volta++)
        for (let i = entra.length - 1; i >= 0; i--) {
          const k = entra[i];
          const v = [k - 1, k + 1, k - l, k + l].find((q) => tem[q]);
          if (v === undefined) continue;
          tem[k] = 1;
          tom[k] = tom[v];
          for (let q = 0; q < 3; q++) d.data[k * 4 + q] = d.data[v * 4 + q];
          d.data[k * 4 + 3] = 255;
          novos.push(k);
          entra.splice(i, 1);
        }
    }
    /* O enchimento fica liso (sem riscos) e ganha o grão do feltro. */
    for (let volta = 0; volta < 40; volta++)
      for (const k of novos)
        for (let i = 0; i < 3; i++) {
          let [m, q] = [0, 0];
          for (const v of [k - 1, k + 1, k - l, k + l])
            if (tem[v] && (!so[k] || so[k].includes(tom[v]))) {
              m += d.data[v * 4 + i];
              q++;
            }
          if (q) d.data[k * 4 + i] = m / q;
        }
    for (const k of novos) {
      if (!tem[k]) continue;
      const g = grao();
      for (let i = 0; i < 3; i++) d.data[k * 4 + i] += g;
    }
    return d;
  });
}

/** Fica só a maior ilha: a sombra dela na parede vai embora com a parede. */
// eslint-disable-next-line no-unused-vars
function maiorIlha({ width: l, height: a, data }) {
  const visto = new Uint8Array(l * a);
  let maior = [];
  const ilhas = [];
  for (let k0 = 0; k0 < l * a; k0++) {
    if (visto[k0] || data[k0 * 4 + 3] < 40) continue;
    const ilha = [k0];
    visto[k0] = 1;
    for (let q = 0; q < ilha.length; q++)
      for (const v of [ilha[q] - 1, ilha[q] + 1, ilha[q] - l, ilha[q] + l])
        if (v >= 0 && v < l * a && !visto[v] && data[v * 4 + 3] >= 40) {
          visto[v] = 1;
          ilha.push(v);
        }
    ilhas.push(ilha);
    if (ilha.length > maior.length) maior = ilha;
  }
  for (const i of ilhas) if (i !== maior) for (const k of i) data[k * 4 + 3] = 0;
}
