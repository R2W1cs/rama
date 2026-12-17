const KEY = "rama-her-words-v1";
const MAX = 40;

export type Note = {
  id: string;
  text: string;
  at: string;
};

export function readNotes(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Note[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((n) => n && typeof n.text === "string" && typeof n.at === "string")
      .slice(0, MAX);
  } catch {
    return [];
  }
}

function write(notes: Note[]): Note[] {
  if (typeof window === "undefined") return notes;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(notes.slice(0, MAX)));
  } catch {
    // private mode / storage full — the note still shows for this visit
  }
  return notes;
}

export function addNote(input: string): Note[] {
  const text = input.replace(/\s+/g, " ").trim().slice(0, 140);
  if (!text) return readNotes();
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return write([{ id, text, at: new Date().toISOString() }, ...readNotes()]);
}

export function removeNote(id: string): Note[] {
  return write(readNotes().filter((n) => n.id !== id));
}
