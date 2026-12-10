// Decides whether this device should get the three.js version. Weak phones, data-saver,
// "reduce motion", missing WebGL2 or a `?lite` link keep the lightweight CSS version.
// Imports nothing from three.js, so the check itself costs nothing.

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

let cached: boolean | null = null;

export function canUse3D(): boolean {
  if (cached !== null) return cached;
  cached = check();
  return cached;
}

function check(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).has("lite")) return false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    const nav = navigator as NavigatorExtras;
    if (nav.connection?.saveData) return false;
    if (/(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return false;
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 2) return false;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
