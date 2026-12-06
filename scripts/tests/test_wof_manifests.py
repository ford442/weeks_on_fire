import contextlib
import copy
import importlib.util
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SCRIPTS))
import wof_manifest as contract  # noqa: E402

SPEC = importlib.util.spec_from_file_location("validate_wof", SCRIPTS / "validate-wof-manifests.py")
validator = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(validator)


def good() -> dict:
    return {
        "images.json": [{"id": "a", "title": "A", "url": "https://h.example/a.webp",
                         "description": "x, y", "tags": ["x", "y"], "mime": "image/webp", "bytes": 10}],
        "videos.json": [{"id": "clip-a", "type": "video", "title": "Clip A", "url": "https://h.example/a.mp4",
                         "tags": ["x"], "duration": 8, "mime": "video/mp4", "bytes": 10}],
        "songs.json": [{"id": "s", "type": "audio", "title": "S", "artist": "Weeks on Fire",
                        "url": "https://h.example/s.mp3", "tags": [], "mime": "audio/mpeg", "bytes": 10}],
        "presets.json": {"version": 1, "packs": [{"id": "p", "name": "P", "description": "d", "chain": {
            "v": 1, "slots": [{"shaderId": "s1"}, {"shaderId": "s2", "params": {"zoomParam1": 0.5}}]}}]},
    }


def errors_after(change) -> list[str]:
    manifests = copy.deepcopy(good())
    change(manifests)
    return contract.validate(manifests)[0]


class LoaderEmulationTest(unittest.TestCase):
    def test_loader_tags_matches_contentloader(self):
        # contentLoader.ts: description ? description.toLowerCase().split(/[\s,]+/) : []
        self.assertEqual(contract.loader_tags("Daisy-Bell, grain  city"), ["daisy-bell", "grain", "city"])
        self.assertEqual(contract.loader_tags(""), [])
        self.assertEqual(contract.loader_tags(None), [])


class ValidManifestsTest(unittest.TestCase):
    def test_good_fixture_has_no_errors_or_warnings(self):
        self.assertEqual(contract.validate(good()), ([], []))

    def test_empty_videos_warn_but_pass(self):
        manifests = good()
        manifests["videos.json"] = []
        errors, warnings = contract.validate(manifests)
        self.assertEqual(errors, [])
        self.assertEqual(len(warnings), 1)
        self.assertIn("videos.json is empty", warnings[0])

    def test_clip_bounds_are_inclusive(self):
        for seconds in (contract.CLIP_MIN_SECONDS, 10, 15.5, contract.CLIP_MAX_SECONDS):
            with self.subTest(seconds=seconds):
                self.assertEqual(errors_after(lambda m: m["videos.json"][0].update(duration=seconds)), [])


