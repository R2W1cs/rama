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
  pauseForChat: () => void;
  resumeAfterChat: () => void;
  playMusic: (src: string) => Promise<void>;
  backToLove: () => Promise<void>;
};

export const SoftSound = forwardRef<SoftSoundHandle>(function SoftSound(
  _props,
  ref,
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startedRef = useRef(false);
  const chatActiveRef = useRef(false);
  const fadeGenRef = useRef(0);
  const [on, setOn] = useState(false);
  const onRef = useRef(false);

  function setOnState(value: boolean) {
    onRef.current = value;
    setOn(value);
  }

  function cancelFades() {
    fadeGenRef.current += 1;
  }

  async function fadeTo(audio: HTMLAudioElement, target: number, ms = 1400) {
    const gen = fadeGenRef.current;
    const from = audio.volume;
    const t0 = performance.now();
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        if (gen !== fadeGenRef.current) {
          resolve();
          return;
        }
        const p = Math.min(1, (now - t0) / ms);
        audio.volume = from + (target - from) * p;
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  function hardStop() {
    cancelFades();
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.volume = 0;
    setOnState(false);
  }

  async function start() {
    if (chatActiveRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused && startedRef.current) {
      setOnState(true);
      return;
    }
    cancelFades();
    const gen = fadeGenRef.current;
    try {
      const first = !startedRef.current;
      await audio.play();
      if (gen !== fadeGenRef.current || chatActiveRef.current) {
        audio.pause();
        audio.volume = 0;
        return;
      }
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
    if (chatActiveRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    cancelFades();
    await fadeTo(audio, 0.0001, 500);
    audio.pause();
    audio.src = src;
    audio.currentTime = 0;
    const gen = fadeGenRef.current;
    try {
      await audio.play();
      if (gen !== fadeGenRef.current || chatActiveRef.current) {
        audio.pause();
        return;
      }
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

  function pauseForChat() {
    chatActiveRef.current = true;
    hardStop();
  }

  function resumeAfterChat() {
    chatActiveRef.current = false;
  }

  useImperativeHandle(
    ref,
    () => ({
      start,
      mute: async () => hardStop(),
      isOn: () => onRef.current,
      pauseForChat,
      resumeAfterChat,
      playMusic,
      backToLove,
    }),
    [],
  );

  useEffect(() => {
    const audio = new Audio("/audio/love.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    void start();

    // Only unlock autoplay once, on the very first gesture, and never while chatting.
    const unlock = () => {
      if (chatActiveRef.current) return;
      void start();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("touchstart", unlock);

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

  return (
    <button
      type="button"
      onClick={() => void (on ? hardStop() : start())}
      className="font-arabic fixed bottom-4 left-4 z-40 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-xs text-text-soft backdrop-blur-sm"
      aria-pressed={on}
      aria-label={on ? "كتم الصوت" : "تشغيل الصوت"}
    >
      {on ? "كتم" : "صوت"}
    </button>
  );
});

// Music: "Beautiful Dream" by Diego Nava — Mixkit Stock Music Free License
