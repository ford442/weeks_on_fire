"""Tests for scripts/land-song.py.

Stdlib only, no key and no ffmpeg: each test builds a throwaway repo and a take made of real MPEG
frame headers around silence, and replaces ffprobe and `npm run codegen`.

Run from the repo root:  python3 -m unittest discover -s scripts/tests -v
"""

from __future__ import annotations

import importlib.util
import io
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

SCRIPTS = Path(__file__).resolve().parent.parent
REPO = SCRIPTS.parent


def load_script(filename: str, name: str):
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / filename)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module  # @dataclass resolves string annotations through sys.modules
    spec.loader.exec_module(module)
    return module


land = load_script("land-song.py", "land_song")

TODAY = "2026-12-29"
# MPEG1 Layer III, 128 kbit/s, 44.1 kHz: 417 bytes and 1152 samples a frame.
FRAME = b"\xff\xfb\x90\x00" + b"\x00" * 413
LEDGER = """# Weekly pipeline

## Items

| date | stream | item | path | status | links | notes |
|---|---|---|---|---|---|---|
| 2026-12-01 | songs | Ten Pins | `songs/Ten_Pins.md` (draft: `ideas/songs/ten.md`) | queued | `songs/Second_Sun.md` (lane) | a \\| b; packet 2026-12-02. |
| 2026-12-07 | songs | Girl’s Night | `ideas/songs/girls-night.md` | queued | `songs/Girls_Night.md` (catalog) | owner idea |
| 2026-12-08 | songs | Draft One | `songs/Draft_One.md` | draft | — | hold |
| 2026-12-09 | video | Second Sun | `ideas/video/second-sun.md` | queued | `songs/Second_Sun.md` | clip |

## Digests

- queued: *Second Sun*
"""


def take_bytes(frames: int = 100, fill: int = 0) -> bytes:
    return (b"\xff\xfb\x90\x00" + bytes([fill]) * 413) * frames


def song_md(
    song_id: str,
    title: str,
    *,
    audio: str | None = "null",
    status: str | None = "ready-to-generate",
    extra: str = "",
) -> str:
    lines = ["---", f"id: {song_id}", f"title: {title}", "added: 2026-12-01", "# kept comment"]
    lines += ["tags: [a, b]", "instrumental: false"]
    if audio is not None:
        lines.append(f"audioFile: {audio}")
    if status is not None:
        lines.append(f"status: {status}")
    if extra:
        lines.append(extra)
    return "\n".join(lines + ["---", "STYLE:", "", "status: not frontmatter", ""])


class TempRepo(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.repo = Path(self._tmp.name).resolve() / "repo"
        self.takes = self.repo.parent / "takes"
        patcher = mock.patch.object(land, "ffprobe_seconds", return_value=None)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.codegen_runs = 0
        self.codegen_exit = 0
        self.write("songs/Ten_Pins.md", song_md("ten-pins", "Ten Pins"))
        self.write("songs/Second_Sun.md", song_md("second-sun", "Second Sun", status=None))
        self.write("songs/Girls_Night.md", song_md("girls-night", "Girl's Night", status=None))
        self.write("songs/Draft_One.md", song_md("draft-one", "Draft One"))
        self.write("songs/_drawer/Egg_Xylophone.md", "---\nid: egg\n---\n")
        self.write("notes/weekly-pipeline.md", LEDGER)

    def write(self, rel: str, content: str | bytes) -> Path:
        path = self.repo / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content.encode("utf-8") if isinstance(content, str) else content)
        return path

    def read(self, rel: str) -> str:
        return (self.repo / rel).read_bytes().decode("utf-8")

    def take(self, data: bytes | None = None, name: str = "take.mp3") -> Path:
        self.takes.mkdir(exist_ok=True)
        path = self.takes / name
        path.write_bytes(take_bytes() if data is None else data)
        return path

    def snapshot(self) -> dict[str, bytes]:
        return {
            str(path.relative_to(self.repo)): path.read_bytes()
            for path in sorted(self.repo.rglob("*"))
            if path.is_file()
        }

    def codegen(self, root: Path) -> int:
        self.assertEqual(root, self.repo)
        self.codegen_runs += 1
        return self.codegen_exit

    def run_land(self, *argv: str | Path) -> tuple[int, str, str]:
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = land.main(
                [str(arg) for arg in argv], root=self.repo, today=TODAY, codegen=self.codegen
            )
        return code, out.getvalue(), err.getvalue()


