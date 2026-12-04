import { writeFile, mkdir, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";

await mkdir("public/audio", { recursive: true });
if (existsSync("public/audio/love.mp3")) await unlink("public/audio/love.mp3");

const page = await fetch("https://mixkit.co/free-stock-music/mood/romantic/", {
  headers: { "User-Agent": "Mozilla/5.0" },
}).then((r) => r.text());

const urls = [
  ...new Set(
    [...page.matchAll(/https:\/\/assets\.mixkit\.co\/music\/[^"'\\\s>]+\.mp3/gi)].map(
      (m) => m[0],
    ),
  ),
];

console.log("found", urls.length, urls.slice(0, 15));

// Prefer full tracks over tiny previews when possible
const ordered = [
  ...urls.filter((u) => !u.includes("/preview/")),
  ...urls.filter((u) => u.includes("/preview/")),
  // Known Mixkit romantic / emotional full-ish preview paths
  "https://assets.mixkit.co/music/302/302.mp3",
  "https://assets.mixkit.co/music/1215/1215.mp3",
  "https://assets.mixkit.co/music/1156/1156.mp3",
  "https://assets.mixkit.co/music/1205/1205.mp3",
];

for (const url of ordered) {
  try {
    console.log("TRY", url);
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "*/*",
        Referer: "https://mixkit.co/",
      },
    });
    if (!res.ok) {
      console.log("status", res.status);
      continue;
    }
    const type = res.headers.get("content-type") || "";
    const buf = Buffer.from(await res.arrayBuffer());
    console.log("type", type, "len", buf.length);
    const isAudio =
      type.includes("audio") ||
      type.includes("octet-stream") ||
      buf[0] === 0xff ||
      buf.toString("ascii", 0, 3) === "ID3";
    if (isAudio && buf.length > 200_000) {
      await writeFile("public/audio/love.mp3", buf);
      console.log("SAVED", url);
      process.exit(0);
    }
  } catch (e) {
    console.log("err", e.message);
  }
}

process.exit(1);
