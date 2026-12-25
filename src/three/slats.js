import { BufferAttribute, ExtrudeGeometry, Path, Shape } from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export const ACCENT = "#8ab8dc";

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (v) => {
  const t = clamp(v);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

function roundedSquare(target, size, r) {
  const h = size / 2;
  target.moveTo(-h + r, -h);
  target.lineTo(h - r, -h);
  target.quadraticCurveTo(h, -h, h, -h + r);
  target.lineTo(h, h - r);
  target.quadraticCurveTo(h, h, h - r, h);
  target.lineTo(-h + r, h);
  target.quadraticCurveTo(-h, h, -h, h - r);
  target.lineTo(-h, -h + r);
  target.quadraticCurveTo(-h, -h, -h + r, -h);
  return target;
}

// Épaisseur d'une lamelle par rapport à sa largeur, pour un bord bien rond.
const ASPECT = 0.058;
const BEVEL = ASPECT / 2;

// Contour de la partie plate (demi-côtés et rayons), relu par le verre pour
// dessiner ses arêtes. En texte, car il est inséré dans le shader.
const flat = { outer: 0.5 - BEVEL, outerRadius: 0.06, inner: 0.37 + BEVEL, innerRadius: 0.07 };
export const FLAT = Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v.toFixed(4)]));

// Lamelle de taille 1 × 1 × 1, posée à plat et centrée, au bord arrondi.
export function slatGeometry(hollow) {
  const shape = roundedSquare(new Shape(), flat.outer * 2, flat.outerRadius);
  if (hollow) shape.holes.push(roundedSquare(new Path(), flat.inner * 2, flat.innerRadius));
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.001,
    bevelEnabled: true,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 5,
    curveSegments: 6,
  });
  geometry.translate(0, 0, -0.0005);
  geometry.rotateX(-Math.PI / 2);
  // Normales lissées aux vraies proportions, puis retour à une épaisseur de 1.
  const smoothed = toCreasedNormals(geometry, 0.75);
  // Les deux faces restent parfaitement planes, jusqu'au début de l'arrondi.
  const { position, normal } = smoothed.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const y = position.getY(i);
    if (Math.abs(y) > BEVEL) normal.setXYZ(i, 0, Math.sign(y), 0);
  }
  smoothed.scale(1, 1 / ASPECT, 1);
  const flags = new Float32Array(smoothed.attributes.position.count).fill(hollow ? 1 : 0);
  smoothed.setAttribute("aHollow", new BufferAttribute(flags, 1));
  return smoothed;
}
