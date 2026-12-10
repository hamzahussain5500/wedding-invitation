"use client";

// Opening screen: painted doors in front of the painted corridor. Everyone first sees the
// lightweight CSS version (instant). On capable phones a three.js scene loads in the background
// and, once ready, takes over seamlessly (same doors, same place) with real depth, light,
// petals and gold dust. Tap → doors swing open and the view glides through (under 2 s).
// "Skip" jumps straight in; "reduce motion" gets a simple fade.
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Lang } from "@/lib/text";

import { Monogram } from "./art/Art";
import { MUSIC_START_EVENT } from "./MusicButton";
import type { OpeningScene } from "./three/openingScene";
import { canUse3D } from "./three/support";

const OPEN_MS = 1900;
const SKIP_MS = 260;
const REDUCED_MS = 380;

type Props = {
  lang: Lang;
  greeting: ReactNode;
  initials: [string, string];
  invitedText: string;
  tapText: string;
  openLabel: string;
  skipText: string;
  backdropUrl: string;
  doorsUrl: string;
  curtainUrl: string;
  autoplayMusic: boolean;
  onStart: () => void;
  onDone: () => void;
};

export function OpeningScreen(props: Props) {
  const { lang, greeting, initials, invitedText, tapText, openLabel, skipText, backdropUrl, doorsUrl, curtainUrl, autoplayMusic, onStart, onDone } = props;
  const [mode, setMode] = useState<"idle" | "opening" | "skipping">("idle");
  const [has3d, setHas3d] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doorsRef = useRef<HTMLButtonElement>(null);
  const sceneRef = useRef<OpeningScene | null>(null);

  // Load the 3D scene in the background on capable devices.
  useEffect(() => {
    if (!canUse3D()) return;
    let cancelled = false;
    (async () => {
      try {
        const { createOpeningScene } = await import("./three/openingScene");
        if (cancelled || !canvasRef.current || !doorsRef.current) return;
        const scene = await createOpeningScene({
          canvas: canvasRef.current,
          doorsEl: doorsRef.current,
          backdropUrl,
          doorsUrl,
        });
        if (cancelled) return scene.dispose();
        sceneRef.current = scene;
        setHas3d(true);
      } catch {
        /* stay on the CSS version */
      }
    })();
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [backdropUrl, doorsUrl]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finishAfter = (ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(onDone, ms);
  };

  const open = () => {
    if (mode !== "idle") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setMode("opening");
    if (autoplayMusic) window.dispatchEvent(new Event(MUSIC_START_EVENT));
    sceneRef.current?.open();
    onStart();
    finishAfter(reduced ? REDUCED_MS : OPEN_MS);
  };

  const skip = () => {
    if (mode === "skipping") return;
    setMode("skipping");
    if (autoplayMusic) window.dispatchEvent(new Event(MUSIC_START_EVENT));
    onStart();
    finishAfter(SKIP_MS);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const cls = `opening${mode === "opening" ? " is-opening" : mode === "skipping" ? " is-skipping" : ""}${has3d ? " has-3d" : ""}`;
  const leafStyle = { backgroundImage: `url(${doorsUrl})` };

  return (
    <div className={cls} role="dialog" aria-modal="true" aria-labelledby="opening-greeting">
      <noscript>
        <style>{`.opening{display:none!important}`}</style>
      </noscript>

      <div className="opening__backdrop" style={{ backgroundImage: `url(${backdropUrl})` }} aria-hidden="true" />
      <canvas ref={canvasRef} className="opening__canvas" aria-hidden="true" />
      <img className="curtain curtain--start" src={curtainUrl} alt="" aria-hidden="true" />
      <img className="curtain curtain--end" src={curtainUrl} alt="" aria-hidden="true" />

      <button type="button" className="opening__skip" onClick={skip} lang={lang}>
        {skipText} {lang === "ur" ? "‹" : "›"}
      </button>

      <p id="opening-greeting" className="opening__greeting display">
        {greeting}
      </p>
      <p className="opening__invited">{invitedText}</p>

      <button type="button" ref={doorsRef} className="doors" onClick={open} aria-label={openLabel}>
        <span className="doors__leaves">
          <span className="door door--left" style={leafStyle} />
          <span className="door door--right" style={leafStyle} />
        </span>
        <span className="doors__seal">
          <Monogram initials={initials} />
        </span>
      </button>

      <button type="button" className="opening__tap" onClick={open}>
        {tapText}
      </button>
    </div>
  );
}
