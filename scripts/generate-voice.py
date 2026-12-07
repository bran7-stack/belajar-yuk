"""
Generate narration clips for Belajar Yuk! with Microsoft Edge neural voices.

Driven by scripts/generate-voice.mjs: reads a JSON job list, writes one MP3 per
job into <outDir>/<voice>/<hash>.mp3. Existing clips are skipped unless --force.

One-time requirements:
    pip install edge-tts imageio-ffmpeg
"""

import asyncio
import json
import subprocess
import sys
from pathlib import Path

import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
RATE = "-8%"  # sedikit lebih lambat, ramah anak TK
SEMAPHORE = asyncio.Semaphore(6)
FORCE = "--force" in sys.argv


async def render(job: dict, out_dir: Path) -> None:
    out = out_dir / job["voice"] / f"{job['hash']}.mp3"
    if not FORCE and out.exists() and out.stat().st_size > 1000:
        return

    out.parent.mkdir(parents=True, exist_ok=True)
    raw = out.with_suffix(".raw.mp3")

    async with SEMAPHORE:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(
                    job["text"], job["edgeVoice"], rate=RATE
                )
                await communicate.save(str(raw))
                break
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))

    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(raw),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "32k",
            str(out),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)


async def main() -> None:
    jobs_path = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    jobs = json.loads(jobs_path.read_text(encoding="utf-8"))

    unique: dict[tuple[str, str], dict] = {}
    for job in jobs:
        unique[(job["voice"], job["hash"])] = job

    total = len(unique)
    done = 0
    print(f"Generating {total} clips (rate {RATE})")

    async def run(job: dict) -> None:
        nonlocal done
        await render(job, out_dir)
        done += 1
        if done % 25 == 0 or done == total:
            print(f"  {done}/{total}")

    await asyncio.gather(*(run(job) for job in unique.values()))


if __name__ == "__main__":
    asyncio.run(main())
