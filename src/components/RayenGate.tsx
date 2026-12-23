"use client";

import { useEffect, useState, type FormEvent } from "react";
import { rayenInbox } from "@/content/rama";
import { RayenInbox } from "./RayenInbox";

export function RayenGate() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { ok?: boolean }) => {
        if (alive) setAuthed(!!d.ok);
      })
      .catch(() => {
        if (alive) setAuthed(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setWrong(false);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setPassword("");
        setAuthed(true);
      } else {
        setWrong(true);
      }
    } catch {
      setWrong(true);
    } finally {
      setBusy(false);
    }
  }

  if (authed === null) {
    return <div className="dusk-sky min-h-dvh" aria-hidden />;
  }

  return (
    <div className="dusk-sky grain relative min-h-dvh overflow-hidden" dir="rtl" lang="ar">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh]"
        aria-hidden
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(61,42,28,0.35) 40%, rgba(28,18,12,0.75) 100%)",
        }}
      />
      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 py-10 sm:px-8">
        {authed ? (
          <RayenInbox onLogout={() => setAuthed(false)} />
        ) : (
          <section className="animate-scene flex flex-1 flex-col items-center justify-center py-8">
            <span className="mc-bubble-star mb-6 text-2xl text-lantern/80">✦</span>
            <h2 className="font-arabic text-center text-3xl text-text">
              {rayenInbox.lockTitle}
            </h2>
            <p className="font-arabic mx-auto mt-3 max-w-sm text-center text-sm leading-8 text-text-soft">
              {rayenInbox.lockSub}
            </p>

            <form
              onSubmit={submit}
              className="mt-8 flex w-full max-w-xs flex-col items-center gap-3"
            >
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setWrong(false);
                }}
                placeholder={rayenInbox.passwordPlaceholder}
                aria-label={rayenInbox.passwordLabel}
                autoComplete="current-password"
                className="her-input font-arabic w-full rounded-full border border-white/15 bg-black/25 px-5 py-3 text-center text-sm text-text placeholder:text-mist/60 focus:border-ember/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!password || busy}
                className="btn-soft font-arabic w-full disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? rayenInbox.checking : rayenInbox.unlock}
              </button>
              {wrong && (
                <p className="font-arabic animate-rise text-center text-xs text-ember">
                  {rayenInbox.wrong}
                </p>
              )}
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
