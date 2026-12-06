"""Contract for the Weeks on Fire kiosk manifests (public/wof/*.json).

Shared by scripts/emit-kiosk-manifests.py (checks what it is about to write) and
scripts/validate-wof-manifests.py (checks what is on disk). Not a CLI. Stdlib only.

The rules mirror what Pixelocity parses (ford442/image_video_effects,
src/services/contentLoader.ts and src/components/PresetPackGallery.tsx); the field-by-field
account is docs/WOF_KIOSK.md. Two loader behaviours drive most of the rules here:

* images: tags are *derived* from `description` (lower-cased, split on whitespace and commas);
  the `tags` field is ignored. So `description` must round-trip to `tags`.
* videos: the response must be a top-level array, and an entry survives the loader's filter
  only if `type == "video"` or its name/title/filename/url ends in a video extension. A human
  title is not one, so every entry carries `"type": "video"`.
"""
from __future__ import annotations

import math
import re
from pathlib import PurePosixPath
from typing import Any
from urllib.parse import unquote, urlparse

FILES = ("images.json", "videos.json", "songs.json", "presets.json")

# Clips only: Imagine takes and proxies, never a master or a full-length video.
CLIP_MIN_SECONDS = 6
CLIP_MAX_SECONDS = 30

MAX_BYTES = {"image": 8 << 20, "video": 40 << 20, "audio": 15 << 20}
EXT_MIME = {
    "image": {".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"},
    # The loader also accepts .mov / .m4v; the kiosk publishes web proxies only.
    "video": {".mp4": "video/mp4", ".webm": "video/webm"},
    "audio": {".mp3": "audio/mpeg"},
}

# Backstop for the duration check, matched against id, title and file name (never the host:
# raw.githubusercontent.com contains "raw"). The duration bound is the real gate.
MASTER_PATTERN = re.compile(
    r"master|prores|uncompressed|full[-_ ]?(length|episode|cut|video|song)|final[-_ ]?cut"
    r"|music[-_ ]?video|episode[-_ ]?\d",
    re.IGNORECASE,
)

ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]*$")

# Pixelocity: MAX_SHARED_SLOTS (layerChainShare.ts), SlotParams (renderer/types.ts),
# SharedChainSlot + CompactSlotLayer (layerChainShare.ts, renderer/layerState.ts).
MAX_PRESET_SLOTS = 6
PRESET_VERSION = 1
CHAIN_VERSION = 1
SLOT_PARAM_KEYS = frozenset({
    "zoomParam1", "zoomParam2", "zoomParam3", "zoomParam4", "lightStrength",
    "ambient", "normalStrength", "fogFalloff", "depthThreshold",
})
SLOT_KEYS = frozenset({"shaderId", "params", "enabled", "mode", "b", "o", "m", "k"})
SLOT_MODES = frozenset({"chained", "parallel"})


def loader_tags(description: str | None) -> list[str]:
    """contentLoader.ts: `item.description ? description.toLowerCase().split(/[\\s,]+/) : []`."""
    return re.split(r"[\s,]+", description.lower()) if description else []


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def _is_str(value: Any) -> bool:
    return isinstance(value, str) and value.strip() != ""


def _ext(url: str) -> str:
    return PurePosixPath(unquote(urlparse(url).path)).suffix.lower()


def _label(file: str, index: int, item: Any) -> str:
    ident = item.get("id") if isinstance(item, dict) else None
    return f"{file}[{index}]" + (f" ({ident})" if _is_str(ident) else "")