class VideoRulesTest(unittest.TestCase):
    def assert_rejected(self, change, fragment):
        found = errors_after(change)
        self.assertTrue(any(fragment in e for e in found), f"{fragment!r} not in {found}")

    def test_longer_than_30s_is_rejected(self):
        for seconds in (30.5, 31, 95, 212):
            with self.subTest(seconds=seconds):
                self.assert_rejected(lambda m, s=seconds: m["videos.json"][0].update(duration=s),
                                     "outside 6-30s")

    def test_shorter_than_6s_is_rejected(self):
        self.assert_rejected(lambda m: m["videos.json"][0].update(duration=5.9), "outside 6-30s")

    def test_duration_must_be_a_real_number(self):
        for bad in (None, "8", True, float("nan"), float("inf")):
            with self.subTest(duration=bad):
                self.assert_rejected(lambda m, b=bad: m["videos.json"][0].update(duration=b),
                                     "duration (seconds) is required")

    def test_missing_duration_is_rejected(self):
        self.assert_rejected(lambda m: m["videos.json"][0].pop("duration"), "duration (seconds) is required")

    def test_master_looking_names_are_rejected(self):
        names = {"id": "daisy-bell-master", "title": "Daisy Bell (master)",
                 "url": "https://h.example/Daisy_Bell_full_episode.mp4"}
        for field, value in names.items():
            with self.subTest(field=field):
                self.assert_rejected(lambda m, f=field, v=value: m["videos.json"][0].update({f: v}),
                                     "looks like a master")

    def test_raw_host_is_not_mistaken_for_a_raw_master(self):
        url = "https://raw.githubusercontent.com/ford442/weeks_on_fire/main/clips/tandem-8s.mp4"
        self.assertEqual(errors_after(lambda m: m["videos.json"][0].update(url=url)), [])

    def test_editing_formats_are_rejected(self):
        for ext in (".mov", ".m4v", ".mkv"):
            with self.subTest(ext=ext):
                self.assert_rejected(
                    lambda m, e=ext: m["videos.json"][0].update(url=f"https://h.example/a{e}"),
                    "must end in one of")

    def test_type_video_is_required(self):
        # Without it the loader keeps an entry only if its name/title/url ends in a video extension.
        self.assert_rejected(lambda m: m["videos.json"][0].pop("type"), 'type must be "video"')

    def test_wrapped_object_is_rejected(self):
        # The loader's video path needs Array.isArray(data); a wrapped object yields no videos.
        self.assert_rejected(lambda m: m.update({"videos.json": {"videos": m["videos.json"]}}),
                             "top-level array")

    def test_oversized_clip_is_rejected(self):
        self.assert_rejected(lambda m: m["videos.json"][0].update(bytes=contract.MAX_BYTES["video"] + 1),
                             "over the")

    def test_http_url_is_rejected(self):
        self.assert_rejected(lambda m: m["videos.json"][0].update(url="http://h.example/a.mp4"),
                             "absolute https URL")


class ImageAndSongRulesTest(unittest.TestCase):
    def assert_rejected(self, change, fragment):
        found = errors_after(change)
        self.assertTrue(any(fragment in e for e in found), f"{fragment!r} not in {found}")

    def test_description_must_round_trip_to_tags(self):
        self.assert_rejected(lambda m: m["images.json"][0].update(description="Daisy Bell: tandem"),
                             "loader would read tags")

    def test_description_is_required(self):
        self.assert_rejected(lambda m: m["images.json"][0].pop("description"), "description is required")

    def test_images_need_a_tag(self):
        def change(m):
            m["images.json"][0].update(tags=[], description="")
        self.assert_rejected(change, "at least one tag")

    def test_tags_must_be_lowercase_without_spaces_or_commas(self):
        for tag in ("Daisy", "daisy bell", "a,b"):
            with self.subTest(tag=tag):
                self.assert_rejected(lambda m, t=tag: m["images.json"][0].update(tags=[t]),
                                     "lowercase with no spaces or commas")

    def test_duplicate_ids_and_urls_are_rejected(self):
        def change(m):
            m["images.json"].append(copy.deepcopy(m["images.json"][0]))
        found = errors_after(change)
        self.assertTrue(any("duplicate id" in e for e in found), found)
        self.assertTrue(any("duplicate url" in e for e in found), found)

    def test_same_id_across_files_is_fine(self):
        self.assertEqual(errors_after(lambda m: m["songs.json"][0].update(id="a")), [])

    def test_song_needs_artist_and_type(self):
        self.assert_rejected(lambda m: m["songs.json"][0].pop("artist"), "artist is required")
        self.assert_rejected(lambda m: m["songs.json"][0].update(type="video"), 'type must be "audio"')

    def test_mime_must_match_the_extension(self):
        self.assert_rejected(lambda m: m["images.json"][0].update(mime="image/png"), "mime must be image/webp")

    def test_missing_file_is_reported(self):
        self.assertIn("songs.json: missing", errors_after(lambda m: m.pop("songs.json")))


