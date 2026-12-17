"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loveVideo } from "@/content/rama";

type Props = {
  onDone: () => void;
  onStartMusic: () => void;
};

export function LoveMessage({ onDone, onStartMusic }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [progress, setProgress] = useState(0);

  const play = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;
    onStartMusic();
    try {
      v.muted = false;
      await v.play();
      setStarted(true);
      setEnded(false);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }, [onStartMusic]);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      if (v.ended || v.currentTime > v.duration - 0.2) v.currentTime = 0;
      void v.play().then(() => {
        setStarted(true);
        setEnded(false);
        setPlaying(true);
      });
    } else {
      v.pause();
      setPlaying(false);
    }
  }, []);

  const replay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    setProgress(0);
    setEnded(false);
    void v.play().then(() => {
      setStarted(true);
      setPlaying(true);
    });
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      if (v.duration) setProgress(Math.min(1, v.currentTime / v.duration));
    };
    const onEnd = () => {
      setPlaying(false);
      setEnded(true);
      setProgress(1);
    };
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnd);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", onEnd);
    };
  }, []);

  return (
    <section className="animate-scene flex flex-1 flex-col items-center justify-center py-4">
      <p className="font-arabic text-[0.7rem] tracking-[0.3em] text-mist">
        {loveVideo.label}
      </p>
      <h2 className="font-arabic mt-2 text-center text-3xl text-text">
        {loveVideo.title}
      </h2>

      <div className="mt-6 w-full max-w-[330px]">
        <div className="lm-stage relative aspect-[9/16] w-full overflow-hidden rounded-[1.6rem] border border-white/12 bg-black">
          <video
            ref={videoRef}
            src={loveVideo.src}
            poster={loveVideo.poster}
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />

          {!started && (
            <button
              type="button"
              onClick={() => void play()}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/45 px-6 text-center backdrop-blur-[1px]"
              aria-label={loveVideo.cta}
            >
              <span className="lm-pulse grid h-16 w-16 place-items-center rounded-full border border-lantern/50 bg-lantern/15 shadow-[0_0_40px_10px_rgba(255,216,154,0.22)]">
                <svg viewBox="0 0 24 24" className="h-6 w-6 translate-x-[2px] fill-lantern">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="font-arabic text-lg text-text">{loveVideo.cta}</span>
              <span className="font-arabic text-xs leading-6 text-mist">
                {loveVideo.sub}
              </span>
              <span className="font-arabic text-[0.7rem] text-mist/70">
                {loveVideo.length}
              </span>
            </button>
          )}

          {started && !ended && (
            <button
              type="button"
              onClick={toggle}
              className="absolute inset-0 cursor-pointer"
              aria-label={playing ? "إيقاف مؤقت" : "تكملة"}
            />
          )}

          {started && !playing && !ended && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="grid h-14 w-14 place-items-center rounded-full border border-white/25 bg-black/45 backdrop-blur-sm">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-text">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
          )}

          {started && (
            <div className="absolute inset-x-0 bottom-0 px-3 pb-3">
              <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full origin-right rounded-full bg-gradient-to-l from-lantern via-ember to-ember/60 transition-[width] duration-200 ease-linear"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
            </div>
          )}

          {ended && (
            <div className="absolute inset-0 flex flex-col items-center justify-end gap-3 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-6">
              <p className="font-arabic text-center text-base text-lantern">
                بحبك يا راما
              </p>
              <p className="font-arabic text-center text-xs text-text-soft">
                — ريان
              </p>
            </div>
          )}
        </div>

        <p className="font-arabic mt-3 text-center text-[0.7rem] text-mist/80">
          {loveVideo.hint}
        </p>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {started && (
          <button
            type="button"
            onClick={replay}
            className="btn-soft font-arabic text-sm"
          >
            {loveVideo.replay}
          </button>
        )}
        <button
          type="button"
          onClick={onDone}
          className={`font-arabic ${
            ended ? "btn-soft" : "rounded-full px-5 py-3 text-sm text-text-soft"
          }`}
        >
          {loveVideo.finish}
        </button>
      </div>
    </section>
  );
}
