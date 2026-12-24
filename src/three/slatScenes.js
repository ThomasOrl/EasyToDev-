import { lerp, smooth } from "./slats";

/*
 * Une scène = une fonction qui pose des lamelles.
 *  t : 0 → 1 pendant que la vue entre à l'écran
 *  hover : 0 → 1 au survol ; time : secondes, pour les mouvements lents
 */

// Hasard stable : la même lamelle part toujours du même endroit.
const random = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const spread = (n, range) => (random(n) - 0.5) * 2 * range;
// Déplacement horizontal à l'écran, converti au sol.
const side = (s) => [s * Math.SQRT1_2, -s * Math.SQRT1_2];
// Chaque élément démarre un peu après le précédent.
const stagger = (t, i, count, overlap = 0.5) =>
  smooth((t - (i / count) * overlap) / (1 - overlap));

// Des e-mails en vrac se rangent en trois piles ; la pile urgente est bleue.
function inbox({ put, t, hover, time }) {
  const piles = [
    { at: 70, count: 6 },
    { at: 0, count: 9 },
    { at: -70, count: 12 },
  ];
  let n = 0;
  piles.forEach(({ at, count }, pile) => {
    const [px, pz] = side(at);
    for (let i = 0; i < count; i += 1) {
      const p = stagger(t, i * 3 + pile, 36, 0.55);
      const drift = (1 - p) * Math.sin(time * 0.6 + n) * 5;
      put(
        lerp(spread(n, 95), px, p),
        lerp(30 + random(n + 50) * 120, 3 + i * (5 + hover * 1.6), p) + drift + Math.sin(p * Math.PI) * 18,
        lerp(spread(n + 90, 95), pz, p),
        56,
        3.6,
        42,
        { turn: spread(n + 20, 2.4) * (1 - p), tilt: spread(n + 70, 0.8) * (1 - p), glow: pile === 0 ? p * 0.6 : 0 },
      );
      n += 1;
    }
  });
}

// Une pile de brouillons ; à intervalle régulier, l'un d'eux part au bon moment.
function quotes({ put, t, clock }) {
  const [ax, az] = side(-66);
  const [bx, bz] = side(66);
  const grown = smooth(t * 1.2);
  for (let i = 0; i < 9; i += 1) {
    const p = stagger(t, i, 9, 0.6);
    put(ax, 3 + i * 5 + (1 - p) * (60 + i * 8), az, 62 * Math.min(1, p * 2), 3.4, 82 * Math.min(1, p * 2), {
      turn: (1 - p) * 0.5,
    });
  }
  put(bx, 3, bz, 74 * grown, 4, 94 * grown, { frame: true });
  for (let i = 0; i < 4; i += 1) {
    const u = (i / 4 + clock * 0.07) % 1;
    const p = smooth(u);
    const size = smooth(u / 0.12) * smooth((1 - u) / 0.1) * smooth((t - 0.5) / 0.5);
    put(
      lerp(ax, bx, p),
      lerp(50, 8, p) + Math.sin(p * Math.PI) * 62,
      lerp(az, bz, p),
      62 * size,
      3.4,
      82 * size,
      { tilt: Math.sin(p * Math.PI * 2) * -0.22, glow: Math.sin(p * Math.PI) * 0.8 },
    );
  }
}

// Les lignes d'un document rejoignent les cases d'un tableau.
function encode({ put, t, hover, time }) {
  const [ax, az] = side(-70);
  const [bx, bz] = side(70);
  const base = smooth(t * 2);
  put(ax, 3, az, 88 * base, 5, 118 * base);
  put(bx, 3, bz, 118 * base, 5, 96 * base);
  for (let i = 0; i < 9; i += 1) {
    const p = stagger((t - 0.15) / 0.85, i, 9, 0.5);
    const seen = smooth(t * 3 - 0.4);
    const col = i % 3;
    const row = Math.floor(i / 3);
    const pulse = Math.max(0, Math.sin(time * 0.8 - i * 0.7)) ** 6;
    put(
      lerp(ax - (i % 2) * 8, bx + (col - 1) * 36, p),
      8 + Math.sin(p * Math.PI) * 66 + hover * p * 5,
      lerp(az + (i - 4) * 11.5, bz + (row - 1) * 28, p),
      lerp(i % 2 ? 50 : 66, 30, p) * seen,
      5,
      lerp(6, 22, p) * seen,
      { glow: Math.max(Math.sin(p * Math.PI) * 0.8, p * (0.12 + pulse * 0.65)) },
    );
  }
}

