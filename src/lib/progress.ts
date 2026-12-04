const KEY = "rama-journey-v1";

export type Progress = {
  completions: number;
  lastCompletedAt: string | null;
};

const defaultProgress: Progress = {
  completions: 0,
  lastCompletedAt: null,
};

export function readProgress(): Progress {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as Progress;
    return {
      completions: Number(parsed.completions) || 0,
      lastCompletedAt: parsed.lastCompletedAt ?? null,
    };
  } catch {
    return defaultProgress;
  }
}

export function writeProgress(progress: Progress) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(progress));
}

export function markCompletion(): Progress {
  const current = readProgress();
  const next: Progress = {
    completions: current.completions + 1,
    lastCompletedAt: new Date().toISOString(),
  };
  writeProgress(next);
  return next;
}
