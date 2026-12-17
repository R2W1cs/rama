// Builds a 9:16 cinematic video from the site's content.
// Plates are drawn as SVG -> PNG with sharp; Arabic text is rendered by libass
// (harfbuzz + fribidi shaping) from an .ass timeline, then composited in ffmpeg.
import { mkdir, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const W = 1080;
const H = 1920;
const PW = 1800; // plate width (zoom headroom)
const PH = 3200;
const DUR = Number(process.env.QUICK || 97);
const OUT = process.env.QUICK ? "out/test.mp4" : "out/rama.mp4";

// ---------- palette (from globals.css) ----------
const C = {
  deep: "#07111f",
  mid: "#12263d",
  horizon: "#2a3f55",
  sand: "#c4a574",
  ember: "#e8b86a",
  lantern: "#ffd89a",
  mist: "#8fa4b8",
  text: "#f3efe6",
  soft: "#c5bba8",
};

// deterministic RNG so every render is identical
let seed = 20261213;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

// ---------- sky plate: gradient + horizon warmth + stars + vignette ----------
function skySvg() {
  const stars = [];
  for (let i = 0; i < 420; i++) {
    const x = rnd() * PW;
    const y = rnd() * PH * 0.92;
    const r = 0.7 + rnd() * 2.2;
    // brighter and denser near the top
    const o = 0.12 + rnd() * 0.55 * (1 - y / PH);
    stars.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#eaf1ff" opacity="${o.toFixed(2)}"/>`,
    );
    if (r > 2.4 && rnd() > 0.55) {
      stars.push(
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 4).toFixed(1)}" fill="url(#glowStar)" opacity="${(o * 0.5).toFixed(2)}"/>`,
      );
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050b14"/>
      <stop offset="35%" stop-color="${C.deep}"/>
      <stop offset="70%" stop-color="${C.mid}"/>
      <stop offset="100%" stop-color="${C.horizon}"/>
    </linearGradient>
    <radialGradient id="warm" cx="50%" cy="100%" r="52%">
      <stop offset="0%" stop-color="#4a3220" stop-opacity="0.78"/>
      <stop offset="45%" stop-color="#3d2a1c" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#3d2a1c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.35"/>
    </linearGradient>
    <radialGradient id="cool" cx="70%" cy="18%" r="52%">
      <stop offset="0%" stop-color="#5a78a0" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#5a78a0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowStar">
      <stop offset="0%" stop-color="#cfe0ff" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#cfe0ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vig" cx="50%" cy="46%" r="72%">
      <stop offset="55%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.62"/>
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0"/>
    </filter>
    <radialGradient id="focus" cx="50%" cy="47%" r="46%">
      <stop offset="0%" stop-color="${C.lantern}" stop-opacity="0.07"/>
      <stop offset="55%" stop-color="${C.ember}" stop-opacity="0.03"/>
      <stop offset="100%" stop-color="${C.ember}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${PW}" height="${PH}" fill="url(#sky)"/>
  <rect width="${PW}" height="${PH}" fill="url(#cool)"/>
  ${stars.join("")}
  <rect width="${PW}" height="${PH}" fill="url(#warm)"/>
  <rect width="${PW}" height="${PH}" fill="url(#floor)"/>
  <rect width="${PW}" height="${PH}" fill="url(#focus)"/>
  <rect width="${PW}" height="${PH}" fill="url(#vig)"/>
  <rect width="${PW}" height="${PH}" filter="url(#grain)" opacity="0.05"/>
</svg>`;
}

// ---------- drifting dust / bokeh (parallax layer) ----------
function dustSvg() {
  const dots = [];
  for (let i = 0; i < 16; i++) {
    const x = 40 + rnd() * 1220;
    const y = 120 + rnd() * 1700;
    const r = 6 + rnd() * 26;
    const o = 0.05 + rnd() * 0.1;
    dots.push(
      `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="url(#bokeh)" opacity="${o.toFixed(2)}"/>`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1300" height="${H}">
  <defs>
    <radialGradient id="bokeh">
      <stop offset="0%" stop-color="${C.lantern}" stop-opacity="0.85"/>
      <stop offset="60%" stop-color="${C.ember}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${C.ember}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${dots.join("")}
</svg>`;
}

// ---------- intro portrait medallion (rings + glow only; photo composited after) ----------
const PORTRAIT_CX = 540;
const PORTRAIT_CY = 700;
const PORTRAIT_R = 232;

function medallionSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="halo">
      <stop offset="0%" stop-color="${C.lantern}" stop-opacity="0.35"/>
      <stop offset="55%" stop-color="${C.ember}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="${C.ember}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="${PORTRAIT_CX}" cy="${PORTRAIT_CY}" r="${PORTRAIT_R + 180}" fill="url(#halo)"/>
  <circle cx="${PORTRAIT_CX}" cy="${PORTRAIT_CY}" r="${PORTRAIT_R + 34}" fill="none"
          stroke="${C.ember}" stroke-opacity="0.14" stroke-width="1.5"/>
  <circle cx="${PORTRAIT_CX}" cy="${PORTRAIT_CY}" r="${PORTRAIT_R + 18}" fill="none"
          stroke="${C.ember}" stroke-opacity="0.3" stroke-width="2"/>
  <circle cx="${PORTRAIT_CX}" cy="${PORTRAIT_CY}" r="${PORTRAIT_R + 3}" fill="none"
          stroke="${C.lantern}" stroke-opacity="0.5" stroke-width="3"/>
</svg>`;
}

// soft dark falloff inside the disc, so the cropped illustration edges melt into the night
function portraitInnerSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="iv" cx="50%" cy="50%" r="50%">
      <stop offset="52%" stop-color="${C.deep}" stop-opacity="0"/>
      <stop offset="82%" stop-color="${C.deep}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${C.deep}" stop-opacity="0.8"/>
    </radialGradient>
  </defs>
  <circle cx="${PORTRAIT_CX}" cy="${PORTRAIT_CY}" r="${PORTRAIT_R}" fill="url(#iv)"/>
</svg>`;
}

