#!/usr/bin/env python3
"""Land a generated song take: mp3 into songs/, frontmatter, ledger row, codegen (stdlib only).

Usage:
  python3 scripts/land-song.py <song> <take.mp3> --dry-run
  python3 scripts/land-song.py <song> <take.mp3>
  python3 scripts/land-song.py <song> <take.mp3> --replace       # swap an existing take
  python3 scripts/land-song.py <song> <take.mp3> --allow-large   # take over the size limit
  python3 scripts/land-song.py <song> <take.mp3> --no-codegen

<song> is a catalog song: its frontmatter id, its file name without .md, its exact title, or a path
to songs/<Name>.md. Drawer sketches (songs/_drawer/) have to be promoted first.

What a run does:

  * checks the take is an MP3 and no larger than 8 MiB, and prints its size and length (ffprobe when
    installed, else counted from the MPEG frame headers);
  * copies it to the file the song's `audioFile` already names, or else songs/<Name>.mp3 after the
    song's markdown file;
  * sets `audioFile` and moves `status` up to `generated` (never past it, never down), editing only
    those frontmatter lines. A song with no `status` gets `status: generated` written, because
    codegen reads "no status, has audio" as `final`;
  * moves the song's `queued` row in notes/weekly-pipeline.md to `generated`;
  * runs `npm run codegen`. It runs no git command.

Running it again with the same take changes nothing and says "already landed" (codegen still runs, so
a run that died half way is finished). There is no option for audio hosted elsewhere: `audioFile` is
the name of an mp3 in songs/, and the player cannot play a URL.

--dry-run prints the plan and writes nothing. Exit codes: 0 ok, 1 codegen failed (the take has been
landed), 2 bad input (nothing was written).
"""

from __future__ import annotations

import argparse
import datetime
import difflib
import hashlib
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

REPO_ROOT = Path(__file__).resolve().parents[1]
LEDGER = "notes/weekly-pipeline.md"
MAX_BYTES = 8 * 1024 * 1024
MIB = 1024 * 1024
# Statuses a fresh take moves up from. Everything from `generated` on is left alone.
BEFORE_GENERATED = ("suggested", "ready-to-generate")


class UsageError(Exception):
    """Bad input: exit 2 before anything is written."""


# ------------------------------------------------------------------------------------- the take

# Layer III bitrates in kbit/s by header index (0 = free format, 15 = invalid; both rejected).
_KBPS_V1 = (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320)
_KBPS_V2 = (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160)
# Sample rates by the header's version bits: 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5.
_RATES = {3: (44100, 48000, 32000), 2: (22050, 24000, 16000), 0: (11025, 12000, 8000)}
# How far past the ID3 tag the first frame may start, and how many frames in a row make it real.
_SYNC_WINDOW = 4096
_SYNC_FRAMES = 3


def _frame_at(data: bytes, pos: int) -> tuple[int, float] | None:
    """(length in bytes, seconds) of the Layer III frame starting at pos, if there is one."""
    if pos + 4 > len(data) or data[pos] != 0xFF or data[pos + 1] & 0xE0 != 0xE0:
        return None
    version = (data[pos + 1] >> 3) & 3
    layer = (data[pos + 1] >> 1) & 3
    bitrate_index = data[pos + 2] >> 4
    rate_index = (data[pos + 2] >> 2) & 3
    if version == 1 or layer != 1 or bitrate_index in (0, 15) or rate_index == 3:
        return None
    kbps = (_KBPS_V1 if version == 3 else _KBPS_V2)[bitrate_index]
    rate = _RATES[version][rate_index]
    samples = 1152 if version == 3 else 576
    padding = (data[pos + 2] >> 1) & 1
    return samples // 8 * kbps * 1000 // rate + padding, samples / rate


def _after_id3(data: bytes) -> int:
    pos = 0
    while data[pos : pos + 3] == b"ID3" and len(data) >= pos + 10:
        size = 0
        for byte in data[pos + 6 : pos + 10]:
            size = (size << 7) | (byte & 0x7F)
        footer = 10 if data[pos + 5] & 0x10 else 0
        pos += 10 + size + footer
    return pos


def _starts_stream(data: bytes, pos: int) -> bool:
    for _ in range(_SYNC_FRAMES):
        frame = _frame_at(data, pos)
        if frame is None:
            return False
        pos += frame[0]
    return pos <= len(data)


