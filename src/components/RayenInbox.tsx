"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { rayenInbox } from "@/content/rama";
import type { MessageKind, StoredMessage } from "@/lib/store";
import type { VisitStats } from "@/lib/visits";

type Props = { onLogout: () => void };

function kindLabel(kind: MessageKind): string {
  if (kind === "note") return rayenInbox.kindNote;
  if (kind === "chat") return rayenInbox.kindChat;
  return rayenInbox.kindMahmoud;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ar-JO", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function RayenInbox({ onLogout }: Props) {
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [stats, setStats] = useState<VisitStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "rama">("all");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/messages", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        messages?: StoredMessage[];
      };
      if (!res.ok || !data.ok) throw new Error("unauthorized");
      setMessages(data.messages ?? []);
      const s = await fetch("/api/visits", { cache: "no-store" });
      if (s.ok) {
        const sd = (await s.json()) as { ok?: boolean; stats?: VisitStats };
        setStats(sd.stats ?? null);
      }
    } catch {
      setError("");
      onLogout();
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible =
    filter === "all"
      ? messages
      : messages.filter((m) => m.kind === "note" || m.kind === "chat");

  async function copyAll() {
    const body = `${rayenInbox.title}\n\n${visible
      .map((m) => `• ${m.text}  (${formatDate(m.at)})`)
      .join("\n")}`;
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <section className="animate-scene flex flex-1 flex-col py-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-arabic text-xs tracking-[0.3em] text-mist">
            {rayenInbox.subtitle}
          </p>
          <h2 className="font-arabic mt-1 text-3xl text-lantern">
            {rayenInbox.title}
          </h2>
          <p className="font-arabic mt-1 text-xs text-mist/80">
            {rayenInbox.count(visible.length)}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="font-arabic rounded-full border border-white/15 px-3 py-1.5 text-xs text-mist transition hover:border-ember/50 hover:text-text"
          >
            {rayenInbox.refresh}
          </button>
          {visible.length > 0 && (
            <button
              type="button"
              onClick={() => void copyAll()}
              className="font-arabic rounded-full border border-ember/30 px-3 py-1.5 text-xs text-lantern transition hover:border-ember/60"
            >
              {copied ? rayenInbox.copied : rayenInbox.copy}
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/auth", { method: "DELETE" });
              onLogout();
            }}
            className="font-arabic rounded-full border border-white/15 px-3 py-1.5 text-xs text-mist transition hover:border-ember/50 hover:text-text"
          >
            {rayenInbox.logout}
          </button>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`font-arabic rounded-full border px-4 py-1.5 text-xs transition ${
            filter === "all"
              ? "border-ember/60 bg-ember/15 text-lantern"
              : "border-white/12 text-mist"
          }`}
        >
          {rayenInbox.filterAll}
        </button>
        <button
          type="button"
          onClick={() => setFilter("rama")}
          className={`font-arabic rounded-full border px-4 py-1.5 text-xs transition ${
            filter === "rama"
              ? "border-ember/60 bg-ember/15 text-lantern"
              : "border-white/12 text-mist"
          }`}
        >
          {rayenInbox.filterRama}
        </button>
      </div>

      {stats && (
        <div className="mt-6 rounded-2xl border border-lantern/20 bg-lantern/[0.05] px-5 py-4">
          <p className="font-arabic text-center text-xs tracking-widest text-lantern/85">
            {rayenInbox.stats.title}
          </p>
          {stats.totalVisits === 0 ? (
            <p className="font-arabic mt-2 text-center text-xs text-mist">
              {rayenInbox.stats.never}
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="font-arabic text-2xl text-text">{stats.totalVisits}</p>
                <p className="font-arabic mt-1 text-[0.7rem] text-mist">
                  {rayenInbox.stats.total}
                </p>
              </div>
              <div>
                <p className="font-arabic text-2xl text-text">{stats.uniqueVisitors}</p>
                <p className="font-arabic mt-1 text-[0.7rem] text-mist">
                  {rayenInbox.stats.unique}
                </p>
              </div>
              <div>
                <p className="font-arabic text-2xl text-text">{stats.today}</p>
                <p className="font-arabic mt-1 text-[0.7rem] text-mist">
                  {rayenInbox.stats.today}
                </p>
              </div>
            </div>
          )}
          {stats.lastVisitAt && (
            <p className="font-arabic mt-3 text-center text-[0.7rem] text-mist/70">
              {rayenInbox.stats.last}: {formatDate(stats.lastVisitAt)}
            </p>
          )}
        </div>
      )}

      {loading ? (
        <p className="font-arabic mt-14 text-center text-sm text-mist">…</p>
      ) : visible.length === 0 ? (
        <p className="font-arabic mx-auto mt-16 max-w-sm text-center text-sm leading-8 text-mist">
          {rayenInbox.empty}
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {[...visible].reverse().map((m) => (
            <li
              key={m.id}
              className={`ri-card rounded-2xl border px-5 py-4 ${
                m.kind === "mahmoud"
                  ? "border-lantern/20 bg-lantern/[0.06]"
                  : "border-ember/20 bg-ember/[0.05]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-arabic text-[0.7rem] text-lantern/85">
                  {kindLabel(m.kind)}
                </span>
                <span className="font-arabic text-[0.7rem] text-mist/70">
                  {formatDate(m.at)}
                </span>
              </div>
              <p className="font-arabic mt-2 whitespace-pre-wrap text-base leading-8 text-text">
                {m.text}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
