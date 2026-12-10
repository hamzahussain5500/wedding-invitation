// Decides whether this device should get the three.js version. Weak phones, data-saver,
// "reduce motion", missing WebGL2 or a `?lite` link keep the lightweight CSS version.
// Imports nothing from three.js, so the check itself costs nothing.
//
// Crash guard: iPhones kill a tab that runs out of memory and reload it. If a page load with
// 3D never reaches a stable state (no normal "pagehide" and not 12 s of running), the next load
// in the same tab automatically uses the lightweight version instead, so a crash can never loop.

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

const KEY = "inv-3d";
let cached: boolean | null = null;

/** iPhone / iPad (including iPadOS that reports itself as a Mac). */
export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** Pixel ratio for WebGL canvases: high enough to look sharp, low enough for phone memory. */
export function glPixelRatio(): number {
  const dpr = window.devicePixelRatio || 1;
  return Math.min(dpr, isIOS() ? 1.5 : 2);
}

export function canUse3D(): boolean {
  if (cached !== null) return cached;
  cached = check() && crashGuard();
  return cached;
}

function crashGuard(): boolean {
  try {
    const state = sessionStorage.getItem(KEY);
    if (state === "off") return false;
    if (state === "starting") {
      // the previous load in this tab started 3D and never finished: assume it crashed
      sessionStorage.setItem(KEY, "off");
      return false;
    }
    sessionStorage.setItem(KEY, "starting");
    const ok = () => {
      try {
        if (sessionStorage.getItem(KEY) === "starting") sessionStorage.setItem(KEY, "ok");
      } catch {
        /* ignore */
      }
    };
    window.setTimeout(ok, 12000);
    window.addEventListener("pagehide", ok, { once: true });
    return true;
  } catch {
    return true; // storage blocked: no guard, but don't punish the guest
  }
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
