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
    <div
      key={visual}
      className="story-visual story-visual-enter relative mx-auto mb-8 h-44 w-full max-w-sm overflow-hidden sm:h-52"
      aria-hidden
    >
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

function HeartVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="sv-heart-aura" />
      <svg viewBox="0 0 120 100" className="sv-heart h-24 w-28 text-ember/85">
        <path
          d="M60 88 C20 58 8 36 28 22 C42 12 55 20 60 30 C65 20 78 12 92 22 C112 36 100 58 60 88 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

function FamilyVisual() {
  return (
    <div className="relative flex h-full items-end justify-center gap-4 pb-8">
      <span className="sv-figure h-16 w-8 rounded-t-full bg-sand/35" />
      <span className="sv-figure sv-figure-main h-20 w-9 rounded-t-full bg-ember/50" />
      <span className="sv-figure h-14 w-7 rounded-t-full bg-mist/40" />
      <span className="sv-lean-glow" />
    </div>
  );
}

function PostVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="sv-phone h-28 w-20 rounded-2xl border border-white/15 bg-black/30 p-3">
        <div className="mb-2 h-2 w-10 rounded bg-sand/40" />
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded bg-white/10" />
          <div className="h-1.5 w-[80%] rounded bg-white/10" />
          <div className="h-1.5 w-[60%] rounded bg-white/10" />
        </div>
        <span className="sv-phone-flash" />
      </div>
    </div>
  );
}

function CoverVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="sv-ring sv-ring-outer" />
      <span className="sv-ring sv-ring-inner" />
      <span className="sv-core" />
    </div>
  );
}

function StrongVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="sv-pillar" />
      <span className="sv-crack" />
      <div className="absolute bottom-10 h-10 w-28 rounded-full bg-white/5 blur-md" />
    </div>
  );
}

function HouseVisual() {
  return (
    <div className="relative flex h-full items-end justify-center pb-6">
      <div className="sv-house relative">
        <div className="mx-auto h-0 w-0 border-x-[28px] border-b-[22px] border-x-transparent border-b-sand/50" />
        <div className="relative mx-auto h-16 w-16 border border-white/15 bg-white/5">
          <div className="absolute bottom-0 left-1/2 h-8 w-5 -translate-x-1/2 bg-sky-deep/80" />
          <span className="sv-window" />
        </div>
      </div>
      <span className="sv-night-drift" />
    </div>
  );
}

function CareVisual() {
  return (
    <div className="relative flex h-full items-center justify-center gap-10">
      <span className="sv-figure h-14 w-7 rounded-t-full bg-mist/35" />
      <span className="sv-figure sv-figure-main h-16 w-8 rounded-t-full bg-ember/45" />
      <span className="sv-care-line" />
      <span className="sv-care-spark" />
    </div>
  );
}

function GiftVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="sv-gift relative h-14 w-16 rounded-md border border-ember/40 bg-ember/20">
        <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-lantern/70" />
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-lantern/70" />
      </div>
      <span className="sv-gift-glow" />
    </div>
  );
}

function HasanatVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="sv-rise sv-rise-1" />
      <span className="sv-rise sv-rise-2" />
      <span className="sv-rise sv-rise-3" />
      <div className="absolute bottom-10 h-16 w-16 rounded-full border border-dashed border-sand/25" />
    </div>
  );
}

function MahmoudVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="sv-star-quiet" />
      <span className="sv-star-halo sv-star-halo-a" />
      <span className="sv-star-halo sv-star-halo-b" />
    </div>
  );
}

function UsVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="sv-us-left" />
      <span className="sv-us-right" />
      <span className="sv-us-link" />
    </div>
  );
}