def mp3_seconds(data: bytes) -> float | None:
    """Length counted frame by frame (so VBR is right), or None when this is not an MP3."""
    if data[:4] in (b"RIFF", b"OggS", b"fLaC") or data[4:8] == b"ftyp":
        return None
    start = _after_id3(data)
    window = range(start, min(start + _SYNC_WINDOW, len(data)))
    pos = next((p for p in window if _starts_stream(data, p)), None)
    if pos is None:
        return None
    seconds = 0.0
    while (frame := _frame_at(data, pos)) is not None and pos + frame[0] <= len(data):
        pos += frame[0]
        seconds += frame[1]
    return seconds


def ffprobe_seconds(path: Path) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return None
    result = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True,
        text=True,
    )
    try:
        return float(result.stdout.strip()) if result.returncode == 0 else None
    except ValueError:
        return None


@dataclass(frozen=True)
class Take:
    path: Path
    data: bytes
    seconds: float
    measured_by: str

    @property
    def sha256(self) -> str:
        return hashlib.sha256(self.data).hexdigest()


def read_take(path: Path) -> Take:
    if not path.is_file():
        raise UsageError(f"take not found: {path}")
    path = path.resolve()
    data = path.read_bytes()
    counted = mp3_seconds(data)
    if counted is None:
        raise UsageError(f"{path.name} is not an MP3 (no MPEG Layer III frames); export it as mp3")
    probed = ffprobe_seconds(path)
    if probed is not None:
        return Take(path, data, probed, "ffprobe")
    return Take(path, data, counted, "frame headers")


def clock(seconds: float) -> str:
    tenths = round(seconds * 10)
    return f"{tenths // 600}:{tenths % 600 / 10:04.1f}"


# ------------------------------------------------------------------------------------- songs


def served_audio_name(filename: str) -> str:
    """Python twin of servedAudioName in scripts/content-index/audio-names.ts."""
    dot = filename.rfind(".")
    stem = filename[:dot] if dot > 0 else filename
    slug = unicodedata.normalize("NFKD", stem)
    slug = re.sub(r"[^A-Za-z0-9._-]+", "_", slug)
    slug = re.sub(r"_+", "_", slug)
    slug = re.sub(r"^_|_$", "", slug)
    return f"{slug or 'track'}.mp3"


def split_comment(raw: str) -> tuple[str, str]:
    """A frontmatter value and its trailing `# comment` (quoted values may contain `#`)."""
    text = raw.strip()
    quoted = re.match(r"""("[^"]*"|'.*?')(?=\s|$)""", text)
    found = re.compile(r"(^|\s)#").search(text, quoted.end() if quoted else 0)
    if not found:
        return text, ""
    return text[: found.start()].strip(), text[found.start() :].strip()


def unquote(value: str) -> str:
    return value[1:-1] if len(value) > 1 and value[0] in "\"'" and value[-1] in "\"'" else value


def split_frontmatter(text: str, name: str) -> tuple[list[str], str]:
    """(the opening --- and field lines, everything from the closing --- on), byte for byte."""
    lines = text.splitlines(keepends=True)
    if lines and lines[0].rstrip() == "---":
        for i in range(1, len(lines)):
            if lines[i].startswith("---"):
                return lines[:i], "".join(lines[i:])
    raise UsageError(f"{name} has no frontmatter block")


def read_fields(head: list[str]) -> dict[str, str]:
    fields: dict[str, str] = {}
    for line in head[1:]:
        key, colon, value = line.partition(":")
        if colon and not key.lstrip().startswith("#"):
            fields[key.strip()] = value.strip()
    return fields


def set_field(head: list[str], key: str, value: str, after: tuple[str, ...]) -> list[str]:
    """Rewrite one `key: value` line, or add it after the first of `after` that exists."""
    eol = "\r\n" if head[0].endswith("\r\n") else "\n"
    line = f"{key}: {value}{eol}"

    def find(name: str) -> int | None:
        hits = [i for i, text in enumerate(head) if re.match(rf"{name}[ \t]*:", text)]
        return hits[-1] if hits else None  # codegen takes the last of a repeated key

    index = find(key)
    if index is not None:
        # Codegen reads a trailing comment as part of the value, so it moves to its own line.
        _, comment = split_comment(head[index].partition(":")[2])
        replacement = [comment + eol, line] if comment else [line]
        return head[:index] + replacement + head[index + 1 :]
    for anchor in after:
        index = find(anchor)
        if index is not None:
            return head[: index + 1] + [line] + head[index + 1 :]
    return head + [line]


