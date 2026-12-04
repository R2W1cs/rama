"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export type SoftSoundHandle = {
  start: () => Promise<void>;
};

type Props = {
  /** Bigger control on first screen */
  prominent?: boolean;
};

export const SoftSound = forwardRef<SoftSoundHandle, Props>(function SoftSound(
  { prominent = false },
  ref,
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const audio = new Audio("/audio/love.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  async function fadeTo(target: number, ms = 1400) {
    const audio = audioRef.current;
    if (!audio) return;
    const start = audio.volume;
    const t0 = performance.now();
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        audio.volume = start + (target - start) * p;
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  async function start() {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      setOn(true);
      await fadeTo(0.55, 1600);
    } catch {
      setOn(false);
    }
  }

  async function stop() {
    const audio = audioRef.current;
    if (!audio) return;
    await fadeTo(0.0001, 600);
    audio.pause();
    setOn(false);
  }

  useImperativeHandle(ref, () => ({ start }), []);

  async function toggle() {
    if (on) await stop();
    else await start();
  }

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      className={`font-arabic z-40 rounded-full border backdrop-blur-sm transition ${
        prominent
          ? "relative mt-4 border-ember/40 bg-ember/10 px-5 py-2.5 text-sm text-lantern"
          : "fixed bottom-4 left-4 border-white/15 bg-black/35 px-3 py-1.5 text-xs text-text-soft"
      }`}
      aria-pressed={on}
    >
      {on ? "إيقاف الموسيقى" : "تشغيل موسيقى درامية"}
    </button>
  );
});

// Music: "Beautiful Dream" by Diego Nava — Mixkit Stock Music Free License
