#!/usr/bin/env python3
"""Emit the Pixelocity kiosk manifests from content/kiosk/media-pack.json.

Writes public/kiosk/wof_{image,video,audio}_manifest.json with raw GitHub URLs
(CORS-enabled, so the kiosk's shaders can sample them). Fails if a listed file
is missing or is over the size cap (no full-length videos or masters).

    python3 scripts/emit-kiosk-manifests.py           # write
    python3 scripts/emit-kiosk-manifests.py --check   # fail if output drifted
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
PACK = ROOT / "content" / "kiosk" / "media-pack.json"
OUT = ROOT / "public" / "kiosk"
RAW_BASE = "https://raw.githubusercontent.com/ford442/weeks_on_fire/main/"
MAX_BYTES = {"images": 8 << 20, "videos": 40 << 20, "audio": 15 << 20}
MIME = {".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
        ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg"}
KINDS = {"images": "image", "videos": "video", "audio": "audio"}


def build(pack: dict, root: Path = ROOT) -> dict[str, dict]:
    errors: list[str] = []
    seen: set[str] = set()
    out: dict[str, dict] = {}
    for key, kind in KINDS.items():
        items = []
        for entry in pack.get(key, []):
            eid = entry["id"]
            if eid in seen:
                errors.append(f"duplicate id {eid}")
            seen.add(eid)
            if "url" in entry:  # externally hosted (GCS, 1ink.us FTP, ...)
                url, size = entry["url"], entry.get("bytes")
            else:
                f = root / entry["path"]
                if not f.is_file():
                    errors.append(f"{key}/{eid}: missing {entry['path']}")
                    continue
                size = f.stat().st_size
                if size > MAX_BYTES[key]:
                    errors.append(f"{key}/{eid}: {size} bytes over cap {MAX_BYTES[key]}")
                url = RAW_BASE + quote(entry["path"])
            ext = Path(entry.get("path") or url).suffix.lower()
            if ext not in MIME:
                errors.append(f"{key}/{eid}: unsupported type {ext}")
                continue
            item = {"id": eid, "title": entry["title"], "url": url, "mime": MIME[ext],
                    "tags": entry.get("tags", [])}
            if size is not None:
                item["bytes"] = size
            items.append(item)
        out[f"wof_{kind}_manifest.json"] = {"pack": pack["pack"], "kind": kind,
                                            "source": "ford442/weeks_on_fire", "items": items}
    if errors:
        raise SystemExit("kiosk manifests:\n  " + "\n  ".join(errors))
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    manifests = build(json.loads(PACK.read_text(encoding="utf-8")))
    drift = []
    for name, data in manifests.items():
        text = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
        path = OUT / name
        if args.check:
            if not path.is_file() or path.read_text(encoding="utf-8") != text:
                drift.append(name)
        else:
            OUT.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
            print(f"wrote public/kiosk/{name} ({len(data['items'])} items)")
    if drift:
        print("drifted: " + ", ".join(drift) + " (run scripts/emit-kiosk-manifests.py)")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
