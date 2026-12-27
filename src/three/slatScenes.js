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

// Sites web : les éléments d'une page, posés au-dessus d'elle.
const PAGE = [
  { x: 0, z: -58, w: 84, d: 8 },
  { x: 0, z: -29, w: 84, d: 38 },
  { x: -29, z: 13, w: 26, d: 32 },
  { x: 0, z: 13, w: 26, d: 32 },
];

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

// Application : un menu, un tableau en trois colonnes, et une carte qui avance
// d'une colonne à l'autre.
const COLUMNS = [-23, 14, 51];
const ROWS = [-19, 8, 35];
const CARDS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [2, 0],
  [2, 1],
];

function app({ put, t, hover, time, clock }) {
  const base = smooth(t * 2);
  put(0, 3, 0, 156 * base, 5, 116 * base);

  for (let i = 0; i < 5; i += 1) {
    const p = stagger((t - 0.15) / 0.85, i, 5, 0.5);
    put(-61, 9 + hover * 3 + (1 - p) * 60, -45 + i * 15, 22 * p, 4, 8 * p, { glow: i === 1 ? 0.6 : 0.08 });
  }
  const bar = smooth((t - 0.2) / 0.5);
  put(3, 9 + hover * 3 + (1 - bar) * 60, -46, 72 * bar, 4, 8 * bar, { glow: 0.08 });
  put(61, 9 + hover * 3 + (1 - bar) * 60, -46, 12 * bar, 4, 8 * bar, { glow: 0.3 });

  COLUMNS.forEach((x, i) => {
    const p = stagger((t - 0.2) / 0.6, i, 3, 0.5);
    put(x, 8 + (1 - p) * 50, 8, 33 * p, 2.5, 86 * p);
  });
  const cardY = 13 + hover * 6;
  CARDS.forEach(([col, row], i) => {
    const p = stagger((t - 0.35) / 0.65, i, CARDS.length, 0.5);
    put(COLUMNS[col], cardY + (1 - p) * 80 + Math.sin(time * 0.8 - i) * 0.6, ROWS[row], 26 * p, 4, 21 * p, { glow: 0.12 });
  });

  // La carte bleue commence au milieu : la vue immobile la montre aussi.
  const u = (clock * 0.07 + 0.5) % 1;
  const first = smooth((u - 0.16) / 0.22);
  const second = smooth((u - 0.62) / 0.22);
  const size = smooth(u / 0.08) * smooth((1 - u) / 0.08) * smooth((t - 0.6) / 0.4);
  const flight = Math.sin(first * Math.PI) + Math.sin(second * Math.PI);
  put(
    COLUMNS[0] + (first + second) * 37,
    cardY + flight * 26,
    lerp(lerp(ROWS[2], ROWS[1], first), ROWS[2], second),
    26 * size,
    4,
    21 * size,
    { glow: 0.85 },
  );
}

// Refonte : un site complet, et sa version mobile à côté.
const SITE = { x: -11, z: -11, w: 106, d: 144 };
const PHONE = { x: 70, z: 9, w: 38, d: 68 };
const REDESIGN = [
  // En-tête : logo et menu
  { x: -37, z: -59, w: 16, d: 7, glow: 0.3 },
  { x: 13, z: -59, w: 64, d: 7 },
  // Accueil : trois lignes de texte et une image
  { x: -23, z: -45, w: 44, d: 6 },
  { x: -23, z: -35, w: 44, d: 6 },
  { x: -32, z: -25, w: 26, d: 6 },
  { x: 24, z: -35, w: 42, d: 27, glow: 0.3 },
  // Quatre cartes
  { x: -34.5, z: -6, w: 21, d: 20 },
  { x: -11.5, z: -6, w: 21, d: 20 },
  { x: 11.5, z: -6, w: 21, d: 20 },
  { x: 34.5, z: -6, w: 21, d: 20 },
  // Vitesse : un graphique qui monte, et deux encarts
  { x: -16, z: 25, w: 58, d: 30 },
  { x: 30, z: 16.5, w: 30, d: 13 },
  { x: 30, z: 33.5, w: 30, d: 13 },
  // Prise de contact
  { x: 0, z: 54, w: 50, d: 13, glow: 0.85 },
];
const MOBILE = [
  { x: 0, z: -27, w: 28, d: 5 },
  { x: 0, z: -12, w: 28, d: 18, glow: 0.3 },
  { x: -7.5, z: 6, w: 13, d: 12 },
  { x: 7.5, z: 6, w: 13, d: 12 },
  { x: 0, z: 23, w: 28, d: 9, glow: 0.85 },
];
const BARS = [6, 10, 9, 16, 24];

function redesign({ put, t, hover, time }) {
  const base = smooth(t * 2.4);
  put(SITE.x, 3, SITE.z, SITE.w * base, 5, SITE.d * base);

  // Les éléments arrivent en désordre, puis chacun trouve sa place.
  REDESIGN.forEach((part, i) => {
    const p = stagger((t - 0.2) / 0.65, i, REDESIGN.length, 0.45);
    const mess = 1 - p;
    put(
      SITE.x + part.x + spread(i + 4, 32) * mess,
      8 + hover * 4 + (i % 7) * 8 * mess + Math.sin(p * Math.PI) * 14 + Math.sin(time * 0.8 - i * 0.5) * 0.6,
      SITE.z + part.z + spread(i + 14, 40) * mess,
      part.w * base,
      4,
      part.d * base,
      { turn: spread(i + 24, 1.1) * mess, glow: part.glow ? part.glow * (0.25 + p * 0.75) : p * 0.08 },
    );
  });

  BARS.forEach((height, i) => {
    const p = stagger((t - 0.62) / 0.38, i, BARS.length, 0.5);
    const h = height * p * (1 + hover * 0.35 + Math.sin(time * 0.9 - i * 0.7) * 0.06);
    put(SITE.x - 38 + i * 11, 10.5 + hover * 4 + h / 2, SITE.z + 25, 5.5 * smooth(p * 3), h, 12 * smooth(p * 3), { glow: 0.1 + i * 0.1 });
  });

  const phone = smooth((t - 0.45) / 0.4);
  const y = 3 + (1 - phone) * 60 + hover * 5;
  put(PHONE.x, y, PHONE.z, PHONE.w * phone, 5, PHONE.d * phone);
  MOBILE.forEach((part, i) => {
    const p = stagger((t - 0.62) / 0.38, i, MOBILE.length, 0.5);
    put(PHONE.x + part.x, y + 6 + (1 - p) * 40, PHONE.z + part.z, part.w * p, 4, part.d * p, { glow: part.glow ?? 0.08 });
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
  showcase: { pose: showcase, height: 210, width: 274, y: 34 },
  app: { pose: app, height: 190, width: 210, y: 12 },
  redesign: { pose: redesign, height: 190, width: 210, y: 16 },
  offer1: { pose: offer(2), height: 206, width: 224, y: 32 },
  offer2: { pose: offer(5), height: 206, width: 224, y: 32 },
  offer3: { pose: offer(9), height: 206, width: 224, y: 32 },
  tower: { pose: tower, height: 330, width: 260, y: 0, floor: false, light: 0.44 },
};