@dataclass(frozen=True)
class Song:
    path: Path
    id: str
    title: str
    audio_file: str | None
    status: str | None


def load_song(path: Path) -> Song:
    head, _ = split_frontmatter(path.read_bytes().decode("utf-8"), path.name)
    fields = read_fields(head)

    def optional(key: str) -> str | None:
        value = unquote(split_comment(fields.get(key, ""))[0])
        return None if value in ("", "null") else value

    return Song(
        path=path,
        id=unquote(fields.get("id", "")),
        title=unquote(fields.get("title", "")),
        audio_file=optional("audioFile"),
        status=optional("status"),
    )


def fold(text: str) -> str:
    """Comparison key: case, spacing and punctuation do not count."""
    return re.sub(r"[\W_]+", "", text.casefold())


def nearest_songs(query: str, songs: list[Song], count: int = 3) -> list[Song]:
    wanted = fold(query)

    def score(song: Song) -> float:
        return max(
            difflib.SequenceMatcher(None, wanted, key).ratio() + (bool(wanted) and wanted in key)
            for key in (fold(song.id), fold(song.path.stem), fold(song.title))
        )

    return sorted(songs, key=lambda song: (-score(song), song.id))[:count]


def resolve_song(query: str, root: Path) -> Song:
    songs_dir = (root / "songs").resolve()
    songs = [load_song(path) for path in sorted(songs_dir.glob("*.md"))]

    def fail(problem: str) -> UsageError:
        hint = "".join(
            f"\n  {song.id}  (songs/{song.path.name})"
            for song in nearest_songs(Path(query).stem, songs)
        )
        return UsageError(f"{problem}. Nearest:{hint}")

    if query.endswith(".md") or "/" in query or os.sep in query:
        for candidate in (Path(query), root / query, songs_dir / query):
            if candidate.is_file():
                for song in songs:
                    if song.path == candidate.resolve():
                        return song
                raise fail(
                    f"{query} is not a catalog song (songs/*.md); promote a drawer sketch first"
                )
        raise fail(f"no such song file: {query}")

    for matches in (
        [song for song in songs if song.id == query],
        [song for song in songs if song.path.stem == query],
        [
            song
            for song in songs
            if fold(query) in (fold(song.id), fold(song.path.stem), fold(song.title))
        ],
    ):
        if len(matches) == 1:
            return matches[0]
        if matches:
            raise fail(f"{query!r} is ambiguous")

    for sketch in sorted((songs_dir / "_drawer").rglob("*.md")):
        if fold(query) == fold(sketch.stem):
            rel = sketch.relative_to(songs_dir.parent).as_posix()
            raise UsageError(f"{rel} is a drawer sketch, not a catalog song; promote it first")
    raise fail(f"no song matches {query!r}")


# ------------------------------------------------------------------------------------- ledger


@dataclass(frozen=True)
class LedgerChange:
    text: str | None  # the new file, or None to leave it alone
    note: str
    warning: bool = False


def _cells(line: str) -> list[str]:
    """The pieces between unescaped pipes; a table row has an empty first and last piece."""
    return re.split(r"(?<!\\)\|", line)


def ledger_change(text: str, song_rel: str, title: str, today: str) -> LedgerChange:
    lines = text.splitlines(keepends=True)
    rows: list[tuple[int, list[str]]] = []
    in_items = False
    for i, line in enumerate(lines):
        if line.startswith("## "):
            in_items = line.strip() == "## Items"
        parts = _cells(line.rstrip("\r\n"))
        # | date | stream | item | path | status | links | notes |
        if in_items and len(parts) == 9 and parts[2].strip() == "songs":
            rows.append((i, parts))

    def same_title(item: str) -> bool:
        return fold(item.replace("’", "'")) == fold(title.replace("’", "'"))

    # Its own path, then a "(catalog)" link, then its title on a row that names no other song file.
    # A bare mention in another row's links (a sibling, a lane) is not a match.
    matches = (
        [row for row in rows if f"`{song_rel}`" in row[1][4]]
        or [row for row in rows if f"`{song_rel}` (catalog)" in row[1][6]]
        or [
            row
            for row in rows
            if same_title(row[1][3]) and not re.search(r"`songs/[^`]*\.md`", row[1][4])
        ]
    )
    if len(matches) != 1:
        found = "no row matches" if not matches else f"{len(matches)} rows match"
        return LedgerChange(None, f"{found} {song_rel}; {LEDGER} left alone", warning=True)

    index, parts = matches[0]
    status = parts[5].strip()
    if status == "generated":
        return LedgerChange(None, "ledger row already says generated")
    if status != "queued":
        return LedgerChange(
            None,
            f"ledger row says {status!r}, not 'queued'; {LEDGER} left alone",
            warning=True,
        )
    parts[5] = " generated "
    parts[7] = f"{parts[7].rstrip()} **Generated ({today}).** "
    line = lines[index]
    lines[index] = "|".join(parts) + line[len(line.rstrip("\r\n")) :]
    return LedgerChange("".join(lines), f"ledger row queued → generated ({today})")


