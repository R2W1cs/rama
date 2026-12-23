import { promises as fs } from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "visits.json");
const BLOB_KEY = "visits.json";
const MAX_VISITORS = 5000;
const MAX_DAYS = 90;

type VisitData = {
  totalVisits: number;
  visitors: Record<string, number>;
  daily: Record<string, number>;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
};

export type VisitStats = {
  totalVisits: number;
  uniqueVisitors: number;
  today: number;
  lastVisitAt: string | null;
};

let queue: Promise<unknown> = Promise.resolve();

function useBlob(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

function empty(): VisitData {
  return {
    totalVisits: 0,
    visitors: {},
    daily: {},
    firstVisitAt: null,
    lastVisitAt: null,
  };
}

function cleanEtag(etag: string | undefined | null): string | null {
  if (!etag) return null;
  const cleaned = etag.replace(/^W\//, "").replace(/^"|"$/g, "");
  return cleaned || null;
}

function sanitize(parsed: unknown): VisitData {
  if (!parsed || typeof parsed !== "object") return empty();
  const d = parsed as Partial<VisitData>;
  const visitors: Record<string, number> = {};
  if (d.visitors && typeof d.visitors === "object") {
    for (const [k, v] of Object.entries(d.visitors)) {
      if (typeof v === "number" && Number.isFinite(v) && v > 0) {
        visitors[k] = v;
      }
    }
  }
  const daily: Record<string, number> = {};
  if (d.daily && typeof d.daily === "object") {
    for (const [k, v] of Object.entries(d.daily)) {
      if (typeof v === "number" && Number.isFinite(v) && v > 0) {
        daily[k] = v;
      }
    }
  }
  return {
    totalVisits:
      typeof d.totalVisits === "number" && d.totalVisits >= 0
        ? d.totalVisits
        : 0,
    visitors,
    daily,
    firstVisitAt:
      typeof d.firstVisitAt === "string" ? d.firstVisitAt : null,
    lastVisitAt: typeof d.lastVisitAt === "string" ? d.lastVisitAt : null,
  };
}

async function readAll(): Promise<{ data: VisitData; etag: string | null }> {
  if (useBlob()) {
    try {
      const res = await get(BLOB_KEY, {
        token: process.env.BLOB_READ_WRITE_TOKEN,
        access: "private",
        useCache: false,
      });
      if (!res || res.statusCode !== 200 || !res.stream) {
        return { data: empty(), etag: null };
      }
      const text = await new Response(res.stream).text();
      return { data: sanitize(JSON.parse(text)), etag: cleanEtag(res.blob.etag) };
    } catch {
      return { data: empty(), etag: null };
    }
  }
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return { data: sanitize(JSON.parse(raw)), etag: null };
  } catch {
    return { data: empty(), etag: null };
  }
}

export async function getVisitStats(): Promise<VisitStats> {
  const { data } = await readAll();
  const day = new Date().toISOString().slice(0, 10);
  return {
    totalVisits: data.totalVisits,
    uniqueVisitors: Object.keys(data.visitors).length,
    today: data.daily[day] ?? 0,
    lastVisitAt: data.lastVisitAt,
  };
}

export function recordVisit(visitorId: string): Promise<void> {
  const id = visitorId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  if (!id) return Promise.resolve();
  const task = queue.then(async () => {
    if (useBlob()) {
      for (let attempt = 0; attempt < 6; attempt++) {
        const { data, etag } = await readAll();
        const now = new Date().toISOString();
        const day = now.slice(0, 10);
        data.totalVisits += 1;
        if (data.visitors[id] !== undefined || Object.keys(data.visitors).length < MAX_VISITORS) {
          data.visitors[id] = (data.visitors[id] ?? 0) + 1;
        }
        data.daily[day] = (data.daily[day] ?? 0) + 1;
        const days = Object.keys(data.daily).sort();
        for (const old of days.slice(0, -MAX_DAYS)) delete data.daily[old];
        data.firstVisitAt = data.firstVisitAt ?? now;
        data.lastVisitAt = now;
        try {
          await put(BLOB_KEY, JSON.stringify(data), {
            token: process.env.BLOB_READ_WRITE_TOKEN,
            access: "private",
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType: "application/json",
            cacheControlMaxAge: 0,
            ...(etag ? { ifMatch: etag } : {}),
          });
          return;
        } catch (err) {
          if (attempt === 5) throw err;
        }
      }
    }
    const { data } = await readAll();
    const now = new Date().toISOString();
    const day = now.slice(0, 10);
    data.totalVisits += 1;
    data.visitors[id] = (data.visitors[id] ?? 0) + 1;
    data.daily[day] = (data.daily[day] ?? 0) + 1;
    data.firstVisitAt = data.firstVisitAt ?? now;
    data.lastVisitAt = now;
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data), "utf8");
    await fs.rename(tmp, FILE);
  });
  queue = task.catch(() => undefined);
  return task;
}