def _check_media_item(file: str, kind: str, index: int, item: Any, seen_ids: set[str],
                      seen_urls: set[str], errors: list[str]) -> None:
    where = _label(file, index, item)
    if not isinstance(item, dict):
        errors.append(f"{where}: must be an object")
        return

    ident = item.get("id")
    if not isinstance(ident, str) or not ID_PATTERN.match(ident):
        errors.append(f"{where}: id must be lowercase letters, digits and hyphens")
    elif ident in seen_ids:
        errors.append(f"{where}: duplicate id")
    else:
        seen_ids.add(ident)

    if not _is_str(item.get("title")):
        errors.append(f"{where}: title is required")

    url = item.get("url")
    ext = ""
    if not isinstance(url, str) or urlparse(url).scheme != "https" or not urlparse(url).netloc:
        errors.append(f"{where}: url must be an absolute https URL")
    else:
        ext = _ext(url)
        if ext not in EXT_MIME[kind]:
            allowed = ", ".join(sorted(EXT_MIME[kind]))
            errors.append(f"{where}: {kind} url must end in one of {allowed} (got {ext or 'none'})")
        elif item.get("mime") != EXT_MIME[kind][ext]:
            errors.append(f"{where}: mime must be {EXT_MIME[kind][ext]} for {ext}")
        if url in seen_urls:
            errors.append(f"{where}: duplicate url")
        seen_urls.add(url)

    size = item.get("bytes")
    if size is not None:
        if not isinstance(size, int) or isinstance(size, bool) or size <= 0:
            errors.append(f"{where}: bytes must be a positive integer")
        elif size > MAX_BYTES[kind]:
            errors.append(f"{where}: {size} bytes is over the {MAX_BYTES[kind]} byte cap for {kind}")

    tags = item.get("tags")
    if not isinstance(tags, list) or not all(_is_str(t) for t in tags):
        errors.append(f"{where}: tags must be a list of non-empty strings")
    elif any(t != t.lower() or re.search(r"[\s,]", t) for t in tags):
        errors.append(f"{where}: tags must be lowercase with no spaces or commas")


def _check_images(data: Any, errors: list[str]) -> None:
    file = "images.json"
    if not isinstance(data, list):
        errors.append(f"{file}: must be a top-level array")
        return
    ids: set[str] = set()
    urls: set[str] = set()
    for i, item in enumerate(data):
        _check_media_item(file, "image", i, item, ids, urls, errors)
        if not isinstance(item, dict):
            continue
        where = _label(file, i, item)
        tags = item.get("tags")
        if isinstance(tags, list) and not tags:
            errors.append(f"{where}: needs at least one tag (images are matched by tag)")
        # The loader reads tags from `description`, not from `tags`.
        desc = item.get("description")
        if not isinstance(desc, str):
            errors.append(f"{where}: description is required (the loader derives tags from it)")
        elif isinstance(tags, list) and loader_tags(desc) != tags:
            errors.append(f"{where}: loader would read tags {loader_tags(desc)} from description, not {tags};"
                          " description must be the tags joined with ', '")


def _check_videos(data: Any, errors: list[str]) -> None:
    file = "videos.json"
    if not isinstance(data, list):
        errors.append(f"{file}: must be a top-level array (the loader ignores a wrapped object)")
        return
    ids: set[str] = set()
    urls: set[str] = set()
    for i, item in enumerate(data):
        _check_media_item(file, "video", i, item, ids, urls, errors)
        if not isinstance(item, dict):
            continue
        where = _label(file, i, item)
        if item.get("type") != "video":
            errors.append(f'{where}: type must be "video" (the loader drops an entry whose title is not a file name)')
        duration = item.get("duration")
        if not _is_number(duration):
            errors.append(f"{where}: duration (seconds) is required")
        elif not CLIP_MIN_SECONDS <= duration <= CLIP_MAX_SECONDS:
            errors.append(f"{where}: duration {duration}s is outside {CLIP_MIN_SECONDS}-{CLIP_MAX_SECONDS}s "
                          "(clips only, no masters or full-length videos)")
        names = [str(item.get("id", "")), str(item.get("title", ""))]
        if isinstance(item.get("url"), str):
            names.append(PurePosixPath(unquote(urlparse(item["url"]).path)).name)
        hit = next((m.group(0) for n in names if (m := MASTER_PATTERN.search(n))), None)
        if hit:
            errors.append(f'{where}: "{hit}" looks like a master or full-length file; publish a 6-30s clip')


def _check_songs(data: Any, errors: list[str]) -> None:
    file = "songs.json"
    if not isinstance(data, list):
        errors.append(f"{file}: must be a top-level array")
        return
    ids: set[str] = set()
    urls: set[str] = set()
    for i, item in enumerate(data):
        _check_media_item(file, "audio", i, item, ids, urls, errors)
        if not isinstance(item, dict):
            continue
        where = _label(file, i, item)
        if item.get("type") != "audio":
            errors.append(f'{where}: type must be "audio"')
        if not _is_str(item.get("artist")):
            errors.append(f"{where}: artist is required")


