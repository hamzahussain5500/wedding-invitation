// A light, full-page layer of drifting petals and gold dust behind the invitation content.
// Moves a little with scrolling for depth. Pauses when the page is hidden.
import * as THREE from "three";

import { GoldDust, Petals, type Bounds } from "./particles";

export type PetalsLayer = { dispose: () => void };

export function createPetalsLayer(canvas: HTMLCanvasElement): PetalsLayer {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 30);
  camera.position.set(0, 0, 5);

  const bounds: Bounds = { x: 2, yTop: 3, yBottom: -3, zNear: 1.5, zFar: -1.5 };
  const petals = new Petals(22, bounds, 0.13);
  petals.speed = 0.55;
  scene.add(petals.mesh);
  const dust = new GoldDust(60, bounds, 0.07);
  dust.opacity = 0.55;
  scene.add(dust.points);

  function layout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    bounds.x = halfH * camera.aspect;
    bounds.yTop = halfH + 0.3;
    bounds.yBottom = -halfH - 0.3;
    petals.setBounds(bounds);
    dust.setBounds(bounds);
  }
  layout();
  window.addEventListener("resize", layout);

  let lastScroll = window.scrollY;
  let drift = 0;
  const onScroll = () => {
    const y = window.scrollY;
    drift += (y - lastScroll) * 0.002;
    lastScroll = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  let raf = 0;
  let last = performance.now();
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // scrolling nudges the particles upward/downward for a sense of depth
    camera.position.y += (drift - camera.position.y) * 0.08;
    drift *= 0.94;
    petals.update(dt);
    dust.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      petals.dispose();
      dust.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
