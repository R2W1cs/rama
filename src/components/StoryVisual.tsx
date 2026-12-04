"use client";

type Visual =
  | "heart"
  | "family"
  | "post"
  | "cover"
  | "strong"
  | "house"
  | "care"
  | "gift"
  | "hasanat"
  | "mahmoud"
  | "us";

export function StoryVisual({ visual }: { visual: Visual }) {
  return (
    <div className="story-visual animate-float relative mx-auto mb-8 h-40 w-full max-w-sm sm:h-48" aria-hidden>
      <div className="absolute inset-0 rounded-[2rem] border border-white/10 bg-white/[0.03] backdrop-blur-[2px]" />

      {visual === "heart" && <HeartVisual />}
      {visual === "family" && <FamilyVisual />}
      {visual === "post" && <PostVisual />}
      {visual === "cover" && <CoverVisual />}
      {visual === "strong" && <StrongVisual />}
      {visual === "house" && <HouseVisual />}
      {visual === "care" && <CareVisual />}
      {visual === "gift" && <GiftVisual />}
      {visual === "hasanat" && <HasanatVisual />}
      {visual === "mahmoud" && <MahmoudVisual />}
      {visual === "us" && <UsVisual />}
    </div>
  );
}

function Glow({ className = "" }: { className?: string }) {
  return (
    <span
      className={`animate-glow absolute rounded-full bg-lantern ${className}`}
      style={{ boxShadow: "0 0 28px 10px rgba(255,216,154,0.35)" }}
    />
  );
}

function HeartVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <Glow className="h-4 w-4" />
      <svg viewBox="0 0 120 100" className="h-24 w-28 text-ember/80">
        <path
          d="M60 88 C20 58 8 36 28 22 C42 12 55 20 60 30 C65 20 78 12 92 22 C112 36 100 58 60 88 Z"
          fill="currentColor"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}

function FamilyVisual() {
  return (
    <div className="relative flex h-full items-end justify-center gap-4 pb-8">
      <span className="h-16 w-8 rounded-t-full bg-sand/35" />
      <span className="h-20 w-9 rounded-t-full bg-ember/45" />
      <span className="h-14 w-7 rounded-t-full bg-mist/40" />
      <Glow className="bottom-6 left-1/2 h-2.5 w-2.5 -translate-x-1/2" />
    </div>
  );
}

function PostVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="h-28 w-20 rounded-2xl border border-white/15 bg-black/25 p-3 shadow-[0_0_40px_rgba(232,184,106,0.12)]">
        <div className="mb-2 h-2 w-10 rounded bg-sand/40" />
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded bg-white/10" />
          <div className="h-1.5 w-[80%] rounded bg-white/10" />
          <div className="h-1.5 w-[60%] rounded bg-white/10" />
        </div>
        <Glow className="bottom-10 right-6 h-2 w-2" />
      </div>
    </div>
  );
}

function CoverVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="absolute h-24 w-24 rounded-full border border-ember/30 bg-ember/10" />
      <div className="absolute h-16 w-16 rounded-full border border-lantern/40 bg-lantern/10" />
      <Glow className="h-3.5 w-3.5" />
    </div>
  );
}

function StrongVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="h-24 w-[2px] bg-gradient-to-b from-transparent via-sand/70 to-transparent" />
      <Glow className="h-3 w-3" />
      <div className="absolute bottom-10 h-10 w-28 rounded-full bg-white/5 blur-md" />
    </div>
  );
}

function HouseVisual() {
  return (
    <div className="relative flex h-full items-end justify-center pb-6">
      <div className="relative">
        <div className="mx-auto h-0 w-0 border-x-[28px] border-b-[22px] border-x-transparent border-b-sand/50" />
        <div className="relative mx-auto h-16 w-16 border border-white/15 bg-white/5">
          <div className="absolute bottom-0 left-1/2 h-8 w-5 -translate-x-1/2 bg-sky-deep/80" />
          <Glow className="top-3 right-3 h-2 w-2" />
        </div>
      </div>
    </div>
  );
}

function CareVisual() {
  return (
    <div className="relative flex h-full items-center justify-center gap-8">
      <span className="h-14 w-7 rounded-t-full bg-mist/35" />
      <span className="h-16 w-8 rounded-t-full bg-ember/40" />
      <div className="absolute top-12 h-px w-20 bg-gradient-to-l from-transparent via-lantern/70 to-transparent" />
      <Glow className="top-10 h-2 w-2" />
    </div>
  );
}

function GiftVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="relative h-14 w-16 rounded-md border border-ember/40 bg-ember/20">
        <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-lantern/70" />
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-lantern/70" />
      </div>
      <Glow className="top-12 h-2.5 w-2.5" />
    </div>
  );
}

function HasanatVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="flex gap-3">
        <Glow className="relative h-2 w-2 opacity-70" />
        <Glow className="relative h-3 w-3" />
        <Glow className="relative h-2 w-2 opacity-70" />
      </div>
      <div className="absolute bottom-10 h-16 w-16 rounded-full border border-dashed border-sand/30" />
    </div>
  );
}

function MahmoudVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <Glow className="h-5 w-5" />
      <div className="absolute h-20 w-20 rounded-full border border-lantern/20" />
      <div className="absolute h-28 w-28 rounded-full border border-lantern/10" />
    </div>
  );
}

function UsVisual() {
  return (
    <div className="relative flex h-full items-center justify-center gap-10">
      <Glow className="relative h-3 w-3" />
      <Glow className="relative h-4 w-4" />
      <div className="absolute top-1/2 h-px w-16 -translate-y-1/2 bg-gradient-to-l from-lantern/10 via-lantern/60 to-lantern/10" />
    </div>
  );
}