class ResolveTests(TempRepo):
    def test_id_stem_title_and_path(self) -> None:
        for query in (
            "girls-night",
            "Girls_Night",
            "Girl's Night",
            "girls night",
            "songs/Girls_Night.md",
            "Girls_Night.md",
            str(self.repo / "songs/Girls_Night.md"),
        ):
            with self.subTest(query=query):
                self.assertEqual(land.resolve_song(query, self.repo).id, "girls-night")

    def test_ambiguous_title_lists_three_nearest(self) -> None:
        self.write("songs/Second_Sun_Two.md", song_md("second-sun-two", "Second Sun"))
        with self.assertRaises(land.UsageError) as caught:
            land.resolve_song("SECOND SUN", self.repo)
        message = str(caught.exception)
        self.assertIn("ambiguous", message)
        self.assertEqual(message.count("\n  "), 3)
        self.assertIn("second-sun-two", message)

    def test_an_exact_id_wins_over_a_shared_title(self) -> None:
        self.write("songs/Second_Sun_Two.md", song_md("second-sun-two", "Second Sun"))
        self.assertEqual(land.resolve_song("second-sun", self.repo).path.name, "Second_Sun.md")

    def test_a_partial_name_is_not_guessed(self) -> None:
        code, _, err = self.run_land("ten", self.take())
        self.assertEqual(code, 2)
        self.assertEqual(err.count("\n  "), 3)
        self.assertIn("\n  ten-pins  (songs/Ten_Pins.md)", err)

    def test_drawer_sketches_are_refused(self) -> None:
        for query in ("Egg Xylophone", "songs/_drawer/Egg_Xylophone.md"):
            with self.subTest(query=query), self.assertRaises(land.UsageError) as caught:
                land.resolve_song(query, self.repo)
            self.assertIn("promote", str(caught.exception))

    def test_every_catalog_song_in_this_repo_loads(self) -> None:
        for path in (REPO / "songs").glob("*.md"):
            with self.subTest(song=path.name):
                self.assertTrue(land.load_song(path).id)


