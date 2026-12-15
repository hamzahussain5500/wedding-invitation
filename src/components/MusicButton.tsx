"use client";

// Background music.
// With site.music.autoplay (content.js) it tries to start as soon as the invitation loads.
// Browsers (all phones, most desktops) block sound until the visitor has touched the page,
// so if that first attempt is refused it starts at the visitor's first tap or key press
// anywhere ("Open the invitation", the language switch…). Taps on this button itself are left
// to the button, so Play / Pause always do what they say, and once the guest pauses, the
// music never restarts by itself.
import { useEffect, useRef, useState } from "react";

import { NoteIcon, PlayingIcon } from "./icons";

export const MUSIC_START_EVENT = "invite:music-start";
const FIRST_TOUCH_EVENTS = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;

type Props = { src: string; playLabel: string; pauseLabel: string; autoplay?: boolean };

export function MusicButton({ src, playLabel, pauseLabel, autoplay = false }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    if (!autoplay) return;
    const el = audio.current;
    if (!el) return;

    const start = () => {
      if (!el.paused || userPaused.current) return Promise.resolve();
      el.volume = 0.6;
      return el.play();
    };
    const stopListening = () => {
      for (const type of FIRST_TOUCH_EVENTS) document.removeEventListener(type, onFirstTouch, true);
      window.removeEventListener(MUSIC_START_EVENT, onFirstTouch);
    };
    // Called synchronously inside the guest's gesture, which is what iOS requires.
    function onFirstTouch(e: Event) {
      if (e.target instanceof Node && button.current?.contains(e.target)) return;
      start()
        .then(() => stopListening())
        .catch(() => setPlaying(false));
    }

    // 1) try right away (works where the browser already allows sound)
    start()
      .then(() => {
        if (!el.paused) stopListening();
      })
      .catch(() => {
        /* blocked until the first touch: handled below */
      });
    // 2) otherwise start at the first tap / key press anywhere
    for (const type of FIRST_TOUCH_EVENTS) document.addEventListener(type, onFirstTouch, true);
    window.addEventListener(MUSIC_START_EVENT, onFirstTouch);
    return stopListening;
  }, [autoplay]);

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
      userPaused.current = false;
      el.volume = 0.6;
      try {
        await el.play();
      } catch {
        setPlaying(false);
      }
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  return (
    <>
      <audio
        ref={audio}
        src={src}
        preload="none" /* 5 MB: fetched only when it actually plays, never on page load */
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      {/* A small round button: the label is for screen readers and the long-press tooltip. */}
      <button
        ref={button}
        type="button"
        className={`music-btn${playing ? " is-playing" : ""}`}
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        title={playing ? pauseLabel : playLabel}
      >
        {playing ? <PlayingIcon /> : <NoteIcon />}
      </button>
    </>
  );
}
