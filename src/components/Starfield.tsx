"use client";

import { useEffect, useState, type CSSProperties } from "react";

type Star = {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
};

function createStars(count: number): Star[] {
  return Array.from({ length: count }, (_, id) => {
    const size = Math.random() * 2.2 + 0.6;
    return {
      id,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 72}%`,
      size,
      duration: `${2.4 + Math.random() * 4}s`,
      delay: `${Math.random() * 4}s`,
      opacity: 0.35 + Math.random() * 0.55,
    };
  });
}

export function Starfield({ count = 70 }: { count?: number }) {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    setStars(createStars(count));
  }, [count]);

  if (stars.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {stars.map((star) => {
        const style = {
          left: star.left,
          top: star.top,
          width: star.size,
          height: star.size,
          opacity: star.opacity,
          "--twinkle-duration": star.duration,
          "--twinkle-delay": star.delay,
          boxShadow: `0 0 ${star.size * 2}px rgba(255, 230, 180, 0.45)`,
        } as CSSProperties;

        return (
          <span
            key={star.id}
            className="star absolute rounded-full bg-[#f7f1e4]"
            style={style}
          />
        );
      })}
    </div>
  );
}
