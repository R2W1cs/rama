"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { starDuas, ui } from "@/content/rama";

type LitStar = {
  id: number;
  x: number;
  y: number;
  dua: string;
};

export function StarsDua({ onDone }: { onDone: () => void }) {
  const [lit, setLit] = useState<LitStar[]>([]);
  const [active, setActive] = useState<string | null>(null);

  const nextDua = useMemo(
    () => starDuas.messages[lit.length % starDuas.messages.length],
    [lit.length],
  );

  function dropStar(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    if (y > 78) return;

    const dua = nextDua;
    setLit((prev) => [...prev, { id: Date.now() + Math.random(), x, y, dua }]);
    setActive(dua);
  }

  const canContinue = lit.length >= 1;

  return (
    <section className="animate-scene relative flex flex-1 flex-col">
      <div className="relative z-10 pt-4 text-center">
        <h2 className="font-arabic text-3xl text-text sm:text-4xl">
          {starDuas.title}
        </h2>
        <p className="font-arabic mt-3 text-text-soft">{starDuas.hint}</p>
      </div>

      <div
        className="relative mt-4 min-h-[48vh] flex-1 cursor-crosshair"
        onClick={dropStar}
        role="presentation"
      >
        {lit.map((star) => (
          <button
            key={star.id}
            type="button"
            className="lantern-spawn absolute -translate-x-1/2"
            style={{ left: `${star.x}%`, top: `${star.y}%` }}
            onClick={(e) => {
              e.stopPropagation();
              setActive(star.dua);
            }}
            aria-label={starDuas.starAria}
          >
            <span className="animate-glow block h-3.5 w-3.5 rounded-full bg-lantern shadow-[0_0_24px_10px_rgba(255,216,154,0.5)]" />
          </button>
        ))}
      </div>

      <div className="relative z-10 pb-2 text-center">
        <p className="font-arabic mx-auto min-h-16 max-w-md text-base leading-8 text-sand">
          {active ??
            (lit.length === 0 ? starDuas.waiting : starDuas.reread)}
        </p>
        <p className="font-arabic mt-2 text-xs text-mist">
          {lit.length > 0
            ? `${lit.length} من النجوم أضأتيها`
            : "كل نجمة فيها دعاء لكِ"}
        </p>
        <button
          type="button"
          className="btn-soft font-arabic mt-6"
          onClick={onDone}
          disabled={!canContinue}
          style={{
            opacity: canContinue ? 1 : 0.4,
            pointerEvents: canContinue ? "auto" : "none",
          }}
        >
          {ui.readLetter}
        </button>
      </div>
    </section>
  );
}