// Processus : le même bloc, à quatre moments de sa construction.
const SIZE = 118;

function call({ put, t, time }) {
  const p = smooth(t);
  put(0, 3, 0, SIZE * p, 5, SIZE * p);
  for (let i = 0; i < 3; i += 1) {
    put(0, 30 + i * 7 + Math.sin(time * 0.9) * 3 + (1 - p) * 60, 0, 40 * p, 5, 40 * p, {
      turn: (1 - p) * 2,
      glow: 0.75,
    });
  }
}

function plan({ put, t, hover, time }) {
  for (let i = 0; i < 6; i += 1) {
    const p = stagger(t, i, 6, 0.5);
    const y = 3 + i * (17 + hover * 4 + Math.sin(time * 0.7) * 0.8) * p;
    put(0, y, 0, SIZE * smooth(t * 2), 3, SIZE * smooth(t * 2), { frame: true, glow: p * i * 0.05 });
  }
}

function build({ put, t, time }) {
  for (let i = 0; i < 12; i += 1) {
    const p = stagger(t, i, 12, 0.6);
    // Les dernières lamelles restent en approche : le travail est en cours.
    const loose = Math.max(0, i - 7);
    const y = 3 + i * 6 + loose * (9 + Math.sin(time * 0.8 - i * 0.5) * 3);
    put(0, y + (1 - p) * 90, 0, SIZE * smooth(p * 2), 5, SIZE * smooth(p * 2), {
      turn: (1 - p) * 0.8 + loose * 0.09,
      glow: loose * 0.08,
    });
  }
}

function launch({ put, t, hover, time }) {
  for (let i = 0; i < 12; i += 1) {
    const p = stagger(t, i, 12, 0.4);
    const wave = Math.max(0, Math.sin(time * 0.9 - i * 0.28)) ** 3;
    put(0, 3 + i * (6 + hover * 1.5) + (1 - p) * i * 4, 0, SIZE, 5, SIZE, {
      turn: (1 - p) * i * 0.09,
      glow: p * (0.24 + wave * 0.4),
    });
  }
}

// Sites web : une page posée à plat, et ses éléments au-dessus.
const PAGE = [
  { x: 0, z: -58, w: 84, d: 8 },
  { x: 0, z: -29, w: 84, d: 38 },
  { x: -29, z: 13, w: 26, d: 32 },
  { x: 0, z: 13, w: 26, d: 32 },
  { x: 29, z: 13, w: 26, d: 32 },
  { x: 0, z: 47, w: 44, d: 14, accent: true },
];

function landing({ put, t, hover, time }) {
  const base = smooth(t * 1.8);
  put(0, 3, 0, 102 * base, 5, 142 * base);
  PAGE.forEach((part, i) => {
    const p = stagger((t - 0.1) / 0.9, i, 6, 0.5);
    const lift = 9 + hover * (5 + i * 3) + Math.sin(time * 0.8 - i * 0.6) * 1.2;
    put(part.x, lift + (1 - p) * 90, part.z, part.w * p, 5, part.d * p, { glow: part.accent ? 0.85 : 0.08 });
  });
}

