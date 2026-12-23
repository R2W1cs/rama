import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { get, put } from "@vercel/blob";

export type MessageKind = "note" | "chat" | "mahmoud";

export type StoredMessage = {
  id: string;
  kind: MessageKind;
  text: string;
  at: string;
};

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "messages.json");
const BLOB_KEY = "messages.json";
const MAX = 5000;

let queue: Promise<unknown> = Promise.resolve();

function useBlob(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

function cleanEtag(etag: string | undefined | null): string | null {
  if (!etag) return null;
  const cleaned = etag.replace(/^W\//, "").replace(/^"|"$/g, "");
  return cleaned || null;
}

function sanitize(parsed: unknown): StoredMessage[] {
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (m): m is StoredMessage =>
        !!m &&
        typeof m === "object" &&
        typeof (m as StoredMessage).text === "string" &&
        typeof (m as StoredMessage).at === "string" &&
        ["note", "chat", "mahmoud"].includes((m as StoredMessage).kind),
    )
    .slice(-MAX);
}

async function readAll(): Promise<{ items: StoredMessage[]; etag: string | null }> {
  if (useBlob()) {
    try {
      const res = await get(BLOB_KEY, {
        token: process.env.BLOB_READ_WRITE_TOKEN,
        access: "private",
        useCache: false,
      });
      if (!res || res.statusCode !== 200 || !res.stream) {
        return { items: [], etag: null };
      }
      const text = await new Response(res.stream).text();
      return { items: sanitize(JSON.parse(text)), etag: cleanEtag(res.blob.etag) };
    } catch {
      return { items: [], etag: null };
    }
  }
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return { items: sanitize(JSON.parse(raw)), etag: null };
  } catch {
    return { items: [], etag: null };
  }
}

export async function getMessages(): Promise<StoredMessage[]> {
  return (await readAll()).items;
}

/** Serialize appends within a process; use ETag ifMatch for cross-instance safety. */
export function appendMessage(
  kind: MessageKind,
  text: string,
): Promise<StoredMessage> {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, 1200);
  if (!clean) {
    return Promise.reject(new Error("empty"));
  }
  const entry: StoredMessage = {
    id: randomUUID(),
    kind,
    text: clean,
    at: new Date().toISOString(),
  };
  const task = queue.then(async () => {
    if (useBlob()) {
      for (let attempt = 0; attempt < 6; attempt++) {
        const { items, etag } = await readAll();
        items.push(entry);
        try {
          await put(BLOB_KEY, JSON.stringify(items.slice(-MAX)), {
            token: process.env.BLOB_READ_WRITE_TOKEN,
            access: "private",
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType: "application/json",
            cacheControlMaxAge: 0,
            ...(etag ? { ifMatch: etag } : {}),
          });
          return entry;
        } catch (err) {
          // Precondition failed means another instance wrote first — retry with fresh ETag.
          if (attempt === 5) throw err;
        }
      }
    }
    const { items } = await readAll();
    items.push(entry);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${FILE}.${randomUUID()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(items.slice(-MAX)), "utf8");
    await fs.rename(tmp, FILE);
    return entry;
  });
  queue = task.catch(() => undefined);
  return task;
}
