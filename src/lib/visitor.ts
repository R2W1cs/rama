const KEY = "rama-visitor-v1";

export function getVisitorId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

let sent = false;

/** Log one visit per page load (deduped across React StrictMode double effects). */
export function logVisit() {
  if (sent || typeof window === "undefined") return;
  const visitorId = getVisitorId();
  if (!visitorId) return;
  sent = true;
  void fetch("/api/visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitorId }),
  }).catch(() => undefined);
}