function showcase({ put, t, hover, time }) {
  for (let page = 0; page < 3; page += 1) {
    const p = stagger(t, page, 3, 0.5);
    const [x, z] = side((page - 1) * (62 + hover * 8));
    const y = 3 + page * 24 + Math.sin(time * 0.7 - page) * 2 + (1 - p) * 70;
    put(x, y, z, 78 * p, 4, 108 * p);
    PAGE.slice(0, 2 + page).forEach((part) => {
      put(x + part.x * 0.76, y + 5, z + part.z * 0.76, part.w * 0.76 * p, 4, part.d * 0.76 * p, {
        glow: page === 2 && part.d === 38 ? 0.75 : 0.08,
      });
    });
  }
}

function redesign({ put, t, time }) {
  const base = smooth(t * 2.4);
  put(0, 3, 0, 102 * base, 5, 142 * base);
  PAGE.forEach((part, i) => {
    const p = stagger((t - 0.3) / 0.7, i, 6, 0.45);
    const mess = 1 - p;
    put(
      part.x + spread(i + 4, 44) * mess,
      9 + i * 9 * mess + Math.sin(p * Math.PI) * 16 + Math.sin(time * 0.8 - i) * 1,
      part.z + spread(i + 14, 34) * mess,
      part.w * base,
      5,
      part.d * base,
      { turn: spread(i + 24, 1.1) * mess, glow: part.accent ? 0.2 + p * 0.65 : p * 0.14 },
    );
  });
}

// Tarifs : plus l'offre est complète, plus il y a de couches. Elles s'écartent
// quand la carte s'ouvre.
const offer = (layers) =>
  function offerPose({ put, t, hover, time }) {
    for (let i = 0; i < layers; i += 1) {
      const p = stagger(t, i, layers, 0.5);
      const gap = 6.5 + hover * (34 / layers + 2) + Math.sin(time * 0.7 - i * 0.4) * 0.3;
      const top = i === layers - 1;
      put(0, 3 + i * gap + (1 - p) * 70, 0, 108 * Math.min(1, p * 2), 4.6, 108 * Math.min(1, p * 2), {
        turn: (1 - p) * 0.9 + hover * i * 0.035,
        glow: p * (top ? 0.5 : (i / layers) * 0.25),
        frame: !top && i % 2 === 1,
      });
    }
  };

// Contact : la tour de l'introduction, reformée.
function tower({ put, t, hover, time }) {
  const count = 62;
  for (let i = 0; i < count; i += 1) {
    const p = stagger(t, count - i, count, 0.55);
    const wave = Math.exp(-(((((time * 26) % 640) - 100 - i * 7) / 50) ** 2));
    put(
      spread(i, 170) * (1 - p),
      i * 7 - 217 + spread(i + 40, 60) * (1 - p),
      spread(i + 80, 170) * (1 - p),
      150,
      4.8,
      150,
      { frame: true, turn: i * (0.06 + hover * 0.012) + time * 0.06 + (1 - p) * 2, glow: wave * 0.55 * p + (1 - p) * 0.15 },
    );
  }
}

// height / width : taille minimale du cadre ; y : hauteur visée.
export const scenes = {
  inbox: { pose: inbox, height: 210, width: 270, y: 34 },
  quotes: { pose: quotes, height: 210, width: 270, y: 34 },
  encode: { pose: encode, height: 210, width: 300, y: 22 },
  call: { pose: call, height: 210, width: 210, y: 34 },
  plan: { pose: plan, height: 210, width: 210, y: 34 },
  build: { pose: build, height: 210, width: 210, y: 34 },
  launch: { pose: launch, height: 210, width: 210, y: 34 },
  landing: { pose: landing, height: 210, width: 230, y: 20 },
  showcase: { pose: showcase, height: 210, width: 250, y: 34 },
  redesign: { pose: redesign, height: 210, width: 230, y: 20 },
  offer1: { pose: offer(2), height: 170, width: 200, y: 38 },
  offer2: { pose: offer(5), height: 170, width: 200, y: 38 },
  offer3: { pose: offer(9), height: 170, width: 200, y: 38 },
  tower: { pose: tower, height: 330, width: 260, y: 0, floor: false },
};
