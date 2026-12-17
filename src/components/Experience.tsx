"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  closing,
  doors,
  from,
  layerForDoor,
  letter,
  loveVideo,
  rama,
  storyScenes,
  ui,
  type DoorId,
} from "@/content/rama";
import { markCompletion, readProgress, type Progress } from "@/lib/progress";
import { CoverIntro } from "./CoverIntro";
import { LoveMessage } from "./LoveMessage";
import { SoftSound, type SoftSoundHandle } from "./SoftSound";
import { Starfield } from "./Starfield";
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
  | "door";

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
  const [activeDoor, setActiveDoor] = useState<DoorId | null>(null);
  const [doorLine, setDoorLine] = useState(0);
  const [videoReturn, setVideoReturn] = useState<"hub" | "close">("hub");
  const soundRef = useRef<SoftSoundHandle>(null);

  useEffect(() => {
    const p = readProgress();
    setProgress(p);
    setMode(p.completions > 0 ? "hub" : "open");
    setReady(true);
  }, []);

  const scene = storyScenes[sceneIndex];
  const doorContent = useMemo(() => {
    if (!activeDoor) return null;
    return layerForDoor(activeDoor, Math.max(progress.completions, 1));
  }, [activeDoor, progress.completions]);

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
    setMode("stars");
  }

  function finishStars() {
    setLetterIndex(0);
    setMode("letter");
  }

  function openVideo(returnTo: "hub" | "close") {
    startMusic();
    setVideoReturn(returnTo);
    setMode("video");
  }

  function finishVideo() {
    const next = markCompletion();
    setProgress(next);
    setMode(videoReturn === "close" ? "close" : "hub");
  }

  function openDoor(id: DoorId) {
    setActiveDoor(id);
    setDoorLine(0);
    setMode("door");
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
            <p className="font-arabic text-center text-sm text-mist">
              {ui.completionsLabel(progress.completions)}
            </p>
            <h2 className="font-arabic mt-3 text-center text-4xl text-text">
              {ui.welcomeBack}
            </h2>
            <p className="font-arabic mx-auto mt-4 max-w-md text-center text-base leading-8 text-text-soft">
              {ui.welcomeBackSub}
            </p>

            <button
              type="button"
              onClick={() => openVideo("hub")}
              className="group relative mt-9 flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-ember/35 bg-gradient-to-l from-ember/[0.14] via-white/[0.05] to-transparent px-5 py-4 text-right transition hover:border-ember/60 hover:from-ember/[0.2]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-lantern/45 bg-lantern/15 shadow-[0_0_26px_6px_rgba(255,216,154,0.16)]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 translate-x-[1px] fill-lantern">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="font-arabic block text-lg text-text">
                  {loveVideo.title}
                </span>
                <span className="font-arabic mt-1 block text-sm text-mist">
                  {loveVideo.sub}
                </span>
              </span>
            </button>

            <div className="mt-3 grid gap-3">
              {doors.map((door) => (
                <button
                  key={door.id}
                  type="button"
                  onClick={() => {
                    startMusic();
                    openDoor(door.id);
                  }}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-right transition hover:border-ember/40 hover:bg-white/[0.07]"
                >
                  <span className="font-arabic block text-lg text-text">
                    {door.title}
                  </span>
                  <span className="font-arabic mt-1 block text-sm text-mist">
                    {door.subtitle}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn-soft font-arabic mx-auto mt-8"
              onClick={startStory}
            >
              {ui.replayStory}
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
                  ? ui.toStars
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
                  onClick={() => openVideo("close")}
                >
                  {loveVideo.cta}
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
            <button
              type="button"
              className="btn-soft font-arabic mt-8"
              onClick={() => setMode("hub")}
            >
              {ui.backHome}
            </button>
          </section>
        )}

        {mode === "door" && activeDoor && doorContent && (
          <section className="animate-scene flex flex-1 flex-col items-center justify-center py-8">
            <p className="font-arabic text-sm text-mist">
              {doors.find((d) => d.id === activeDoor)?.title}
            </p>
            {doorContent.title && (
              <p className="font-arabic mt-2 text-ember">{doorContent.title}</p>
            )}
            <article className="mt-6 w-full max-w-lg text-center">
              <p
                key={`${activeDoor}-${doorLine}-${progress.completions}`}
                className="font-arabic animate-rise text-xl leading-10 text-text sm:text-2xl"
              >
                {doorContent.lines[doorLine]}
              </p>
            </article>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              {doorLine < doorContent.lines.length - 1 ? (
                <button
                  type="button"
                  className="btn-soft font-arabic"
                  onClick={() => setDoorLine((i) => i + 1)}
                >
                  {ui.next}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-soft font-arabic"
                  onClick={() => {
                    const next = markCompletion();
                    setProgress(next);
                    setMode("hub");
                    setActiveDoor(null);
                  }}
                >
                  {ui.backHome}
                </button>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