# ------------------------------------------------------------------------------------- landing


@dataclass
class Plan:
    song: Song
    take: Take
    target: Path
    copy: bool
    song_text: str | None
    song_edits: list[str]
    ledger: LedgerChange
    warnings: list[str]

    @property
    def landed(self) -> bool:
        return not self.copy and self.song_text is None and self.ledger.text is None


def make_plan(
    root: Path,
    query: str,
    take_path: Path,
    *,
    replace: bool,
    allow_large: bool,
    today: str,
) -> Plan:
    song = resolve_song(query, root)
    take = read_take(take_path)
    songs_dir = (root / "songs").resolve()
    warnings: list[str] = []

    name = song.audio_file or served_audio_name(f"{song.path.stem}.mp3")
    if Path(name).name != name or not name.endswith(".mp3"):
        raise UsageError(
            f"{song.path.name} has audioFile {name!r}, which is not an mp3 file name in songs/"
        )
    target = songs_dir / name

    for other in sorted(songs_dir.glob("*.mp3")):
        if other.name != name and served_audio_name(other.name) == served_audio_name(name):
            raise UsageError(
                f"songs/{other.name} and songs/{name} would both be served as "
                f"audio/{served_audio_name(name)}; rename or remove songs/{other.name}"
            )
    sharers = [
        other.path.name
        for other in (load_song(path) for path in sorted(songs_dir.glob("*.md")))
        if other.audio_file == name and other.path != song.path
    ]
    if sharers and song.audio_file != name:
        raise UsageError(f"songs/{name} is already the audio of songs/{sharers[0]}")

    same = target.is_file() and hashlib.sha256(target.read_bytes()).hexdigest() == take.sha256
    if target.is_file() and not same and not replace:
        raise UsageError(f"songs/{name} exists and is a different file; pass --replace to swap it")
    # A take that is already this song's audio adds nothing to the repo, so is not re-checked.
    if len(take.data) > MAX_BYTES and not (same and song.audio_file == name) and not allow_large:
        raise UsageError(
            f"{take.path.name} is {len(take.data) / MIB:.2f} MiB, over the "
            f"{MAX_BYTES / MIB:.0f} MiB limit; pass --allow-large to commit it anyway"
        )

    head, rest = split_frontmatter(song.path.read_bytes().decode("utf-8"), song.path.name)
    edits: list[str] = []
    if song.audio_file is None:
        head = set_field(head, "audioFile", name, after=("instrumental", "tags"))
        edits.append(f"audioFile: {name}")
    # No status and no audio means "generated", but no status with audio means "final".
    if song.status in BEFORE_GENERATED or (song.status is None and song.audio_file is None):
        head = set_field(head, "status", "generated", after=("audioFile",))
        edits.append(f"status: {song.status or '(none)'} → generated")

    if not same and target.is_file():
        if song.status in ("approved", "final") or (song.status is None and song.audio_file):
            warnings.append(f"replacing a signed-off take; status stays {song.status or 'final'}")
        if sharers:
            warnings.append(f"songs/{name} is also the audio of songs/{', songs/'.join(sharers)}")
    if take.path.parent == songs_dir and take.path != target:
        warnings.append(
            f"songs/{take.path.name} stays behind as an unlisted track; delete it before committing"
        )

    ledger_path = root / LEDGER
    if ledger_path.is_file():
        ledger = ledger_change(
            ledger_path.read_bytes().decode("utf-8"),
            f"songs/{song.path.name}",
            song.title,
            today,
        )
    else:
        ledger = LedgerChange(None, f"{LEDGER} not found", warning=True)
    if ledger.warning:
        warnings.append(ledger.note)

    return Plan(
        song=song,
        take=take,
        target=target,
        copy=not same,
        song_text="".join(head) + rest if edits else None,
        song_edits=edits,
        ledger=ledger,
        warnings=warnings,
    )


