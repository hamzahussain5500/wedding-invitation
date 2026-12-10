"use client";

// Music is OFF by default and only starts when the guest taps this button.
// The file isn't downloaded until then (preload="none"), which saves mobile data.
import { useEffect, useRef, useState } from "react";

import { PauseIcon, PlayIcon } from "./icons";

export function MusicButton({ src, playLabel, pauseLabel }: { src: string; playLabel: string; pauseLabel: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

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
