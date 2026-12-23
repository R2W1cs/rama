"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { herSpace, mahmoudChat } from "@/content/rama";
import { addNote, readNotes, removeNote, type Note } from "@/lib/notes";

export function HerWords() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNotes(readNotes());
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setNotes(addNote(text));
    setText("");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 4200);
  }

  return (
    <section className="her-words mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-5">
      <p className="font-arabic text-center text-xs tracking-widest text-mist">
        {herSpace.label}
      </p>
      <h3 className="font-arabic mt-1 text-center text-lg text-text">
        {herSpace.title}
      </h3>
      <p className="font-arabic mx-auto mt-2 max-w-sm text-center text-sm leading-7 text-text-soft">
        {herSpace.sub}
      </p>

      <form onSubmit={submit} className="mt-4 flex items-center gap-2">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={140}
          placeholder={herSpace.placeholder}
          aria-label={herSpace.placeholder}
          className="her-input font-arabic min-w-0 flex-1 rounded-full border border-white/15 bg-black/20 px-4 py-3 text-sm text-text placeholder:text-mist/60 focus:border-ember/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="btn-soft font-arabic shrink-0 px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
        >
          {herSpace.save}
        </button>
      </form>

      <div aria-live="polite" className="min-h-[1.5rem] text-center">
        {saved && (
          <p className="font-arabic animate-rise mt-2 text-xs text-lantern">
            {herSpace.saved}
          </p>
        )}
      </div>

      {notes.length > 0 && (
        <div className="mt-2 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-arabic text-xs text-mist">
              {herSpace.count(notes.length)}
            </p>
            {notes.length > 0 && (
              <button
                type="button"
                disabled={sending}
                onClick={async () => {
                  setSending(true);
                  setSendError(false);
                  try {
                    const results = await Promise.all(
                      notes.map((n) =>
                        fetch("/api/messages", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ kind: "note", text: n.text }),
                        }).then((r) => r.ok),
                      ),
                    );
                    if (results.every(Boolean)) {
                      setSent(true);
                      window.setTimeout(() => setSent(false), 4200);
                    } else {
                      setSendError(true);
                      window.setTimeout(() => setSendError(false), 4200);
                    }
                  } catch {
                    setSendError(true);
                    window.setTimeout(() => setSendError(false), 4200);
                  } finally {
                    setSending(false);
                  }
                }}
                className="font-arabic rounded-full border border-ember/30 px-4 py-2 text-xs text-lantern transition hover:border-ember/60 disabled:opacity-50"
              >
                {sending ? "…" : herSpace.share}
              </button>
            )}
          </div>
          {sent && (
            <p className="font-arabic animate-rise mt-2 text-center text-xs text-lantern">
              {mahmoudChat.sentToRayen}
            </p>
          )}
          {sendError && (
            <p className="font-arabic animate-rise mt-2 text-center text-xs text-ember">
              {mahmoudChat.sendToRayenError}
            </p>
          )}
          <p className="font-arabic mt-2 text-center text-[0.7rem] text-mist/60">
            {herSpace.hint}
          </p>
          <ul className="mt-3 space-y-2">
            {notes.map((note) => (
              <li
                key={note.id}
                className="her-note font-arabic flex items-start gap-3 rounded-xl border border-ember/15 bg-ember/[0.05] px-4 py-3"
              >
                <span className="her-note-mark mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lantern" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-7 text-text">{note.text}</span>
                  <span className="mt-1 block text-[0.7rem] text-mist/70">
                    {herSpace.date(note.at)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setNotes(removeNote(note.id))}
                  aria-label="حذف"
                  className="her-remove shrink-0 rounded-full px-2 py-1 text-xs text-mist/60 transition hover:text-ember"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
