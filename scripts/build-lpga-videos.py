#!/usr/bin/env python3
"""Build web-ready LPGA Tour videos, posters, and the video manifest.

Usage (requires ffmpeg/ffprobe on PATH):
    python3 scripts/build-lpga-videos.py [frames_dir] [turnarounds_dir]

Defaults to ~/Desktop/LPGA Frames and ~/Desktop/1 HR Turnarounds for LGPA.
Source videos are only read, never moved or modified. For each one this writes:
    assets/lpga/<set>/<slug>.mp4          H.264, +faststart, under 25MB
    assets/lpga/<set>/posters/<slug>.jpg  poster frame
and regenerates assets/lpga/videos.js, which the LPGA page reads.
Frames are encoded with no audio track; turnarounds keep full audio.
Titles come from the file name ("sunny-18.mp4" -> "Sunny 18").
"""
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "assets" / "lpga"
SETS = {
    "frames": {
        "src": Path(sys.argv[1] if len(sys.argv) > 1 else "~/Desktop/LPGA Frames").expanduser(),
        "audio": False,
        "max_kbps": 6000,
    },
    "turnarounds": {
        "src": Path(sys.argv[2] if len(sys.argv) > 2 else "~/Desktop/1 HR Turnarounds for LGPA").expanduser(),
        "audio": True,
        "max_kbps": 6000,
    },
}
# Display order by title; anything not listed is appended alphabetically.
ORDER = {
    "frames": [
        "Chiara Tamburlini", "Elina Sinz", "Bridge", "Focus", "Crossing", "Tee Off",
        "Rainy 18", "Range", "Sunny 18", "Victorious", "Warmup",
    ],
}
MAX_EDGE = 1920  # 1080p max (long edge 1920, short edge 1080)
BUDGET_BYTES = 22 * 1024 * 1024  # stay safely under Cloudflare's 25MB per-file limit
AUDIO_KBPS = 160
SMALL_WORDS = {"a", "an", "and", "at", "for", "in", "of", "on", "or", "the", "to", "vs"}
VIDEO_EXTS = {".mp4", ".mov", ".m4v"}


def title_from(stem):
    words = re.sub(r"[-_]+", " ", stem).split()
    return " ".join(
        w.lower() if i and w.lower() in SMALL_WORDS else w[:1].upper() + w[1:]
        for i, w in enumerate(words)
    )


def apply_order(name, items):
    order = ORDER.get(name, [])
    rank = {title: i for i, title in enumerate(order)}
    return sorted(items, key=lambda item: (rank.get(item["title"], len(order)), item["title"]))


def slugify(stem):
    return re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-")


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height:format=duration", "-of", "json", str(path)],
        check=True, capture_output=True, text=True,
    )
    data = json.loads(out.stdout)
    s = data["streams"][0]
    return s["width"], s["height"], float(data["format"]["duration"])


def encode(src, dest, audio, max_kbps, duration):
    # Cap the video bitrate so long clips still fit the size budget.
    budget_kbps = int(BUDGET_BYTES * 8 / 1000 / duration) - (AUDIO_KBPS if audio else 0) - 64
    maxrate = max(1500, min(max_kbps, budget_kbps))
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", str(src),
        "-map", "0:v:0",
        "-vf", f"scale='if(gt(iw,ih),min({MAX_EDGE},iw),-2)':'if(gt(iw,ih),-2,min({MAX_EDGE},ih))':flags=lanczos,format=yuv420p",
        "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-profile:v", "high",
        "-maxrate", f"{maxrate}k", "-bufsize", f"{maxrate * 2}k",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-movflags", "+faststart", "-map_metadata", "-1",
    ]
    cmd += ["-map", "0:a:0", "-c:a", "aac", "-b:a", f"{AUDIO_KBPS}k"] if audio else ["-an"]
    cmd += ["-dn", "-sn", str(dest)]
    subprocess.run(cmd, check=True)


def poster(src, dest, duration):
    at = min(1.0, duration / 2)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-ss", f"{at}", "-i", str(src), "-frames:v", "1",
         "-vf", f"scale='if(gt(iw,ih),min({MAX_EDGE},iw),-2)':'if(gt(iw,ih),-2,min({MAX_EDGE},ih))'",
         "-q:v", "4", str(dest)],
        check=True,
    )


def main():
    manifest = {}
    for name, cfg in SETS.items():
        sources = sorted(p for p in cfg["src"].iterdir() if p.suffix.lower() in VIDEO_EXTS)
        if not sources:
            sys.exit(f"No videos found in {cfg['src']}")
        (OUT / name / "posters").mkdir(parents=True, exist_ok=True)
        items = []
        for src in sources:
            slug = slugify(src.stem)
            dest = OUT / name / f"{slug}.mp4"
            _, _, duration = probe(src)
            encode(src, dest, cfg["audio"], cfg["max_kbps"], duration)
            poster(dest, OUT / name / "posters" / f"{slug}.jpg", duration)
            w, h, _ = probe(dest)
            size_mb = dest.stat().st_size / 1024 / 1024
            if size_mb >= 25:
                sys.exit(f"{dest} is {size_mb:.1f}MB, over Cloudflare's 25MB limit")
            items.append({
                "title": title_from(src.stem),
                "src": f"assets/lpga/{name}/{slug}.mp4",
                "poster": f"assets/lpga/{name}/posters/{slug}.jpg",
                "width": w,
                "height": h,
            })
            print(f"{name}: {src.name} -> {slug}.mp4 {w}x{h} {size_mb:.1f}MB")
        manifest[name] = apply_order(name, items)

    (OUT / "videos.js").write_text(
        "// Auto-generated by scripts/build-lpga-videos.py — re-run it after adding videos.\n"
        "// Paths are relative to the site root.\n"
        f"window.LPGA_VIDEOS = {json.dumps(manifest, indent=2)};\n"
    )
    print(f"\nWrote {OUT.relative_to(REPO)}/videos.js")


if __name__ == "__main__":
    main()
