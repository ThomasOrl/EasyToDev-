import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { clamp, slatGeometry, slatMaterial } from "./slats";
import { scenes } from "./slatScenes";

/*
 * Petites scènes isométriques de la page. Un seul moteur WebGL dessine toutes
 * les vues visibles, puis recopie chaque image dans le <canvas> de la vue.
 */

const MAX_SLATS = 96;
const ISO = Math.atan(1 / Math.SQRT2);

function floorTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 16; i += 1) {
    const v = (i / 16) * size;
    ctx.beginPath();
    ctx.moveTo(v, 0);
    ctx.lineTo(v, size);
    ctx.moveTo(0, v);
    ctx.lineTo(size, v);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "transparent");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

function createEngine() {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const buffer = { w: 0, h: 0 };

  const scene = new Scene();
  const key = new DirectionalLight("#ffffff", 2.1);
  key.position.set(120, 300, 40);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.6;
  key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 1, far: 800 });
  const blue = new DirectionalLight("#b9cfe2", 2.2);
  blue.position.set(-70, 25, 100);
  scene.add(new AmbientLight("#ffffff", 0.5), new HemisphereLight("#ffffff", "#5f7f99", 0.6), key, blue);

  const makeMesh = (hollow) => {
    const geometry = slatGeometry(hollow);
    const glow = new InstancedBufferAttribute(new Float32Array(MAX_SLATS), 1);
    glow.setUsage(DynamicDrawUsage);
    geometry.setAttribute("aGlow", glow);
    const mesh = new InstancedMesh(geometry, slatMaterial(), MAX_SLATS);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return { mesh, glow };
  };
  const solid = makeMesh(false);
  const hollow = makeMesh(true);

  const floor = new Mesh(
    new PlaneGeometry(640, 640),
    new MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 3000);
  camera.position.setFromSphericalCoords(1200, Math.PI / 2 - ISO, Math.PI / 4);
  camera.quaternion.setFromEuler(new Euler(-ISO, Math.PI / 4, 0, "YXZ"));
  const home = camera.position.clone();

  const matrix = new Matrix4();
  const quaternion = new Quaternion();
  const euler = new Euler();
  const position = new Vector3();
  const scale = new Vector3();

  // Ajoute une lamelle à l'image en cours. x, y, z : centre ; w, h, d : taille.
  const put = (x, y, z, w, h, d, { turn = 0, tilt = 0, glow = 0, frame = false } = {}) => {
    const target = frame ? hollow : solid;
    const n = target.mesh.count;
    if (n >= MAX_SLATS || w < 0.5 || d < 0.5) return;
    position.set(x, y, z);
    scale.set(w, h, d);
    quaternion.setFromEuler(euler.set(tilt, turn, 0, "YXZ"));
    target.mesh.setMatrixAt(n, matrix.compose(position, quaternion, scale));
    target.glow.setX(n, glow);
    target.mesh.count = n + 1;
  };

  const draw = (view, now) => {
    const { canvas, definition } = view;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (w > buffer.w || h > buffer.h) {
      buffer.w = Math.max(w, buffer.w);
      buffer.h = Math.max(h, buffer.h);
      renderer.setSize(buffer.w, buffer.h, false);
    }

    solid.mesh.count = 0;
    hollow.mesh.count = 0;
    definition.pose({ put, t: view.t, hover: view.hover, time: now / 1000, clock: view.clock });
    [solid, hollow].forEach(({ mesh, glow }) => {
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
      glow.needsUpdate = true;
    });
    floor.visible = definition.floor !== false;

    // La scène garde toujours toute sa largeur, même dans une vue étroite.
    const height = Math.max(definition.height, (definition.width * h) / w);
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.right = (height / 2) * (w / h);
    camera.left = -camera.right;
    camera.position.copy(home);
    camera.position.y += definition.y;
    camera.updateProjectionMatrix();

    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    renderer.setScissorTest(true);
    renderer.render(scene, camera);
    view.context.clearRect(0, 0, w, h);
    view.context.drawImage(renderer.domElement, 0, buffer.h - h, w, h, 0, 0, w, h);
  };

  // ---- Boucle : seules les vues à l'écran sont dessinées ----
  const views = new Set();
  let frame = 0;
  let last = 0;

  const loop = (now) => {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let active = false;
    views.forEach((view) => {
      if (!view.visible) return;
      active = true;
      const rect = view.canvas.getBoundingClientRect();
      const middle = rect.top + rect.height / 2;
      // Terminé quand la vue arrive un peu sous le milieu de l'écran.
      const goal = clamp((window.innerHeight * 1.05 - middle) / (window.innerHeight * 0.5));
      view.t += (goal - view.t) * (1 - Math.exp(-dt * 2.6));
      view.hover += ((view.hovered ? 1 : 0) - view.hover) * (1 - Math.exp(-dt * 3));
      view.clock += dt * (1 + view.hover * 0.3);
      draw(view, now);
    });
    if (active && !document.hidden) frame = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (frame || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  document.addEventListener("visibilitychange", wake);

  return {
    add(canvas, name, still) {
      const view = {
        canvas,
        context: canvas.getContext("2d"),
        definition: scenes[name],
        t: still ? 1 : 0,
        hover: 0,
        clock: 0, // temps propre à la vue, un peu plus rapide au survol
        hovered: false,
        visible: false,
      };
      if (still) {
        // Animations réduites : une seule image, la scène terminée.
        const observer = new ResizeObserver(() => draw(view, 0));
        observer.observe(canvas);
        return () => observer.disconnect();
      }
      const zone = canvas.closest("[data-slat-zone]") ?? canvas;
      const enter = () => (view.hovered = true);
      const leave = () => (view.hovered = false);
      zone.addEventListener("pointerenter", enter);
      zone.addEventListener("pointerleave", leave);
      const observer = new IntersectionObserver(([entry]) => {
        view.visible = entry.isIntersecting;
        if (view.visible) wake();
      });
      observer.observe(canvas);
      views.add(view);
      return () => {
        views.delete(view);
        observer.disconnect();
        zone.removeEventListener("pointerenter", enter);
        zone.removeEventListener("pointerleave", leave);
      };
    },
  };
}

let engine;

export function addSlatView(canvas, name, still) {
  engine ??= createEngine();
  return engine.add(canvas, name, still);
}
