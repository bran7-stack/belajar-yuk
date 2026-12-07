/**
 * Headless smoke test: does the app really play bundled narration, animal
 * recordings, and the picked narrator voice after real taps?
 *
 *   npm run check:playback
 *
 * Needs `npm run preview` on http://localhost:4173 and Google Chrome.
 * Exits non-zero when a step fetches or plays nothing.
 */

import fs from "node:fs";
import { spawn } from "node:child_process";

const PORT = 4173;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const chrome =
  process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = "C:\\Users\\dzbhi\\AppData\\Local\\Temp\\opencode\\chrome-audio-smoke";

if (!fs.existsSync(chrome)) {
  console.error(`Chrome tidak ditemukan di ${chrome}`);
  process.exit(1);
}

fs.rmSync(profile, { recursive: true, force: true });
const child = spawn(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--remote-debugging-port=9225",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--mute-audio",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const instrument = `
  window.__played = [];
  window.__fetches = [];
  window.__contexts = [];
  const Original = window.AudioContext;
  window.AudioContext = class extends Original {
    constructor(...args) {
      super(...args);
      window.__contexts.push(this);
    }
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const data = this.buffer ? this.buffer.getChannelData(0) : null;
    let peak = 0;
    if (data) for (const v of data) peak = Math.max(peak, Math.abs(v));
    window.__played.push({
      seconds: Number((this.buffer?.duration ?? 0).toFixed(2)),
      peak: Number(peak.toFixed(3)),
    });
    return start.apply(this, args);
  };
  const originalFetch = window.fetch;
  window.fetch = (...args) => {
    const url = String(args[0]);
    if (url.includes("audio/")) window.__fetches.push(url);
    return originalFetch(...args);
  };
`;

const failures = [];

async function main() {
  await sleep(2500);
  const targets = await (await fetch("http://127.0.0.1:9225/json/list")).json();
  const page = targets.find((target) => target.type === "page");
  if (!page) throw new Error("Chrome tidak membuka halaman");

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  };
  await new Promise((resolve) => (ws.onopen = resolve));
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const next = ++id;
      pending.set(next, resolve);
      ws.send(JSON.stringify({ id: next, method, params }));
    });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    return result.result?.result?.value;
  };
  const allFetches = async () => (await evaluate("window.__fetches")) ?? [];
  const mark = async () => ({
    played: (await evaluate("window.__played.length")) ?? 0,
  });
  const playedSince = async (m) =>
    (await evaluate(`window.__played.slice(${m.played})`)) ?? [];
  const clickText = async (pattern) => {
    const box = await evaluate(`(() => {
      const target = [...document.querySelectorAll("button, a")].find(
        (el) => new RegExp(${JSON.stringify(pattern)}, "i").test(el.textContent || "")
      );
      if (!target) return null;
      const rect = target.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, label: (target.textContent || "").trim().slice(0, 40) };
    })()`);
    if (!box) throw new Error(`Tombol ${pattern} tidak ditemukan`);
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
    return box.label;
  };
  const go = async (hash) => {
    await send("Page.navigate", { url: `http://localhost:${PORT}/#${hash}` });
    await sleep(2200);
  };
  const check = async (name, markPoint, matcher) => {
    const played = await playedSince(markPoint);
    const fetched = (await allFetches()).filter((url) => matcher.test(url));
    const audible = played.some((item) => item.peak > 0.01 && item.seconds > 0.2);
    const ok = audible && fetched.length > 0;
    console.log(`${ok ? "OK  " : "FAIL"} ${name}`);
    console.log(`     fetch: ${JSON.stringify(fetched)}`);
    console.log(`     main : ${JSON.stringify(played)}`);
    if (!ok) failures.push(name);
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: instrument });

  /* Navigasi hash tidak memuat ulang dokumen, jadi hitungan fetch/putar kumulatif.
     Setiap langkah mengambil penanda sebelum klik, lalu hanya memeriksa yang baru. */

  /* 1. Narrasi huruf B memakai ejaan "be". */
  await go("/learn/huruf/b");
  const markB = await mark();
  await clickText("Dengar lagi");
  await sleep(1500);
  await check("narasi huruf B (be)", markB, /audio\/voice\/gadis\/.+\.mp3$/);

  /* 2. Suara hewan memakai rekaman asli. */
  await go("/learn/hewan/singa");
  const markLion = await mark();
  await clickText("Suaranya");
  await sleep(1500);
  await check("suara singa", markLion, /audio\/animals\/roar\.mp3$/);

  /* 2a. Suara bebek memakai satu kwek pendek, bukan rekaman kolam panjang. */
  await go("/learn/hewan/bebek");
  const markDuck = await mark();
  await clickText("Suaranya");
  await sleep(1200);
  await check("suara bebek", markDuck, /audio\/animals\/quack\.mp3$/);

  /* 2b. Ikan dan hiu tidak punya tombol suara. */
  for (const id of ["ikan", "hiu"]) {
    await go(`/learn/hewan/${id}`);
    const hasButton = await evaluate(`[...document.querySelectorAll("button")].some(
      (el) => /Suaranya/i.test(el.textContent || "")
    )`);
    console.log(`${hasButton ? "FAIL" : "OK  "} ${id} tanpa tombol suara`);
    if (hasButton) failures.push(`${id} masih punya tombol suara`);
  }

  /* 3. Ganti suara ke laki-laki lalu contoh suara ikut berubah. */
  await go("/orang-tua");
  const markVoice = await mark();
  await clickText("Laki-laki");
  await sleep(1500);
  await check("contoh suara laki-laki", markVoice, /audio\/voice\/ardi\/.+\.mp3$/);

  /* 4. Pilihan suara tersimpan: buka huruf lagi, harus pakai ardi. */
  await go("/learn/huruf/a");
  const markA = await mark();
  await clickText("Dengar lagi");
  await sleep(1500);
  await check("narasi huruf A setelah ganti suara", markA, /audio\/voice\/ardi\/.+\.mp3$/);

  const contexts = await evaluate("window.__contexts.map((ctx) => ctx.state)");
  console.log(`AudioContext: ${JSON.stringify(contexts)}`);

  ws.close();
  child.kill();

  if (failures.length) {
    console.error(`\nGAGAL: ${failures.join(", ")}`);
    process.exit(1);
  }
  console.log("\nSemua langkah memutar audio yang benar.");
}

main().catch((error) => {
  console.error(error);
  child.kill();
  process.exit(1);
});
