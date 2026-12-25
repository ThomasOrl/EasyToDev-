import {
  AdditiveBlending,
  Color,
  DoubleSide,
  HalfFloatType,
  LinearMipmapLinearFilter,
  NoBlending,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from "three";
import { ACCENT, FLAT } from "./slats";

/*
 * Verre liquide, en deux passes :
 *  1. toutes les lamelles sont additionnées dans une image de fond, floue ;
 *  2. chaque lamelle visible relit cette image en la déformant selon sa
 *     courbure (réfraction), puis ajoute ses reflets.
 * Les couleurs sont écrites directement en sRGB, alpha prémultiplié.
 */

const vertexShader = /* glsl */ `
  attribute float aGlow;
  attribute float aHollow;
  varying vec3 vNormalW;
  varying vec3 vView;
  varying vec3 vLocal;
  varying vec2 vAxisX;
  varying vec2 vAxisZ;
  varying float vHollow;
  varying float vGlow;
  varying float vDepth;

  void main() {
    vec3 n = normal;
    mat3 im = mat3(modelMatrix);
    vec4 world = modelMatrix * vec4(position, 1.0);
    #ifdef USE_INSTANCING
      im = im * mat3(instanceMatrix);
      world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    #endif
    n /= vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]));
    vNormalW = im * n;
    vAxisX = normalize(im[0]).xz;
    vAxisZ = normalize(im[2]).xz;
    vec4 view = viewMatrix * world;
    vView = isOrthographic
      ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])
      : cameraPosition - world.xyz;
    vLocal = position;
    vHollow = aHollow;
    vGlow = aGlow;
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const common = /* glsl */ `
  uniform vec3 uAccent;
  uniform float uLight;
  uniform float uFade;
  uniform vec2 uFog;
  uniform vec2 uRange;
  varying vec3 vNormalW;
  varying vec3 vView;
  varying vec3 vLocal;
  varying vec2 vAxisX;
  varying vec2 vAxisZ;
  varying float vHollow;
  varying float vGlow;
  varying float vDepth;

  float box(vec2 p, float h, float r) {
    vec2 q = abs(p) - h + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  // Direction horizontale vers laquelle regarde le bord le plus proche.
  vec2 outward() {
    vec2 a = abs(vLocal.xz);
    float side = smoothstep(-0.05, 0.05, a.x - a.y);
    vec2 d = sign(vLocal.xz) * vec2(side, 1.0 - side);
    return normalize(vAxisX * d.x + vAxisZ * d.y + 1e-4);
  }

  // Le trait de lumière qui suit les arêtes, comme sur une plaque de verre polie.
  float edges(vec3 n, vec3 v) {
    float inside = -box(vLocal.xz, ${FLAT.outer}, ${FLAT.outerRadius});
    if (vHollow > 0.5) inside = min(inside, box(vLocal.xz, ${FLAT.inner}, ${FLAT.innerRadius}));
    float width = max(fwidth(inside) * 1.3, 0.004);
    float onFace = 1.0 - smoothstep(0.0, width, abs(inside));
    float round = 1.0 - abs(n.y);
    float onBevel = (1.0 - smoothstep(0.0, max(fwidth(round) * 1.2, 0.035), round)) * (1.0 - smoothstep(0.0, width, inside));
    float line = max(onFace, onBevel);
    float above = clamp(v.y * 3.0, -1.0, 1.0) * 0.5 + 0.5;
    float top = line * step(0.0, n.y);
    float bottom = line - top;
    return top * mix(0.4, 1.0, above) + bottom * mix(1.0, 0.4, above);
  }

  // Les arêtes tournées vers la lumière brillent, et celles d'en face aussi.
  float facingLight() {
    float d = dot(outward(), normalize(vec2(-0.28, 0.96)));
    return 0.22 + 0.78 * d * d;
  }

  float fog() {
    return 1.0 - smoothstep(uFog.x, uFog.y, vDepth);
  }
`;

const backFragment = /* glsl */ `
  ${common}
  void main() {
    vec3 n = normalize(vNormalW);
    vec3 v = normalize(vView);
    float side = 1.0 - abs(n.y);
    // Plus une lamelle est loin derrière, plus le verre l'absorbe.
    float seen = mix(1.0, 0.16, smoothstep(uRange.x, uRange.y, vDepth));
    vec3 color = vec3(0.006, 0.008, 0.010);
    color += vec3(0.46, 0.62, 0.76) * edges(n, v) * facingLight() * 0.55;
    color += uAccent * side * (0.03 + vGlow * 0.22);
    color += uAccent * vGlow * 0.04;
    gl_FragColor = vec4(color * seen * fog() * uLight, 0.03);
  }
`;

const frontFragment = /* glsl */ `
  ${common}
  uniform sampler2D uBack;
  uniform vec2 uBackUse;
  uniform vec2 uResolution;
  uniform float uRefraction;
  uniform float uSolid;

  vec3 back(vec2 uv) {
    return texture2D(uBack, clamp(uv, 0.002, 0.998) * uBackUse).rgb;
  }

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 v = normalize(vView);
    float facing = abs(dot(n, v));
    float side = 1.0 - abs(n.y);
    float lit = facingLight();
    float edge = edges(n, v);

    // Réfraction : faible à travers la face, forte sur la tranche arrondie.
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec2 bend = (mat3(viewMatrix) * n).xy * vec2(uResolution.y / uResolution.x, 1.0);
    bend *= -uRefraction * (0.35 + 1.4 * side);
    vec2 blur = 0.8 / uResolution;
    vec3 through = vec3(
      back(uv + bend * 0.95 + blur).r + back(uv + bend * 0.95 - blur).r,
      back(uv + bend + vec2(blur.x, -blur.y)).g + back(uv + bend - vec2(blur.x, -blur.y)).g,
      back(uv + bend * 1.06 + blur).b + back(uv + bend * 1.06 - blur).b
    ) * 0.5;
    through *= 0.62 / (1.0 + through * 1.1);

    float glow = clamp(vGlow, 0.0, 1.0);
    float fresnel = pow(1.0 - facing, 3.0);

    // Un reflet doux traverse la face en diagonale.
    vec2 across = vAxisX * vLocal.x + vAxisZ * vLocal.z;
    float sheen = smoothstep(0.55, 0.0, abs(dot(across, normalize(vec2(-0.75, 0.66))) + 0.16)) * (1.0 - side);

    vec3 color = vec3(0.012, 0.014, 0.017);
    color += through * mix(vec3(0.90, 0.96, 1.0), uAccent * 1.4, glow * 0.5);
    color += vec3(0.62, 0.78, 0.92) * sheen * (0.035 + 0.10 * fresnel) * uLight;
    color += uAccent * side * (0.05 + 0.16 * fresnel) * lit * uLight;
    color += uAccent * glow * (0.10 + 0.20 * side) * uLight;
    color += mix(vec3(0.50, 0.68, 0.84), vec3(0.93, 0.97, 1.0), lit) * edge * lit * 0.62 * uLight;

    float alpha = clamp(max(uSolid, 0.22 + 0.25 * side + max(color.g, color.b)), 0.0, 1.0);
    gl_FragColor = vec4(min(color, 1.0), alpha) * fog() * uFade;
  }
`;

export function createGlass({ refraction = 0.05, backScale = 0.75 } = {}) {
  const shared = {
    uAccent: { value: new Color().setStyle(ACCENT, "srgb-linear") },
    uLight: { value: 1 },
    uFade: { value: 1 }, // 0 : tout le verre a disparu
    uFog: { value: new Vector2(1e6, 2e6) },
    uRange: { value: new Vector2(0, 1) },
  };
  const back = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthBuffer: false,
    // Sur les tranches, l'image réfractée est très comprimée : sans ses
    // versions réduites, elle grésille.
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });
  const uniforms = {
    ...shared,
    uBack: { value: back.texture },
    uBackUse: { value: new Vector2(1, 1) },
    uResolution: { value: new Vector2(1, 1) },
    uRefraction: { value: refraction },
    uSolid: { value: 0 }, // 1 : cache entièrement la page derrière la lamelle
  };
  const backMaterial = new ShaderMaterial({
    uniforms: shared,
    vertexShader,
    fragmentShader: backFragment,
    blending: AdditiveBlending,
    premultipliedAlpha: true, // addition pure, sans multiplier par l'alpha
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
  });
  const frontMaterial = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: frontFragment,
    blending: NoBlending,
  });

  return {
    material: frontMaterial,
    uniforms,
    // w, h : taille de l'image finale en pixels. skip : objets absents du fond.
    render(renderer, scene, camera, w, h, meshes, skip = []) {
      const bw = Math.max(1, Math.round(w * backScale));
      const bh = Math.max(1, Math.round(h * backScale));
      if (bw > back.width || bh > back.height) {
        back.setSize(Math.max(bw, back.width), Math.max(bh, back.height));
      }
      back.viewport.set(0, 0, bw, bh);
      uniforms.uBackUse.value.set(bw / back.width, bh / back.height);
      uniforms.uResolution.value.set(w, h);

      const hidden = skip.filter((object) => object.visible);
      hidden.forEach((object) => (object.visible = false));
      meshes.forEach((mesh) => (mesh.material = backMaterial));
      renderer.setRenderTarget(back);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      meshes.forEach((mesh) => (mesh.material = frontMaterial));
      hidden.forEach((object) => (object.visible = true));
      renderer.render(scene, camera);
    },
    dispose() {
      back.dispose();
      backMaterial.dispose();
      frontMaterial.dispose();
    },
  };
}
