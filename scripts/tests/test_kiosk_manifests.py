import importlib.util
import tempfile
import unittest
from pathlib import Path

SPEC = importlib.util.spec_from_file_location(
    "kiosk", Path(__file__).resolve().parent.parent / "emit-kiosk-manifests.py")
kiosk = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(kiosk)


class KioskManifestTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "songs").mkdir()
        (self.root / "songs" / "A+B.mp3").write_bytes(b"x" * 10)

    def tearDown(self):
        self.tmp.cleanup()

    def test_builds_raw_urls(self):
        pack = {"pack": "p", "audio": [{"id": "a", "path": "songs/A+B.mp3", "title": "A"}]}
        out = kiosk.build(pack, self.root)
        item = out["wof_audio_manifest.json"]["items"][0]
        self.assertEqual(item["url"], kiosk.RAW_BASE + "songs/A%2BB.mp3")
        self.assertEqual(item["mime"], "audio/mpeg")
        self.assertEqual(out["wof_video_manifest.json"]["items"], [])

    def test_missing_file_fails(self):
        pack = {"pack": "p", "images": [{"id": "x", "path": "nope.jpg", "title": "X"}]}
        with self.assertRaises(SystemExit):
            kiosk.build(pack, self.root)

    def test_repo_pack_is_valid(self):
        import json
        kiosk.build(json.loads(kiosk.PACK.read_text(encoding="utf-8")))


if __name__ == "__main__":
    unittest.main()