class TakeTests(TempRepo):
    def test_length_is_counted_from_frames(self) -> None:
        self.assertAlmostEqual(land.mp3_seconds(take_bytes(100)), 100 * 1152 / 44100)

    def test_id3_tags_and_trailing_bytes_are_skipped(self) -> None:
        tag = b"ID3\x04\x00\x00\x00\x00\x01\x00" + b"\x00" * 128
        data = tag + take_bytes(10) + b"TAG" + b"\x00" * 125
        self.assertAlmostEqual(land.mp3_seconds(data), 10 * 1152 / 44100)

    def test_other_formats_are_not_mp3(self) -> None:
        for data in (
            b"RIFF\x00\x00\x00\x00WAVE" + take_bytes(),
            b"\x00\x00\x00\x20ftypM4A " + take_bytes(),
            b"not audio at all" * 100,
            FRAME + b"junk" * 300,
            b"",
        ):
            with self.subTest(data=data[:12]):
                self.assertIsNone(land.mp3_seconds(data))

    def test_a_renamed_file_is_refused(self) -> None:
        before = self.snapshot()
        code, _, err = self.run_land("ten-pins", self.take(b"RIFF" + b"\x00" * 100))
        self.assertEqual(code, 2)
        self.assertIn("not an MP3", err)
        self.assertEqual(self.snapshot(), before)

    def test_missing_take(self) -> None:
        code, _, err = self.run_land("ten-pins", self.takes / "nope.mp3")
        self.assertEqual(code, 2)
        self.assertIn("take not found", err)

    def test_ffprobe_is_preferred_when_present(self) -> None:
        with mock.patch.object(land, "ffprobe_seconds", return_value=185.04):
            code, out, _ = self.run_land("ten-pins", self.take(), "--dry-run")
        self.assertEqual(code, 0)
        self.assertIn("3:05.0 (ffprobe)", out)

    def test_size_limit(self) -> None:
        big = self.take(take_bytes(land.MAX_BYTES // len(FRAME) + 1))
        before = self.snapshot()
        code, _, err = self.run_land("ten-pins", big)
        self.assertEqual(code, 2)
        self.assertIn("over the 8 MiB limit", err)
        self.assertEqual(self.snapshot(), before)

        code, out, _ = self.run_land("ten-pins", big, "--allow-large")
        self.assertEqual(code, 0)
        self.assertIn("8.00 MiB", out)
        # Already in the repo: the second run does not need the flag again.
        code, out, _ = self.run_land("ten-pins", big)
        self.assertEqual(code, 0)
        self.assertIn("already landed", out)


class LandingTests(TempRepo):
    def test_dry_run_lists_every_change_and_writes_nothing(self) -> None:
        before = self.snapshot()
        code, out, err = self.run_land("ten-pins", self.take(), "--dry-run")
        self.assertEqual((code, err), (0, ""))
        self.assertEqual(self.snapshot(), before)
        self.assertEqual(self.codegen_runs, 0)
        for expected in (
            "would copy to songs/Ten_Pins.mp3",
            "would edit songs/Ten_Pins.md: audioFile: Ten_Pins.mp3; status: ready-to-generate",
            "would edit notes/weekly-pipeline.md: ledger row queued → generated",
            "would run npm run codegen",
            "songs/peaks.json",
            "0:02.6 (frame headers)",
        ):
            self.assertIn(expected, out)

    def test_real_run(self) -> None:
        before = self.read("songs/Ten_Pins.md")
        code, out, err = self.run_land("ten-pins", self.take())
        self.assertEqual(code, 0)
        self.assertNotIn("error", err)
        self.assertEqual((self.repo / "songs/Ten_Pins.mp3").read_bytes(), take_bytes())
        self.assertEqual(
            self.read("songs/Ten_Pins.md"),
            before.replace("audioFile: null", "audioFile: Ten_Pins.mp3").replace(
                "status: ready-to-generate", "status: generated"
            ),
        )
        self.assertEqual(self.codegen_runs, 1)
        self.assertIn("copy to songs/Ten_Pins.mp3", out)
        self.assertIn("open /listen/ten-pins", out)
        self.assertIn('commit message: songs: land the take for "Ten Pins"', out)
        self.assertEqual(list(self.repo.rglob("*.partial")), [])

    def test_second_run_is_already_landed(self) -> None:
        take = self.take()
        self.run_land("ten-pins", take)
        landed = self.snapshot()
        code, out, err = self.run_land("ten-pins", take)
        self.assertEqual(code, 0)
        self.assertIn("already landed", out)
        self.assertNotIn("commit message", out)
        self.assertNotIn("error", err)
        self.assertEqual(self.snapshot(), landed)
        self.assertEqual(self.codegen_runs, 2)  # finishes a run that died before codegen

    def test_a_song_with_no_status_is_written_as_generated(self) -> None:
        # Left unset, codegen would call a song with audio `final`.
        self.run_land("second-sun", self.take())
        self.assertIn(
            "audioFile: Second_Sun.mp3\nstatus: generated\n---\n", self.read("songs/Second_Sun.md")
        )

    def test_later_statuses_are_left_alone(self) -> None:
        for status in ("generated", "in-edit", "approved", "final"):
            with self.subTest(status=status):
                self.write("songs/Ten_Pins.md", song_md("ten-pins", "Ten Pins", status=status))
                (self.repo / "songs/Ten_Pins.mp3").unlink(missing_ok=True)
                self.run_land("ten-pins", self.take())
                self.assertIn(f"\nstatus: {status}\n", self.read("songs/Ten_Pins.md"))

    def test_overwrite_needs_replace(self) -> None:
        self.run_land("ten-pins", self.take())
        other = self.take(take_bytes(fill=1), "second.mp3")
        landed = self.snapshot()
        code, _, err = self.run_land("ten-pins", other)
        self.assertEqual(code, 2)
        self.assertIn("--replace", err)
        self.assertEqual(self.snapshot(), landed)

        code, out, _ = self.run_land("ten-pins", other, "--replace")
        self.assertEqual(code, 0)
        self.assertIn("replace songs/Ten_Pins.mp3", out)
        self.assertEqual((self.repo / "songs/Ten_Pins.mp3").read_bytes(), take_bytes(fill=1))

    def test_replace_keeps_the_named_file_and_a_signed_off_status(self) -> None:
        self.write(
            "songs/Ten_Pins.md",
            song_md("ten-pins", "Ten Pins", audio='"Ten+Pins.mp3"', status=None),
        )
        self.write("songs/Ten+Pins.mp3", take_bytes(fill=2))
        before = self.read("songs/Ten_Pins.md")
        code, _, err = self.run_land("ten-pins", self.take(), "--replace")
        self.assertEqual(code, 0)
        self.assertIn("signed-off take; status stays final", err)
        self.assertEqual(self.read("songs/Ten_Pins.md"), before)
        self.assertEqual((self.repo / "songs/Ten+Pins.mp3").read_bytes(), take_bytes())
        self.assertFalse((self.repo / "songs/Ten_Pins.mp3").exists())

    def test_two_files_cannot_share_a_served_name(self) -> None:
        self.write("songs/Ten+Pins.mp3", take_bytes(fill=2))
        code, _, err = self.run_land("ten-pins", self.take(), "--replace")
        self.assertEqual(code, 2)
        self.assertIn("audio/Ten_Pins.mp3", err)

    def test_another_songs_audio_is_not_overwritten(self) -> None:
        self.write(
            "songs/Second_Sun.md", song_md("second-sun", "Second Sun", audio="Ten_Pins.mp3")
        )
        code, _, err = self.run_land("ten-pins", self.take(), "--replace")
        self.assertEqual(code, 2)
        self.assertIn("already the audio of songs/Second_Sun.md", err)

    def test_a_take_left_in_songs_is_reported(self) -> None:
        stray = self.write("songs/download (3).mp3", take_bytes())
        code, _, err = self.run_land("ten-pins", stray)
        self.assertEqual(code, 0)
        self.assertIn("unlisted track", err)

    def test_no_codegen(self) -> None:
        code, out, _ = self.run_land("ten-pins", self.take(), "--no-codegen")
        self.assertEqual((code, self.codegen_runs), (0, 0))
        self.assertIn("run npm run codegen before committing", out)

    def test_codegen_failure_exits_1_with_the_take_in_place(self) -> None:
        self.codegen_exit = 1
        code, out, err = self.run_land("ten-pins", self.take())
        self.assertEqual(code, 1)
        self.assertIn("npm run codegen failed", err)
        self.assertNotIn("open /listen/", out)
        self.assertTrue((self.repo / "songs/Ten_Pins.mp3").is_file())


class FrontmatterTests(unittest.TestCase):
    def edit(self, text: str, key: str, value: str) -> str:
        head, rest = land.split_frontmatter(text, "x.md")
        return "".join(land.set_field(head, key, value, after=("instrumental",))) + rest

    def test_untouched_text_round_trips(self) -> None:
        for path in (REPO / "songs").glob("*.md"):
            with self.subTest(song=path.name):
                text = path.read_bytes().decode("utf-8")
                head, rest = land.split_frontmatter(text, path.name)
                self.assertEqual("".join(head) + rest, text)

    def test_inline_comment_moves_above_the_line(self) -> None:
        text = '---\nid: x\naudioFile: null   # or "A+B.mp3"\n---\nbody\n'
        self.assertEqual(
            self.edit(text, "audioFile", "X.mp3"),
            '---\nid: x\n# or "A+B.mp3"\naudioFile: X.mp3\n---\nbody\n',
        )

    def test_missing_key_goes_after_its_anchor_and_keeps_crlf(self) -> None:
        text = "---\r\ninstrumental: false\r\nslot: a\r\n---\r\nbody\r\n"
        self.assertEqual(
            self.edit(text, "audioFile", "X.mp3"),
            "---\r\ninstrumental: false\r\naudioFile: X.mp3\r\nslot: a\r\n---\r\nbody\r\n",
        )

    def test_hash_inside_quotes_is_not_a_comment(self) -> None:
        self.assertEqual(land.split_comment(' "a #1.mp3" # note'), ('"a #1.mp3"', "# note"))
        self.assertEqual(land.split_comment("a#1.mp3"), ("a#1.mp3", ""))

    def test_no_frontmatter(self) -> None:
        with self.assertRaises(land.UsageError):
            land.split_frontmatter("STYLE:\n", "x.md")


class LedgerTests(TempRepo):
    def change(self, rel: str, title: str):
        return land.ledger_change(LEDGER, rel, title, TODAY)

    def changed_lines(self, text: str) -> list[str]:
        return [new for old, new in zip(LEDGER.splitlines(), text.splitlines()) if old != new]

    def test_queued_row_by_path(self) -> None:
        change = self.change("songs/Ten_Pins.md", "Ten Pins")
        self.assertEqual(
            self.changed_lines(change.text),
            [
                "| 2026-12-01 | songs | Ten Pins | `songs/Ten_Pins.md` (draft: `ideas/songs/ten.md`)"
                " | generated | `songs/Second_Sun.md` (lane) | a \\| b; packet 2026-12-02."
                " **Generated (2026-12-29).** |"
            ],
        )

    def test_queued_row_by_catalog_link(self) -> None:
        change = self.change("songs/Girls_Night.md", "Something Else")
        [line] = self.changed_lines(change.text)
        self.assertIn("Girl’s Night", line)
        self.assertIn("| generated |", line)

    def test_queued_row_by_title(self) -> None:
        change = self.change("songs/Renamed.md", "Girl's Night")
        self.assertIsNotNone(change.text)

    def test_a_mention_on_another_row_or_stream_is_not_a_match(self) -> None:
        # Second Sun is only a lane link on Ten Pins' row, and the video stream's own item.
        change = self.change("songs/Second_Sun.md", "Second Sun")
        self.assertIsNone(change.text)
        self.assertTrue(change.warning)
        self.assertIn("no row matches", change.note)

    def test_only_a_queued_row_moves(self) -> None:
        draft = self.change("songs/Draft_One.md", "Draft One")
        self.assertEqual((draft.text, draft.warning), (None, True))
        done = land.ledger_change(
            LEDGER.replace("| queued |", "| generated |"), "songs/Ten_Pins.md", "Ten Pins", TODAY
        )
        self.assertEqual((done.text, done.warning), (None, False))

    def test_no_row_leaves_the_file_alone_and_warns(self) -> None:
        code, _, err = self.run_land("second-sun", self.take())
        self.assertEqual(code, 0)
        self.assertIn("no row matches songs/Second_Sun.md", err)
        self.assertEqual(self.read("notes/weekly-pipeline.md"), LEDGER)


class ServedNameTests(unittest.TestCase):
    def test_matches_audio_names_ts(self) -> None:
        # The cases of `describe('servedAudioName')` in scripts/content-index/records.test.ts.
        for source, served in (
            ("Everything's+Made+for+Love_.mp3", "Everything_s_Made_for_Love.mp3"),
            ("I’m+the+Rainbow+Fog.mp3", "I_m_the_Rainbow_Fog.mp3"),
            ("The+Monster+Mash+(Finale).mp3", "The_Monster_Mash_Finale.mp3"),
            ("glam-sham-poo.mp3", "glam-sham-poo.mp3"),
            ("Daisy+Bell.mp3", "Daisy_Bell.mp3"),
        ):
            self.assertEqual(land.served_audio_name(source), served)


if __name__ == "__main__":
    unittest.main()
