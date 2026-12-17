const KEY = "rama-surprise-v1";

export function readLastSurprise(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function writeLastSurprise(id: number) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, String(id));
  } catch {
    // storage unavailable — the message still shows this visit
  }
}
