#!/usr/bin/env python3
"""Dev only. Builds a parish seed for the omotenashi theme from site-types/parish/seed.json.

Usage: python3 themes/omotenashi/dev/parish-seed.py <outdir> [--video]
       DEV_SITE_SEED=<outdir>/seed.json scripts/dev-site.sh parish themes/omotenashi --shots build/shots/omotenashi-parish

Changes against the site type's seed: a green accent, the theme settings a parish sets
(header button "Give", notice off, heading weight 700), a one-second silent recording on
the sermon "joseph-waits" with its length, and with --video a video link on "through-the-roof".
The video embed loads from youtube-nocookie.com, which scripts/shoot.mjs rejects as a remote
request, so the default seed has none; use --video for a look at the embed.
The site type's seed itself is not touched (it is shared with the kit).
"""
import json
import pathlib
import sys
import wave

ROOT = pathlib.Path(__file__).resolve().parents[3]
args = [a for a in sys.argv[1:] if a != "--video"]
out = pathlib.Path(args[0] if args else "/tmp/omo-parish")
out.mkdir(parents=True, exist_ok=True)

seed = json.loads((ROOT / "site-types/parish/seed.json").read_text())
seed["site"]["colour"] = "#1E5B46"
seed["theme_settings"] = {"omotenashi": {
    "header_cta_label": "Give",
    "header_cta_url": "/donate",
    "heading_weight": "700",
    "notice": "off",
}}

# one second of silence, 8 kHz mono
with wave.open(str(out / "sermon-joseph-waits.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(8000)
    w.writeframes(b"\0\0" * 8000)
seed["media"].append({"name": "sermon-joseph-waits.wav", "file": "sermon-joseph-waits.wav"})

for e in seed["entries"]["sermon"]:
    a = e["attributes"]
    if e["slug"] == "joseph-waits":
        a["audio"] = "{{media:sermon-joseph-waits.wav}}"
        a["duration"] = 1440
    if e["slug"] == "through-the-roof" and "--video" in sys.argv:
        a["video_url"] = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"

(out / "seed.json").write_text(json.dumps(seed, indent=1))
print(out / "seed.json")