def _check_presets(data: Any, errors: list[str]) -> None:
    file = "presets.json"
    if not isinstance(data, dict):
        errors.append(f"{file}: must be an object {{version, packs}}")
        return
    if data.get("version") != PRESET_VERSION:
        errors.append(f"{file}: version must be {PRESET_VERSION}")
    packs = data.get("packs")
    if not isinstance(packs, list) or not packs:
        errors.append(f"{file}: packs must be a non-empty array")
        return
    ids: set[str] = set()
    for i, pack in enumerate(packs):
        where = _label(file, i, pack)
        if not isinstance(pack, dict):
            errors.append(f"{where}: must be an object")
            continue
        ident = pack.get("id")
        if not isinstance(ident, str) or not ID_PATTERN.match(ident):
            errors.append(f"{where}: id must be lowercase letters, digits and hyphens")
        elif ident in ids:
            errors.append(f"{where}: duplicate id")
        else:
            ids.add(ident)
        for key in ("name", "description"):
            if not _is_str(pack.get(key)):
                errors.append(f"{where}: {key} is required")
        chain = pack.get("chain")
        if not isinstance(chain, dict) or chain.get("v") != CHAIN_VERSION:
            errors.append(f"{where}: chain must be an object with v = {CHAIN_VERSION}")
            continue
        slots = chain.get("slots")
        if not isinstance(slots, list) or not 1 <= len(slots) <= MAX_PRESET_SLOTS:
            errors.append(f"{where}: chain.slots must hold 1-{MAX_PRESET_SLOTS} slots")
            continue
        for j, slot in enumerate(slots):
            sw = f"{where} slot {j}"
            if not isinstance(slot, dict):
                errors.append(f"{sw}: must be an object")
                continue
            for key in sorted(set(slot) - SLOT_KEYS):
                errors.append(f"{sw}: unknown key {key!r} (the decoder would ignore it)")
            if not _is_str(slot.get("shaderId")):
                errors.append(f"{sw}: shaderId is required (a curated pack has no empty slots)")
            params = slot.get("params")
            if params is not None:
                if not isinstance(params, dict):
                    errors.append(f"{sw}: params must be an object")
                else:
                    for key, value in params.items():
                        if key not in SLOT_PARAM_KEYS:
                            errors.append(f"{sw}: unknown param {key!r}")
                        elif not _is_number(value):
                            errors.append(f"{sw}: param {key} must be a finite number")
            if "mode" in slot and slot["mode"] not in SLOT_MODES:
                errors.append(f"{sw}: mode must be one of {sorted(SLOT_MODES)}")
            if "enabled" in slot and not isinstance(slot["enabled"], bool):
                errors.append(f"{sw}: enabled must be a boolean")


def shader_ids(presets: Any) -> list[tuple[str, str]]:
    """(pack id, shader id) for every slot of a presets document that names a shader."""
    out: list[tuple[str, str]] = []
    packs = presets.get("packs") if isinstance(presets, dict) else None
    for pack in packs if isinstance(packs, list) else []:
        slots = pack.get("chain", {}).get("slots") if isinstance(pack, dict) and isinstance(pack.get("chain"), dict) else None
        for slot in slots if isinstance(slots, list) else []:
            if isinstance(slot, dict) and isinstance(slot.get("shaderId"), str):
                out.append((str(pack.get("id")), slot["shaderId"]))
    return out


def check_shader_ids(presets: Any, known: set[str]) -> list[str]:
    """Errors for preset slots whose shader id is not in `known` (a Pixelocity shader catalog)."""
    return [f"presets.json: pack {pack} uses unknown shader {sid!r}"
            for pack, sid in shader_ids(presets) if sid not in known]


def validate(manifests: dict[str, Any]) -> tuple[list[str], list[str]]:
    """Check a {file name: parsed JSON} mapping. Returns (errors, warnings)."""
    errors: list[str] = []
    warnings: list[str] = []
    for name in FILES:
        if name not in manifests:
            errors.append(f"{name}: missing")
    checks = {"images.json": _check_images, "videos.json": _check_videos,
              "songs.json": _check_songs, "presets.json": _check_presets}
    for name, check in checks.items():
        if name in manifests:
            check(manifests[name], errors)
    videos = manifests.get("videos.json")
    if isinstance(videos, list) and not videos:
        warnings.append("videos.json is empty: the loader will fill the kiosk from Pixelocity's local manifest, "
                        "then Google's sample videos, none of it Weeks on Fire")
    return errors, warnings
