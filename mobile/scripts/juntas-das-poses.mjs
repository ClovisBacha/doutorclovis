/**
 * AS JUNTAS DE CADA POSE, medidas na arte crua (px da caixa da figura): `a` na
 * figura do começo, `b` na do fim. `ca` e `cb` CORRIGEM a posição quando a do
 * gerador não é a que o corpo faz. Lido por `mover-poses.mjs`.
 *
 * - `ossos`: [junta, junta, meia grossura]. `pais`: gira em torno dessa junta.
 * - `fixos`: linhas que não saem do lugar (a cadeira, o tapete, os pés).
 * - `fonte`: só uma das figuras ("a" ou "b"); sem isso, as duas.
 * - `ciclo(t)`: um círculo, que termina onde começou.
 * - `sopros`: o que cresce ao encher de ar, [x, y] no começo e no fim.
 * - `peito`: o fim com o ar dentro, para quem FICA na posição.
 * - `dobra`: [raiz, meio, ponta]: o cotovelo e o joelho saem do tamanho dos ossos
 *   (o quarto valor `true` usa o tamanho da figura crua).
 * - `limpa`: um resto da parede que sobrou na figura (`menos`: o que não sai).
 * - `tinge`: um tecido que troca de cor.
 * - `camadas`: de baixo para cima, o que se recorta à parte (o braço, a perna, a
 *   cabeça). `partes`: [tecidos ou null, polígono]; `enche`: onde completar o que
 *   ficava escondido. Cada uma só segue os ossos dela.
 */
/** Uma parede inteira, sem ninguém na frente. */
export const PAREDE = { nome: "panturrilha-parede-2", em: [394, 4, 482, 594] };

/** A bola de uma junta: está nos dois ossos, para a dobra não abrir. */
const bola = (x, y, r) =>
  Array.from({ length: 16 }, (_, i) => [
    x + r * Math.cos((i * Math.PI) / 8),
    y + r * Math.sin((i * Math.PI) / 8),
  ]);

const elipse = (x, y, rx, ry) =>
  Array.from({ length: 40 }, (_, i) => [
    x + rx * Math.cos((i * Math.PI) / 20),
    y + ry * Math.sin((i * Math.PI) / 20),
  ]);

/** O contorno de uma almofada: retângulo de cantos bem redondos. */
const almofada = (x0, y0, x1, y1) =>
  Array.from({ length: 48 }, (_, i) => {
    const [c, z] = [Math.cos((i * Math.PI) / 24), Math.sin((i * Math.PI) / 24)];
    const f = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
    return [(x0 + x1) / 2 + ((x1 - x0) / 2) * f(c), (y0 + y1) / 2 + ((y1 - y0) / 2) * f(z)];
  });

