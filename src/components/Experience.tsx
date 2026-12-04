"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  closing,
  doors,
  from,
  layerForDoor,
  letter,
  opening,
  rama,
  storyScenes,
  ui,
  type DoorId,
} from "@/content/rama";
import { markCompletion, readProgress, type Progress } from "@/lib/progress";
import { SoftSound, type SoftSoundHandle } from "./SoftSound";
import { Starfield } from "./Starfield";
import { StoryVisual } from "./StoryVisual";

type Mode =
  | "boot"
  | "open"
  | "story"
  | "letter"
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

  function startStory() {
    startMusic();
    setSceneIndex(0);
    setLineIndex(0);
    setMode("story");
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
    setLetterIndex(0);
    setMode("letter");
  }

  function finishJourney() {
    const next = markCompletion();
    setProgress(next);
    setMode("close");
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
        {mode === "open" && (
          <section className="animate-scene flex flex-1 flex-col items-center justify-center text-center">
            <p className="font-arabic animate-rise text-2xl text-sand sm:text-3xl">
              {opening.greeting}
            </p>
            <h1 className="font-arabic animate-rise mt-4 text-6xl font-medium text-text sm:text-8xl">
              {rama.firstName}
            </h1>
            <p className="font-arabic animate-rise mt-4 text-xl text-ember/90 sm:text-2xl">
              {opening.headline}
            </p>
            <p className="font-arabic animate-rise mx-auto mt-5 max-w-md text-base leading-8 text-text-soft sm:text-lg">
              {opening.sub}
            </p>
            <p className="font-arabic animate-rise mt-4 text-sm text-mist">
              {opening.note}
            </p>
            <div className="animate-rise mt-8 flex flex-col items-center gap-3">
              <button
                type="button"
                className="font-arabic rounded-full border border-ember/40 bg-ember/10 px-5 py-2.5 text-sm text-lantern"
                onClick={startMusic}
              >
                تشغيل موسيقى درامية
              </button>
              <p className="font-arabic text-[11px] text-mist/80">
                اضغطي هنا — موسيقى حب درامية بتضل معكِ بالقصة
              </p>
              <button
                type="button"
                className="btn-soft font-arabic mt-2"
                onClick={startStory}
              >
                {ui.enter}
              </button>
            </div>
          </section>
        )}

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

            <div className="mx-auto mt-4">
              <button
                type="button"
                className="btn-soft font-arabic"
                onClick={startMusic}
              >
                تشغيل الموسيقى
              </button>
            </div>

            <div className="mt-10 grid gap-3">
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
                className="font-arabic animate-rise mx-auto max-w-lg text-xl leading-10 text-text sm:text-2xl sm:leading-[2.75rem]"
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
                  ? ui.readLetter
                  : ui.next}
              </button>
            </div>
          </section>
        )}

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
