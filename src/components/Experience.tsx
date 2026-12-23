"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  closing,
  from,
  letter,
  loveVideo,
  mahmoudChat,
  pickSurprise,
  rama,
  returnLine,
  storyScenes,
  surpriseCard,
  ui,
  type Surprise,
} from "@/content/rama";
import { markCompletion, readProgress, type Progress } from "@/lib/progress";
import { readLastSurprise, writeLastSurprise } from "@/lib/surprise";
import { logVisit } from "@/lib/visitor";
import { CoverIntro } from "./CoverIntro";
import { HerWords } from "./HerWords";
import { LoveMessage } from "./LoveMessage";
import { MahmoodChat } from "./MahmoodChat";
import { SoftSound, type SoftSoundHandle } from "./SoftSound";
import { Starfield } from "./Starfield";
import { SurpriseMessage } from "./SurpriseMessage";
import { StarsDua } from "./StarsDua";
import { StoryVisual } from "./StoryVisual";

type Mode =
  | "boot"
  | "open"
  | "story"
  | "stars"
  | "letter"
  | "video"
  | "close"
  | "hub"
  | "surprise";

export function Experience() {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<Progress>({
    completions: 0,
    lastCompletedAt: null,
  });
  const [mode, setMode] = useState<Mode>("boot");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [surprise, setSurprise] = useState<Surprise | null>(null);
  const [chatTrigger, setChatTrigger] = useState(0);
  const soundRef = useRef<SoftSoundHandle>(null);

  useEffect(() => {
    logVisit();
    const p = readProgress();
    setProgress(p);
    setMode(p.completions > 0 ? "hub" : "open");
    setReady(true);
  }, []);

  const scene = storyScenes[sceneIndex];

  function startMusic() {
    void soundRef.current?.start();
  }

  const beginFromCover = useCallback(() => {
    startMusic();
    setSceneIndex(0);
    setLineIndex(0);
    setMode("story");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startStory() {
    startMusic();
    setMode("open");
  }

  function advanceStory() {
    if (!scene) return;
    if (lineIndex < scene.lines.length - 1) {
      setLineIndex((i) => i + 1);
      return;
    }
    if (sceneIndex < storyScenes.length - 1) {
      setSceneIndex((i) => i + 1);
      setLineIndex(0);
      return;
    }
    openVideo();
  }

  function finishStars() {
    setLetterIndex(0);
    setMode("letter");
  }

  function finishJourney() {
    const next = markCompletion();
    setProgress(next);
    setMode("close");
  }

  // The film plays inside the first journey, right after scene 13.
  function openVideo() {
    startMusic();
    setMode("video");
  }

  function finishVideo() {
    setMode("stars");
  }

  function openSurprise() {
    const next = pickSurprise(readLastSurprise());
    writeLastSurprise(next.id);
    setSurprise(next);
    startMusic();
    setMode("surprise");
  }

  if (!ready || mode === "boot") {
    return <div className="dusk-sky min-h-dvh" />;
  }

  return (
    <div className="dusk-sky grain relative min-h-dvh overflow-hidden" dir="rtl" lang="ar">
      <Starfield />
      <SoftSound ref={soundRef} />

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh]"
        aria-hidden
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(61,42,28,0.35) 40%, rgba(28,18,12,0.75) 100%)",
        }}
      />

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 py-10 sm:px-8">
        {mode === "open" && <CoverIntro onComplete={beginFromCover} />}

        {mode === "hub" && (
          <section className="animate-scene flex flex-1 flex-col justify-center py-6">
            <h2 className="font-arabic mt-3 text-center text-3xl leading-[1.7] text-text">
              {returnLine(progress.lastCompletedAt)}
            </h2>
            <p className="font-arabic mx-auto mt-4 max-w-md text-center text-base leading-8 text-text-soft">
              {ui.welcomeBackSub}
            </p>

            <button
              type="button"
              onClick={openSurprise}
              className="group relative mt-9 flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-ember/40 bg-gradient-to-l from-ember/[0.18] via-white/[0.05] to-transparent px-5 py-5 text-right transition hover:border-ember/70 hover:from-ember/[0.26]"
            >
              <span className="lm-pulse grid h-12 w-12 shrink-0 place-items-center rounded-full border border-lantern/50 bg-lantern/15 shadow-[0_0_26px_6px_rgba(255,216,154,0.18)]">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-lantern">
                  <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="font-arabic block text-xs text-lantern">
                  {surpriseCard.label}
                </span>
                <span className="font-arabic mt-1 block text-lg text-text">
                  {surpriseCard.title}
                </span>
                <span className="font-arabic mt-1 block text-sm text-mist">
                  {surpriseCard.sub}
                </span>
              </span>
            </button>
            <p className="font-arabic mt-3 text-center text-xs text-mist/70">
              {surpriseCard.hint}
            </p>

            <button
              type="button"
              onClick={openSurprise}
              className="btn-soft font-arabic mx-auto mt-4"
            >
              {surpriseCard.cta}
            </button>

            <HerWords />

            <button
              type="button"
              onClick={() => setChatTrigger((n) => n + 1)}
              className="group relative mt-6 flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-lantern/30 bg-gradient-to-l from-lantern/[0.10] via-white/[0.04] to-transparent px-5 py-5 text-right transition hover:border-lantern/60 hover:from-lantern/[0.16]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-lantern/40 bg-lantern/10 text-lg text-lantern">
                ✦
              </span>
              <span className="min-w-0">
                <span className="font-arabic block text-xs text-lantern">
                  {mahmoudChat.label}
                </span>
                <span className="font-arabic mt-1 block text-lg text-text">
                  {mahmoudChat.title}
                </span>
                <span className="font-arabic mt-1 block text-sm text-mist">
                  {mahmoudChat.sub}
                </span>
              </span>
            </button>
          </section>
        )}

        {mode === "story" && scene && (
          <section className="animate-scene flex flex-1 flex-col justify-center py-4">
            <p className="font-arabic mb-2 text-center text-xs text-mist">
              {sceneIndex + 1} / {storyScenes.length}
            </p>
            <StoryVisual visual={scene.visual} />
            <div className="min-h-[9.5rem] text-center">
              <p
                key={`${scene.id}-${lineIndex}`}
                className="font-arabic story-line-in mx-auto max-w-lg text-xl leading-10 text-text sm:text-2xl sm:leading-[2.75rem]"
              >
                {scene.lines[lineIndex]}
              </p>
            </div>
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                className="btn-soft font-arabic"
                onClick={advanceStory}
              >
                {sceneIndex === storyScenes.length - 1 &&
                lineIndex === scene.lines.length - 1
                  ? loveVideo.cta
                  : ui.next}
              </button>
            </div>
          </section>
        )}

        {mode === "stars" && <StarsDua onDone={finishStars} />}

        {mode === "letter" && (
          <section className="animate-scene flex flex-1 flex-col items-center justify-center py-8">
            <p className="font-arabic text-sm text-mist">{letter.title}</p>
            <article className="mt-6 w-full max-w-lg text-center">
              <p
                key={letterIndex}
                className="font-arabic animate-rise text-xl leading-10 text-text sm:text-2xl"
              >
                {letter.body[letterIndex]}
              </p>
              {letterIndex === letter.body.length - 1 && (
                <p className="font-arabic animate-rise mt-8 text-text-soft">
                  {letter.signOff}
                  <br />
                  <span className="text-lg text-ember">{from.name}</span>
                </p>
              )}
            </article>
            <div className="mt-10">
              {letterIndex < letter.body.length - 1 ? (
                <button
                  type="button"
                  className="btn-soft font-arabic"
                  onClick={() => setLetterIndex((i) => i + 1)}
                >
                  {ui.next}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-soft font-arabic"
                  onClick={finishJourney}
                >
                  {ui.finish}
                </button>
              )}
            </div>
          </section>
        )}

        {mode === "video" && (
          <LoveMessage onDone={finishVideo} onStartMusic={startMusic} />
        )}

        {mode === "close" && (
          <section className="animate-scene flex flex-1 flex-col items-center justify-center text-center">
            <div className="animate-float mb-8">
              <span className="animate-glow mx-auto block h-4 w-4 rounded-full bg-lantern shadow-[0_0_36px_14px_rgba(255,216,154,0.4)]" />
            </div>
            <h2 className="font-arabic text-4xl text-text sm:text-5xl">
              {closing.line}
            </h2>
            <p className="font-arabic mx-auto mt-5 max-w-md text-base leading-8 text-text-soft">
              {closing.sub}
            </p>
            <p className="font-arabic mt-8 text-sm text-mist">
              لـ {rama.fullName} — بحب من {from.name}
            </p>
            <p className="font-arabic mt-10 text-sm text-mist">
              {ui.untilReturn}
            </p>
          </section>
        )}

        {mode === "surprise" && surprise && (
          <SurpriseMessage
            surprise={surprise}
            onBack={() => setMode("hub")}
            onMusic={(src) => void soundRef.current?.playMusic(src)}
            onMusicBack={() => void soundRef.current?.backToLove()}
          />
        )}
      </main>

      {(mode === "hub" || mode === "close") && (
        <MahmoodChat openTrigger={chatTrigger} soundRef={soundRef} />
      )}
    </div>
  );
}
