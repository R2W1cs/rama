"use client";

import { useEffect, useState } from "react";
import { opening, rama } from "@/content/rama";

type Phase = "idle" | "dive" | "lights" | "merge";

export function CoverIntro({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [imageOk, setImageOk] = useState(true);

  useEffect(() => {
    if (phase !== "dive") return;
    const t = window.setTimeout(() => setPhase("lights"), 1600);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "lights") return;
    const t = window.setTimeout(() => setPhase("merge"), 900);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "merge") return;
    const t = window.setTimeout(() => onComplete(), 1800);
    return () => window.clearTimeout(t);
  }, [phase, onComplete]);

  function enter() {
    if (phase !== "idle") return;
    setPhase("dive");
  }

  return (
    <section className="animate-scene relative flex flex-1 flex-col items-center justify-center text-center">
      {/* Cover / dive stage */}
      <div
        className={`relative flex flex-col items-center transition-opacity duration-700 ${
          phase === "lights" || phase === "merge" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <p
          className={`font-arabic text-2xl text-sand transition-all duration-700 sm:text-3xl ${
            phase === "dive" ? "translate-y-3 opacity-0" : "opacity-100"
          }`}
        >
          {opening.greeting}
        </p>
        <p
          className={`font-arabic mt-2 text-sm tracking-wide text-ember/80 transition-all duration-700 sm:text-base ${
            phase === "dive" ? "translate-y-3 opacity-0" : "opacity-100"
          }`}
        >
          {opening.tagline}
        </p>

        <button
          type="button"
          onClick={enter}
          aria-label="ادخلي إلى الصورة"
          className={`cover-frame group relative mt-6 focus-visible:outline-none ${
            phase === "dive" ? "cover-dive" : "cover-breathe"
          }`}
        >
          <span className="cover-ring" aria-hidden />
          <span className="cover-ring cover-ring-delay" aria-hidden />
          <span className="cover-heart cover-heart-1" aria-hidden>
            ♥
          </span>
          <span className="cover-heart cover-heart-2" aria-hidden>
            ♥
          </span>
          <span className="cover-heart cover-heart-3" aria-hidden>
            ♥
          </span>
          <span className="cover-heart cover-heart-4" aria-hidden>
            ♥
          </span>
          {imageOk ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/cover-v2.jpg"
              alt={`${rama.firstName} وريان`}
              className="cover-photo"
              draggable={false}
              onError={() => setImageOk(false)}
            />
          ) : (
            <span className="cover-fallback" aria-hidden>
              <span className="cover-fallback-heart">♥</span>
              <span className="cover-fallback-names">راما 🤍 ريان</span>
            </span>
          )}
          <span className="cover-vignette" aria-hidden />
          <span className="cover-caption">{opening.coverCaption}</span>
        </button>

        <h1
          className={`font-arabic mt-6 text-5xl font-medium text-text transition-all duration-700 sm:text-7xl ${
            phase === "dive" ? "translate-y-4 opacity-0" : "opacity-100"
          }`}
        >
          {rama.firstName}
        </h1>

        {phase === "idle" && (
          <>
            <p className="font-arabic mx-auto mt-4 max-w-sm text-base leading-8 text-text-soft">
              {opening.sub}
            </p>
            <p className="font-arabic mt-6 animate-pulse text-sm text-ember/90">
              {opening.tapCover}
            </p>
          </>
        )}
      </div>

      {/* Two lights connecting */}
      {(phase === "lights" || phase === "merge") && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="lights-stage relative h-40 w-full max-w-sm">
            <span
              className={`light-orb light-left ${phase === "merge" ? "light-meet-left" : ""}`}
            />
            <span
              className={`light-orb light-right ${phase === "merge" ? "light-meet-right" : ""}`}
            />
            {phase === "merge" && <span className="light-bridge" />}
            {phase === "merge" && <span className="light-center animate-glow" />}
          </div>
          <p className="font-arabic animate-rise mt-8 max-w-xs text-lg leading-9 text-text-soft">
            نورين بيلتقوا.
            <br />
            <span className="text-ember">أنا الغطاء، وإنتي القلب.</span>
          </p>
        </div>
      )}
    </section>
  );
}
