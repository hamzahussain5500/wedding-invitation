// Shared three.js particles: falling marigold / rose / motia petals and drifting gold dust.
import * as THREE from "three";

const PETAL_COLOURS = ["#F08A1C", "#F6B726", "#E8436F", "#B8224E", "#FFF4E2", "#F59E0B"];

function petalGeometry(size: number): THREE.ShapeGeometry {
  const s = size;
  const shape = new THREE.Shape();
  shape.moveTo(0, -s * 0.5);
  shape.bezierCurveTo(s * 0.42, -s * 0.28, s * 0.36, s * 0.32, 0, s * 0.5);
  shape.bezierCurveTo(-s * 0.36, s * 0.32, -s * 0.42, -s * 0.28, 0, -s * 0.5);
  return new THREE.ShapeGeometry(shape, 6);
}

type Petal = { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Euler; spin: THREE.Vector3; phase: number; scale: number };

export type Bounds = { x: number; yTop: number; yBottom: number; zNear: number; zFar: number };

/** Instanced petals that fall, flutter and wrap around inside `bounds`. */
export class Petals {
  readonly mesh: THREE.InstancedMesh;
  private petals: Petal[] = [];
  private dummy = new THREE.Object3D();
  speed = 1;

  constructor(
    count: number,
    private bounds: Bounds,
    size = 0.09,
  ) {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false });
    this.mesh = new THREE.InstancedMesh(petalGeometry(size), material, count);
    this.mesh.frustumCulled = false;
    const colour = new THREE.Color();
    for (let i = 0; i < count; i++) {
      this.petals.push(this.spawn(true));
      colour.set(PETAL_COLOURS[i % PETAL_COLOURS.length]);
      this.mesh.setColorAt(i, colour);
    }
    this.update(0);
  }

  setBounds(b: Bounds) {
    this.bounds = b;
  }

  private spawn(anywhere: boolean): Petal {
    const b = this.bounds;
    const rand = (a: number, c: number) => a + Math.random() * (c - a);
    return {
      p: new THREE.Vector3(rand(-b.x, b.x), anywhere ? rand(b.yBottom, b.yTop) : b.yTop + rand(0, 0.4), rand(b.zFar, b.zNear)),
      v: new THREE.Vector3(rand(-0.04, 0.04), rand(-0.32, -0.16), 0),
      r: new THREE.Euler(rand(0, Math.PI), rand(0, Math.PI), rand(0, Math.PI)),
      spin: new THREE.Vector3(rand(-1.6, 1.6), rand(-2.2, 2.2), rand(-1.2, 1.2)),
      phase: rand(0, Math.PI * 2),
      scale: rand(0.7, 1.25),
    };
  }

  update(dt: number) {
    const b = this.bounds;
    const k = dt * this.speed;
    for (let i = 0; i < this.petals.length; i++) {
      const pt = this.petals[i];
      pt.phase += k * 1.7;
      pt.p.x += (pt.v.x + Math.sin(pt.phase) * 0.12) * k;
      pt.p.y += pt.v.y * k;
      pt.r.x += pt.spin.x * k;
      pt.r.y += pt.spin.y * k;
      pt.r.z += pt.spin.z * k;
      if (pt.p.y < b.yBottom - 0.3 || Math.abs(pt.p.x) > b.x + 0.6) this.petals[i] = this.spawn(false);
      const q = this.petals[i];
      this.dummy.position.copy(q.p);
      this.dummy.rotation.copy(q.r);
      this.dummy.scale.setScalar(q.scale);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

function dotTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,248,220,1)");
  grad.addColorStop(0.35, "rgba(255,214,120,0.75)");
  grad.addColorStop(1, "rgba(255,190,80,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Slowly rising, twinkling gold dust. */
export class GoldDust {
  readonly points: THREE.Points;
  private velocities: Float32Array;
  private material: THREE.PointsMaterial;
  private t = 0;

  constructor(
    count: number,
    private bounds: Bounds,
    size = 0.05,
  ) {
    const pos = new Float32Array(count * 3);
    this.velocities = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * bounds.x;
      pos[i * 3 + 1] = bounds.yBottom + Math.random() * (bounds.yTop - bounds.yBottom);
      pos[i * 3 + 2] = bounds.zFar + Math.random() * (bounds.zNear - bounds.zFar);
      this.velocities[i] = 0.03 + Math.random() * 0.08;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.material = new THREE.PointsMaterial({
      size,
      map: dotTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.7,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
  }

  set opacity(v: number) {
    this.material.opacity = v;
  }

  setBounds(b: Bounds) {
    this.bounds = b;
  }

  update(dt: number) {
    this.t += dt;
    const attr = this.points.geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = attr.array as Float32Array;
    for (let i = 0; i < this.velocities.length; i++) {
      a[i * 3 + 1] += this.velocities[i] * dt;
      a[i * 3] += Math.sin(this.t * 0.8 + i) * 0.02 * dt;
      if (a[i * 3 + 1] > this.bounds.yTop) a[i * 3 + 1] = this.bounds.yBottom;
    }
    attr.needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    this.material.map?.dispose();
    this.material.dispose();
  }
}
