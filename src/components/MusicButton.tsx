"use client";

// Background music. With site.music.autoplay (content.js) it starts when the guest taps
// "Tap to open" / Skip, the first moment phones allow sound; otherwise only this button
// starts it. The file isn't downloaded before that (preload="none"), which saves mobile data.
import { useEffect, useRef, useState } from "react";

import { PauseIcon, PlayIcon } from "./icons";

export const MUSIC_START_EVENT = "invite:music-start";

export function MusicButton({ src, playLabel, pauseLabel }: { src: string; playLabel: string; pauseLabel: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  // "Autoplay": the opening screen fires this event inside the guest's tap, which is the
  // only moment phones allow sound to start. Runs synchronously so iOS accepts it.
  useEffect(() => {
    const start = () => {
      const el = audio.current;
      if (!el || !el.paused) return;
      el.volume = 0.6;
      el.play().catch(() => setPlaying(false));
    };
    window.addEventListener(MUSIC_START_EVENT, start);
    return () => window.removeEventListener(MUSIC_START_EVENT, start);
  }, []);

  // Pause when the guest switches app / locks the phone.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) audio.current?.pause();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  const toggle = async () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      el.volume = 0.6;
      try {
        await el.play();
      } catch {
        setPlaying(false);
      }
    } else {
      el.pause();
    }
  };

  return (
    <>
      <audio
        ref={audio}
        src={src}
        preload="none"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button type="button" className="music-btn" onClick={toggle} aria-pressed={playing}>
        {playing ? <PauseIcon /> : <PlayIcon />}
        <span>{playing ? pauseLabel : playLabel}</span>
      </button>
    </>
  );
}
