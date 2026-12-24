import {
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  Fog,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { ACCENT, SLAT, clamp, lerp, slatGeometry, slatMaterial, smooth } from "./slats";

/*
 * Scène 3D pilotée par le défilement.
 *  0 → 1 : les 4 blocs du hero se démontent et s'assemblent en colonne torsadée
 *  1 → 5 : la caméra descend la colonne, un tiroir s'ouvre par étape
 *  5 → 6 : la caméra passe sous la colonne et la traverse
 *
 * Repère : x et z au sol, y vers le haut. Avec la caméra isométrique de départ,
 * les blocs tombent exactement sur ceux de l'illustration SVG du hero.
 */

const BG = "#0a0a0a";

const BLOCK = { size: 104, height: 40, cap: 3 };
const RINGS = 24; // lamelles par bloc
const SLOTS = RINGS + 1; // + le tiroir, au milieu
const SPACING = 7;
const COLUMN_SIZE = 150;
const TWIST = (3.4 * Math.PI) / 180;
const AXIS = { x: 72.9, z: -7.9 };
const FIRST_Y = 20;
const SEGMENT = SLOTS * SPACING;
const TOP_Y = FIRST_Y + SEGMENT / 2;
const BOTTOM_Y = TOP_Y - SEGMENT * 4;

// Illustration SVG du hero : largeur du viewBox et échelle isométrique.
const SVG_WIDTH = 740;
const ISO_SCALE = Math.sqrt(2 / 3);
const ISO_ELEVATION = Math.atan(1 / Math.SQRT2);

const STEP_SCROLL = 0.75; // hauteurs d'écran par étape
const DIVE_SCROLL = 0.72;

const rad = (deg) => (deg * Math.PI) / 180;

const ICONS = [
  ["M22 12L16 12L14 15L10 15L8 12L2 12", "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"],
  ["M3 6h18", "M7 12h10", "M10 18h4"],
  ["M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", "M14 2v4a2 2 0 0 0 2 2h4", "M10 9H8", "M16 13H8", "M16 17H8"],
  ["M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0", "m9 12 2 2 4-4"],
];

function drawTexture(width, height, scale, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const topTexture = (icon) =>
  drawTexture(104, 104, 5, (ctx) => {
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, 104, 104);
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(0.6, 0.6, 102.8, 102.8);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(10, 10, 84, 84);
    ctx.setLineDash([]);
    ctx.translate(34, 34);
    ctx.scale(1.5, 1.5);
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    icon.forEach((d) => ctx.stroke(new Path2D(d)));
  });

const frontTexture = (label, font) =>
  drawTexture(104, 40, 6, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 57, 0);
    gradient.addColorStop(0, "rgba(138,184,220,0.38)");
    gradient.addColorStop(1, "rgba(138,184,220,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 57, 40);
    ctx.fillStyle = "#c9c9c9";
    ctx.font = `500 11px ${font}`;
    ctx.fillText(label, 10, 24);
  });

