"use client";

import { useEffect, useState } from "react";
import { surpriseCard, type Surprise } from "@/content/rama";

type Props = {
  surprise: Surprise;
  onBack: () => void;
  onMusic: (src: string) => void;
  onMusicBack: () => void;
};

export function SurpriseMessage({
  surprise,
  onBack,
  onMusic,
  onMusicBack,
}: Props) {
  const [line, setLine] = useState(0);

  useEffect(() => {
    onMusic(surprise.music);
    return () => onMusicBack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surprise.id]);

  return (
    <section className="animate-scene flex flex-1 flex-col items-center justify-center py-6">
      <p className="font-arabic text-xs tracking-[0.3em] text-mist">
        {surprise.from === "ريان" ? "من ريان" : "من قلب محمود"}
      </p>
      <h2 className="font-arabic mt-2 text-center text-2xl text-lantern">
        {surprise.title}
      </h2>

      <article
        key={surprise.id}
        className={`mt-8 w-full max-w-lg space-y-5 text-center surprise${surprise.motion}`}
      >
        {surprise.lines.slice(0, line + 1).map((text, i) => (
          <p
            key={i}
            className="font-arabic surprise-line animate-rise text-lg leading-9 text-text sm:text-xl"
          >
            {text}
          </p>
        ))}
      </article>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {line < surprise.lines.length - 1 ? (
          <button
            type="button"
            className="btn-soft font-arabic"
            onClick={() => setLine((i) => i + 1)}
          >
            بعدها…
          </button>
        ) : (
          <button
            type="button"
            className="btn-soft font-arabic"
            onClick={onBack}
          >
            {surpriseCard.back}
          </button>
        )}
      </div>
    </section>
  );
}
