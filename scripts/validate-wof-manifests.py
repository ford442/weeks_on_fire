#!/usr/bin/env python3
"""Validate the published kiosk manifests (public/wof/*.json) against the loader contract.

Rejects what Pixelocity would drop or mangle, and keeps the kiosk to short clips:

  * a video longer than 30s or shorter than 6s, a missing duration, a .mov/.m4v file,
    or a name that looks like a master / full-length / episode file
  * a videos.json that is not a top-level array, or an entry without "type": "video"
  * an image whose `description` does not round-trip to its `tags`
  * a preset pack with more than 6 slots, an unknown param or an empty slot

    python3 scripts/validate-wof-manifests.py
    python3 scripts/validate-wof-manifests.py --dir public/wof
    python3 scripts/validate-wof-manifests.py --shader-lists ../image_video_effects/public/shader-lists

--shader-lists also checks every preset slot against a Pixelocity shader catalog (a directory of
shader-list JSON files, or one file), which catches a shader that was renamed after the pack was
written. Exit status is 1 on any error; warnings alone exit 0. Rules: scripts/wof_manifest.py.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wof_manifest as contract  # noqa: E402

DEFAULT_DIR = Path(__file__).resolve().parent.parent / "public" / "wof"


def load_dir(directory: Path) -> tuple[dict, list[str]]:
    """Parse every manifest file present in `directory`; unreadable ones become errors."""
    manifests: dict = {}
    errors: list[str] = []
    for name in contract.FILES:
        path = directory / name
        if not path.is_file():
            continue  # reported as "missing" by validate()
        try:
            manifests[name] = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as err:
            errors.append(f"{name}: cannot read as JSON ({err})")
    return manifests, errors


def load_shader_ids(location: Path) -> set[str]:
    """Shader ids from one shader-list JSON file or every *.json in a directory."""
    files = sorted(location.glob("*.json")) if location.is_dir() else [location]
    ids: set[str] = set()
    for f in files:
        data = json.loads(f.read_text(encoding="utf-8"))
        items = data if isinstance(data, list) else data.get("shaders", []) if isinstance(data, dict) else []
        ids.update(item["id"] for item in items if isinstance(item, dict) and isinstance(item.get("id"), str))
    return ids


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dir", type=Path, default=DEFAULT_DIR, help="folder holding the manifests (default: public/wof)")
    ap.add_argument("--shader-lists", type=Path, metavar="PATH",
                    help="Pixelocity public/shader-lists (dir or file) to check preset shader ids against")
    args = ap.parse_args(argv)

    manifests, errors = load_dir(args.dir)
    found, warnings = contract.validate(manifests)
    # A file that exists but would not parse is already reported; don't also call it missing.
    unparsed = {f"{n}: missing" for n in contract.FILES if (args.dir / n).is_file()}
    errors += [e for e in found if e not in unparsed]
    if args.shader_lists and "presets.json" in manifests:
        known = load_shader_ids(args.shader_lists)
        if not known:
            errors.append(f"--shader-lists {args.shader_lists}: no shader ids found")
        else:
            errors += contract.check_shader_ids(manifests["presets.json"], known)

    for w in warnings:
        print(f"warning: {w}")
    if errors:
        print(f"{len(errors)} problem(s) in {args.dir}:")
        for e in errors:
            print(f"  - {e}")
        return 1
    packs = manifests["presets.json"]["packs"]
    print(f"ok: {len(manifests['images.json'])} images, {len(manifests['videos.json'])} videos, "
          f"{len(manifests['songs.json'])} songs, {len(packs)} preset packs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