const sideTexture = () =>
  drawTexture(104, 40, 4, (ctx) => {
    [0, 1, 2].forEach((i) => {
      ctx.beginPath();
      ctx.arc(18 + i * 10, 20, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? ACCENT : "rgba(255,255,255,0.35)";
      ctx.fill();
    });
  });

export function createFlowScene({ stage, root, story, anchor, blocks, onReady, onFrame }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  stage.appendChild(canvas);

  const scene = new Scene();
  const fog = new Fog(BG, 1e5, 2e5);
  scene.fog = fog;
  const camera = new PerspectiveCamera(6, 1, 1, 10000);

  // Lumières : blanc doux au-dessus, bleu de la page sur la gauche.
  const ambient = new AmbientLight("#ffffff", 0.5);
  const sky = new HemisphereLight("#ffffff", "#5f7f99", 0.6);
  const key = new DirectionalLight("#ffffff", 1);
  key.position.set(0.5, 1, 0.1);
  const blue = new DirectionalLight("#b9cfe2", 1);
  blue.position.set(-0.7, 0.25, 1);
  const tunnel = new PointLight("#f1f4f7", 0, 0, 0);
  scene.add(ambient, sky, key, blue, tunnel);

  // Lamelles
  const count = RINGS * 4;
  const ringGeometry = slatGeometry(true);
  const glow = new InstancedBufferAttribute(new Float32Array(count), 1);
  glow.setUsage(DynamicDrawUsage);
  ringGeometry.setAttribute("aGlow", glow);
  const ringMaterial = slatMaterial();
  const dayColor = ringMaterial.color.clone();
  const tunnelColor = new Color("#070809");
  const rings = new InstancedMesh(ringGeometry, ringMaterial, count);
  rings.instanceMatrix.setUsage(DynamicDrawUsage);
  rings.frustumCulled = false;
  scene.add(rings);

  // Couvercles des blocs, qui deviennent les tiroirs de la colonne
  const font = getComputedStyle(document.body).fontFamily;
  const plateGeometry = slatGeometry(false);
  const planeGeometry = new PlaneGeometry(1, 1);
  const dots = sideTexture();
  const caps = blocks.map((block, i) => {
    const group = new Group();
    const plate = new Mesh(plateGeometry, new MeshStandardMaterial(SLAT));
    const face = new Mesh(planeGeometry, new MeshBasicMaterial({ map: topTexture(ICONS[i]), fog: false }));
    face.rotation.x = -Math.PI / 2;
    face.position.y = 0.52;
    face.scale.setScalar(0.99);
    group.add(plate, face);
    scene.add(group);

    const overlay = (map, rotation, x, z) => {
      const mesh = new Mesh(planeGeometry, new MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
      mesh.scale.set(BLOCK.size, BLOCK.height, 1);
      mesh.rotation.y = rotation;
      mesh.position.set(block.cx + x, BLOCK.height / 2, block.cy + z);
      scene.add(mesh);
      return mesh;
    };
    const half = BLOCK.size / 2 + 1;
    return {
      group,
      plate,
      overlays: [
        overlay(frontTexture(block.label, font), 0, 0, half),
        overlay(dots, Math.PI / 2, half, 0),
      ],
    };
  });

  // ---- Mesures de la page ----
  const size = { w: 1, h: 1 };
  let hero = { x: 0, y: 0, scale: 1 };
  let storyTop = 1;
  let morphStart = 0;

  const measure = () => {
    size.w = stage.clientWidth;
    size.h = stage.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, size.w < 768 ? 1.75 : 2));
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    const rect = anchor.getBoundingClientRect();
    hero = {
      x: rect.left + rect.width / 2,
      y: rect.top + window.scrollY + rect.height / 2,
      scale: rect.width / SVG_WIDTH,
    };
    storyTop = story.getBoundingClientRect().top + window.scrollY;
    morphStart = Math.max(0, storyTop - size.h);
  };

  // Position dans l'histoire, de 0 à 6, déduite du défilement.
  const readTimeline = () => {
    const y = window.scrollY;
    if (y < storyTop) return clamp((y - morphStart) / (storyTop - morphStart));
    const screens = (y - storyTop) / size.h;
    const steps = STEP_SCROLL * 4;
    if (screens < steps) return 1 + screens / STEP_SCROLL;
    return 5 + clamp((screens - steps) / DIVE_SCROLL);
  };

  // ---- Une image ----
  const matrix = new Matrix4();
  const quaternion = new Quaternion();
  const euler = new Euler();
  const position = new Vector3();
  const scale = new Vector3();
  const direction = new Vector3();

  // Une lamelle carrée est identique tous les quarts de tour : chaque bloc prend
  // le chemin le plus court vers sa place, au lieu de faire presque un tour.
  const QUARTER = Math.PI / 2;
  const nearest = (angle) => angle - Math.round(angle / QUARTER) * QUARTER;
  const blockTurn = blocks.map((_, b) => {
    const middle = (b * SLOTS + SLOTS / 2) * TWIST;
    return nearest(middle) - middle;
  });
  // Rotation lente au repos : elle n'avance qu'une fois la colonne formée.
  let idle = 0;

  const render = (t, time) => {
    const morph = clamp(t);
    const walk = clamp(t - 1, 0, 4);
    const dive = clamp(t - 5);
    const compact = size.w < 768;

    // Étape courante : on s'arrête sur chacune, puis on glisse vers la suivante.
    const index = Math.min(3, Math.floor(walk));
    const local = walk - index;
    const place = index < 3 ? index + smooth((local - 0.6) / 0.4) : 3;
    const formed = smooth((morph - 0.82) / 0.18);
    const closing = 1 - smooth(dive / 0.14);
    const openings = blocks.map(
      (_, i) => (1 - smooth(Math.abs(place - i) / 0.5)) * formed * closing,
    );

    const spin = walk * 0.32 + dive * 0.9 + idle;
    const signalY = FIRST_Y - place * SEGMENT;

    // --- Caméra ---
    const settle = smooth(morph);
    const swing = smooth(dive / 0.5);
    const rush = clamp((dive - 0.42) / 0.58);
    const push = rush * rush * (3 - 2 * rush);

    const elevation = lerp(lerp(ISO_ELEVATION, rad(24), settle), -Math.PI / 2, swing);
    const azimuth = Math.PI / 4 + dive * 0.5;
    const fov = rad(lerp(lerp(6, 26, settle), 58, swing));

    const heroView = (size.h / hero.scale) * ISO_SCALE;
    const storyView = compact ? Math.max(620, 415 / camera.aspect) : Math.max(500, 860 / camera.aspect);
    const view = Math.exp(lerp(Math.log(heroView), Math.log(storyView), settle));
    let distance = view / (2 * Math.tan(fov / 2));
    if (dive > 0) {
      const from = storyView / (2 * Math.tan(rad(26) / 2));
      distance = lerp(from, 420, swing);
      distance = lerp(distance, BOTTOM_Y - TOP_Y - 80, push);
    }
    const targetY = lerp(lerp(0, signalY, settle), BOTTOM_Y, swing);

    direction.set(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    );
    camera.position.set(AXIS.x, targetY, AXIS.z).addScaledVector(direction, distance);
    camera.quaternion.setFromEuler(euler.set(-elevation, azimuth, 0, "YXZ"));
    camera.fov = (fov * 180) / Math.PI;
    camera.near = Math.max(2, distance - 1600);
    camera.far = Math.max(1200, distance + 2200);

    // Le bloc 3D quitte l'emplacement du hero pour sa place dans l'histoire.
    const centered = smooth(dive / 0.45);
    const sx = lerp(compact ? 0.5 : 0.7, 0.5, centered) * size.w;
    const sy = lerp(compact ? 0.33 : 0.52, 0.5, centered) * size.h;
    const ox = lerp(hero.x, sx, settle) - size.w / 2;
    const oy = lerp(hero.y - window.scrollY, sy, settle) - size.h / 2;
    camera.setViewOffset(size.w, size.h, -ox, -oy, size.w, size.h);

    // --- Lumière ---
    // Dans le tunnel, les lamelles deviennent presque noires.
    ringMaterial.roughness = lerp(SLAT.roughness, 0.72, smooth(dive / 0.35));
    ringMaterial.color.lerpColors(dayColor, tunnelColor, smooth(dive / 0.35));
    ambient.intensity = lerp(0.35, 0.5, settle) * (1 - swing * 0.5);
    key.intensity = lerp(0.9, 2.1, settle) * (1 - swing * 0.7);
    blue.intensity = lerp(0.8, 2.6, settle) * (1 - swing * 0.6);
    tunnel.position.copy(camera.position);
    tunnel.intensity = swing * 0.65;
    fog.near = lerp(1e5, 120, smooth((dive - 0.3) / 0.2));
    fog.far = lerp(2e5, 760, smooth((dive - 0.3) / 0.2));
    if (dive < 0.3) fog.near = fog.far = 1e6;

    // --- Lamelles ---
    let n = 0;
    for (let b = 0; b < 4; b += 1) {
      const block = blocks[b];
      for (let j = 0; j < RINGS; j += 1) {
        const order = (RINGS - 1 - j) / (RINGS - 1); // le haut du bloc part en premier
        const lag = 0.34 * order + 0.05 * b;
        const p = smooth((morph - 0.04 - lag * 0.9) / 0.56);

        const fromTop = RINGS - 1 - j;
        const slot = b * SLOTS + (fromTop < RINGS / 2 ? fromTop : fromTop + 1);
        const baseY = TOP_Y - (slot + 0.5) * SPACING;

        let spread = 0;
        for (let i = 0; i < 4; i += 1) {
          const gap = baseY - (FIRST_Y - i * SEGMENT);
          if (openings[i] > 0) {
            spread += Math.sign(gap) * 13 * openings[i] * Math.exp(-Math.abs(gap) / 55);
          }
        }
        const d = (baseY - signalY) / 62;
        let heat = Math.exp(-d * d) * 0.34 * formed * (1 - smooth(dive / 0.3));

        // Dans le tunnel, le bleu s'allume devant la caméra.
        if (dive > 0.2) {
          const ahead = baseY - camera.position.y;
          const band = smooth((ahead - 90) / 190) * (1 - smooth((ahead - 330) / 330));
          heat = Math.max(heat, band * 0.08 * smooth((dive - 0.2) / 0.25));
        }

        // Légère respiration des lamelles au repos.
        const rise = BLOCK.height - BLOCK.cap;
        const breath = Math.max(0, Math.sin(time * 0.9 - b * 1.1)) * 5 * (1 - smooth(morph * 5));
        const startY = ((j + 0.5) / RINGS) * rise + (j / RINGS) * breath;
        const arc = Math.sin(p * Math.PI);

        position.set(
          lerp(block.cx, AXIS.x, p),
          lerp(startY, baseY + spread, p) + arc * 46 * (1 - order * 0.5),
          lerp(block.cy, AXIS.z, p),
        );
        const w = lerp(BLOCK.size, COLUMN_SIZE, p);
        scale.set(w, lerp((rise / RINGS) * 0.86, SPACING * 0.68, p), w);
        quaternion.setFromEuler(euler.set(0, (slot * TWIST + blockTurn[b] + spin) * p, 0, "XYZ"));
        rings.setMatrixAt(n, matrix.compose(position, quaternion, scale));
        glow.setX(n, heat + arc * 0.16);
        n += 1;
      }
    }
    rings.instanceMatrix.needsUpdate = true;
    glow.needsUpdate = true;

    // --- Couvercles / tiroirs ---
    caps.forEach((cap, b) => {
      const block = blocks[b];
      const p = smooth((morph - 0.02 - 0.05 * b) / 0.6);
      const open = openings[b];
      const homeY = FIRST_Y - b * SEGMENT;
      const breath = Math.max(0, Math.sin(time * 0.9 - b * 1.1)) * 5 * (1 - smooth(morph * 5));
      cap.group.position.set(
        lerp(block.cx, AXIS.x, p) + open * 128,
        lerp(BLOCK.height - BLOCK.cap / 2 + breath, homeY, p) + Math.sin(p * Math.PI) * 70,
        lerp(block.cy, AXIS.z, p),
      );
      // Rangé dans la colonne, le tiroir se fait oublier.
      const w = lerp(BLOCK.size, lerp(COLUMN_SIZE * 0.6, COLUMN_SIZE * 0.9, open), p);
      cap.group.scale.set(w, lerp(BLOCK.cap, 5, p), w);
      cap.group.visible = dive < 0.14;
      const fade = 1 - smooth(morph / 0.14);
      cap.overlays.forEach((mesh) => {
        mesh.visible = fade > 0.01;
        mesh.material.opacity = fade;
      });
    });

    renderer.render(scene, camera);
    onFrame({
      step: Math.round(place),
      text: smooth((morph - 0.72) / 0.24) * (1 - smooth(dive / 0.16)),
      decor: 1 - smooth(morph / 0.45),
      // Sur mobile, le bas de la colonne s'efface derrière le texte.
      floor: 1 - smooth((morph - 0.5) / 0.3) * (1 - smooth(dive / 0.3)),
    });
  };

  // ---- Boucle ----
  let frame = 0;
  let last = 0;
  let current = 0;
  let visible = false;
  let ready = false;

  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    current += (readTimeline() - current) * (1 - Math.exp(-dt * (current > 5 ? 8 : 5)));
    if (current >= 1) idle = nearest(idle + dt * 0.05);
    render(current, now / 1000);
    if (!ready) {
      ready = true;
      onReady();
    }
  };
  const start = () => {
    if (frame || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  measure();
  current = readTimeline();

  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(stage);
  resizeObserver.observe(anchor);
  resizeObserver.observe(root);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  intersection.observe(root);
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    stop();
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    scene.traverse((object) => {
      object.geometry?.dispose();
      object.material?.map?.dispose();
      object.material?.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
