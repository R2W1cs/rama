const page = await fetch("https://mixkit.co/free-stock-music/mood/romantic/", {
  headers: { "User-Agent": "Mozilla/5.0" },
}).then((r) => r.text());
const idx = page.indexOf("493/493.mp3");
console.log(page.slice(Math.max(0, idx - 400), idx + 200));
