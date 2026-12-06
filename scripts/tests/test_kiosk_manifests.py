import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent
SPEC = importlib.util.spec_from_file_location("kiosk", SCRIPTS / "emit-kiosk-manifests.py")
kiosk = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(kiosk)

PRESETS = {"version": 1, "packs": [{"id": "p", "name": "P", "description": "d",
                                    "chain": {"v": 1, "slots": [{"shaderId": "s1"}]}}]}


class KioskManifestTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "songs").mkdir()
        (self.root / "songs" / "A+B.mp3").write_bytes(b"x" * 10)
        (self.root / "images").mkdir()
        (self.root / "images" / "pic.webp").write_bytes(b"x" * 10)

    def tearDown(self):
        self.tmp.cleanup()

    def build(self, pack):
        return kiosk.build(pack, PRESETS, self.root)

    def test_audio_gets_raw_url_and_videoitem_fields(self):
        out = self.build({"pack": "p", "audio": [{"id": "a", "path": "songs/A+B.mp3", "title": "A"}]})
        self.assertEqual(out["songs.json"], [{
            "id": "a", "type": "audio", "title": "A", "artist": "Weeks on Fire",
            "url": kiosk.RAW_BASE + "songs/A%2BB.mp3", "tags": [], "mime": "audio/mpeg", "bytes": 10}])
        self.assertEqual(out["videos.json"], [])

    def test_image_description_carries_the_tags(self):
        # contentLoader.ts derives an image's tags from `description`, not from `tags`.
        out = self.build({"pack": "p", "images": [
            {"id": "i", "path": "images/pic.webp", "title": "I", "tags": ["daisy-bell", "grain"]}]})
        item = out["images.json"][0]
        self.assertEqual(item["description"], "daisy-bell, grain")
        self.assertEqual(item["tags"], ["daisy-bell", "grain"])

    def test_externally_hosted_clip(self):
        out = self.build({"pack": "p", "videos": [{
            "id": "clip", "url": "https://clips.example/clip.mp4", "bytes": 5, "title": "Clip",
            "tags": ["t"], "duration": 8}]})
        self.assertEqual(out["videos.json"], [{
            "id": "clip", "type": "video", "title": "Clip", "url": "https://clips.example/clip.mp4",
            "tags": ["t"], "duration": 8, "mime": "video/mp4", "bytes": 5}])

    def test_presets_are_copied_through(self):
        self.assertEqual(self.build({"pack": "p"})["presets.json"], PRESETS)

    def test_missing_file_fails(self):
        pack = {"pack": "p", "images": [{"id": "x", "path": "nope.jpg", "title": "X", "tags": ["t"]}]}
        with self.assertRaises(SystemExit) as ctx:
            self.build(pack)
        self.assertIn("missing nope.jpg", str(ctx.exception))

    def test_entry_without_path_or_url_fails(self):
        with self.assertRaises(SystemExit) as ctx:
            self.build({"pack": "p", "audio": [{"id": "a", "title": "A"}]})
        self.assertIn("needs a path or a url", str(ctx.exception))

    def test_master_length_video_fails(self):
        pack = {"pack": "p", "videos": [{"id": "long", "url": "https://clips.example/long.mp4",
                                         "title": "Long", "tags": [], "duration": 95}]}
        with self.assertRaises(SystemExit) as ctx:
            self.build(pack)
        self.assertIn("duration 95s is outside 6-30s", str(ctx.exception))

    def test_video_without_duration_fails(self):
        pack = {"pack": "p", "videos": [{"id": "c", "url": "https://clips.example/c.mp4",
                                         "title": "C", "tags": []}]}
        with self.assertRaises(SystemExit) as ctx:
            self.build(pack)
        self.assertIn("duration (seconds) is required", str(ctx.exception))

    def test_unsupported_type_fails(self):
        (self.root / "songs" / "a.wav").write_bytes(b"x")
        with self.assertRaises(SystemExit) as ctx:
            self.build({"pack": "p", "audio": [{"id": "a", "path": "songs/a.wav", "title": "A"}]})
        self.assertIn("must end in one of", str(ctx.exception))

    def test_repo_pack_is_valid(self):
        kiosk.build(json.loads(kiosk.PACK.read_text(encoding="utf-8")),
                    json.loads(kiosk.PRESETS.read_text(encoding="utf-8")))

    def test_published_files_match_the_pack(self):
        # What `emit-kiosk-manifests.py --check` enforces: public/wof/ is never hand-edited or stale.
        built = kiosk.build(json.loads(kiosk.PACK.read_text(encoding="utf-8")),
                            json.loads(kiosk.PRESETS.read_text(encoding="utf-8")))
        for name, data in built.items():
            path = kiosk.OUT / name
            self.assertTrue(path.is_file(), f"{name} not generated")
            self.assertEqual(path.read_text(encoding="utf-8"),
                             json.dumps(data, indent=2, ensure_ascii=False) + "\n",
                             f"{name} drifted: run python3 scripts/emit-kiosk-manifests.py")


if __name__ == "__main__":
    unittest.main()
