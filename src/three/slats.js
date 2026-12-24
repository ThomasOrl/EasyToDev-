import { Color, ExtrudeGeometry, MeshStandardMaterial, Path, Shape } from "three";

// Matière commune à toutes les scènes : des lamelles sombres, éclairées de bleu.
export const ACCENT = "#8ab8dc"; // icônes et tracés
export const SLAT = { color: "#121315", metalness: 0.3, roughness: 0.5 };
const SLAT_BLUE = "#44647e"; // le même bleu, plus sombre, pour les lamelles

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

// Lamelle de taille 1 × 1 × 1, posée à plat et centrée.
export function slatGeometry(hollow) {
  const bevel = 0.012;
  const shape = roundedSquare(new Shape(), 1 - bevel * 2, 0.045);
  if (hollow) shape.holes.push(roundedSquare(new Path(), 0.74, 0.04));
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.6,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: 0.2,
    bevelSegments: 2,
    curveSegments: 5,
  });
  geometry.translate(0, 0, -0.3);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// Chaque lamelle porte sa propre part de bleu, dans l'attribut aGlow.
export function slatMaterial() {
  const material = new MeshStandardMaterial(SLAT);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uAccent = { value: new Color(SLAT_BLUE) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGlow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uAccent;\nvarying float vGlow;")
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uAccent, clamp(vGlow, 0.0, 1.0));",
      );
  };
  return material;
}
