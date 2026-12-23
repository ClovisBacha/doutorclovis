/**
 * A COR DAS FIGURAS (23/12/2026, o dono: "não estou gostando dessa cor verde da
 * camisa [...] ficou um pouco apagado"). O gerador fez a blusa e o tapete no
 * mesmo oliva, e a calça num lilás acinzentado. Aqui cada tecido é reconhecido
 * pelo matiz (medido nas folhas) e tingido com a cor da receita: a textura do
 * feltro fica, só a tinta muda. Roda no navegador, chamado por
 * `preparar-poses.mjs`.
 *
 * `cores` (em `poses-receita.json`): blusa, calca, tapete, objeto, jeans, cada
 * uma `{ cor: "#rrggbb", meio }`, onde `meio` é a luz média do tecido original.
 * `marcas` (por figura): o que o matiz não decide sozinho, em elipses
 * `[cx, cy, rx, ry, n]`, em % da figura (`n` maior que 2 é mais quadrada).
 * `objetos`: o lilás ali é uma bola ou almofada. `tapetes`: o oliva colado na
 * blusa é o tapete. `calcas`: a sombra clara é da calça, e não da almofada;
 * `remendos`: tudo o que sobrou ali dentro é da calça.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function tingirPose(d, cores, { objetos = [], tapetes = [], calcas = [], remendos = [] } = {}) {
  const { width: l, height: a, data: p } = d;
  const N = l * a;
  const NADA = 0;
  const OUTRO = 1;
  const BLUSA = 2;
  const CALCA = 3;
  const TAPETE = 4;
  const JEANS = 5;
  const OBJETO = 6;
  const vizinhos = (k) => {
    const x = k % l;
    return [x ? k - 1 : -1, x < l - 1 ? k + 1 : -1, k - l, k + l < N ? k + l : -1];
  };
  const luz = (k) => (0.2126 * p[k * 4] + 0.7152 * p[k * 4 + 1] + 0.0722 * p[k * 4 + 2]) / 255;

  /** As ilhas de pontos vizinhos que passam na conta, uma a uma. */
  const ilhas = (serve, usar) => {
    const visto = new Uint8Array(N);
    for (let k = 0; k < N; k++) {
      if (visto[k] || !serve(k, k)) continue;
      const ilha = [k];
      visto[k] = 1;
      for (let q = 0; q < ilha.length; q++)
        for (const v of vizinhos(ilha[q]))
          if (v >= 0 && !visto[v] && serve(v, k)) {
            visto[v] = 1;
            ilha.push(v);
          }
      usar(ilha);
    }
  };
  const tom = (k) => {
    const [r, g, b] = [p[k * 4] / 255, p[k * 4 + 1] / 255, p[k * 4 + 2] / 255];
    const M = Math.max(r, g, b);
    const c = M - Math.min(r, g, b);
    let h = 0;
    if (c) h = 60 * (M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4);
    return { h: h > 300 ? h - 360 : h, s: M ? c / M : 0, y: luz(k) };
  };

  /* 0. Os restos claros do recorte, colados por fora da figura, saem. */
  for (let volta = 0; volta < 14; volta++) {
    const fora = [];
    for (let k = 0; k < N; k++) {
      if (p[k * 4 + 3] <= 40 || !vizinhos(k).some((v) => v < 0 || p[v * 4 + 3] <= 40)) continue;
      const { h, s, y } = tom(k);
      if (y > 0.76 && s < 0.085 && !(h < 5 && s > 0.05)) fora.push(k);
    }
    for (const k of fora) p[k * 4 + 3] = 0;
  }
  ilhas(
    (k) => {
      if (p[k * 4 + 3] <= 40 || luz(k) <= 0.7) return false;
      const { h, s } = tom(k);
      return s < 0.3 && !(h < 5 && s > 0.05); // a luz da calça não é resto
    },
    (ilha) => {
      if (ilha.length > N * 0.004) return;
      if (ilha.some((k) => vizinhos(k).some((v) => v < 0 || p[v * 4 + 3] <= 40)))
        for (const k of ilha) p[k * 4 + 3] = 0;
    },
  );

  /* 1. O fio branco do contorno (sobra do recorte) vira a cor de dentro. */
  const fundura = new Uint8Array(N);
  let camada = [];
  for (let k = 0; k < N; k++)
    if (p[k * 4 + 3] > 40 && vizinhos(k).some((v) => v < 0 || p[v * 4 + 3] <= 40)) {
      fundura[k] = 1;
      camada.push(k);
    }
  for (let f = 2; f <= 7; f++) {
    const nova = [];
    for (const k of camada)
      for (const v of vizinhos(k))
        if (v >= 0 && !fundura[v] && p[v * 4 + 3] > 40) {
          fundura[v] = f;
          nova.push(v);
        }
    camada = nova;
  }
  const antes = new Uint8ClampedArray(p);
  for (let k = 0; k < N; k++) {
    if (!fundura[k] || fundura[k] > 4) continue;
    const [x, y] = [k % l, Math.floor(k / l)];
    let dentro = -1;
    let perto = 99;
    for (let dy = -7; dy <= 7; dy++)
      for (let dx = -7; dx <= 7; dx++) {
        const [X, Y] = [x + dx, y + dy];
        if (X < 0 || Y < 0 || X >= l || Y >= a) continue;
        const v = Y * l + X;
        const f = fundura[v];
        if ((f === 0 || f >= 6) && antes[v * 4 + 3] > 200 && dx * dx + dy * dy < perto) {
          perto = dx * dx + dy * dy;
          dentro = v;
        }
      }
    if (dentro < 0) continue;
    const y0 = luz(k);
    const y1 =
      (0.2126 * antes[dentro * 4] +
        0.7152 * antes[dentro * 4 + 1] +
        0.0722 * antes[dentro * 4 + 2]) /
      255;
    if (y0 - y1 > 0.1) for (let i = 0; i < 3; i++) p[k * 4 + i] = antes[dentro * 4 + i];
  }

  /* 2. De que é cada ponto: só os que não deixam dúvida. */
  const dono = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    if (p[k * 4 + 3] < 12) continue;
    const { h, s, y } = tom(k);
    if (h > 41 && h < 110 && s > 0.16) dono[k] = BLUSA;
    else if (h > 38 && h < 110 && s > 0.36) dono[k] = BLUSA;
    else if (h > -50 && h < 6 && s > 0.07 && s < 0.31 && y > 0.2) dono[k] = CALCA;
    else if (h > 190 && h < 250 && s > 0.05) dono[k] = JEANS;
    else if (h > 18 && h < 32 && s > 0.36 && y > 0.36)
      dono[k] = OUTRO; // a pele, a madeira
    else if (h > 18 && h < 38 && s < 0.32 && y > 0.52)
      dono[k] = OUTRO; // o creme
    else if (y < 0.24 && s > 0.3 && h < 26) dono[k] = OUTRO; // o cabelo
  }

  /* Um pingo solto não decide nada. */
  ilhas(
    (k, de) => dono[k] !== NADA && dono[k] === dono[de],
    (ilha) => {
      if (ilha.length < N * 0.0016) for (const k of ilha) dono[k] = NADA;
    },
  );
  /* A sombra do pano é do pano: cresce por onde o matiz ainda é o dele. */
  const crescer = (qual, cabe) => {
    const f = [];
    for (let k = 0; k < N; k++) if (dono[k] === qual) f.push(k);
    for (let q = 0; q < f.length; q++)
      for (const v of vizinhos(f[q]))
        if (v >= 0 && !dono[v] && p[v * 4 + 3] >= 12 && cabe(tom(v))) {
          dono[v] = qual;
          f.push(v);
        }
  };
  crescer(JEANS, ({ s, y }) => s < 0.24 && y < 0.5);
  crescer(
    CALCA,
    ({ h, s, y }) => (h < 21 && s < 0.37 && y < 0.56) || (h < 27 && s < 0.3 && y < 0.6),
  );
  crescer(BLUSA, ({ h, s, y }) => h > 35.5 && h < 110 && s > 0.3 && y < 0.5);

  /* 3. O tapete é o oliva das duas pontas, embaixo. */
  const topo = (x) => {
    let y = a - 1;
    while (y > a * 0.9 && dono[y * l + x] !== BLUSA) y--;
    if (dono[y * l + x] !== BLUSA) return a; // aqui embaixo não há tapete
    let falta = 0;
    let alto = y;
    for (; y > a * 0.6 && falta < 5; y--)
      if (dono[y * l + x] === BLUSA) {
        alto = y;
        falta = 0;
      } else falta++;
    return alto;
  };
  const meio = (de, passo) => {
    const v = [];
    for (let i = Math.round(l * 0.03); i < l * 0.07; i++) v.push(topo(de + i * passo));
    return v.sort((m, n) => m - n)[v.length >> 1];
  };
  const linhas = [meio(0, 1), meio(l - 1, -1)];
  if (Math.max(...linhas) < a) {
    const linha = Math.min(...linhas) - 3;
    for (let k = linha * l; k < N; k++) if (dono[k] === BLUSA) dono[k] = TAPETE;
  }
  /* E a beira de trás do tapete, encostada nele, que não é a blusa. */
  if (Math.max(...linhas) < a)
    ilhas(
      (k) => dono[k] === BLUSA,
      (ilha) => {
        const alto = Math.floor(ilha[0] / l);
        if (alto < Math.min(...linhas) - a * 0.12) return;
        if (ilha.some((k) => vizinhos(k).some((v) => v >= 0 && dono[v] === TAPETE)))
          for (const k of ilha) dono[k] = TAPETE;
      },
    );

  /* 4. A dúvida (sombra, costura, dobra) é de quem está mais perto. */
  const fila = [];
  for (let k = 0; k < N; k++) if (dono[k]) fila.push(k);
  for (let q = 0; q < fila.length; q++)
    for (const v of vizinhos(fila[q]))
      if (v >= 0 && !dono[v] && p[v * 4 + 3] >= 12) {
        dono[v] = dono[fila[q]];
        fila.push(v);
      }
  const naElipse = (x, y, [cx, cy, rx, ry, n = 2]) =>
    Math.abs((x - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n < 1;
  if (calcas.length)
    for (let k = 0; k < N; k++) {
      const onde = [((k % l) / l) * 100, (Math.floor(k / l) / a) * 100];
      const { s, y } = tom(k);
      if (dono[k] === OUTRO && s < 0.34 && y < 0.62 && calcas.some((o) => naElipse(...onde, o)))
        dono[k] = CALCA;
    }
  if (remendos.length)
    for (let k = 0; k < N; k++) {
      const onde = [((k % l) / l) * 100, (Math.floor(k / l) / a) * 100];
      if (dono[k] === OUTRO && remendos.some((o) => naElipse(...onde, o))) dono[k] = CALCA;
    }
  if (tapetes.length)
    for (let k = 0; k < N; k++) {
      const onde = [((k % l) / l) * 100, (Math.floor(k / l) / a) * 100];
      if (dono[k] === BLUSA && tapetes.some((o) => naElipse(...onde, o))) dono[k] = TAPETE;
    }
  if (objetos.length)
    for (let k = 0; k < N; k++)
      if (dono[k] === CALCA) {
        const [x, y] = [((k % l) / l) * 100, (Math.floor(k / l) / a) * 100];
        if (objetos.some((o) => naElipse(x, y, o))) dono[k] = OBJETO;
      }

  /* 5. A tinta: a luz de cada fio manda, e a divisa se mistura em 1 px. */
  const tinta = {
    [BLUSA]: cores.blusa,
    [CALCA]: cores.calca,
    [TAPETE]: cores.tapete,
    [JEANS]: cores.jeans,
    [OBJETO]: cores.objeto,
  };
  const rgb = Object.fromEntries(
    Object.entries(tinta).map(([n, t]) => [
      n,
      [1, 3, 5].map((i) => parseInt(t.cor.slice(i, i + 2), 16)),
    ]),
  );
  const pintada = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) {
    const t = tinta[dono[k]];
    const y = luz(k);
    for (let i = 0; i < 3; i++) {
      const v = p[k * 4 + i];
      if (!t) {
        /* A pele, a madeira e o creme: um tico mais de vida. */
        pintada[k * 3 + i] = y * 255 + (v - y * 255) * cores.vida;
        continue;
      }
      const f = y / t.meio;
      const c = rgb[dono[k]][i] * Math.min(1, f);
      pintada[k * 3 + i] = f > 1 ? c + (255 - c) * Math.min(0.5, (f - 1) * 0.55) : c;
    }
  }
  for (let k = 0; k < N; k++) {
    if (dono[k] === NADA) continue;
    const perto = vizinhos(k).filter((v) => v >= 0 && dono[v] !== NADA);
    const divisa = perto.some((v) => dono[v] !== dono[k]);
    for (let i = 0; i < 3; i++) {
      let v = pintada[k * 3 + i];
      if (divisa)
        v = v * 0.5 + (perto.reduce((s, n) => s + pintada[n * 3 + i], 0) / perto.length) * 0.5;
      p[k * 4 + i] = Math.max(0, Math.min(255, v));
    }
  }
  return d;
}
