// One shared three.js renderer that draws every event card's little scene: gold glass doors
// in a cusped Mughal arch that swing open when the card scrolls into view, revealing the
// painting (which sharpens from a soft blur), with gold dust, a few petals, a moving glint on
// the glass, a slow light sweep across the painting and a gentle ripple under the finger.
// Each card has its own 2D <canvas>; the shared WebGL canvas renders a card and is copied in,
// so the page uses a single WebGL context however many cards there are.
import * as THREE from "three";

import { cuspedArchPath } from "../art/paths";
import { GoldDust, Petals } from "./particles";

const ASPECT = 4 / 5; // card art is 4:5 portrait
const PLANE_H = 1;
const PLANE_W = PLANE_H * ASPECT;
const FOV = 30;
const OPEN_ANGLE = 1.9;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** White cusped arch on black, used as the alpha mask for painting and doors. */
function archMask(): THREE.CanvasTexture {
  const w = 400;
  const h = 500;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff";
  g.scale(w / 100, h / 100);
  g.fill(new Path2D(`${cuspedArchPath(1, 1, 98, 98, 40, 5)} Z`));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** Soft radial light rays (for the burst of light as the doors open). */
function raysTexture(): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  g.translate(s / 2, s / 2);
  const n = 18;
  for (let i = 0; i < n; i++) {
    g.rotate((Math.PI * 2) / n);
    const w = i % 2 ? 0.05 : 0.09;
    const grad = g.createLinearGradient(0, 0, 0, -s / 2);
    grad.addColorStop(0, "rgba(255,244,210,0.9)");
    grad.addColorStop(1, "rgba(255,210,130,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.tan(w) * (s / 2), -s / 2);
    g.lineTo(-Math.tan(w) * (s / 2), -s / 2);
    g.closePath();
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const paintingVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const paintingFragment = /* glsl */ `
  uniform sampler2D map;
  uniform sampler2D mask;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uRipple;
  uniform float uReveal;
  uniform float uBlur;
  varying vec2 vUv;

  vec4 blurred(vec2 uv, float r) {
    vec4 s = vec4(0.0);
    for (int i = -2; i <= 2; i++) {
      for (int j = -2; j <= 2; j++) {
        s += texture2D(map, uv + vec2(float(i), float(j)) * r);
      }
    }
    return s / 25.0;
  }

  void main() {
    vec2 c = vUv - 0.5;
    // slow "breathing" zoom once revealed
    vec2 uv = 0.5 + c * (1.0 - 0.045 * uReveal - 0.012 * sin(uTime * 0.45));
    // water-like ripple around the finger
    vec2 dir = vUv - uPointer;
    float d = length(dir);
    uv += (dir / max(d, 1e-4)) * sin(d * 42.0 - uTime * 5.5) * 0.007 * uRipple * exp(-d * 5.0);
    vec4 col = uBlur > 0.01 ? mix(texture2D(map, uv), blurred(uv, 0.006), uBlur) : texture2D(map, uv);
    // a soft band of golden light sweeping across every few seconds
    float pos = mod(uTime * 0.22, 2.6) - 0.5;
    float band = 1.0 - smoothstep(0.0, 0.11, abs((vUv.x + (1.0 - vUv.y) * 0.55) - pos));
    col.rgb += vec3(1.0, 0.86, 0.55) * band * 0.16 * uReveal;
    col.rgb *= mix(0.3, 1.0, uReveal);
    gl_FragColor = vec4(col.rgb, texture2D(mask, vUv).g);
    #include <colorspace_fragment>
  }
`;

type Card = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  left: THREE.Group;
  right: THREE.Group;
  uniforms: Record<string, THREE.IUniform>;
  glowMat: THREE.MeshBasicMaterial;
  raysMat: THREE.MeshBasicMaterial;
  raysMesh: THREE.Mesh;
  glint: THREE.PointLight;
  petals: Petals;
  dust: GoldDust;
  visible: boolean;
  openedAt: number;
  pointer: THREE.Vector2;
  tilt: THREE.Vector2;
  ripple: number;
  io: IntersectionObserver;
  dispose: () => void;
};

export class CardStage {
  private renderer: THREE.WebGLRenderer;
  private cards = new Set<Card>();
  private loader = new THREE.TextureLoader();
  private mask = archMask();
  private doorTex = new Map<string, Promise<THREE.Texture>>();
  private rays = raysTexture();
  private raf = 0;
  private last = performance.now();
  private size = { w: 0, h: 0 };

  constructor() {
    const canvas = document.createElement("canvas");
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);
    this.raf = requestAnimationFrame(this.frame);
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  private onVisibility = () => {
    cancelAnimationFrame(this.raf);
    if (!document.hidden) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  };

  private loadTex(url: string) {
    return this.loader.loadAsync(url).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      return t;
    });
  }

  /** Attach a card. Resolves once its first frame is drawn. */
  async add(canvas: HTMLCanvasElement, opts: { painting: string; doors: string; accent: string }): Promise<() => void> {
    if (!this.doorTex.has(opts.doors)) this.doorTex.set(opts.doors, this.loadTex(opts.doors));
    const [painting, doorTex] = await Promise.all([this.loadTex(opts.painting), this.doorTex.get(opts.doors)!]);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, ASPECT, 0.05, 20);
    camera.position.set(0, 0, PLANE_H / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)));

    scene.add(new THREE.AmbientLight(0xfff1dc, 1.1));
    const key = new THREE.DirectionalLight(0xffe2b0, 1.4);
    key.position.set(0.6, 1, 2);
    scene.add(key);
    const glint = new THREE.PointLight(0xfff0c8, 6, 3, 1.4);
    glint.position.set(-0.6, 0.3, 0.6);
    scene.add(glint);

    // painting
    const uniforms = {
      map: { value: painting },
      mask: { value: this.mask },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uRipple: { value: 0 },
      uReveal: { value: 0 },
      uBlur: { value: 1 },
    };
    const paintingMat = new THREE.ShaderMaterial({ uniforms, vertexShader: paintingVertex, fragmentShader: paintingFragment, transparent: true });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H), paintingMat);
    plane.position.z = -0.08;
    scene.add(plane);

    // light pouring out as the doors part
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, alphaMap: this.mask });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H), glowMat);
    glow.position.z = -0.04;
    scene.add(glow);

    // fan of light rays from the gap between the doors
    const raysMat = new THREE.MeshBasicMaterial({ map: this.rays, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const raysMesh = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_H * 1.6, PLANE_H * 1.6), raysMat);
    raysMesh.position.set(0, 0.04, -0.03);
    scene.add(raysMesh);
    const brass = new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 0.75, roughness: 0.28, emissive: 0x3a2606 });

    // gold glass doors, each showing its half of the texture and of the arch
    const makeLeaf = (side: -1 | 1) => {
      const half = (t: THREE.Texture) => {
        const c = t.clone();
        c.repeat.set(0.5, 1);
        c.offset.set(side < 0 ? 0 : 0.5, 0);
        c.needsUpdate = true;
        return c;
      };
      const mat = new THREE.MeshStandardMaterial({
        map: half(doorTex),
        alphaMap: half(this.mask),
        transparent: true,
        metalness: 0.35,
        roughness: 0.32,
        emissive: new THREE.Color(opts.accent).multiplyScalar(0.12),
        side: THREE.DoubleSide,
      });
      const geo = new THREE.PlaneGeometry(PLANE_W / 2, PLANE_H);
      geo.translate((-side * PLANE_W) / 4, 0, 0);
      const leaf = new THREE.Mesh(geo, mat);
      const pivot = new THREE.Group();
      pivot.position.set((side * PLANE_W) / 2, 0, 0);
      pivot.add(leaf);
      // gold trim down the meeting edge, a brass ring and its boss
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.008, PLANE_H * 0.62, 0.006), brass);
      trim.position.set(-side * (PLANE_W / 2 - 0.004), -0.12, 0.004);
      pivot.add(trim);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 10, 28), brass);
      ring.position.set(-side * (PLANE_W / 2 - 0.05), -0.06, 0.012);
      pivot.add(ring);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 10), brass);
      boss.position.set(-side * (PLANE_W / 2 - 0.05), -0.035, 0.01);
      pivot.add(boss);
      scene.add(pivot);
      return pivot;
    };
    const left = makeLeaf(-1);
    const right = makeLeaf(1);

    const bounds = { x: PLANE_W / 2 + 0.05, yTop: 0.6, yBottom: -0.6, zNear: 0.3, zFar: -0.05 };
    const petals = new Petals(10, bounds, 0.045);
    petals.speed = 0.5;
    scene.add(petals.mesh);
    const dust = new GoldDust(46, bounds, 0.035);
    dust.opacity = 0.5;
    scene.add(dust.points);

    const ctx = canvas.getContext("2d")!;
    const card: Card = {
      canvas,
      ctx,
      scene,
      camera,
      left,
      right,
      uniforms,
      glowMat,
      raysMat,
      raysMesh,
      glint,
      petals,
      dust,
      visible: false,
      openedAt: -1,
      pointer: new THREE.Vector2(0.5, 0.5),
      tilt: new THREE.Vector2(),
      ripple: 0,
      io: null as unknown as IntersectionObserver,
      dispose: () => {},
    };

    card.io = new IntersectionObserver(
      ([entry]) => {
        card.visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.45 && card.openedAt < 0) card.openedAt = performance.now() + 750;
      },
      { threshold: [0, 0.45] },
    );
    card.io.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      card.pointer.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
      card.tilt.set(card.pointer.x - 0.5, card.pointer.y - 0.5);
      card.ripple = 1;
    };
    canvas.addEventListener("pointermove", onPointer, { passive: true });
    canvas.addEventListener("pointerdown", onPointer, { passive: true });

    card.dispose = () => {
      card.io.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerdown", onPointer);
      petals.dispose();
      dust.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }
      });
      painting.dispose();
      this.cards.delete(card);
    };

    this.cards.add(card);
    this.draw(card, 0, performance.now());
    return card.dispose;
  }

  private ensureSize(canvas: HTMLCanvasElement) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (this.size.w !== w || this.size.h !== h) {
      this.renderer.setSize(w, h, false);
      this.size = { w, h };
    }
  }

  private draw(card: Card, dt: number, now: number) {
    this.ensureSize(card.canvas);
    const u = card.uniforms;
    u.uTime.value += dt;

    // a soft double knock: the doors rattle just before they open
    const until = card.openedAt > 0 ? (card.openedAt - now) / 1000 : -1;
    if (until > 0 && until < 0.6) {
      const k = Math.abs(Math.sin((0.6 - until) * 22)) * 0.05 * (until / 0.6);
      card.left.rotation.y = -k;
      card.right.rotation.y = k;
    }

    if (card.openedAt > 0 && now > card.openedAt) {
      const t = (now - card.openedAt) / 1000;
      const p = easeInOut(clamp01(t / 1.5));
      card.left.rotation.y = -OPEN_ANGLE * p;
      card.right.rotation.y = OPEN_ANGLE * p;
      u.uReveal.value = clamp01(t / 1.1);
      u.uBlur.value = 1 - clamp01((t - 0.2) / 1.4);
      card.glowMat.opacity = Math.sin(clamp01(t / 1.8) * Math.PI) * 0.38;
      const r = clamp01(t / 1.9);
      card.raysMat.opacity = Math.sin(r * Math.PI) * 0.38;
      card.raysMesh.rotation.z += dt * 0.25;
      card.raysMesh.scale.setScalar(0.6 + r * 0.7);
      card.petals.speed = 0.5 + (1 - clamp01(t / 3)) * 1.2;
      card.dust.opacity = 0.5 + Math.sin(clamp01(t / 2) * Math.PI) * 0.4;
    }

    // the glint wanders across the glass; the view tilts a little toward the finger
    card.glint.position.x = Math.sin(u.uTime.value * 0.7) * 0.7;
    card.glint.position.y = Math.cos(u.uTime.value * 0.5) * 0.4;
    card.camera.position.x += (card.tilt.x * 0.08 - card.camera.position.x) * 0.06;
    card.camera.position.y += (card.tilt.y * 0.08 - card.camera.position.y) * 0.06;
    card.camera.lookAt(0, 0, 0);
    card.ripple *= 0.96;
    u.uRipple.value = card.ripple;
    u.uPointer.value.copy(card.pointer);

    card.petals.update(dt);
    card.dust.update(dt);
    this.renderer.render(card.scene, card.camera);
    card.ctx.clearRect(0, 0, card.canvas.width, card.canvas.height);
    card.ctx.drawImage(this.renderer.domElement, 0, 0, card.canvas.width, card.canvas.height);
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    for (const card of this.cards) if (card.visible) this.draw(card, dt, now);
    this.raf = requestAnimationFrame(this.frame);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    document.removeEventListener("visibilitychange", this.onVisibility);
    for (const c of [...this.cards]) c.dispose();
    this.mask.dispose();
    for (const p of this.doorTex.values()) p.then((t) => t.dispose());
    this.rays.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

let shared: CardStage | null = null;
let users = 0;
/** Shared stage, created on first use and disposed when the last card leaves. */
export function acquireCardStage(): { stage: CardStage; release: () => void } {
  shared ??= new CardStage();
  users++;
  return {
    stage: shared,
    release: () => {
      users--;
      if (users <= 0 && shared) {
        shared.dispose();
        shared = null;
        users = 0;
      }
    },
  };
}
