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
  mute: () => Promise<void>;
  isOn: () => boolean;
  playMusic: (src: string) => Promise<void>;
  backToLove: () => Promise<void>;
};

export const SoftSound = forwardRef<SoftSoundHandle>(function SoftSound(
  _props,
  ref,
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startedRef = useRef(false);
  const [on, setOn] = useState(false);
  const onRef = useRef(false);

  function setOnState(value: boolean) {
    onRef.current = value;
    setOn(value);
  }

  async function fadeTo(audio: HTMLAudioElement, target: number, ms = 1400) {
    const from = audio.volume;
    const t0 = performance.now();
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        audio.volume = from + (target - from) * p;
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  async function start() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused && startedRef.current) {
      setOnState(true);
      return;
    }
    try {
      const first = !startedRef.current;
      await audio.play();
      startedRef.current = true;
      setOnState(true);
      if (first || audio.volume < 0.4) {
        await fadeTo(audio, 0.55, first ? 1600 : 800);
      }
    } catch {
      setOnState(false);
    }
  }

  async function playMusic(src: string) {
    const audio = audioRef.current;
    if (!audio) return;
    await fadeTo(audio, 0.0001, 500);
    audio.pause();
    audio.src = src;
    audio.currentTime = 0;
    try {
      await audio.play();
      startedRef.current = true;
      setOnState(true);
      await fadeTo(audio, 0.55, 1200);
    } catch {
      setOnState(false);
    }
  }

  async function backToLove() {
    await playMusic("/audio/love.mp3");
  }

  useImperativeHandle(
    ref,
    () => ({ start, mute, isOn: () => onRef.current, playMusic, backToLove }),
    [],
  );

  useEffect(() => {
    const audio = new Audio("/audio/love.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    void start();

    const unlock = () => {
      void start();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    window.addEventListener("touchstart", unlock, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function mute() {
    const audio = audioRef.current;
    if (!audio) return;
    await fadeTo(audio, 0.0001, 400);
    audio.pause();
    setOnState(false);
  }

  return (
    <button
      type="button"
      onClick={() => void (on ? mute() : start())}
      className="font-arabic fixed bottom-4 left-4 z-40 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-xs text-text-soft backdrop-blur-sm"
      aria-pressed={on}
      aria-label={on ? "كتم الصوت" : "تشغيل الصوت"}
    >
      {on ? "كتم" : "صوت"}
    </button>
  );
});

// Music: "Beautiful Dream" by Diego Nava — Mixkit Stock Music Free License
