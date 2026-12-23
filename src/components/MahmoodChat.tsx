"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { mahmoudChat } from "@/content/rama";
import {
  readChatHistory,
  writeChatHistory,
  type ChatTurn,
} from "@/lib/chatHistory";
import type { SoftSoundHandle } from "./SoftSound";

type Turn = ChatTurn;

type Props = {
  openTrigger?: number;
  soundRef?: { current: SoftSoundHandle | null };
};

export function MahmoodChat({ openTrigger, soundRef }: Props) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [voiceOn, setVoiceOn] = useState(true);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [ttsError, setTtsError] = useState("");

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const wasOnRef = useRef(false);

  const setChatOpen = useCallback(
    (next: boolean) => {
      const sound = soundRef?.current;
      if (next && !open) {
        wasOnRef.current = sound?.isOn() ?? false;
        if (wasOnRef.current) void sound?.mute();
      } else if (!next && open) {
        if (wasOnRef.current) void sound?.start();
      }
      setOpen(next);
    },
    [open, soundRef],
  );

  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setSpeakingIdx(null);
  }, []);

  const speak = useCallback(
    async (value: string, idx: number) => {
      stopAudio();
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: value }),
        });
        if (!res.ok) throw new Error("tts");
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        setSpeakingIdx(idx);
        audio.onended = () => stopAudio();
        audio.onerror = () => stopAudio();
        await audio.play();
      } catch {
        setTtsError(mahmoudChat.ttsError);
        window.setTimeout(() => setTtsError(""), 4200);
      }
    },
    [stopAudio],
  );

  useEffect(() => {
    setTurns(readChatHistory());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) writeChatHistory(turns);
  }, [turns, loaded]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy, open]);

  useEffect(() => {
    if (!open) {
      stopAudio();
    } else {
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, stopAudio]);

  useEffect(() => () => stopAudio(), [stopAudio]);

  useEffect(() => {
    if (openTrigger && openTrigger > 0) setChatOpen(true);
  }, [openTrigger]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || busy) return;
    setText("");
    setError("");
    const next: Turn[] = [...turns, { role: "user", content: clean }];
    setTurns(next);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: next }),
      });
      const data = (await res.json()) as { ok?: boolean; reply?: string };
      if (!res.ok || !data.ok || !data.reply) throw new Error("chat");
      const replyIdx = next.length;
      const withReply: Turn[] = [...next, { role: "assistant", content: data.reply }];
      setTurns(withReply);
      if (voiceOn) void speak(data.reply, replyIdx);
    } catch {
      setError(mahmoudChat.error);
      setTurns(turns);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Floating bubble */}
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        aria-label={mahmoudChat.openAria}
        className={`mc-bubble font-arabic fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-lantern/45 bg-sky-deep/90 px-4 py-3 text-sm text-lantern shadow-[0_0_32px_rgba(255,216,154,0.22)] backdrop-blur-md transition hover:border-lantern/80 hover:bg-sky-mid/90 ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        <span className="mc-bubble-star text-base leading-none">✦</span>
        <span>{mahmoudChat.title}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label={mahmoudChat.closeAria}
            onClick={() => setChatOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <section
            role="dialog"
            aria-label={mahmoudChat.headerTitle}
            className="mc-panel animate-scene relative z-10 flex h-[min(82dvh,640px)] w-full max-w-md flex-col overflow-hidden rounded-[1.6rem] border border-ember/25 bg-[#0c1624]/95 shadow-[0_30px_90px_rgba(0,0,0,0.7)] backdrop-blur-xl"
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="mc-bubble-star grid h-9 w-9 place-items-center rounded-full border border-lantern/40 bg-lantern/10 text-lantern">
                  ✦
                </span>
                <div>
                  <p className="font-arabic text-sm text-lantern">
                    {mahmoudChat.headerTitle}
                  </p>
                  <p className="font-arabic text-[0.7rem] text-mist">
                    {mahmoudChat.headerSub}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVoiceOn((v) => {
                      if (v) stopAudio();
                      return !v;
                    });
                  }}
                  aria-label={voiceOn ? mahmoudChat.voiceOn : mahmoudChat.voiceOff}
                  title={voiceOn ? mahmoudChat.voiceOn : mahmoudChat.voiceOff}
                  className={`grid h-8 w-8 place-items-center rounded-full border text-xs transition ${voiceOn ? "border-lantern/40 bg-lantern/10 text-lantern" : "border-white/15 text-mist"}`}
                >
                  {voiceOn ? "♪" : "✕"}
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label={mahmoudChat.closeAria}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-mist transition hover:text-text"
                >
                  ×
                </button>
              </div>
            </header>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="mc-scroll flex-1 space-y-3 overflow-y-auto px-4 py-5"
            >
              {turns.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <span className="mc-bubble-star text-2xl text-lantern/70">✦</span>
                  <p className="font-arabic max-w-[15rem] text-sm leading-7 text-mist">
                    {mahmoudChat.empty}
                  </p>
                </div>
              )}

              {turns.map((t, i) => (
                <div
                  key={i}
                  className={`flex ${t.role === "user" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`font-arabic max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-7 ${
                      t.role === "user"
                        ? "mc-bubble-user rounded-br-md border border-ember/25 bg-ember/[0.12] text-text"
                        : "mc-bubble-ai rounded-bl-md border border-lantern/25 bg-lantern/[0.09] text-text"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{t.content}</p>
                    {t.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() =>
                          speakingIdx === i
                            ? stopAudio()
                            : void speak(t.content, i)
                        }
                        className="mt-1.5 flex items-center gap-1.5 text-[0.7rem] text-lantern/80 transition hover:text-lantern"
                        aria-label={
                          speakingIdx === i
                            ? mahmoudChat.stop
                            : mahmoudChat.speak
                        }
                      >
                        <span>{speakingIdx === i ? "■" : "♪"}</span>
                        <span>
                          {speakingIdx === i
                            ? mahmoudChat.stop
                            : mahmoudChat.speak}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {busy && (
                <div className="flex justify-end">
                  <div className="font-arabic rounded-2xl rounded-bl-md border border-lantern/20 bg-lantern/[0.07] px-4 py-2.5 text-xs text-mist">
                    {mahmoudChat.listening}
                  </div>
                </div>
              )}
              {error && (
                <p className="font-arabic text-center text-xs text-ember">{error}</p>
              )}
              {ttsError && (
                <p className="font-arabic text-center text-xs text-mist">
                  {ttsError}
                </p>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={submit}
              className="flex items-center gap-2 border-t border-white/10 px-4 py-3"
            >
              <input
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={600}
                placeholder={mahmoudChat.placeholder}
                aria-label={mahmoudChat.placeholder}
                className="her-input font-arabic min-w-0 flex-1 rounded-full border border-white/15 bg-black/25 px-4 py-2.5 text-sm text-text placeholder:text-mist/60 focus:border-ember/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!text.trim() || busy}
                className="btn-soft font-arabic shrink-0 px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? mahmoudChat.sending : mahmoudChat.send}
              </button>
            </form>
            <p className="font-arabic pb-3 text-center text-[0.65rem] text-mist/55">
              {mahmoudChat.disclosure}
            </p>
          </section>
        </div>
      )}
    </>
  );
}