// ---------- closing lantern ----------
function lanternSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="lg">
      <stop offset="0%" stop-color="#ffe6b8" stop-opacity="0.95"/>
      <stop offset="35%" stop-color="${C.lantern}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${C.ember}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ring">
      <stop offset="0%" stop-color="${C.lantern}" stop-opacity="0"/>
      <stop offset="60%" stop-color="${C.lantern}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="${C.lantern}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lg2">
      <stop offset="0%" stop-color="${C.lantern}" stop-opacity="0.5"/>
      <stop offset="45%" stop-color="${C.ember}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${C.ember}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="540" cy="640" r="330" fill="url(#ring)"/>
  <circle cx="540" cy="640" r="210" fill="url(#lg2)"/>
  <circle cx="540" cy="640" r="150" fill="url(#lg)"/>
  <circle cx="540" cy="640" r="17" fill="#ffe6b8"/>
</svg>`;
}

// ---------- text timeline ----------
const CARDS = [
  { s: 0.8, e: 6.6, style: "Big", y: 1055, text: "لـ راما" },
  { s: 1.6, e: 6.6, style: "Sub", y: 1185, text: "مكان هادئ صُنع بحب" },
  { s: 7.2, e: 12.4, style: "Big", y: 900, text: "يا راما…" },
  {
    s: 12.9,
    e: 19.4,
    style: "Main",
    y: 900,
    text: "قبل أي حزن، وقبل أي ذكرى ثقيلة…\\Nخليني أحكي لكِ عنكِ إنتي.",
  },
  { s: 19.9, e: 26.2, style: "Big", y: 900, text: "راما هي أحلى قلب\\Nشفته بحياتي." },
  {
    s: 26.7,
    e: 33.4,
    style: "Main",
    y: 900,
    text: "بتحب الكل… وبتخاف على أهلها\\Nخوف حب.",
  },
  {
    s: 33.9,
    e: 40.6,
    style: "Main",
    y: 900,
    text: "أهلها مو بس أسماء عندها.\\Nأهلها بيتها… والجهة اللي\\Nبترجع لها لما الدنيا تميل.",
  },
  {
    s: 41.1,
    e: 48.0,
    style: "Main",
    y: 900,
    text: "وبتذكر اليوم اللي شفت فيه\\Nالستوري… وقلتِلي: أخوها.\\N{\\c&H006AB8E8&}محمود.",
  },
  {
    s: 48.5,
    e: 55.0,
    style: "Main",
    y: 900,
    text: "حسّيت إن الدنيا انكسرت جواها…\\Nوهي بعدّها واقفة.",
  },
  {
    s: 55.5,
    e: 62.6,
    style: "Main",
    y: 900,
    text: "وقتها عرفت شي واحد:\\Nأنا لازم أكون الغطاء إلك.\\N{\\c&H006AB8E8&}مش بعدين… هلق.",
  },
  {
    s: 63.1,
    e: 69.8,
    style: "Main",
    y: 900,
    text: "لأنكِ كنتِ تغطّي الكل…\\Nوما حدا كان غطّاكِ كفاية.",
  },
  {
    s: 70.3,
    e: 76.6,
    style: "Main",
    y: 900,
    text: "وكل شهر، خمسين دينار…\\Nمن تعبكِ، لولد أخوكي.",
  },
  {
    s: 77.1,
    e: 83.4,
    style: "Main",
    y: 900,
    text: "في ناس بتحكي عن الوفاء…\\Nوإنتي بتعملِيه بهدوء.",
  },
  {
    s: 83.9,
    e: 89.6,
    style: "Main",
    y: 900,
    text: "ذكراه نور… وإنتي حاملة\\Nهالنور بكرامة.",
  },
  {
    s: 90.1,
    e: 93.4,
    style: "Main",
    y: 900,
    text: "{\\c&H006AB8E8&}راما…\\N{\\c&H00F3EFE6&}أنا هون، ومش رايح.",
  },
  { s: 93.8, e: 99, style: "Big", y: 950, text: "أنتِ مش لحالك" },
  { s: 94.4, e: 99, style: "Sub", y: 1105, text: "لـ راما عاشور — بحب من ريان" },
];

const assColor = (hex) => {
  const r = hex.slice(1, 3),
    g = hex.slice(3, 5),
    b = hex.slice(5, 7);
  return `&H00${b}${g}${r}`.toUpperCase();
};

function buildAss() {
  const head = `[Script Info]
Title: لـ راما
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Amiri,150,${assColor(C.text)},&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,110,110,0,1
Style: Big,Amiri,280,${assColor(C.text)},&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,110,110,0,1
Style: Sub,Amiri,78,${assColor(C.soft)},&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,130,130,0,1
`;

  const ts = (t) => {
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = (t % 60).toFixed(2).padStart(5, "0");
    return `${h}:${String(m).padStart(2, "0")}:${s}`;
  };

  const lines = CARDS.map((c) => {
    const fsp = c.fsp ? `\\fsp${c.fsp}` : "";
    const rise = `\\move(${W / 2},${c.y + 20},${W / 2},${c.y},0,1300)`;
    const fadeIn = c.style === "Sub" ? 1400 : 1000;
    return `Dialogue: 0,${ts(c.s)},${ts(c.e)},${c.style},,0,0,0,,{\\an5${rise}\\fad(${fadeIn},900)\\blur0.4${fsp}}${c.text}`;
  });

  return head + "\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n" + lines.join("\n") + "\n";
}

// ---------- render ----------
async function main() {
  await mkdir("plates", { recursive: true });
  await mkdir("out", { recursive: true });

  await sharp(Buffer.from(skySvg())).png({ compressionLevel: 9 }).toFile("plates/sky.png");
  await sharp(Buffer.from(dustSvg())).png().toFile("plates/dust.png");

  // circular portrait from cover.jpg
  const portraitSize = PORTRAIT_R * 2;
  const disc = await sharp("../public/images/cover.jpg")
    .extract({ left: 240, top: 205, width: 690, height: 690 })
    .resize(portraitSize, portraitSize, { fit: "cover" })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${portraitSize}" height="${portraitSize}"><circle cx="${portraitSize / 2}" cy="${portraitSize / 2}" r="${portraitSize / 2}" fill="#fff"/></svg>`,
        ),
        blend: "dest-in",
      },
    ])
    .png()
    .toBuffer();

  const medallion = await sharp(Buffer.from(medallionSvg())).png().toBuffer();
  await sharp(medallion)
    .composite([
      {
        input: disc,
        left: PORTRAIT_CX - PORTRAIT_R,
        top: PORTRAIT_CY - PORTRAIT_R,
      },
      { input: Buffer.from(portraitInnerSvg()) },
    ])
    .png()
    .toFile("plates/cover.png");

  await sharp(Buffer.from(lanternSvg())).png().toFile("plates/lantern.png");
  await writeFile("plates/subs.ass", buildAss(), "utf8");

  const filter = [
    `[0:v]zoompan=z='min(1+0.000034*on,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=30,setsar=1[base]`,
    `[1:v]format=rgba,fade=t=in:st=0:d=2.5:alpha=1[dust]`,
    `[base][dust]overlay=x='-110+0.85*t':y=0:format=auto[bg]`,
    `[2:v]format=rgba,fade=t=in:st=0.5:d=1.5:alpha=1,fade=t=out:st=5.6:d=1.2:alpha=1[cover]`,
    `[bg][cover]overlay=0:0:enable='between(t,0,7)'[b2]`,
    `[3:v]format=rgba,fade=t=in:st=91.4:d=1.8:alpha=1[lan]`,
    `[b2][lan]overlay=0:0:enable='between(t,91,${DUR})'[b3]`,
    `[b3]subtitles=plates/subs.ass:fontsdir=fonts,fade=t=in:st=0:d=1.0,fade=t=out:st=95.4:d=1.6,format=yuv420p[v]`,
    `[4:a]afade=t=in:st=0:d=2.5,afade=t=out:st=${DUR - 4}:d=4,volume=0.9[a]`,
  ].join(";");

  const args = [
    "-y",
    "-loop", "1", "-framerate", "30", "-t", String(DUR), "-i", "plates/sky.png",
    "-loop", "1", "-framerate", "30", "-t", String(DUR), "-i", "plates/dust.png",
    "-loop", "1", "-framerate", "30", "-t", String(DUR), "-i", "plates/cover.png",
    "-loop", "1", "-framerate", "30", "-t", String(DUR), "-i", "plates/lantern.png",
    "-i", "../public/audio/love.mp3",
    "-filter_complex", filter,
    "-map", "[v]", "-map", "[a]",
    "-t", String(DUR), "-r", "30",
    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
    "-movflags", "+faststart",
    OUT,
  ];

  console.log("rendering…");
  const { stderr } = await run("ffmpeg", args, { maxBuffer: 1024 * 1024 * 64 });
  const tail = stderr.split("\n").filter((l) => /frame=|video:|Error|error/.test(l));
  console.log(tail.slice(-6).join("\n"));
}

main().catch((e) => {
  console.error(e.stderr || e);
  process.exit(1);
});
