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

async function readAll(): Promise<StoredMessage[]> {
  if (useBlob()) {
    try {
      const res = await get(BLOB_KEY, {
        token: process.env.BLOB_READ_WRITE_TOKEN,
        access: "private",
      });
      if (!res || res.statusCode !== 200 || !res.stream) return [];
      const text = await new Response(res.stream).text();
      return sanitize(JSON.parse(text));
    } catch {
      return [];
    }
  }
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return sanitize(JSON.parse(raw));
  } catch {
    return [];
  }
}

async function writeAll(items: StoredMessage[]): Promise<void> {
  const payload = JSON.stringify(items.slice(-MAX));
  if (useBlob()) {
    await put(BLOB_KEY, payload, {
      token: process.env.BLOB_READ_WRITE_TOKEN,
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, payload, "utf8");
  await fs.rename(tmp, FILE);
}

export async function getMessages(): Promise<StoredMessage[]> {
  return readAll();
}

/** Serialize appends so concurrent requests never clobber each other. */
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
    const items = await readAll();
    items.push(entry);
    await writeAll(items);
    return entry;
  });
  queue = task.catch(() => undefined);
  return task;
}