def _write(path: Path, data: bytes) -> None:
    partial = path.with_name(path.name + ".partial")
    partial.write_bytes(data)
    os.replace(partial, path)


def apply_plan(root: Path, plan: Plan) -> None:
    if plan.copy:
        _write(plan.target, plan.take.data)
    if plan.song_text is not None:
        _write(plan.song.path, plan.song_text.encode("utf-8"))
    if plan.ledger.text is not None:
        _write(root / LEDGER, plan.ledger.text.encode("utf-8"))


def describe(plan: Plan, *, dry_run: bool, codegen: bool) -> list[str]:
    take = plan.take
    song_rel = f"songs/{plan.song.path.name}"
    lines = [
        f"song  {plan.song.title}  ({song_rel})",
        f"take  {take.path.name}: {len(take.data) / MIB:.2f} MiB, {clock(take.seconds)} "
        f"({take.measured_by}); limit {MAX_BYTES / MIB:.0f} MiB",
    ]
    if plan.landed:
        lines.append(f"already landed: songs/{plan.target.name} is this take; nothing to change")
    would = "would " if dry_run else ""
    if plan.copy:
        sizes = {path.name: path.stat().st_size for path in plan.target.parent.glob("*.mp3")}
        before = sum(sizes.values())
        after = before - sizes.get(plan.target.name, 0) + len(take.data)
        verb = "replace" if plan.target.name in sizes else "copy to"
        lines.append(
            f"{would}{verb} songs/{plan.target.name}  "
            f"(songs/*.mp3 {before / MIB:.1f} → {after / MIB:.1f} MiB)"
        )
    if plan.song_edits:
        lines.append(f"{would}edit {song_rel}: {'; '.join(plan.song_edits)}")
    if plan.ledger.text is not None:
        lines.append(f"{would}edit {LEDGER}: {plan.ledger.note}")
    elif not plan.ledger.warning:
        lines.append(plan.ledger.note)
    if codegen and dry_run:
        lines.append(
            "would run npm run codegen, which rewrites songs/peaks.json, "
            "src/data/generated/ and public/catalog/songs/"
        )
    return lines


def run_codegen(root: Path) -> int:
    npm = shutil.which("npm")
    if not npm:
        print("npm not found", file=sys.stderr)
        return 1
    return subprocess.run([npm, "run", "codegen"], cwd=root).returncode


def main(
    argv: list[str] | None = None,
    *,
    root: Path = REPO_ROOT,
    today: str | None = None,
    codegen: Callable[[Path], int] = run_codegen,
) -> int:
    parser = argparse.ArgumentParser(description="Land a generated song take in the catalog.")
    parser.add_argument("song", help="song id, file name, title or songs/<Name>.md path")
    parser.add_argument("take", type=Path, help="the generated mp3")
    parser.add_argument("--dry-run", action="store_true", help="print the plan, write nothing")
    parser.add_argument("--replace", action="store_true", help="overwrite a different take")
    parser.add_argument("--allow-large", action="store_true", help="accept a take over 8 MiB")
    parser.add_argument("--no-codegen", action="store_true", help="skip npm run codegen")
    args = parser.parse_args(argv)

    try:
        plan = make_plan(
            root,
            args.song,
            args.take,
            replace=args.replace,
            allow_large=args.allow_large,
            today=today or datetime.date.today().isoformat(),
        )
    except UsageError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2

    with_codegen = not args.no_codegen
    # Described before anything is written, so "copy" and the folder sizes read as they were.
    report = describe(plan, dry_run=args.dry_run, codegen=with_codegen)
    if not args.dry_run:
        apply_plan(root, plan)
    print("\n".join(report))
    for warning in plan.warnings:
        print(f"warning: {warning}", file=sys.stderr)
    if args.dry_run:
        return 0

    if with_codegen:
        if not shutil.which("ffmpeg"):
            print(
                "warning: no ffmpeg, so codegen cannot draw the waveform; "
                "songs/peaks.json needs a run on a machine that has it",
                file=sys.stderr,
            )
        sys.stdout.flush()
        if codegen(root) != 0:
            print(
                "error: the take is in place but npm run codegen failed; fix that and run it again",
                file=sys.stderr,
            )
            return 1
    else:
        print("skipped codegen: run npm run codegen before committing")

    print(f"\nplay it: npm run dev, then open /listen/{plan.song.id}")
    if not plan.landed:
        print(f'commit message: songs: land the take for "{plan.song.title}"')
    return 0


if __name__ == "__main__":
    sys.exit(main())
