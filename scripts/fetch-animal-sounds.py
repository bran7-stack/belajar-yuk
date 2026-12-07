"""
Fetch free-licensed animal recordings from Wikimedia Commons and convert them
to small mono MP3 files used by the app.

    python scripts/fetch-animal-sounds.py [--force]

Writes:
    public/audio/animals/<style>.mp3
    public/audio/animals/LICENSE.md
    public/audio/animals/.credits.json

Files are pinned by title so the result is reproducible. Only free licenses are
accepted; author and license of every clip are written to LICENSE.md.
"""

import json
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import imageio_ffmpeg

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public/audio/animals"
FORCE = "--force" in sys.argv
UA = {"User-Agent": "BelajarYukVoiceBot/1.0 (open-source kids app build script)"}

# Pinned Commons files, verified to be real animal recordings.
FILES = {
    "moo": "File:Single Cow Moo.ogg",
    "meow": "File:Maullido de gata hembra joven.ogg",
    "bark": "File:Barking of a dog.ogg",
    "bleat": "File:Herd of goats bleating.ogg",
    "cluck": "File:Hens leaving coop.ogg",
    "neigh": "File:Wiehern.ogg",
    "trumpet": "File:Elephant voice - trumpeting.ogg",
    "roar": "File:Lion raring-sound1TamilNadu178.ogg",
    "growl": "File:Boar.Grwls(1).ogg",
    "squeak": "File:Brown woolly monkey alarm call.wav",
    "chirp": "File:Bird call with so-called separated chirps.ogg",
    "hiss": "File:Cat hissing - Zabuhailo.wav",
    "croak": "File:Single Frog Croak.oga",
    "whoosh": "File:Blue whale atlantic2 1x.oga",
}

RANK = {
    "CC0": 0,
    "Public domain": 1,
    "CC BY 2.0": 2,
    "CC BY 2.5": 2,
    "CC BY 3.0": 2,
    "CC BY 4.0": 2,
    "CC BY-SA 2.0": 3,
    "CC BY-SA 2.5": 3,
    "CC BY-SA 3.0": 3,
    "CC BY-SA 4.0": 3,
}

# Wikimedia blocked repeated downloads from this network, so the bee clip comes
# from Freesound instead. It is CC0; attribution is optional and kept anyway.
MANUAL_CREDITS = {
    "buzz": {
        "title": "Bee Buzz by AKkingStudio (Freesound)",
        "page": "https://freesound.org/people/AKkingStudio/sounds/582683/",
        "author": "AKkingStudio",
        "license": "CC0",
    },
    "quack": {
        "title": "Single quack from a duck by Mikes-MultiMedia (Freesound)",
        "page": "https://freesound.org/people/Mikes-MultiMedia/sounds/418509/",
        "author": "Mikes-MultiMedia",
        "license": "CC0",
    }
}


def api(params: dict) -> dict:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(request, timeout=40) as response:
                return json.load(response)
        except Exception as error:
            if attempt == 3:
                raise
            wait = 8 * (attempt + 1)
            print(f"    retry in {wait}s ({error})")
            time.sleep(wait)
    return {}


def find_file(style: str) -> dict | None:
    title = FILES[style]
    data = api(
        {
            "action": "query",
            "format": "json",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|mime|size|extmetadata",
        }
    )
    pages = (data.get("query") or {}).get("pages") or {}
    for page in pages.values():
        if "imageinfo" not in page:
            continue
        info = page["imageinfo"][0]
        metadata = info.get("extmetadata", {})
        license_name = metadata.get("LicenseShortName", {}).get("value", "")
        if license_name not in RANK:
            print(f"  lisensi tidak didukung: {license_name}")
            return None
        author = re.sub(r"<[^>]+>", "", metadata.get("Artist", {}).get("value", ""))
        author = re.sub(r"\s+", " ", author).strip() or "Unknown"
        return {
            "title": page["title"],
            "url": info["url"],
            "license": license_name,
            "author": author,
            "size": info.get("size", 0),
        }
    return None


def convert(source: Path, target: Path) -> bool:
    command = [
        FFMPEG,
        "-y",
        "-loglevel",
        "error",
        "-i",
        str(source),
        "-t",
        "5",
        "-ac",
        "1",
        "-ar",
        "44100",
        "-af",
        "silenceremove=start_periods=1:start_duration=0.15:start_threshold=-42dB,"
        "loudnorm=I=-16:TP=-2:LRA=9",
        "-b:a",
        "96k",
        str(target),
    ]
    return subprocess.run(command, capture_output=True).returncode == 0


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    credits_path = OUT_DIR / ".credits.json"
    credits: dict[str, dict] = {}
    if credits_path.exists():
        credits = json.loads(credits_path.read_text(encoding="utf-8"))
    missing = []

    for style, title in FILES.items():
        target = OUT_DIR / f"{style}.mp3"
        if target.exists() and target.stat().st_size > 3000 and not FORCE:
            print(f"{style}: sudah ada")
            if style not in credits:
                candidate = find_file(style)
                if candidate:
                    credits[style] = candidate
            continue

        print(f"{style}: {title}")
        candidate = find_file(style)
        if not candidate:
            print("  TIDAK KETEMU")
            missing.append(style)
            continue

        raw = OUT_DIR / f".{style}.download"
        try:
            request = urllib.request.Request(candidate["url"], headers=UA)
            with urllib.request.urlopen(request, timeout=60) as response:
                raw.write_bytes(response.read())
            if not convert(raw, target):
                print("  GAGAL konversi")
                missing.append(style)
                continue
            credits[style] = candidate
            print(f"  OK [{candidate['license']}] {candidate['author']}")
        except Exception as error:
            print(f"  GAGAL unduh: {error}")
            missing.append(style)
        finally:
            raw.unlink(missing_ok=True)
        time.sleep(1.5)

    for style, candidate in MANUAL_CREDITS.items():
        if (OUT_DIR / f"{style}.mp3").exists():
            credits[style] = candidate

    credits_path.write_text(
        json.dumps(credits, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    lines = [
        "# Lisensi suara hewan",
        "",
        "Rekaman di folder ini berasal dari Wikimedia Commons dan Freesound.",
        "Setiap berkas dipotong, dinormalisasi, dan dikonversi ke MP3 mono.",
        "",
        "| Berkas | Sumber | Pembuat | Lisensi |",
        "| --- | --- | --- | --- |",
    ]
    for style, candidate in sorted(credits.items()):
        page = candidate.get("page") or (
            "https://commons.wikimedia.org/wiki/"
            + urllib.parse.quote(candidate["title"].replace(" ", "_"))
        )
        title = candidate["title"][5:] if candidate["title"].startswith("File:") else candidate["title"]
        lines.append(
            f"| `{style}.mp3` | [{title}]({page}) | "
            f"{candidate['author']} | {candidate['license']} |"
        )
    (OUT_DIR / "LICENSE.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    if missing:
        print("\nBelum ada berkas untuk: " + ", ".join(missing))
        sys.exit(1)
    print(f"\nSelesai: {len(credits)} klip.")


if __name__ == "__main__":
    main()
