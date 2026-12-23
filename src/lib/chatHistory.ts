const KEY = "rama-mahmoud-chat-v1";
const MAX = 120;

export type ChatTurn = { role: "user" | "assistant"; content: string };

export function readChatHistory(): ChatTurn[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (t): t is ChatTurn =>
          !!t &&
          typeof t === "object" &&
          (t.role === "user" || t.role === "assistant") &&
          typeof t.content === "string",
      )
      .slice(-MAX);
  } catch {
    return [];
  }
}

export function writeChatHistory(turns: ChatTurn[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(turns.slice(-MAX)));
  } catch {
    // private mode / storage full — chat still works for this visit
  }
}
