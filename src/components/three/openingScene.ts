// three.js opening: two painted door leaves (with gold trim and brass rings) in front of the
// painted corridor. Tap → the leaves swing open on their hinges, light pours through, petals
// and gold dust swirl, and the camera glides through the doorway. The doors are laid out to sit
// exactly where the CSS doors are, so switching from the CSS version to 3D is seamless.
import * as THREE from "three";

import { GoldDust, Petals, type Bounds } from "./particles";
import { glPixelRatio } from "./support";

export type OpeningScene = { open: () => void; dispose: () => void };

type Options = {
  canvas: HTMLCanvasElement;
  doorsEl: HTMLElement;
  backdropUrl: string;
  doorsUrl: string;
};

const DOOR_H = 2;
const OPEN_ANGLE = 1.95; // radians (~112°)

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeIn = (x: number) => x * x * x;

export async function createOpeningScene({ canvas, doorsEl, backdropUrl, doorsUrl }: Options): Promise<OpeningScene> {
  const ratio = glPixelRatio();
  // multisampling isn't needed on dense phone screens and costs a lot of memory there
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: ratio < 1.5, alpha: false, powerPreference: "default" });
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x1b0f0a, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 60);

  const loader = new THREE.TextureLoader();
  const [backTex, doorTex] = await Promise.all([loader.loadAsync(backdropUrl), loader.loadAsync(doorsUrl)]);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  for (const t of [backTex, doorTex]) {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, aniso);
  }
  const doorAspect = doorTex.image.width / doorTex.image.height;
  const backAspect = backTex.image.width / backTex.image.height;
  const DOOR_W = DOOR_H * doorAspect;

  /* ---- lights ---- */
  scene.add(new THREE.AmbientLight(0xfff1dc, 1.3));
  const key = new THREE.DirectionalLight(0xffe2b0, 1.8);
  key.position.set(1.5, 2.5, 4);
  scene.add(key);

  /* ---- backdrop: the painted corridor ---- */
  const BACK_Z = -2.4;
  const backMat = new THREE.MeshBasicMaterial({ map: backTex, color: new THREE.Color(0.34, 0.31, 0.28) });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backMat);
  backdrop.position.z = BACK_Z;
  scene.add(backdrop);

  /* ---- light pouring through the doorway ---- */
  // a warm lamp behind the doors: as they swing, it lights their inner faces and edges
  const lamp = new THREE.PointLight(0xffc98a, 0, 4, 1.3);
  lamp.position.set(0, 0, -0.5);
  scene.add(lamp);

  /* ---- the doors ---- */
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9ad52, metalness: 0.45, roughness: 0.35, emissive: 0x3a2606 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x4a1a10, roughness: 0.8 });
  const back = new THREE.MeshStandardMaterial({ color: 0x3a120c, roughness: 0.85 });
  const leafW = DOOR_W / 2;
  const depth = 0.06;

  function makeLeaf(side: -1 | 1) {
    const tex = doorTex.clone();
    tex.repeat.set(0.5, 1);
    tex.offset.set(side < 0 ? 0 : 0.5, 0);
    tex.needsUpdate = true;
    const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.02 });
    const geo = new THREE.BoxGeometry(leafW, DOOR_H, depth);
    geo.translate((-side * leafW) / 2, 0, 0); // hinge at the group's origin
    const leaf = new THREE.Mesh(geo, [edge, edge, edge, edge, front, back]);
    const pivot = new THREE.Group();
    pivot.position.set((side * DOOR_W) / 2, 0, 0);
    pivot.add(leaf);
    // gold trim on the meeting edge and a brass ring
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.016, DOOR_H, depth + 0.012), gold);
    trim.position.set(-side * (leafW - 0.008), 0, 0);
    pivot.add(trim);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 10, 28), gold);
    ring.position.set(-side * (leafW - 0.13), -0.05, depth / 2 + 0.02);
    pivot.add(ring);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), gold);
    boss.position.set(-side * (leafW - 0.13), 0.01, depth / 2 + 0.015);
    pivot.add(boss);
    scene.add(pivot);
    return pivot;
  }
  const left = makeLeaf(-1);
  const right = makeLeaf(1);

  // gold frame around the doorway
  const fw = 0.07;
  for (const [w, h, x, y] of [
    [DOOR_W + fw * 2, fw, 0, DOOR_H / 2 + fw / 2],
    [DOOR_W + fw * 2, fw, 0, -DOOR_H / 2 - fw / 2],
    [fw, DOOR_H + fw * 2, -DOOR_W / 2 - fw / 2, 0],
    [fw, DOOR_H + fw * 2, DOOR_W / 2 + fw / 2, 0],
  ] as const) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), gold);
    bar.position.set(x, y, 0.01);
    scene.add(bar);
  }

  /* ---- petals & gold dust ---- */
  const bounds: Bounds = { x: 2, yTop: 2.2, yBottom: -2.2, zNear: 1.4, zFar: -0.4 };
  const petals = new Petals(46, bounds, 0.1);
  scene.add(petals.mesh);
  const dust = new GoldDust(150, { ...bounds, zFar: -1.8 }, 0.06);
  dust.opacity = 0.45;
  scene.add(dust.points);

  /* ---- layout: put the 3D doors exactly over the CSS doors ---- */
  const base = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  function layout() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const rect = doorsEl.getBoundingClientRect();
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const doorPx = Math.max(rect.height, 80);
    const D = (DOOR_H * h) / (doorPx * 2 * tanHalf);
    const ppu = doorPx / DOOR_H;
    const dx = rect.left + rect.width / 2 - w / 2;
    const dy = rect.top + rect.height / 2 - h / 2;
    base.set(-dx / ppu, dy / ppu, D);
    // backdrop covers the whole view at its depth (with room for the camera move)
    const viewH = 2 * (D - BACK_Z) * tanHalf * 1.12;
    const viewW = viewH * camera.aspect;
    const coverW = Math.max(viewW, viewH * backAspect);
    backdrop.scale.set(coverW, coverW / backAspect, 1);
    backdrop.position.set(base.x, base.y, BACK_Z);
    const halfW = (viewH * camera.aspect) / 2;
    bounds.x = halfW;
    bounds.yTop = base.y + viewH / 2;
    bounds.yBottom = base.y - viewH / 2;
    petals.setBounds(bounds);
    dust.setBounds({ ...bounds, zFar: -1.8 });
  }
  layout();
  camera.position.copy(base);

  const onResize = () => layout();
  const onPointer = (e: PointerEvent) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", onPointer, { passive: true });

  /* ---- animation loop ---- */
  let openedAt = -1;
  let raf = 0;
  let last = performance.now();
  const clock = { t: 0 };
  const dimColour = new THREE.Color(0.34, 0.31, 0.28);
  const brightColour = new THREE.Color(1.08, 1.04, 1);

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock.t += dt;

    let camTarget = base.clone();
    if (openedAt < 0) {
      // idle: gentle breathing + parallax with the finger / mouse
      camTarget.x += pointer.x * 0.08 + Math.sin(clock.t * 0.6) * 0.02;
      camTarget.y += -pointer.y * 0.06 + Math.sin(clock.t * 0.8) * 0.015;
      camera.position.lerp(camTarget, 0.06);
    } else {
      const t = (now - openedAt) / 1000;
      const p = easeInOut(clamp01((t - 0.12) / 1.2));
      left.rotation.y = -OPEN_ANGLE * p;
      right.rotation.y = OPEN_ANGLE * p;
      const g = clamp01((t - 0.05) / 0.8);
      lamp.intensity = 6 * g;
      backMat.color.copy(dimColour).lerp(brightColour, g);
      dust.opacity = 0.45 + 0.5 * g;
      petals.speed = 1 + g * 1.4;
      const q = easeIn(clamp01((t - 0.35) / 1.45));
      camTarget = new THREE.Vector3(base.x * (1 - q), base.y * (1 - q), base.z + (-1.2 - base.z) * q);
      camera.position.copy(camTarget);
    }
    camera.lookAt(camera.position.x, camera.position.y, camera.position.z - 10);
    petals.update(dt);
    dust.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  // First frame before we report "ready", so the swap from CSS is invisible.
  frame(performance.now());

  return {
    open() {
      if (openedAt < 0) openedAt = performance.now();
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      petals.dispose();
      dust.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          for (const mat of mats) {
            (mat as THREE.MeshStandardMaterial).map?.dispose();
            mat.dispose();
          }
        }
      });
      backTex.dispose();
      doorTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
