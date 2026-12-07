/**
 * Verify every narration and animal clip exists and is not silent.
 *
 *   npm run check:audio
 *
 * Uses ffmpeg (from imageio-ffmpeg) to decode each file and read its peak level.
 * A file whose peak is below -30 dB is treated as broken.
 */

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { VOICE_FILES } = await import(
  pathToFileURL(join(root, "src/data/voice-lines.ts")).href
);

const ffmpeg = execFileSync(
  "python",
  ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],
  { encoding: "utf8" },
).trim();

const voices = ["gadis", "ardi"];
const animalStyles = [
  "moo",
  "meow",
  "bark",
  "bleat",
  "cluck",
  "quack",
  "neigh",
  "trumpet",
  "roar",
  "growl",
  "squeak",
  "chirp",
  "buzz",
  "hiss",
  "croak",
  "whoosh",
];

const files = [];
for (const [text, file] of Object.entries(VOICE_FILES)) {
  for (const voice of voices) {
    files.push({ label: `${voice}: ${text}`, path: join(root, "public/audio/voice", voice, file) });
  }
}
for (const style of animalStyles) {
  files.push({ label: `animal: ${style}`, path: join(root, "public/audio/animals", `${style}.mp3`) });
}

const problems = [];
let checked = 0;
for (const item of files) {
  if (!existsSync(item.path) || statSync(item.path).size < 1000) {
    problems.push(`MISSING ${item.label}`);
    continue;
  }
  let output = "";
  const probe = spawnSync(
    ffmpeg,
    ["-hide_banner", "-i", item.path, "-af", "volumedetect", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  output = `${probe.stdout ?? ""}${probe.stderr ?? ""}`;
  const match = output.match(/max_volume:\s*(-?[\d.]+) dB/);
  const peak = match ? Number(match[1]) : Number.NEGATIVE_INFINITY;
  checked += 1;
  if (!Number.isFinite(peak) || peak < -30) {
    problems.push(`SILENT ${item.label} (peak ${peak} dB)`);
  }
}

console.log(`Checked ${checked}/${files.length} files.`);
if (problems.length) {
  console.error(`\n${problems.length} problem:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log("Semua klip ada dan terdengar.");
