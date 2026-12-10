// One shared three.js renderer that draws every event card's little 3D scene: a pair of
// painted wooden doors in a cusped Mughal arch that knock, then swing open on their hinges when
// the card scrolls into view, revealing the painting set back in its niche.
// Realism over effects: the doors have thickness and a satin varnish, a warm lamp behind them
// lights their inner faces as they open, the painting has a soft inner shadow at the arch edge
// and soft shadows by the hinges, and the view tilts slightly toward the finger.
// Each card has its own 2D <canvas>; the shared WebGL canvas renders a card and is copied in,
// so the page uses a single WebGL context however many cards there are.
import * as THREE from "three";

import { cuspedArchPath } from "../art/paths";
import { GoldDust, Petals } from "./particles";
import { glPixelRatio } from "./support";

const ASPECT = 4 / 5; // card art is 4:5 portrait
const PLANE_H = 1;
const PLANE_W = PLANE_H * ASPECT;
const FOV = 30;
const OPEN_ANGLE = 1.85;
const THICK = 0.018; // door thickness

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
  uniform float uOpen;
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

  // how far inside the arch we are (1 deep inside, lower near the edge): a soft inner shadow
  float depth(vec2 uv) {
    float r = 0.035;
    float s = 0.0;
    s += texture2D(mask, uv + vec2( r, 0.0)).g;
    s += texture2D(mask, uv + vec2(-r, 0.0)).g;
    s += texture2D(mask, uv + vec2(0.0,  r)).g;
    s += texture2D(mask, uv + vec2(0.0, -r)).g;
    s += texture2D(mask, uv + vec2( r,  r) * 0.7).g;
    s += texture2D(mask, uv + vec2(-r,  r) * 0.7).g;
    s += texture2D(mask, uv + vec2( r, -r) * 0.7).g;
    s += texture2D(mask, uv + vec2(-r, -r) * 0.7).g;
    return s / 8.0;
  }

  void main() {
    vec2 c = vUv - 0.5;
    // the painting sits slightly back in its niche; a very slow breathing zoom
    vec2 uv = 0.5 + c * (0.97 - 0.008 * sin(uTime * 0.4));
    // gentle ripple under the finger
    vec2 dir = vUv - uPointer;
    float d = length(dir);
    uv += (dir / max(d, 1e-4)) * sin(d * 40.0 - uTime * 5.0) * 0.005 * uRipple * exp(-d * 6.0);
    vec4 col = uBlur > 0.01 ? mix(texture2D(map, uv), blurred(uv, 0.005), uBlur) : texture2D(map, uv);

    // light: a little brighter towards the top, soft inner shadow at the arch edge,
    // and soft shadows beside the hinges that lift as the doors swing wide
    float light = mix(0.9, 1.05, vUv.y);
    float inner = mix(0.55, 1.0, smoothstep(0.45, 1.0, depth(vUv)));
    float side = min(vUv.x, 1.0 - vUv.x);
    float hinge = 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.16, side)) * (1.0 - 0.5 * uOpen);
    col.rgb *= light * inner * hinge;
    col.rgb *= mix(0.25, 1.0, uReveal);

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
  lamp: THREE.PointLight;
  sheen: THREE.PointLight;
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
  private raf = 0;
  private last = performance.now();
  private size = { w: 0, h: 0 };

  constructor() {
    const canvas = document.createElement("canvas");
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: glPixelRatio() < 1.5, alpha: true, powerPreference: "default" });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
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

    // daylight from the upper left, a soft fill, a slow-moving sheen on the varnish,
    // and a warm lamp behind the doors that lights their inner faces as they open
    scene.add(new THREE.HemisphereLight(0xfff4e2, 0x3a2416, 1.1));
    const key = new THREE.DirectionalLight(0xfff0d6, 1.5);
    key.position.set(-0.8, 1.2, 1.6);
    scene.add(key);
    const sheen = new THREE.PointLight(0xfff6e4, 1.6, 2.5, 1.6);
    sheen.position.set(-0.4, 0.4, 0.7);
    scene.add(sheen);
    const lamp = new THREE.PointLight(0xffc98a, 0, 1.6, 1.4);
    lamp.position.set(0, -0.05, -0.04);
    scene.add(lamp);

    // the painting, set back in its niche
    const uniforms = {
      map: { value: painting },
      mask: { value: this.mask },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uRipple: { value: 0 },
      uReveal: { value: 0 },
      uBlur: { value: 1 },
      uOpen: { value: 0 },
    };
    const paintingMat = new THREE.ShaderMaterial({ uniforms, vertexShader: paintingVertex, fragmentShader: paintingFragment, transparent: true, toneMapped: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H), paintingMat);
    plane.position.z = -0.09;
    scene.add(plane);

    // painted wooden doors with thickness, varnish, brass rings and a brass meeting edge
    const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 });
    const makeLeaf = (side: -1 | 1) => {
      const half = (t: THREE.Texture) => {
        const c = t.clone();
        c.repeat.set(0.5, 1);
        c.offset.set(side < 0 ? 0 : 0.5, 0);
        c.needsUpdate = true;
        return c;
      };
      const alpha = half(this.mask);
      const front = new THREE.MeshPhysicalMaterial({
        map: half(doorTex),
        alphaMap: alpha,
        alphaTest: 0.5,
        roughness: 0.55,
        metalness: 0.02,
        clearcoat: 0.55,
        clearcoatRoughness: 0.35,
        side: THREE.FrontSide,
      });
      const backMat = new THREE.MeshStandardMaterial({ color: 0x5a3622, roughness: 0.8, alphaMap: alpha, alphaTest: 0.5, side: THREE.DoubleSide });
      const geo = new THREE.PlaneGeometry(PLANE_W / 2, PLANE_H);
      geo.translate((-side * PLANE_W) / 4, 0, 0);
      const pivot = new THREE.Group();
      pivot.position.set((side * PLANE_W) / 2, 0, 0);
      const faceFront = new THREE.Mesh(geo, front);
      faceFront.position.z = THICK / 2;
      const faceBack = new THREE.Mesh(geo, backMat);
      faceBack.position.z = -THICK / 2;
      // a few slices between the faces read as the solid edge of the door when it turns
      for (let i = 1; i < 4; i++) {
        const slice = new THREE.Mesh(geo, backMat);
        slice.position.z = -THICK / 2 + (THICK * i) / 4;
        pivot.add(slice);
      }
      pivot.add(faceFront, faceBack);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.008, PLANE_H * 0.6, THICK + 0.004), brass);
      edge.position.set(-side * (PLANE_W / 2 - 0.004), -0.16, 0);
      pivot.add(edge);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 12, 32), brass);
      ring.position.set(-side * (PLANE_W / 2 - 0.05), -0.07, THICK / 2 + 0.012);
      ring.rotation.x = -0.25;
      pivot.add(ring);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 10), brass);
      boss.position.set(-side * (PLANE_W / 2 - 0.05), -0.046, THICK / 2 + 0.006);
      pivot.add(boss);
      scene.add(pivot);
      return pivot;
    };
    const left = makeLeaf(-1);
    const right = makeLeaf(1);

    // a few drifting motes and petals in the doorway (subtle)
    const bounds = { x: PLANE_W / 2, yTop: 0.55, yBottom: -0.55, zNear: 0.2, zFar: -0.06 };
    const petals = new Petals(6, bounds, 0.04);
    petals.speed = 0.4;
    scene.add(petals.mesh);
    const dust = new GoldDust(26, bounds, 0.022);
    dust.opacity = 0.35;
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
      lamp,
      sheen,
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
    const dpr = glPixelRatio();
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
      const k = Math.abs(Math.sin((0.6 - until) * 22)) * 0.045 * (until / 0.6);
      card.left.rotation.y = -k;
      card.right.rotation.y = k;
    }

    if (card.openedAt > 0 && now > card.openedAt) {
      const t = (now - card.openedAt) / 1000;
      const p = easeInOut(clamp01(t / 1.6));
      card.left.rotation.y = -OPEN_ANGLE * p;
      card.right.rotation.y = OPEN_ANGLE * p;
      u.uOpen.value = p;
      u.uReveal.value = clamp01(t / 1.2);
      u.uBlur.value = 1 - clamp01((t - 0.2) / 1.3);
      card.lamp.intensity = 2.2 * Math.sin(clamp01(t / 2.4) * Math.PI) + 0.4 * p;
      card.petals.speed = 0.4 + (1 - clamp01(t / 3)) * 0.8;
    }

    // a slow sheen across the varnish; the view tilts slightly toward the finger and sways a hair
    const time = u.uTime.value;
    card.sheen.position.x = -0.5 + Math.sin(time * 0.35) * 0.45;
    card.sheen.position.y = 0.35 + Math.cos(time * 0.28) * 0.2;
    const tx = card.tilt.x * 0.09 + Math.sin(time * 0.5) * 0.012;
    const ty = card.tilt.y * 0.09 + Math.cos(time * 0.4) * 0.01;
    card.camera.position.x += (tx - card.camera.position.x) * 0.06;
    card.camera.position.y += (ty - card.camera.position.y) * 0.06;
    card.camera.lookAt(0, 0, -0.04);
    card.ripple *= 0.95;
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