export const MOVIMENTOS = [
  {
    /* As costas DESLIZAM na parede com os pés no lugar, um palmo à frente, e o
       joelho fica em cima do pé. A arte punha o joelho adiante da ponta do pé, e
       os pés andavam de uma figura para a outra. */
    nome: "agachamento-parede",
    corpos: [""],
    fonte: "b",
    quadros: 14,
    folga: [30, 0, 0, 0],
    parede: { em: [8, 4, 100, 682], corte: 104, livre: 84, alto: 70 },
    limpa: [
      {
        figura: 2,
        poli: [
          [80, 0],
          [102, 0],
          [98, 58],
          [80, 58],
        ],
        menos: ["cabelo"],
      },
      {
        figura: 2,
        poli: [
          [80, 470],
          [120, 470],
          [120, 640],
          [80, 640],
        ],
        menos: ["roxo"],
      },
    ],
    b: {
      topo: [125, 88],
      quad: [122, 432],
      cinA: [98, 402],
      cinB: [215, 408],
      omb: [130, 250],
      cot: [132, 345],
      mao: [243, 428],
      joe: [275, 455],
      tor: [225, 582],
      pon: [280, 612],
      cal: [203, 612],
    },
    ca: {
      topo: [125, 16],
      quad: [124, 360],
      cinA: [98, 330],
      cinB: [215, 336],
      omb: [130, 178],
      cot: [131, 272],
      mao: [188, 398],
      tor: [226, 611],
      pon: [280, 641],
      cal: [203, 641],
    },
    cb: {
      topo: [125, 100],
      quad: [124, 444],
      cinA: [98, 414],
      cinB: [215, 420],
      omb: [130, 262],
      cot: [131, 357],
      mao: [236, 450],
      tor: [226, 611],
      pon: [280, 641],
      cal: [203, 641],
    },
    pais: { mao: "cot" },
    dobra: [["quad", "joe", "tor", true]],
    camadas: [
      {
        nome: "pe",
        b: {
          partes: [
            [
              ["bege", "pele"],
              [
                [185, 565],
                [318, 565],
                [318, 640],
                [185, 640],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(227, 580, 17)]],
        },
        ossos: [["cal", "pon", 12]],
      },
      {
        nome: "canela",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [225, 488],
                [250, 480],
                [262, 472],
                [300, 446],
                [320, 440],
                [318, 600],
                [170, 600],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(275, 455, 32)]],
        },
        ossos: [["joe", "tor", 24]],
      },
      {
        nome: "coxa",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [90, 380],
                [318, 380],
                [320, 440],
                [300, 446],
                [262, 472],
                [250, 480],
                [225, 488],
                [90, 488],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(275, 455, 32)]],
          enche: [
            [
              [100, 398],
              [215, 402],
              [285, 421],
              [285, 460],
              [100, 450],
            ],
          ],
        },
        ossos: [["quad", "joe", 34]],
      },
      {
        nome: "tronco",
        b: {
          partes: "resto",
          enche: [
            [
              [112, 230],
              [168, 230],
              [185, 345],
              [214, 384],
              [206, 402],
              [112, 402],
            ],
          ],
        },
        ossos: [
          ["topo", "omb", 60],
          ["omb", "cinA", 40],
        ],
      },
      {
        nome: "braco",
        b: {
          partes: [
            [
              ["pele", "bege"],
              [
                [106, 222],
                [166, 222],
                [172, 332],
                [215, 392],
                [290, 392],
                [290, 445],
                [235, 458],
                [180, 425],
                [106, 366],
              ],
            ],
          ],
        },
        ossos: [
          ["omb", "cot", 18],
          ["cot", "mao", 16],
        ],
      },
    ],
  },
  {
    /* Só a BACIA gira: os ombros e o bumbum ficam na parede, e o vão da lombar
       some quando ela cola. Na arte, era o corpo inteiro que recuava. */
    nome: "pelve",
    fonte: "b",
    quadros: 9,
    parede: { em: [8, 6, 98, 626], corte: 104, livre: 86, alto: 60 },
    limpa: [
      {
        figura: 2,
        poli: [
          [90, 400],
          [112, 400],
          [117, 450],
          [120, 520],
          [120, 645],
          [90, 645],
        ],
        menos: ["roxo"],
      },
      {
        figura: 2,
        poli: [
          [80, 0],
          [102, 0],
          [100, 38],
          [92, 46],
          [80, 46],
        ],
        menos: ["cabelo"],
      },
    ],
    b: {
      topo: [130, 60],
      nuca: [130, 190],
      cosA: [106, 215],
      cosB: [108, 268],
      lom: [106, 318],
      sac: [104, 372],
      glu: [108, 408],
      pub: [186, 378],
      barA: [190, 262],
      barB: [226, 335],
      joe: [152, 482],
      tor: [148, 588],
      cal: [128, 622],
      pon: [200, 622],
      omb: [130, 220],
      cot: [130, 310],
      mao: [148, 408],
      quad: [140, 400],
    },
    ca: {
      cosB: [112, 268],
      lom: [122, 316],
      sac: [106, 374],
      glu: [102, 410],
      pub: [184, 390],
      barB: [229, 341],
      barA: [193, 264],
    },
    cb: {
      cosB: [105, 268],
      lom: [101, 318],
      sac: [106, 368],
      glu: [120, 404],
      pub: [191, 364],
      barB: [224, 326],
      quad: [143, 396],
      joe: [162, 484],
      mao: [152, 406],
    },
    camadas: [
      {
        nome: "corpo",
        b: {
          partes: "resto",
          enche: [
            [
              [106, 215],
              [160, 215],
              [168, 365],
              [106, 365],
            ],
            [
              [125, 372],
              [170, 372],
              [170, 425],
              [125, 425],
            ],
          ],
          lixa: [
            [
              [70, 0],
              [122, 0],
              [122, 460],
              [70, 460],
            ],
          ],
        },
        ossos: [
          ["topo", "nuca", 50],
          ["cosA", "cosB", 4],
          ["cosB", "lom", 4],
          ["lom", "sac", 4],
          ["sac", "glu", 6],
          ["sac", "pub", 8],
          ["barA", "barB", 10],
          ["quad", "joe", 24],
          ["joe", "tor", 18],
          ["cal", "pon", 12],
        ],
      },
      {
        nome: "braco",
        b: {
          partes: [
            [
              ["pele", "bege"],
              [
                [104, 205],
                [158, 205],
                [166, 330],
                [172, 430],
                [116, 430],
                [104, 330],
              ],
            ],
          ],
        },
        ossos: [
          ["omb", "cot", 16],
          ["cot", "mao", 16],
        ],
      },
    ],
    pos: {
      b: {
        topo: [135, 60],
        nuca: [138, 190],
        cosA: [114, 215],
        cosB: [116, 268],
        lom: [114, 318],
        sac: [106, 372],
        glu: [106, 408],
        pub: [190, 378],
        barA: [192, 262],
        barB: [196, 330],
        joe: [152, 482],
        tor: [148, 588],
        cal: [130, 622],
        pon: [204, 622],
        omb: [138, 220],
        cot: [140, 310],
        mao: [148, 408],
        quad: [145, 400],
      },
      ca: {
        cosA: [106, 215],
        cosB: [114, 268],
        lom: [124, 316],
        sac: [104, 374],
        glu: [102, 410],
        pub: [189, 388],
        barA: [192, 262],
        barB: [200, 332],
      },
      cb: {
        cosA: [106, 215],
        cosB: [104, 268],
        lom: [100, 318],
        sac: [106, 368],
        glu: [118, 404],
        pub: [194, 364],
        barA: [190, 262],
        barB: [194, 326],
        quad: [147, 396],
        joe: [162, 484],
        mao: [151, 406],
      },
      parede: { em: [8, 4, 98, 628], corte: 104, livre: 88, alto: 60 },
      limpa: [
        {
          figura: 2,
          poli: [
            [86, 404],
            [110, 404],
            [114, 450],
            [117, 520],
            [117, 640],
            [86, 640],
          ],
          menos: ["roxo"],
        },
        {
          figura: 2,
          poli: [
            [86, 195],
            [112, 205],
            [112, 262],
            [108, 330],
            [106, 404],
            [86, 404],
          ],
          menos: ["roxo", "rosa"],
        },
        {
          figura: 2,
          poli: [
            [80, 0],
            [102, 0],
            [100, 38],
            [92, 46],
            [80, 46],
          ],
          menos: ["cabelo"],
        },
      ],
    },
  },
  {
    /* O ombro SOBE e desce inteiro: o braço, pendurado nele, sobe junto. */
    nome: "ombros",
    fonte: "a",
    quadros: 10,
    limpa: [
      {
        figura: 1,
        poli: [
          [34, 370],
          [60, 370],
          [62, 455],
          [34, 455],
        ],
        menos: ["roxo", "rosa", "pele"],
      },
      {
        figura: 1,
        poli: [
          [200, 370],
          [172, 370],
          [170, 455],
          [200, 455],
        ],
        menos: ["roxo", "rosa", "pele"],
      },
    ],
    a: {
      alE: [75, 197],
      alD: [158, 197],
      golA: [98, 222],
      golB: [136, 222],
      ombE: [58, 238],
      ombD: [176, 238],
      cotE: [28, 312],
      cotD: [208, 312],
      maoE: [42, 428],
      maoD: [202, 428],
      troA: [116, 285],
      troB: [116, 395],
    },
    ca: {},
    cb: {
      alE: [77, 179],
      alD: [156, 179],
      golA: [98, 206],
      golB: [136, 206],
      troA: [116, 278],
      ombE: [63, 207],
      ombD: [171, 207],
      cotE: [32, 281],
      cotD: [204, 281],
      maoE: [45, 398],
      maoD: [199, 398],
    },
    camadas: [
      {
        nome: "bracoE",
        a: {
          partes: [
            [
              ["pele"],
              [
                [0, 195],
                [82, 195],
                [72, 240],
                [62, 290],
                [44, 330],
                [42, 372],
                [60, 392],
                [60, 450],
                [0, 450],
              ],
            ],
          ],
          tambem: [
            [
              ["pele"],
              [
                [60, 195],
                [92, 195],
                [80, 240],
                [60, 240],
              ],
            ],
          ],
        },
        ossos: [
          ["ombE", "cotE", 20],
          ["cotE", "maoE", 18],
        ],
      },
      {
        nome: "bracoD",
        a: {
          partes: [
            [
              ["pele"],
              [
                [241, 195],
                [152, 195],
                [162, 240],
                [174, 290],
                [194, 330],
                [194, 372],
                [180, 392],
                [180, 450],
                [241, 450],
              ],
            ],
          ],
        },
        ossos: [
          ["ombD", "cotD", 20],
          ["cotD", "maoD", 18],
        ],
      },
      {
        nome: "corpo",
        a: {
          partes: "resto",
          refaz: [
            [
              [36, 380],
              [58, 380],
              [61, 462],
              [40, 462],
            ],
            [
              [202, 380],
              [176, 380],
              [172, 462],
              [196, 462],
            ],
          ],
          enche: [
            {
              p: [
                [42, 380],
                [58, 386],
                [61, 450],
                [47, 450],
              ],
              cor: [122, 82, 200],
              livre: true,
            },
            {
              p: [
                [196, 380],
                [176, 386],
                [172, 450],
                [192, 450],
              ],
              cor: [122, 82, 200],
              livre: true,
            },
          ],
        },
        ossos: [
          ["alE", "golA", 5],
          ["golA", "golB", 5],
          ["alD", "golB", 5],
          ["troA", "troB", 60],
        ],
        fixos: [
          [82, 420, 82, 625, 30],
          [160, 420, 160, 625, 30],
        ],
      },
      {
        nome: "cabeca",
        quieta: true,
        a: {
          partes: [
            [
              null,
              [
                [30, 0],
                [205, 0],
                [205, 150],
                [172, 168],
                [150, 184],
                [116, 189],
                [84, 184],
                [60, 168],
                [30, 150],
              ],
            ],
          ],
        },
        fixos: [[116, 50, 116, 180, 60]],
      },
    ],
  },
  {
    /* As mãos entrelaçadas passam na frente do rosto e esticam ACIMA da cabeça,
       que não encolhe mais no caminho: ombro, cotovelo e punho são três juntas. */
    nome: "bracos",
    quadros: 18,
    folga: [40, 0, 0, 0],
    a: {
      topo: [147, 48],
      que: [147, 184],
      ombE: [104, 226],
      ombD: [196, 226],
      cotE: [30, 280],
      cotD: [270, 280],
      punE: [108, 280],
      punD: [192, 280],
      maos: [150, 250],
      maoZ: [150, 290],
      alE: [106, 197],
      alD: [190, 197],
      troA: [148, 280],
      troB: [148, 395],
    },
    b: {
      topo: [146, 88],
      que: [146, 202],
      ombE: [100, 238],
      ombD: [194, 238],
      cotE: [80, 146],
      cotD: [214, 146],
      punE: [117, 58],
      punD: [177, 58],
      maos: [147, 18],
      maoZ: [147, 52],
      alE: [112, 206],
      alD: [186, 206],
      troA: [148, 280],
      troB: [148, 395],
    },
    ca: {},
    cb: {
      topo: [147, 48],
      que: [147, 184],
      ombE: [102, 232],
      ombD: [192, 232],
      cotE: [62, 124],
      cotD: [232, 124],
      punE: [112, 16],
      punD: [182, 16],
      maos: [147, -26],
      maoZ: [147, 9],
      alE: [108, 197],
      alD: [188, 197],
    },
    /* Sem osso rígido: na subida o cotovelo vem para a frente, e de frente o
       braço encurta. */
    camadas: [
      {
        nome: "corpo",
        b: {
          partes: [
            [
              ["rosa", "roxo"],
              [
                [60, 190],
                [235, 190],
                [235, 620],
                [60, 620],
              ],
            ],
            [
              ["bege", "pele"],
              [
                [70, 585],
                [235, 585],
                [235, 647],
                [70, 647],
              ],
            ],
            [
              ["pele", "bege"],
              [
                [122, 206],
                [172, 206],
                [166, 236],
                [128, 236],
              ],
            ],
          ],
        },
        ossos: [
          ["alE", "alD", 4],
          ["troA", "troB", 60],
        ],
        fixos: [
          [110, 420, 108, 625, 28],
          [192, 420, 200, 625, 28],
        ],
      },
      {
        nome: "cabeca",
        quieta: true,
        a: {
          partes: [
            [
              null,
              [
                [60, 0],
                [235, 0],
                [235, 150],
                [200, 172],
                [172, 188],
                [172, 214],
                [122, 214],
                [122, 188],
                [95, 172],
                [60, 150],
              ],
            ],
          ],
        },
        ossos: [["topo", "que", 60]],
      },
      {
        nome: "bicepsE",
        a: {
          partes: [
            [
              ["pele"],
              [
                [0, 195],
                [108, 195],
                [108, 264],
                [74, 264],
                [6, 292],
                [0, 292],
              ],
            ],
          ],
          tambem: [[["pele"], bola(30, 280, 21)]],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [55, 146],
                [97, 146],
                [97, 165],
                [106, 202],
                [112, 215],
                [108, 262],
                [55, 262],
              ],
            ],
          ],
          tambem: [[["pele"], bola(81, 146, 14)]],
        },
        ossos: [["ombE", "cotE", 20]],
      },
      {
        nome: "bicepsD",
        a: {
          partes: [
            [
              ["pele"],
              [
                [298, 195],
                [192, 195],
                [192, 264],
                [226, 264],
                [294, 292],
                [298, 292],
              ],
            ],
          ],
          tambem: [[["pele"], bola(270, 280, 21)]],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [239, 146],
                [197, 146],
                [197, 165],
                [188, 202],
                [182, 215],
                [186, 262],
                [239, 262],
              ],
            ],
          ],
          tambem: [[["pele"], bola(213, 146, 14)]],
        },
        ossos: [["ombD", "cotD", 20]],
      },
      {
        nome: "anteE",
        a: {
          partes: [
            [
              ["pele"],
              [
                [0, 292],
                [6, 292],
                [74, 262],
                [112, 250],
                [112, 312],
                [0, 312],
              ],
            ],
          ],
          tambem: [[["pele"], bola(30, 280, 21)]],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [55, 146],
                [97, 146],
                [100, 110],
                [118, 70],
                [118, 30],
                [55, 60],
              ],
            ],
          ],
          tambem: [[["pele"], bola(81, 146, 14)]],
        },
        ossos: [["cotE", "punE", 18]],
      },
      {
        nome: "anteD",
        a: {
          partes: [
            [
              ["pele"],
              [
                [298, 292],
                [294, 292],
                [226, 262],
                [188, 250],
                [188, 312],
                [298, 312],
              ],
            ],
          ],
          tambem: [[["pele"], bola(270, 280, 21)]],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [239, 146],
                [197, 146],
                [194, 110],
                [176, 70],
                [176, 30],
                [239, 60],
              ],
            ],
          ],
          tambem: [[["pele"], bola(213, 146, 14)]],
        },
        ossos: [["cotD", "punD", 18]],
      },
      {
        nome: "maos",
        a: {
          partes: [
            [
              ["pele"],
              [
                [112, 225],
                [188, 225],
                [188, 312],
                [112, 312],
              ],
            ],
          ],
          tambem: [
            [["pele"], bola(110, 281, 16)],
            [["pele"], bola(190, 281, 16)],
          ],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [112, 0],
                [182, 0],
                [182, 66],
                [112, 66],
              ],
            ],
          ],
          tambem: [
            [["pele"], bola(117, 56, 13)],
            [["pele"], bola(177, 56, 13)],
          ],
        },
        ossos: [["maos", "maoZ", 26]],
      },
    ],
    passagem: [0.3, 0.34],
  },
  {
    /* A cabeça pende em arco, a partir da base do pescoço; o ombro do outro lado
       não sobe junto, e o resto do corpo não se mexe. */
    nome: "pescoco",
    fonte: "a",
    quadros: 12,
    a: { base: [160, 236], mei: [160, 212], topo: [157, 62], que: [159, 198] },
    ca: {},
    cb: { mei: [166, 211], topo: [241, 72], que: [180, 194] },
    pais: { mei: "base", topo: "base", que: "base" },
    camadas: [
      {
        nome: "corpo",
        a: {
          partes: "resto",
          enche: [
            [
              [144, 206],
              [176, 206],
              [188, 228],
              [188, 242],
              [132, 242],
              [132, 228],
            ],
          ],
        },
        fixos: [[160, 260, 160, 640, 200]],
      },
      {
        nome: "cabeca",
        a: {
          partes: [
            [
              null,
              [
                [60, 0],
                [260, 0],
                [260, 165],
                [215, 192],
                [188, 206],
                [188, 226],
                [176, 238],
                [146, 238],
                [134, 226],
                [134, 206],
                [108, 192],
                [60, 165],
              ],
            ],
          ],
        },
        ossos: [
          ["topo", "que", 60],
          ["mei", "base", 12],
        ],
      },
    ],
    peito: { em: [160, 330], raio: [110, 120] },
  },
  {
    /* O tronco dobra no QUADRIL, de costas retas, e a cabeça segue a coluna. */
    nome: "piriforme",
    quadros: 13,
    limpa: [
      {
        figura: 2,
        poli: [
          [61, 318],
          [104, 318],
          [80, 404],
          [61, 404],
        ],
        menos: ["rosa"],
      },
    ],
    a: {
      coq: [72, 48],
      ore: [112, 133],
      base: [128, 214],
      bas2: [130, 226],
      omb: [118, 245],
      quad: [100, 440],
      hemA: [65, 408],
      hemB: [240, 405],
      barA: [205, 280],
      barB: [240, 375],
      cot: [138, 355],
      mao: [248, 428],
      om2: [214, 290],
      ma2: [292, 400],
    },
    b: {
      coq: [240, 103],
      ore: [250, 200],
      base: [240, 264],
      bas2: [240, 276],
      omb: [200, 292],
      quad: [100, 440],
      hemA: [60, 408],
      hemB: [250, 405],
      barA: [262, 300],
      barB: [250, 380],
      cot: [106, 378],
      mao: [232, 430],
      om2: [262, 315],
      ma2: [282, 402],
    },
    ca: {},
    cb: { mao: [240, 428], ma2: [288, 402] },
    pais: { omb: "quad", base: "quad", bas2: "base", ore: "base", coq: "ore" },
    dobra: [["omb", "cot", "mao"]],
    camadas: [
      {
        nome: "cadeira",
        quieta: true,
        b: {
          partes: "resto",
          enche: [
            [
              [200, 402],
              [290, 402],
              [300, 455],
              [200, 460],
            ],
            [
              [70, 405],
              [240, 405],
              [240, 420],
              [70, 420],
            ],
          ],
        },
        fixos: [[180, 280, 180, 640, 300]],
        fixosB: [[176, 280, 176, 640, 300]],
      },
      {
        nome: "bracoLonge",
        a: {
          partes: [
            [
              ["pele"],
              [
                [205, 272],
                [228, 272],
                [312, 385],
                [312, 442],
                [282, 442],
                [262, 402],
                [205, 312],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [252, 285],
                [278, 285],
                [272, 365],
                [306, 392],
                [306, 442],
                [276, 432],
                [254, 400],
                [254, 340],
              ],
            ],
          ],
        },
        ossos: [["om2", "ma2", 14]],
      },
      {
        nome: "tronco",
        a: {
          partes: [
            [
              ["rosa"],
              [
                [40, 195],
                [260, 195],
                [260, 420],
                [40, 420],
              ],
            ],
          ],
          enche: [
            [
              [90, 235],
              [150, 215],
              [185, 330],
              [250, 395],
              [95, 400],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["rosa"],
              [
                [40, 245],
                [290, 245],
                [290, 420],
                [40, 420],
              ],
            ],
            [
              ["pele", "bege", "cabelo"],
              [
                [232, 262],
                [286, 262],
                [286, 312],
                [232, 312],
              ],
            ],
          ],
          enche: [
            [
              [150, 270],
              [215, 262],
              [255, 330],
              [250, 400],
              [90, 400],
              [95, 350],
            ],
          ],
        },
        ossos: [
          ["bas2", "omb", 16],
          ["omb", "quad", 40],
          ["barA", "barB", 16],
          ["hemA", "hemB", 4],
        ],
      },
      {
        nome: "cabeca",
        a: {
          partes: [
            [
              null,
              [
                [0, 0],
                [230, 0],
                [230, 190],
                [160, 200],
                [164, 214],
                [158, 236],
                [138, 230],
                [106, 212],
                [100, 185],
                [0, 185],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              null,
              [
                [180, 40],
                [372, 40],
                [372, 262],
                [300, 272],
                [262, 268],
                [258, 290],
                [236, 282],
                [212, 258],
                [215, 240],
                [180, 230],
              ],
            ],
          ],
        },
        ossos: [
          ["coq", "ore", 60],
          ["base", "bas2", 14],
        ],
      },
      {
        nome: "braco",
        a: {
          partes: [
            [
              ["pele"],
              [
                [84, 216],
                [148, 216],
                [158, 330],
                [232, 382],
                [275, 412],
                [262, 452],
                [225, 446],
                [140, 402],
                [100, 330],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [150, 266],
                [210, 266],
                [218, 322],
                [148, 368],
                [250, 414],
                [258, 456],
                [222, 456],
                [150, 422],
                [88, 386],
                [92, 352],
              ],
            ],
          ],
        },
        ossos: [
          ["omb", "cot", 20],
          ["cot", "mao", 16],
        ],
      },
    ],
    passagem: [0.4, 0.58],
    peito: { em: [180, 350], raio: [100, 100], x: 0.03, y: 0.03 },
  },
  {
    /* Abre bem os dedos e fecha o punho frouxo; o resto do corpo fica quieto. */
    nome: "punho-dedos",
    quadros: 8,
    a: {
      omb: [105, 235],
      pun: [318, 235],
      pal: [345, 235],
      poE: [365, 172],
      poM: [393, 218],
      poB: [376, 266],
      pu2: [318, 205],
      pa2: [336, 200],
      p2E: [346, 166],
      p2M: [384, 178],
      topo: [108, 40],
      que: [140, 172],
    },
    b: {
      omb: [105, 232],
      pun: [312, 234],
      pal: [336, 236],
      poE: [342, 212],
      poM: [361, 236],
      poB: [350, 260],
      pu2: [312, 204],
      pa2: [330, 202],
      p2E: [336, 182],
      p2M: [358, 194],
      topo: [112, 34],
      que: [142, 168],
    },
    cb: { omb: [105, 235], topo: [108, 40], que: [140, 172], pun: [316, 235], pal: [340, 237] },
    ossos: [
      ["topo", "que", 60],
      ["omb", "pun", 18],
      ["pun", "pal", 16],
      ["pal", "poE", 5],
      ["pal", "poM", 5],
      ["pal", "poB", 5],
      ["pu2", "pa2", 10],
      ["pa2", "p2E", 5],
      ["pa2", "p2M", 5],
    ],
    fixos: [
      [110, 280, 110, 400, 45],
      [40, 260, 40, 620, 14],
      [60, 480, 200, 480, 20],
      [245, 450, 245, 610, 24],
      [230, 620, 300, 625, 12],
    ],
    fixosB: [
      [114, 278, 114, 400, 45],
      [38, 256, 38, 620, 14],
      [58, 480, 200, 480, 20],
      [245, 450, 245, 612, 24],
      [230, 622, 300, 628, 12],
    ],
    pos: {
      fixosB: [
        [112, 278, 112, 400, 45],
        [40, 256, 40, 620, 14],
        [60, 480, 200, 480, 20],
        [245, 450, 245, 612, 24],
        [230, 622, 300, 628, 12],
      ],
    },
  },
  {
    /* Gira do meio das costas para cima: o ombro de um lado recua, a cabeça vai
       junto com o ombro, e o quadril não sai do assento. */
    nome: "torcao",
    quadros: 15,
    remendos: [{ figura: 2, em: [2, 210, 62, 285], eixo: 154 }],
    a: {
      cq1: [159, 12],
      cq2: [159, 44],
      ros1: [160, 112],
      ros2: [160, 178],
      rsb1: [106, 112],
      rsb2: [100, 178],
      base: [159, 222],
      ombE: [92, 240],
      cotE: [60, 345],
      maoE: [112, 428],
      ombD: [228, 245],
      cotD: [262, 345],
      maoD: [214, 428],
      alE: [122, 212],
      alD: [196, 212],
      troA: [160, 265],
      troB: [160, 405],
    },
    b: {
      cq1: [203, 24],
      cq2: [184, 56],
      ros1: [106, 112],
      ros2: [104, 178],
      rsb1: [106, 112],
      rsb2: [100, 178],
      base: [150, 222],
      ombE: [98, 262],
      cotE: [78, 322],
      maoE: [48, 226],
      ombD: [222, 252],
      cotD: [226, 350],
      maoD: [138, 428],
      alE: [112, 216],
      alD: [192, 214],
      troA: [152, 268],
      troB: [150, 402],
    },
    ca: { rsb1: [128, 112], rsb2: [122, 178] },
    cb: {},
    dobra: [["ombD", "cotD", "maoD"]],
    pais: { cotE: "ombE", maoE: "cotE" },
    camadas: [
      {
        nome: "cadeira",
        quieta: true,
        b: {
          partes: "resto",
          espelha: { eixo: 154, y0: 200, y1: 436 },
          enche: [
            {
              p: [
                [68, 392],
                [254, 392],
                [252, 456],
                [70, 456],
              ],
              de: ["roxo"],
            },
            {
              p: [
                [154, 220],
                [262, 220],
                [262, 276],
                [154, 276],
              ],
              cor: [226, 200, 168],
            },
          ],
        },
        fixos: [[154, 220, 154, 640, 300]],
      },
      {
        nome: "bracoAtras",
        some: true,
        passagem: [0.51, 0.56],
        b: {
          partes: [
            [
              ["pele"],
              [
                [12, 202],
                [86, 202],
                [100, 250],
                [104, 348],
                [56, 348],
                [54, 262],
                [16, 250],
              ],
            ],
          ],
        },
        ossos: [["cotE", "maoE", 40]],
      },
      {
        nome: "tronco",
        a: {
          partes: [
            [
              ["rosa"],
              [
                [60, 195],
                [260, 195],
                [260, 420],
                [60, 420],
              ],
            ],
            [
              ["pele"],
              [
                [128, 205],
                [190, 205],
                [186, 240],
                [132, 240],
              ],
            ],
          ],
          enche: [
            [
              [92, 235],
              [230, 235],
              [250, 330],
              [246, 402],
              [74, 402],
              [70, 330],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["rosa"],
              [
                [55, 195],
                [255, 195],
                [255, 420],
                [55, 420],
              ],
            ],
            [
              ["pele"],
              [
                [118, 208],
                [186, 208],
                [182, 246],
                [122, 246],
              ],
            ],
          ],
          enche: [
            [
              [110, 235],
              [205, 235],
              [244, 300],
              [246, 398],
              [66, 400],
            ],
          ],
        },
        ossos: [
          ["alE", "alD", 6],
          ["troA", "troB", 60],
        ],
      },
      {
        nome: "cabeca",
        a: {
          partes: [
            [
              null,
              [
                [66, 0],
                [252, 0],
                [252, 165],
                [212, 190],
                [188, 204],
                [186, 222],
                [132, 222],
                [130, 204],
                [106, 190],
                [66, 165],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              null,
              [
                [60, 0],
                [250, 0],
                [250, 190],
                [178, 200],
                [176, 228],
                [124, 228],
                [120, 205],
                [60, 185],
              ],
            ],
          ],
        },
        ossos: [
          ["cq1", "cq2", 26],
          ["ros1", "ros2", 26],
          ["base", "base", 10],
        ],
        ossosB: [
          ["cq1", "cq2", 26],
          ["rsb1", "rsb2", 14],
          ["base", "base", 10],
        ],
        fixos: [
          [78, 90, 80, 165, 3],
          [235, 90, 232, 165, 3],
          [110, 62, 150, 48, 3],
          [130, 205, 188, 205, 3],
        ],
        fixosB: [
          [76, 90, 78, 165, 3],
          [229, 90, 222, 165, 3],
          [100, 62, 140, 46, 3],
          [122, 205, 176, 205, 3],
        ],
      },
      {
        nome: "bicepsE",
        some: true,
        passagem: [0.51, 0.56],
        a: {
          partes: [
            [
              ["pele"],
              [
                [96, 206],
                [112, 214],
                [104, 262],
                [92, 300],
                [74, 346],
                [34, 350],
                [33, 330],
                [57, 272],
                [76, 228],
              ],
            ],
          ],
          tambem: [[["pele"], bola(53, 347, 19)]],
        },
        ossos: [["ombE", "cotE", 22]],
        pos: {
          a: {
            partes: [
              [
                ["pele"],
                [
                  [98, 206],
                  [112, 214],
                  [104, 262],
                  [96, 300],
                  [84, 342],
                  [45, 345],
                  [45, 330],
                  [66, 268],
                  [84, 228],
                ],
              ],
            ],
            tambem: [[["pele"], bola(64, 345, 19)]],
          },
        },
      },
      {
        nome: "anteE",
        some: true,
        passagem: [0.51, 0.56],
        a: {
          partes: [
            [
              ["pele"],
              [
                [34, 350],
                [74, 346],
                [80, 368],
                [100, 392],
                [132, 418],
                [124, 452],
                [66, 452],
                [58, 417],
                [42, 388],
              ],
            ],
          ],
          tambem: [[["pele"], bola(53, 347, 19)]],
        },
        ossos: [["cotE", "maoE", 20]],
        pos: {
          a: {
            partes: [
              [
                ["pele"],
                [
                  [45, 345],
                  [84, 342],
                  [90, 368],
                  [104, 392],
                  [134, 418],
                  [126, 452],
                  [70, 452],
                  [64, 412],
                  [50, 384],
                ],
              ],
            ],
            tambem: [[["pele"], bola(64, 345, 19)]],
          },
        },
      },
      {
        nome: "bracoCruza",
        a: {
          partes: [
            [
              ["pele"],
              [
                [212, 206],
                [226, 212],
                [250, 268],
                [276, 337],
                [270, 380],
                [250, 420],
                [246, 452],
                [185, 452],
                [183, 410],
                [222, 377],
                [236, 337],
                [224, 297],
                [214, 243],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["pele"],
              [
                [200, 214],
                [222, 220],
                [241, 262],
                [241, 345],
                [194, 400],
                [156, 458],
                [100, 446],
                [106, 404],
                [158, 390],
                [203, 330],
                [194, 257],
              ],
            ],
          ],
        },
        ossos: [
          ["ombD", "cotD", 20],
          ["cotD", "maoD", 18],
        ],
      },
    ],
    passagem: [0.51, 0.56],
    peito: { em: [150, 330], raio: [110, 120] },
  },
  {
    /* O círculo do tornozelo: a ponta sobe, vira, desce e volta, com o calcanhar
       no lugar. A ponta para de descer aos 45 graus, que é até onde o pé vai. */
    nome: "tornozelo",
    fonte: "a",
    quadros: 18,
    a: { tor: [368, 474], cal: [384, 494], pon: [402, 412], joe: [235, 442] },
    ciclo: (t, j) => {
      const g = ((-57 - 29 * Math.cos(2 * Math.PI * t)) * Math.PI) / 180;
      const r = 71 * (1 - 0.1 * Math.sin(2 * Math.PI * t));
      return { pon: [j.tor[0] + r * Math.cos(g), j.tor[1] + r * Math.sin(g)] };
    },
    ossos: [
      ["tor", "pon", 16],
      ["joe", "tor", 22],
      ["tor", "cal", 8],
    ],
    fixos: [
      [320, 520, 440, 520, 16],
      [330, 560, 330, 620, 8],
      [440, 560, 440, 620, 8],
      [100, 60, 130, 380, 60],
      [210, 480, 220, 620, 20],
      [100, 440, 220, 440, 20],
    ],
    pos: { a: { tor: [370, 476], cal: [388, 497], pon: [404, 412] } },
  },
  {
    /* As mãos e os joelhos não saem do lugar: quem viaja é o quadril, até perto
       dos calcanhares. A arte levava as mãos para a frente. */
    nome: "balanco",
    corpos: [""],
    fonte: "a",
    quadros: 17,
    a: {
      quad: [232, 180],
      joe: [240, 302],
      omb: [404, 165],
      cosA: [262, 134],
      cosB: [396, 122],
      barA: [285, 250],
      barB: [372, 212],
      coq: [460, 42],
      ore: [462, 102],
      base: [428, 148],
      pun: [416, 312],
      cot: [410, 240],
    },
    ca: {},
    cb: {
      quad: [134, 238],
      omb: [298, 228],
      cosA: [164, 192],
      cosB: [290, 185],
      barA: [198, 284],
      barB: [270, 264],
      base: [322, 211],
      ore: [360, 169],
      coq: [360, 109],
    },
    pais: { ore: "base", coq: "ore" },
    dobra: [["omb", "cot", "pun", true, [-0.4, 1]]],
    camadas: [
      {
        nome: "tapete",
        quieta: true,
        a: {
          partes: [
            [
              ["verde"],
              [
                [0, 295],
                [599, 295],
                [599, 366],
                [0, 366],
              ],
            ],
          ],
          enche: [
            [
              [40, 312],
              [560, 312],
              [580, 345],
              [20, 345],
            ],
          ],
        },
        fixos: [[20, 345, 575, 345, 40]],
      },
      {
        nome: "canela",
        quieta: true,
        a: {
          partes: [
            [
              ["roxo", "bege", "pele"],
              [
                [40, 258],
                [205, 258],
                [222, 282],
                [240, 300],
                [240, 342],
                [40, 342],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(240, 302, 33)]],
        },
        fixos: [[60, 315, 250, 315, 40]],
      },
      {
        nome: "maoLonge",
        quieta: true,
        a: {
          partes: [
            [
              ["pele"],
              [
                [426, 292],
                [482, 292],
                [482, 318],
                [440, 314],
                [426, 314],
              ],
            ],
          ],
          enche: [
            [
              [405, 296],
              [436, 296],
              [436, 314],
              [405, 314],
            ],
          ],
        },
        fixos: [[420, 305, 480, 305, 20]],
      },
      {
        nome: "bacia",
        a: {
          partes: [
            [
              ["roxo"],
              [
                [180, 120],
                [272, 120],
                [277, 170],
                [236, 178],
                [192, 182],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(236, 182, 46)]],
        },
        ossos: [["quad", "omb", 46]],
      },
      {
        nome: "cabeca",
        a: {
          partes: [
            [
              null,
              [
                [408, 0],
                [550, 0],
                [550, 175],
                [440, 175],
                [430, 160],
                [418, 126],
                [418, 100],
              ],
            ],
          ],
          enche: [
            [
              [405, 126],
              [432, 126],
              [432, 160],
              [405, 160],
            ],
          ],
        },
        ossos: [
          ["coq", "ore", 50],
          ["base", "ore", 10],
        ],
      },
      {
        nome: "tronco",
        a: {
          partes: "resto",
          enche: [
            [
              [374, 126],
              [424, 128],
              [431, 150],
              [429, 182],
              [408, 206],
              [374, 214],
            ],
            {
              p: [
                [256, 134],
                [275, 134],
                [275, 245],
                [264, 240],
              ],
              de: ["rosa"],
            },
          ],
        },
        ossos: [
          ["cosA", "cosB", 10],
          ["quad", "omb", 30],
          ["barA", "barB", 12],
        ],
      },
      {
        nome: "coxa",
        a: {
          partes: [
            [
              ["roxo"],
              [
                [192, 182],
                [236, 178],
                [277, 170],
                [290, 262],
                [280, 345],
                [240, 345],
                [222, 282],
                [204, 262],
                [180, 210],
              ],
            ],
          ],
          tambem: [
            [["roxo"], bola(240, 302, 33)],
            [["roxo"], bola(236, 182, 46)],
          ],
        },
        ossos: [["quad", "joe", 40]],
      },
      {
        nome: "mao",
        quieta: true,
        a: {
          partes: [
            [
              ["pele"],
              [
                [396, 304],
                [440, 304],
                [492, 318],
                [492, 350],
                [396, 350],
              ],
            ],
          ],
        },
        fixos: [[410, 328, 480, 328, 20]],
      },
      {
        nome: "ante",
        a: {
          partes: [
            [
              ["pele"],
              [
                [384, 238],
                [434, 238],
                [434, 306],
                [396, 306],
              ],
            ],
          ],
          tambem: [
            [["pele"], bola(410, 240, 22)],
            [["pele"], bola(415, 310, 15)],
          ],
        },
        ossos: [["cot", "pun", 20]],
      },
      {
        nome: "biceps",
        a: {
          partes: [
            [
              ["pele"],
              [
                [374, 134],
                [430, 134],
                [434, 238],
                [384, 238],
              ],
            ],
          ],
          tambem: [[["pele"], bola(410, 240, 22)]],
        },
        ossos: [["omb", "cot", 20]],
      },
    ],
  },
  {
    /* Uma vértebra depois da outra: a lombar arredonda, o queixo vai ao peito, e
       os braços e as coxas ficam em pé. */
    nome: "gatocamelo",
    corpos: [""],
    quadros: 13,
    a: {
      cos1: [256, 133],
      cos2: [310, 137],
      cos3: [362, 126],
      cos4: [408, 122],
      hemB: [272, 245],
      bar0: [306, 258],
      axi: [382, 216],
      omb: [404, 165],
      cot: [410, 240],
      pun: [414, 312],
      coq: [460, 42],
      ore: [462, 102],
      base: [428, 148],
      glu: [196, 185],
      coxA: [262, 160],
    },
    b: {
      cos1: [236, 116],
      cos2: [290, 80],
      cos3: [350, 66],
      cos4: [406, 92],
      hemB: [268, 226],
      bar0: [302, 232],
      axi: [366, 186],
      omb: [394, 140],
      cot: [404, 230],
      pun: [410, 312],
      coq: [490, 88],
      ore: [462, 144],
      base: [418, 134],
      glu: [194, 180],
      coxA: [250, 160],
    },
    ca: {},
    cb: {},
    pais: { ore: "base", coq: "ore" },
    camadas: [
      {
        nome: "tapete",
        quieta: true,
        a: {
          partes: [
            [
              ["verde"],
              [
                [0, 295],
                [599, 295],
                [599, 366],
                [0, 366],
              ],
            ],
          ],
          enche: [
            [
              [40, 312],
              [560, 312],
              [580, 345],
              [20, 345],
            ],
          ],
        },
        fixos: [[20, 345, 575, 345, 40]],
      },
      {
        nome: "maoLonge",
        quieta: true,
        a: {
          partes: [
            [
              ["pele"],
              [
                [426, 292],
                [482, 292],
                [482, 318],
                [440, 314],
                [426, 314],
              ],
            ],
          ],
        },
        fixos: [[420, 305, 480, 305, 20]],
      },
      {
        nome: "cabeca",
        a: {
          partes: [
            [
              null,
              [
                [408, 0],
                [550, 0],
                [550, 175],
                [440, 175],
                [430, 160],
                [418, 126],
                [418, 100],
              ],
            ],
          ],
          enche: [
            [
              [405, 126],
              [432, 126],
              [432, 160],
              [405, 160],
            ],
          ],
        },
        ossos: [
          ["coq", "ore", 50],
          ["base", "ore", 10],
        ],
      },
      {
        nome: "pernas",
        a: {
          partes: [
            [
              ["roxo", "bege", "pele"],
              [
                [40, 120],
                [290, 120],
                [290, 262],
                [280, 345],
                [40, 345],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["roxo", "bege", "pele"],
              [
                [36, 100],
                [285, 100],
                [285, 262],
                [280, 345],
                [36, 345],
              ],
            ],
          ],
        },
        ossos: [
          ["cos1", "coxA", 6],
          ["glu", "glu", 10],
        ],
        fixos: [
          [240, 260, 242, 320, 34],
          [60, 315, 240, 315, 30],
        ],
        fixosB: [
          [238, 260, 240, 320, 34],
          [56, 315, 238, 315, 30],
        ],
      },
      {
        nome: "tronco",
        a: {
          partes: [
            [
              ["rosa"],
              [
                [200, 60],
                [450, 60],
                [450, 280],
                [200, 280],
              ],
            ],
          ],
          enche: [
            [
              [374, 126],
              [424, 128],
              [431, 150],
              [429, 182],
              [408, 206],
              [374, 214],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["rosa"],
              [
                [200, 40],
                [440, 40],
                [440, 260],
                [200, 260],
              ],
            ],
          ],
          enche: [
            [
              [362, 106],
              [412, 104],
              [421, 125],
              [419, 160],
              [400, 184],
              [362, 190],
            ],
          ],
        },
        ossos: [
          ["cos1", "cos2", 16],
          ["cos2", "cos3", 16],
          ["cos3", "cos4", 16],
          ["hemB", "bar0", 14],
          ["bar0", "axi", 14],
        ],
      },
      {
        nome: "mao",
        quieta: true,
        a: {
          partes: [
            [
              ["pele"],
              [
                [396, 304],
                [440, 304],
                [492, 318],
                [492, 350],
                [396, 350],
              ],
            ],
          ],
        },
        fixos: [[410, 328, 480, 328, 20]],
      },
      {
        nome: "ante",
        a: {
          partes: [
            [
              ["pele"],
              [
                [384, 238],
                [434, 238],
                [434, 306],
                [396, 306],
              ],
            ],
          ],
          tambem: [
            [["pele"], bola(410, 240, 22)],
            [["pele"], bola(415, 310, 15)],
          ],
        },
        ossos: [["cot", "pun", 20]],
      },
      {
        nome: "biceps",
        a: {
          partes: [
            [
              ["pele"],
              [
                [374, 134],
                [430, 134],
                [434, 238],
                [384, 238],
              ],
            ],
          ],
          tambem: [[["pele"], bola(410, 240, 22)]],
        },
        ossos: [["omb", "cot", 20]],
      },
    ],
    passagem: [0.42, 0.6],
  },
  {
    /* Os joelhos caem pelo próprio peso, em volta do quadril; os pés e as mãos
       não se mexem. */
    nome: "quadril",
    corpos: [""],
    quadros: 12,
    a: {
      quE: [226, 428],
      quD: [342, 428],
      joE: [88, 430],
      joD: [482, 430],
      peE: [220, 480],
      peD: [350, 480],
    },
    b: {},
    ca: { joE: [128, 352], joD: [440, 352], quE: [232, 432], quD: [336, 432] },
    cb: {},
    pais: { joE: "quE", joD: "quD" },
    /* O tapete é o da primeira figura: a sombra da segunda não anda com ela. */
    limpa: [
      {
        figura: 2,
        poli: [
          [0, 462],
          [575, 462],
          [575, 534],
          [0, 534],
        ],
        menos: ["roxo", "bege", "pele"],
      },
    ],
    camadas: [
      {
        nome: "tapete",
        quieta: true,
        a: {
          partes: [
            [
              ["verde"],
              [
                [0, 470],
                [575, 470],
                [575, 534],
                [0, 534],
              ],
            ],
          ],
          enche: [
            {
              p: [
                [70, 479],
                [505, 479],
                [505, 500],
                [370, 514],
                [200, 514],
                [70, 500],
              ],
              de: ["verde"],
              livre: true,
            },
          ],
        },
        fixos: [[20, 510, 550, 510, 60]],
      },
      {
        nome: "pernaE",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [30, 380],
                [214, 380],
                [236, 420],
                [214, 506],
                [92, 499],
                [58, 476],
                [30, 450],
              ],
            ],
          ],
          enche: [
            [
              [195, 398],
              [282, 398],
              [282, 456],
              [195, 470],
            ],
          ],
        },
        ossos: [
          ["quE", "joE", 26],
          ["joE", "peE", 22],
        ],
      },
      {
        nome: "pernaD",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [545, 380],
                [356, 380],
                [334, 420],
                [356, 506],
                [478, 499],
                [512, 476],
                [545, 450],
              ],
            ],
          ],
          enche: [
            [
              [372, 398],
              [286, 398],
              [286, 456],
              [372, 470],
            ],
          ],
        },
        ossos: [
          ["quD", "joD", 26],
          ["joD", "peD", 22],
        ],
      },
      { nome: "corpo", b: { partes: "resto" }, fixos: [[283, 50, 283, 500, 200]] },
    ],
    peito: { em: [283, 320], raio: [120, 120] },
  },
  {
    /* A coxa sobe em volta do quadril e o joelho vai NA DIREÇÃO do peito, por
       fora da barriga. A arte o deixava apontado para o teto. */
    nome: "joelho-ao-peito",
    quadros: 19,
    folga: [14, 0, 0, 0],
    a: {
      quad: [284, 160],
      joe: [196, 182],
      tor: [112, 197],
      pe: [46, 202],
      omb: [412, 112],
      cot: [355, 68],
      mao: [300, 26],
    },
    b: {
      quad: [262, 178],
      joe: [316, 52],
      tor: [236, 118],
      pe: [184, 146],
      omb: [412, 120],
      cot: [355, 68],
      mao: [300, 28],
    },
    ca: { quad: [278, 162], omb: [414, 126], cot: [368, 80], mao: [312, 118] },
    cb: {
      quad: [272, 180],
      joe: [348, 66],
      tor: [262, 122],
      pe: [206, 142],
      cot: [392, 80],
      mao: [338, 36],
      omb: [414, 126],
    },
    pais: { joe: "quad", tor: "joe", pe: "tor" },
    dobra: [["omb", "cot", "mao", true, [0.3, -1]]],
    camadas: [
      {
        nome: "pe",
        a: {
          partes: [
            [
              ["bege", "pele"],
              [
                [25, 180],
                [112, 180],
                [112, 213],
                [25, 213],
              ],
            ],
          ],
        },
        b: {
          partes: [
            [
              ["bege", "pele"],
              [
                [160, 92],
                [262, 92],
                [252, 150],
                [215, 172],
                [160, 168],
              ],
            ],
          ],
        },
        ossos: [["tor", "pe", 18]],
      },
      {
        nome: "coxa",
        so: "a",
        a: {
          partes: [
            [
              ["roxo"],
              [
                [172, 148],
                [292, 100],
                [292, 197],
                [262, 197],
                [186, 210],
                [188, 165],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(196, 182, 22)]],
          enche: [
            {
              p: [
                [250, 112],
                [306, 104],
                [322, 132],
                [326, 160],
                [300, 184],
                [258, 197],
              ],
              cor: [122, 80, 202],
            },
            { p: bola(198, 184, 24), cor: [122, 80, 202], livre: true },
          ],
        },
        b: {
          partes: [
            [
              ["roxo"],
              [
                [345, 62],
                [345, 100],
                [290, 112],
                [280, 140],
                [272, 192],
                [236, 186],
                [232, 130],
                [262, 128],
                [312, 74],
              ],
            ],
          ],
        },
        ossos: [["quad", "joe", 30]],
      },
      {
        nome: "canela",
        a: {
          partes: [
            [
              ["roxo"],
              [
                [172, 148],
                [188, 165],
                [186, 210],
                [108, 214],
                [108, 175],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(196, 182, 22)]],
        },
        b: {
          partes: [
            [
              ["roxo"],
              [
                [262, 40],
                [335, 18],
                [345, 62],
                [312, 74],
                [262, 128],
                [228, 100],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(314, 56, 30)]],
          refaz: [bola(312, 42, 28)],
          enche: [
            { p: bola(314, 56, 30), cor: [128, 86, 208] },
            {
              p: [
                [270, 52],
                [314, 26],
                [314, 86],
                [270, 76],
              ],
              cor: [128, 86, 208],
            },
          ],
        },
        ossos: [["joe", "tor", 22]],
      },
      {
        nome: "corpo",
        b: {
          partes: "resto",
          enche: [
            {
              p: [
                [286, 122],
                [312, 103],
                [336, 97],
                [345, 100],
                [345, 130],
                [290, 140],
              ],
              de: ["rosa"],
            },
            {
              p: [
                [378, 111],
                [400, 116],
                [430, 107],
                [438, 135],
                [385, 138],
              ],
              de: ["rosa"],
            },
          ],
        },
        fixos: [[20, 258, 610, 258, 300]],
      },
      {
        nome: "ante",
        b: {
          partes: [
            [
              ["pele"],
              [
                [258, 0],
                [330, 0],
                [370, 52],
                [345, 85],
                [322, 62],
                [262, 66],
              ],
            ],
          ],
          tambem: [[["pele"], bola(355, 67, 19)]],
        },
        ossos: [["cot", "mao", 22]],
      },
      {
        nome: "biceps",
        b: {
          partes: [
            [
              ["pele"],
              [
                [370, 52],
                [436, 100],
                [432, 132],
                [384, 122],
                [345, 85],
              ],
            ],
          ],
          tambem: [[["pele"], bola(355, 67, 19)]],
        },
        ossos: [["omb", "cot", 22]],
      },
    ],
    passagem: [0.45, 0.49],
    peito: { em: [370, 170], raio: [110, 80], x: 0.02, y: 0.04 },
    pos: {
      a: { quad: [290, 168], omb: [418, 112] },
      b: {
        quad: [268, 180],
        joe: [320, 52],
        tor: [240, 118],
        pe: [188, 146],
        omb: [418, 120],
        cot: [360, 68],
        mao: [304, 28],
      },
      ca: { quad: [282, 168], omb: [420, 126], cot: [374, 84], mao: [318, 126] },
      cb: {
        quad: [280, 180],
        joe: [354, 66],
        tor: [268, 122],
        pe: [212, 142],
        cot: [398, 80],
        mao: [344, 36],
        omb: [420, 126],
      },
    },
  },
  {
    /* Um aperto de verdade é curto: o joelho desce um dedo e o travesseiro cede. */
    nome: "travesseiro-entre-joelhos",
    fonte: "b",
    quadros: 7,
    b: {
      quad: [272, 82],
      joe: [196, 70],
      tor: [104, 112],
      pe: [40, 138],
      trA: [118, 118],
      trB: [186, 98],
      trC: [248, 112],
    },
    ca: {
      quad: [272, 78],
      joe: [192, 50],
      tor: [102, 102],
      pe: [40, 134],
      trA: [116, 104],
      trB: [186, 78],
      trC: [248, 100],
    },
    cb: { quad: [272, 82], joe: [196, 73], tor: [104, 113], pe: [40, 138], trB: [186, 101] },
    ossos: [
      ["quad", "joe", 20],
      ["joe", "tor", 20],
      ["tor", "pe", 16],
      ["trA", "trB", 2],
      ["trB", "trC", 2],
    ],
    fixos: [
      [110, 152, 250, 156, 4],
      [110, 172, 260, 172, 16],
      [300, 60, 300, 180, 20],
      [30, 170, 95, 170, 14],
      [20, 205, 600, 205, 8],
      [340, 100, 600, 130, 60],
    ],
  },
  {
    /* O pé de trás SAI do chão, dá o passo e assenta o calcanhar; o da frente não
       anda, e é o joelho dele que dobra. */
    nome: "panturrilha-parede",
    fonte: "b",
    quadros: 17,
    folga: [12, 0, 0, 0],
    parede: { em: [398, 22, 482, 626], livre: 0, corte: 0 },
    b: {
      topo: [270, 100],
      que: [318, 208],
      base: [255, 222],
      omb: [246, 238],
      quad: [196, 368],
      hemA: [165, 340],
      hemB: [262, 390],
      barA: [282, 290],
      barB: [296, 362],
      cot: [320, 252],
      mao: [396, 218],
      quF: [225, 398],
      joF: [318, 430],
      toF: [314, 540],
      ptF: [370, 575],
      caF: [298, 575],
      quT: [190, 385],
      joT: [108, 476],
      toT: [44, 540],
      ptT: [90, 576],
      caT: [18, 572],
    },
    ca: {
      topo: [246, 73],
      que: [306, 177],
      base: [252, 205],
      omb: [250, 223],
      quad: [256, 360],
      hemA: [220, 340],
      hemB: [316, 368],
      barA: [304, 268],
      barB: [332, 338],
      cot: [330, 254],
      mao: [396, 230],
      quF: [268, 374],
      joF: [280, 476],
      toF: [266, 572],
      ptF: [322, 605],
      caF: [250, 605],
      quT: [256, 372],
      joT: [260, 476],
      toT: [254, 572],
      ptT: [308, 605],
      caT: [236, 605],
    },
    cb: {
      topo: [270, 124],
      que: [316, 232],
      base: [255, 246],
      omb: [246, 262],
      quad: [192, 394],
      hemA: [162, 366],
      hemB: [258, 416],
      barA: [281, 314],
      barB: [293, 388],
      cot: [320, 272],
      mao: [396, 230],
      quF: [216, 424],
      joF: [290, 464],
      toF: [266, 572],
      ptF: [322, 605],
      caF: [250, 605],
      quT: [186, 411],
      joT: [106, 503],
      toT: [44, 569],
      ptT: [90, 605],
      caT: [18, 603],
    },
    pais: { topo: "base", que: "base" },
    passo: { toT: 22, ptT: 28, caT: 16, joT: 14 },
    dobra: [["quF", "joF", "toF", true, [1, 0]]],
    camadas: [
      {
        nome: "peDaFrente",
        b: {
          partes: [
            [
              ["bege", "pele"],
              [
                [282, 535],
                [386, 535],
                [386, 600],
                [282, 600],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(313, 538, 17)]],
        },
        ossos: [["caF", "ptF", 14]],
      },
      {
        nome: "canelaDaFrente",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [356, 424],
                [356, 548],
                [280, 548],
                [284, 470],
                [300, 452],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(316, 430, 31)]],
        },
        ossos: [["joF", "toF", 20]],
      },
      {
        nome: "coxaDaFrente",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [204, 404],
                [262, 392],
                [300, 378],
                [350, 396],
                [356, 424],
                [300, 452],
                [284, 470],
                [270, 440],
                [204, 420],
              ],
            ],
          ],
          tambem: [[["roxo"], bola(316, 430, 31)]],
          enche: [
            [
              [200, 366],
              [240, 364],
              [300, 384],
              [302, 400],
              [240, 425],
              [200, 420],
            ],
          ],
        },
        ossos: [["quF", "joF", 26]],
      },
      {
        nome: "pernaDeTras",
        b: {
          partes: [
            [
              ["roxo"],
              [
                [20, 330],
                [180, 330],
                [270, 392],
                [206, 418],
                [120, 500],
                [72, 556],
                [20, 540],
              ],
            ],
            [
              ["bege", "pele"],
              [
                [0, 520],
                [104, 520],
                [104, 600],
                [0, 600],
              ],
            ],
          ],
          enche: [
            [
              [165, 325],
              [260, 340],
              [270, 395],
              [190, 410],
            ],
          ],
        },
        ossos: [
          ["quT", "joT", 28],
          ["joT", "toT", 20],
          ["caT", "ptT", 14],
          ["hemA", "hemB", 4],
        ],
      },
      {
        nome: "semParede",
        some: true,
        b: {
          partes: [
            [
              ["bege"],
              [
                [390, 0],
                [486, 0],
                [486, 626],
                [390, 626],
              ],
            ],
          ],
        },
        vazia: true,
        fixos: [[430, 10, 430, 600, 40]],
      },
      {
        nome: "tronco",
        b: {
          partes: "resto",
          enche: [
            [
              [225, 212],
              [272, 215],
              [285, 270],
              [230, 272],
            ],
          ],
        },
        ossos: [
          ["topo", "que", 56],
          ["base", "omb", 14],
          ["omb", "quad", 36],
          ["barA", "barB", 20],
          ["hemA", "hemB", 4],
        ],
      },
      {
        nome: "braco",
        b: {
          partes: [
            [
              ["pele"],
              [
                [222, 212],
                [272, 212],
                [300, 232],
                [380, 220],
                [378, 160],
                [420, 160],
                [420, 252],
                [322, 272],
                [226, 264],
              ],
            ],
          ],
        },
        ossos: [
          ["omb", "cot", 20],
          ["cot", "mao", 18],
        ],
      },
    ],
    peito: { em: [255, 340], raio: [80, 90] },
  },
  {
    /* Os pés já estão um passo atrás e as mãos presas na parede: quem anda é o
       quadril, para trás, e o peito desce entre os braços. */
    nome: "costelas-parede",
    corpos: [""],
    quadros: 13,
    a: {
      topo: [268, 72],
      que: [310, 170],
      base: [240, 196],
      omb: [192, 254],
      quad: [72, 335],
      barA: [178, 310],
      barB: [112, 375],
      cot: [270, 200],
      mao: [338, 90],
      joe: [60, 460],
      tor: [66, 555],
    },
    b: {
      topo: [278, 135],
      que: [285, 245],
      base: [212, 238],
      omb: [192, 254],
      quad: [72, 335],
      barA: [178, 310],
      barB: [112, 375],
      cot: [270, 200],
      mao: [338, 90],
      joe: [60, 460],
      tor: [66, 555],
    },
    ca: {
      topo: [272, 68],
      que: [313, 166],
      base: [246, 198],
      omb: [230, 214],
      quad: [132, 335],
      barA: [226, 279],
      barB: [182, 361],
      joe: [94, 460],
    },
    cb: {},
    pais: { quad: "tor", topo: "base", que: "base" },
    dobra: [["omb", "cot", "mao", true, [0, 1]]],
    camadas: [
      {
        nome: "parede",
        quieta: true,
        b: {
          partes: [
            [
              ["bege"],
              [
                [337, 0],
                [427, 0],
                [427, 601],
                [337, 601],
              ],
            ],
          ],
          enche: [
            [
              [342, 40],
              [364, 40],
              [364, 130],
              [342, 130],
            ],
          ],
        },
        fixos: [[380, 10, 380, 590, 50]],
      },
      {
        nome: "pernas",
        b: {
          partes: [
            [
              ["roxo", "bege"],
              [
                [0, 270],
                [60, 280],
                [110, 400],
                [140, 560],
                [140, 601],
                [0, 601],
              ],
            ],
          ],
          enche: [
            [
              [45, 288],
              [85, 300],
              [92, 380],
              [70, 380],
            ],
          ],
        },
        ossos: [
          ["quad", "joe", 36],
          ["joe", "tor", 28],
        ],
        fixos: [[48, 578, 120, 582, 16]],
      },
      {
        nome: "cabeca",
        passagem: [0.51, 0.57],
        a: {
          partes: [
            [
              null,
              [
                [222, 48],
                [310, 48],
                [326, 120],
                [320, 176],
                [256, 196],
                [222, 196],
              ],
            ],
          ],
          enche: [
            {
              p: [
                [290, 96],
                [318, 100],
                [338, 130],
                [338, 156],
                [300, 156],
              ],
              cor: [92, 54, 43],
              livre: true,
            },
            {
              p: [
                [296, 156],
                [336, 156],
                [334, 176],
                [318, 190],
                [256, 198],
                [256, 190],
                [310, 180],
              ],
              cor: [226, 154, 88],
              livre: true,
            },
          ],
        },
        b: {
          partes: [
            [
              null,
              [
                [216, 118],
                [330, 118],
                [330, 272],
                [262, 276],
                [216, 262],
                [204, 240],
                [210, 200],
              ],
            ],
          ],
          enche: [
            { p: bola(276, 146, 22), cor: [98, 60, 48] },
            {
              p: [
                [222, 194],
                [262, 168],
                [296, 158],
                [316, 174],
                [328, 200],
                [300, 216],
                [262, 233],
                [224, 236],
              ],
              cor: [98, 60, 48],
            },
            {
              p: [
                [222, 238],
                [262, 233],
                [300, 216],
                [312, 240],
                [262, 266],
                [214, 258],
              ],
              cor: [226, 154, 88],
            },
          ],
        },
        ossos: [
          ["topo", "que", 50],
          ["base", "base", 8],
        ],
      },
      {
        nome: "corpo",
        b: {
          partes: "resto",
          enche: [
            [
              [165, 225],
              [215, 218],
              [222, 262],
              [165, 275],
            ],
          ],
        },
        ossos: [
          ["base", "omb", 14],
          ["omb", "quad", 36],
          ["barA", "barB", 16],
        ],
      },
      {
        nome: "ante",
        b: {
          partes: [
            [
              ["pele"],
              [
                [246, 178],
                [292, 140],
                [304, 104],
                [304, 40],
                [360, 40],
                [360, 124],
                [322, 174],
                [290, 214],
              ],
            ],
          ],
          tambem: [[["pele"], bola(270, 198, 22)]],
        },
        ossos: [["cot", "mao", 22]],
      },
      {
        nome: "biceps",
        b: {
          partes: [
            [
              ["pele"],
              [
                [162, 228],
                [204, 206],
                [246, 178],
                [290, 214],
                [262, 230],
                [214, 276],
                [162, 276],
              ],
            ],
          ],
          tambem: [[["pele"], bola(270, 198, 22)]],
        },
        ossos: [["omb", "cot", 22]],
      },
    ],
    peito: { em: [150, 310], raio: [100, 80], x: 0.02, y: 0.04 },
  },
  {
    /* Quem faz o círculo é a BACIA, e a bola rola junto; os pés e a cabeça ficam.
       Antes a figura inteira tombava em volta dos pés. */
    nome: "circulos-bola",
    corpos: [""],
    fonte: "a",
    quadros: 18,
    a: {
      pesc: [237, 215],
      bac: [245, 405],
      quE: [205, 428],
      quD: [285, 428],
      joE: [96, 466],
      joD: [404, 466],
      toE: [70, 590],
      toD: [412, 590],
      boT: [245, 450],
      boB: [245, 628],
      omE: [172, 232],
      omD: [304, 232],
      coE: [132, 330],
      coD: [356, 330],
      maE: [98, 440],
      maD: [396, 440],
    },
    ciclo: (t, j) => {
      const [x, y] = [Math.cos(2 * Math.PI * t - Math.PI), Math.sin(2 * Math.PI * t - Math.PI)];
      const anda = (n, dx, dy) => [n, [j[n][0] + dx * x, j[n][1] + dy * y]];
      return Object.fromEntries([
        anda("pesc", 0, 1),
        anda("bac", 24, 7),
        anda("quE", 24, 7),
        anda("quD", 24, 7),
        anda("joE", 6, 2),
        anda("joD", 6, 2),
        anda("boT", 23, 6),
        anda("boB", 18, 0),
        anda("omE", 1, 1),
        anda("omD", 1, 1),
        anda("maE", 6, 2),
        anda("maD", 6, 2),
        anda("coE", 3, 1),
        anda("coD", 3, 1),
      ]);
    },
    camadas: [
      {
        nome: "bola",
        a: {
          partes: [
            [
              ["amarelo", "pele", "cabelo", "bege"],
              [
                [108, 440],
                [350, 440],
                [354, 640],
                [100, 640],
              ],
            ],
          ],
          enche: [{ p: elipse(234, 540, 120, 97), cor: [236, 168, 52], livre: true }],
        },
        ossos: [["boT", "boB", 100]],
      },
      {
        nome: "reflexo",
        vazia: true,
        a: {
          partes: [
            [
              ["amarelo", "pele", "cabelo", "bege"],
              [
                [348, 440],
                [392, 470],
                [392, 580],
                [348, 600],
              ],
            ],
          ],
        },
      },
      {
        nome: "pernas",
        a: {
          partes: [
            [
              ["roxo"],
              [
                [40, 385],
                [440, 385],
                [440, 595],
                [340, 595],
                [370, 520],
                [320, 445],
                [170, 445],
                [115, 520],
                [120, 595],
                [40, 595],
              ],
            ],
            [
              ["bege"],
              [
                [0, 580],
                [100, 580],
                [100, 650],
                [0, 650],
              ],
            ],
            [
              ["bege"],
              [
                [365, 580],
                [460, 580],
                [460, 650],
                [365, 650],
              ],
            ],
          ],
          enche: [
            [
              [170, 392],
              [325, 392],
              [330, 440],
              [165, 440],
            ],
            [
              [62, 452],
              [72, 432],
              [98, 416],
              [128, 406],
              [142, 402],
              [135, 470],
              [66, 480],
            ],
            [
              [428, 452],
              [418, 432],
              [392, 416],
              [362, 406],
              [340, 398],
              [345, 470],
              [424, 480],
            ],
          ],
        },
        ossos: [
          ["quE", "joE", 26],
          ["quD", "joD", 26],
          ["joE", "toE", 22],
          ["joD", "toD", 22],
        ],
        fixos: [
          [20, 630, 85, 630, 16],
          [375, 630, 445, 630, 16],
        ],
      },
      {
        nome: "tronco",
        a: {
          partes: "resto",
          enche: [
            [
              [178, 210],
              [298, 210],
              [297, 262],
              [300, 285],
              [322, 300],
              [332, 330],
              [336, 385],
              [320, 385],
              [310, 300],
              [178, 290],
              [172, 270],
            ],
          ],
        },
        ossos: [["pesc", "bac", 90]],
      },
      {
        nome: "cabeca",
        quieta: true,
        a: {
          partes: [
            [
              null,
              [
                [145, 0],
                [315, 0],
                [315, 150],
                [290, 172],
                [262, 188],
                [262, 212],
                [212, 212],
                [212, 188],
                [185, 172],
                [145, 150],
              ],
            ],
          ],
        },
        fixos: [[237, 50, 237, 200, 80]],
      },
      {
        nome: "bracoE",
        a: {
          partes: [
            [
              ["pele"],
              [
                [30, 470],
                [30, 380],
                [84, 300],
                [140, 200],
                [192, 200],
                [184, 270],
                [150, 340],
                [140, 470],
              ],
            ],
          ],
        },
        ossos: [
          ["omE", "coE", 18],
          ["coE", "maE", 16],
        ],
      },
      {
        nome: "bracoD",
        a: {
          partes: [
            [
              ["pele"],
              [
                [446, 470],
                [446, 380],
                [392, 300],
                [336, 200],
                [284, 200],
                [292, 270],
                [326, 340],
                [336, 470],
              ],
            ],
          ],
        },
        ossos: [
          ["omD", "coD", 18],
          ["coD", "maD", 16],
        ],
      },
    ],
  },
  {
    /* O ar entra e as COSTELAS abrem para os lados; os ombros não sobem. O começo
       é o peito cheio, porque a primeira instrução é puxar o ar. */
    nome: "respirar",
    fonte: "a",
    quadros: 8,
    a: { x: [160, 100], y: [160, 101] },
    ossos: [],
    fixos: [
      [160, 60, 160, 180, 60],
      [160, 560, 160, 600, 60],
    ],
    sopros: [{ em: [156, 300], raio: [150, 130], de: [0.085, 0.045], ate: [-0.02, -0.01] }],
  },
  {
    /* A barriga sobe com o ar e desce quando ele sai. */
    nome: "deitada",
    fonte: "a",
    quadros: 7,
    a: { x: [160, 100], y: [160, 101] },
    ossos: [],
    fixos: [
      [20, 215, 600, 215, 10],
      [500, 80, 560, 80, 50],
    ],
    sopros: [{ em: [340, 140], raio: [125, 120], de: [0.05, 0.1], ate: [-0.01, -0.02] }],
    pos: { sopros: [{ em: [335, 140], raio: [115, 110], de: [0.05, 0.1], ate: [-0.01, -0.02] }] },
  },
  {
    /* Dois travesseiros bastam, e é o que o passo a passo diz: a pilha de três
       punha os pés acima da cabeça. */
    nome: "pernas-elevadas",
    fonte: "a",
    quadros: 2,
    /* Dois andares de almofada bastam: o do meio sai, e a perna desce com o de cima. */
    a: { tor: [146, 62], pe: [82, 40], alE: [60, 112], alD: [215, 112] },
    ca: { tor: [146, 114], pe: [82, 92], alE: [60, 164], alD: [215, 164] },
    cb: { tor: [146, 114], pe: [82, 92], alE: [60, 164], alD: [215, 164] },
    camadas: [
      {
        nome: "embaixo",
        quieta: true,
        a: {
          partes: [
            [
              ["verde"],
              [
                [0, 180],
                [640, 180],
                [640, 273],
                [0, 273],
              ],
            ],
            [
              ["bege", "pele"],
              [
                [10, 176],
                [262, 160],
                [262, 252],
                [10, 252],
              ],
            ],
          ],
          enche: [
            {
              p: [
                [18, 206],
                [24, 192],
                [44, 183],
                [90, 178],
                [140, 176],
                [200, 177],
                [236, 183],
                [252, 194],
                [255, 208],
                [200, 214],
                [60, 214],
              ],
              cor: [226, 205, 183],
              livre: true,
            },
          ],
        },
        fixos: [[20, 250, 600, 250, 10]],
      },
      {
        nome: "domeio",
        vazia: true,
        a: {
          partes: [
            [
              ["amarelo", "pele", "cabelo"],
              [
                [26, 132],
                [246, 132],
                [250, 196],
                [26, 196],
              ],
            ],
          ],
        },
      },
      {
        nome: "almofada",
        quieta: true,
        a: {
          partes: [
            [
              ["bege"],
              [
                [36, 70],
                [150, 82],
                [244, 70],
                [244, 130],
                [206, 142],
                [40, 145],
              ],
            ],
            [
              ["pele"],
              [
                [36, 70],
                [150, 82],
                [244, 70],
                [244, 126],
                [40, 126],
              ],
            ],
          ],
          enche: [{ p: almofada(40, 78, 229, 145), cor: [226, 205, 183], livre: true }],
        },
        ossos: [["alE", "alD", 40]],
      },
      {
        nome: "pernas",
        quieta: true,
        a: {
          partes: [
            [
              ["roxo"],
              [
                [140, 20],
                [320, 20],
                [320, 110],
                [300, 240],
                [236, 240],
                [225, 100],
                [140, 90],
              ],
            ],
          ],
          enche: [
            {
              p: [
                [284, 104],
                [330, 104],
                [320, 226],
                [280, 226],
              ],
              cor: [104, 66, 178],
            },
          ],
        },
        desce: { de: 215, ate: 335, quanto: 52, chao: 236 },
        fixos: [[140, 100, 330, 100, 90]],
      },
      {
        nome: "pe",
        quieta: true,
        a: {
          partes: [
            [
              ["bege", "pele"],
              [
                [60, 0],
                [150, 0],
                [152, 84],
                [100, 88],
                [60, 70],
              ],
            ],
          ],
        },
        ossos: [["tor", "pe", 24]],
      },
      { nome: "corpo", a: { partes: "resto" }, fixos: [[300, 170, 600, 170, 90]] },
    ],
    peito: { em: [390, 170], raio: [110, 90], x: 0.02, y: 0.05 },
  },
];
