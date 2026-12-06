#!/usr/bin/env python3
"""Emit the Pixelocity kiosk manifests from content/kiosk/.

    content/kiosk/media-pack.json  ->  public/wof/images.json, videos.json, songs.json
    content/kiosk/presets.json     ->  public/wof/presets.json   (checked, copied through)

The three media files are shaped for Pixelocity's src/services/contentLoader.ts, so a kiosk build
needs no loader fork (schema and loader quirks: docs/WOF_KIOSK.md). Local files get raw GitHub
URLs (CORS-enabled, so the kiosk's shaders can sample them); an entry with its own `url` is hosted
elsewhere (GCS, 1ink.us FTP, ...). The contract in scripts/wof_manifest.py runs before anything is
written: a missing file, an oversized file, a video outside 6-30s or a master-looking name fails.

    python3 scripts/emit-kiosk-manifests.py           # write
    python3 scripts/emit-kiosk-manifests.py --check   # fail if output drifted
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wof_manifest as contract  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
PACK = ROOT / "content" / "kiosk" / "media-pack.json"
PRESETS = ROOT / "content" / "kiosk" / "presets.json"
OUT = ROOT / "public" / "wof"
RAW_BASE = "https://raw.githubusercontent.com/ford442/weeks_on_fire/main/"
DEFAULT_ARTIST = "Weeks on Fire"
# pack key -> (kind, output file)
KINDS = {"images": ("image", "images.json"), "videos": ("video", "videos.json"),
         "audio": ("audio", "songs.json")}


def _item(kind: str, entry: dict, url: str, size: int | None) -> dict[str, Any]:
    ext = contract._ext(url)
    mime = contract.EXT_MIME[kind].get(ext)
    tags = list(entry.get("tags", []))
    if kind == "image":
        # contentLoader.ts derives an image's tags from `description`, so it carries them.
        item: dict[str, Any] = {"id": entry.get("id"), "title": entry.get("title"), "url": url,
                                "description": ", ".join(tags), "tags": tags}
    elif kind == "video":
        item = {"id": entry.get("id"), "type": "video", "title": entry.get("title"), "url": url}
        if entry.get("description"):
            item["description"] = entry["description"]
        item.update({"tags": tags, "duration": entry.get("duration")})
    else:
        item = {"id": entry.get("id"), "type": "audio", "title": entry.get("title"),
                "artist": entry.get("artist", DEFAULT_ARTIST), "url": url, "tags": tags}
    if mime:
        item["mime"] = mime
    if size is not None:
        item["bytes"] = size
    return item


def build(pack: dict, presets: dict, root: Path = ROOT) -> dict[str, Any]:
    """Return {file name: document} for public/wof/, or exit listing every problem."""
    errors: list[str] = []
    out: dict[str, Any] = {}
    for key, (kind, filename) in KINDS.items():
        items = []
        for entry in pack.get(key, []):
            label = f"{key}/{entry.get('id')}"
            if "url" in entry:  # externally hosted
                url, size = entry["url"], entry.get("bytes")
            elif "path" in entry:
                f = root / entry["path"]
                if not f.is_file():
                    errors.append(f"{label}: missing {entry['path']}")
                    continue
                size = f.stat().st_size
                url = RAW_BASE + quote(entry["path"])
            else:
                errors.append(f"{label}: needs a path or a url")
                continue
            items.append(_item(kind, entry, url, size))
        out[filename] = items
    out["presets.json"] = presets
    problems, _ = contract.validate(out)
    errors += problems
    if errors:
        raise SystemExit("kiosk manifests:\n  " + "\n  ".join(errors))
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--check", action="store_true", help="fail if public/wof/ differs from what would be written")
    args = ap.parse_args()
    manifests = build(json.loads(PACK.read_text(encoding="utf-8")),
                      json.loads(PRESETS.read_text(encoding="utf-8")))
    drift = []
    for name, data in manifests.items():
        text = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
        path = OUT / name
        count = len(data["packs"] if name == "presets.json" else data)
        if args.check:
            if not path.is_file() or path.read_text(encoding="utf-8") != text:
                drift.append(name)
        else:
            OUT.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
            print(f"wrote public/wof/{name} ({count} {'packs' if name == 'presets.json' else 'items'})")
    if drift:
        print("drifted: " + ", ".join(drift) + " (run scripts/emit-kiosk-manifests.py)")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