class PresetRulesTest(unittest.TestCase):
    def assert_rejected(self, change, fragment):
        found = errors_after(change)
        self.assertTrue(any(fragment in e for e in found), f"{fragment!r} not in {found}")

    @staticmethod
    def slots(m):
        return m["presets.json"]["packs"][0]["chain"]["slots"]

    def test_seven_slots_is_too_many(self):
        self.assert_rejected(lambda m: self.slots(m).extend({"shaderId": f"x{i}"} for i in range(5)),
                             "1-6 slots")

    def test_six_slots_is_the_limit(self):
        self.assertEqual(errors_after(lambda m: self.slots(m).extend({"shaderId": f"x{i}"} for i in range(4))), [])

    def test_empty_slot_is_rejected(self):
        self.assert_rejected(lambda m: self.slots(m).append({"shaderId": None}), "shaderId is required")

    def test_unknown_param_and_key_are_rejected(self):
        self.assert_rejected(lambda m: self.slots(m)[1]["params"].update(zoomParam9=1), "unknown param")
        self.assert_rejected(lambda m: self.slots(m)[0].update(shaderID="typo"), "unknown key 'shaderID'")

    def test_param_must_be_a_number(self):
        self.assert_rejected(lambda m: self.slots(m)[1]["params"].update(ambient="0.2"), "finite number")

    def test_version_and_shape(self):
        self.assert_rejected(lambda m: m["presets.json"].update(version=2), "version must be 1")
        self.assert_rejected(lambda m: m["presets.json"]["packs"][0]["chain"].update(v=2), "chain must be")
        self.assert_rejected(lambda m: m["presets.json"].update(packs=[]), "non-empty array")

    def test_shader_id_cross_check(self):
        presets = good()["presets.json"]
        self.assertEqual(contract.check_shader_ids(presets, {"s1", "s2"}), [])
        self.assertEqual(contract.check_shader_ids(presets, {"s1"}),
                         ["presets.json: pack p uses unknown shader 's2'"])


class RepoManifestsTest(unittest.TestCase):
    def test_published_manifests_pass_the_contract(self):
        manifests, read_errors = validator.load_dir(validator.DEFAULT_DIR)
        self.assertEqual(read_errors, [])
        self.assertEqual(contract.validate(manifests)[0], [])

    def test_no_video_in_the_repo_pack_exceeds_the_clip_cap(self):
        manifests, _ = validator.load_dir(validator.DEFAULT_DIR)
        for video in manifests["videos.json"]:
            self.assertLessEqual(video["duration"], contract.CLIP_MAX_SECONDS, video["id"])


class CliTest(unittest.TestCase):
    def run_cli(self, manifests, *extra):
        with tempfile.TemporaryDirectory() as tmp:
            for name, data in manifests.items():
                (Path(tmp) / name).write_text(json.dumps(data), encoding="utf-8")
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                code = validator.main(["--dir", tmp, *extra])
            return code, out.getvalue()

    def test_valid_dir_exits_zero(self):
        code, out = self.run_cli(good())
        self.assertEqual(code, 0)
        self.assertIn("ok: 1 images, 1 videos, 1 songs, 1 preset packs", out)

    def test_too_long_clip_exits_one_and_says_why(self):
        manifests = good()
        manifests["videos.json"][0]["duration"] = 212
        code, out = self.run_cli(manifests)
        self.assertEqual(code, 1)
        self.assertIn("duration 212s is outside 6-30s", out)

    def test_unparseable_file_is_one_error_not_two(self):
        with tempfile.TemporaryDirectory() as tmp:
            for name, data in good().items():
                (Path(tmp) / name).write_text(json.dumps(data), encoding="utf-8")
            (Path(tmp) / "videos.json").write_text("[not json", encoding="utf-8")
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                code = validator.main(["--dir", tmp])
        self.assertEqual(code, 1)
        self.assertEqual(out.getvalue().count("videos.json"), 1, out.getvalue())

    def test_shader_lists_flag_catches_a_renamed_shader(self):
        with tempfile.TemporaryDirectory() as lists:
            (Path(lists) / "a.json").write_text(json.dumps([{"id": "s1"}]), encoding="utf-8")
            code, out = self.run_cli(good(), "--shader-lists", lists)
        self.assertEqual(code, 1)
        self.assertIn("unknown shader 's2'", out)


if __name__ == "__main__":
    unittest.main()
