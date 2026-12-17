// Measures rendered Arabic text width/height for a given font size, so the
// layout can be calibrated against Amiri's real metrics.
import sharp from "sharp";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFileSync } from "node:fs";

const run = promisify(execFile);
const SAMPLE = process.argv[2] || "راما هي أحلى قلب شفته بحياتي";
const SIZES = [90, 110, 130, 150, 180, 210];

for (const size of SIZES) {
  const ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: T,Amiri,${size},&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,20,20,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:05.00,T,,0,0,0,,{\\an5\\pos(540,960)\\q2}${SAMPLE}
`;
  writeFileSync("plates/cal.ass", ass, "utf8");
  await run("ffmpeg", [
    "-y", "-f", "lavfi", "-i", "color=c=black:s=1080x1920:d=1",
    "-vf", "subtitles=plates/cal.ass:fontsdir=fonts",
    "-frames:v", "1", "out/cal.png", "-loglevel", "error",
  ]);
  const { info } = await sharp("out/cal.png").trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
  console.log(`size ${size}: text ${info.width}x${info.height}px  (${(info.width / 1080 * 100).toFixed(0)}% of frame width)`);
}
