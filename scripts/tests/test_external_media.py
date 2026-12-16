import http.client
import json
import os
from pathlib import Path
import socket
import sys
import unittest
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import check_external_media as checker


class CollectionTests(unittest.TestCase):
    def test_authored_media_not_arbitrary_links_and_deduplication(self):
        root = Path.cwd()
        documents = {
            "content/scenes/test.json": {"videos": [{"url": "https://cdn.example/scene"}],
                                         "reference": {"url": "https://example.com/not-media"}},
            "content/cutaways/test.json": {
                "segmentStills": {"arbitrary-id": "https://cdn.example/still"},
                "segments": [{"previewUrl": "https://cdn.example/preview",
                              "stillImagePath": "https://cdn.example/still",
                              "stillUrl": "https://cdn.example/segment"}],
                "sourceUrl": "https://example.com/docs",
            },
            "content/gallery.json": [{"imagePath": "https://cdn.example/gallery"},
                                     {"imagePath": "images/local.webp"}],
            "content/cartoons/test.json": {"clipUrl": "https://cdn.example/cartoon",
                                           "stillImagePath": "https://cdn.example/cartoon-still"},
            "content/kiosk/media-pack.json": {"audio": [{"url": "https://cdn.example/kiosk"}]},
            "episodes/episode-01/scenes.json": {"scenes": [
                {"mediaUrl": "https://cdn.example/timeline"}, {"mediaUrl": "blob:session"}]},
            "songs/test.md": "---\naudioFile: 'https://cdn.example/song'\n"
                             'still: "https://cdn.example/art"\n---\n'
                             "https://example.com/lyrics-link\n",
        }

        def paths(base, pattern):
            return [root / name for name in documents
                    if name.startswith(base.relative_to(root).as_posix() + "/")
                    and (name.endswith(".md") if pattern == "*.md" else name.endswith(".json"))]

        def read(path, **_):
            value = documents[path.relative_to(root).as_posix()]
            return value if isinstance(value, str) else json.dumps(value)

        with patch.object(Path, "glob", paths), patch.object(Path, "read_text", read):
            urls = checker.collect(root)
        self.assertEqual(len(urls), 11)
        self.assertEqual(len(urls["https://cdn.example/still"]), 2)
        self.assertFalse(any("example.com" in url for url in urls))
        self.assertFalse(any(url.startswith(("blob:", "images/")) for url in urls))


class ProbeTests(unittest.TestCase):
    def test_retries_429_with_capped_backoff_and_head_only_restriction(self):
        request = Mock(side_effect=[
            (429, {"retry-after": "120"}), (503, {}), (405, {}),
        ])
        sleep = Mock()
        self.assertEqual(checker.probe("https://cdn.example/a", request, sleep),
                         "unverified-http-405")
        self.assertEqual(request.call_count, 3)
        self.assertIn(unittest.mock.call(60), sleep.call_args_list)
        self.assertIn(unittest.mock.call(4), sleep.call_args_list)

    def test_network_failure_is_not_green_and_does_not_leak_error(self):
        request = Mock(side_effect=OSError("secret query token"))
        self.assertEqual(checker.probe("https://cdn.example/a", request, Mock()), "network-error")
        self.assertEqual(request.call_count, 3)

    def test_relative_redirect_and_loop(self):
        request = Mock(side_effect=[(302, {"location": "/b"}), (200, {})])
        self.assertEqual(checker.probe("https://cdn.example/a", request, Mock()), "ok")
        request.assert_called_with("https://cdn.example/b")
        request = Mock(return_value=(302, {"location": "/a"}))
        self.assertEqual(checker.probe("https://cdn.example/a", request, Mock()), "redirect-loop")

    def test_redirect_credentials_and_downgrade_are_not_requested(self):
        for location, expected in [
            ("https://" + "user:password" + "@cdn.example/b", "blocked-unsafe-url"),
            ("http://cdn.example/b", "blocked-https-downgrade"),
            ("file:///etc/passwd", "blocked-unsafe-url"),
            ("https://[malformed", "blocked-unsafe-url"),
        ]:
            with self.subTest(location=location):
                request = Mock(return_value=(302, {"location": location}))
                self.assertEqual(checker.probe("https://cdn.example/a", request, Mock()), expected)
                self.assertEqual(request.call_count, 1)

    def test_private_redirect_is_revalidated_by_transport(self):
        calls = []

        def request(url):
            calls.append(url)
            if len(calls) == 1:
                return 302, {"location": "http://127.0.0.1/metadata"}
            return checker.head(url)

        answer = [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 80))]
        with patch.object(socket, "getaddrinfo", return_value=answer), \
                patch.object(socket, "create_connection") as connect:
            self.assertEqual(checker.probe("http://cdn.example/a", request, Mock()),
                             "blocked-unsafe-url")
            connect.assert_not_called()

    def test_404_is_a_finding_without_retry(self):
        request = Mock(return_value=(404, {}))
        self.assertEqual(checker.probe("https://cdn.example/a", request, Mock()), "http-404")
        self.assertEqual(request.call_count, 1)

    def test_redirect_limit(self):
        request = Mock(side_effect=[(302, {"location": f"/{n}"}) for n in range(6)])
        self.assertEqual(checker.probe("https://cdn.example/start", request, Mock()),
                         "too-many-redirects")


class SafetyTests(unittest.TestCase):
    def test_unicode_media_paths_are_encoded_without_changing_signed_queries(self):
        self.assertEqual(checker.normalize("https://cdn.example/café?sig=a%2Fb#fragment"),
                         "https://cdn.example/caf%C3%A9?sig=a%2Fb")

    def test_unsafe_url_forms(self):
        for url in ["https://" + "user:password" + "@example.com/a", "https://example.com:444/a",
                    "https://example.com/\nheader", "//example.com/a",
                    "https://example.com\\@localhost/a", "ftp://example.com/a"]:
            with self.subTest(url=url), self.assertRaises(checker.UnsafeURL):
                checker.normalize(url)

    def test_dns_rejects_private_reserved_and_mixed_answers(self):
        for addresses in [["127.0.0.1"], ["10.0.0.1"], ["169.254.169.254"], ["::1"],
                          ["::ffff:8.8.8.8"], ["8.8.8.8", "192.168.1.1"]]:
            answers = [(socket.AF_INET, socket.SOCK_STREAM, 6, "", (ip, 443))
                       for ip in addresses]
            with self.subTest(addresses=addresses), \
                    patch.object(socket, "getaddrinfo", return_value=answers), \
                    self.assertRaises(checker.UnsafeURL):
                checker.public_addresses("untrusted.example", 443)

    def test_head_pins_ip_uses_tls_hostname_and_never_reads_body(self):
        connection = Mock()
        connection.getresponse.return_value.status = 200
        connection.getresponse.return_value.getheader.return_value = ""
        context = Mock()
        with patch.object(checker, "public_addresses", return_value=["8.8.8.8"]), \
                patch.object(http.client, "HTTPConnection", return_value=connection), \
                patch.object(socket, "create_connection") as connect, \
                patch.object(checker.ssl, "create_default_context", return_value=context):
            self.assertEqual(checker.head("https://cdn.example/media?signature=secret")[0], 200)
        connect.assert_called_once_with(("8.8.8.8", 443), timeout=10)
        self.assertEqual(context.minimum_version, checker.ssl.TLSVersion.TLSv1_2)
        self.assertEqual(context.wrap_socket.call_args.kwargs["server_hostname"], "cdn.example")
        self.assertEqual(connection.request.call_args.args[:2],
                         ("HEAD", "/media?signature=secret"))
        headers = connection.request.call_args.kwargs["headers"]
        self.assertNotIn("Authorization", headers)
        connection.getresponse.return_value.read.assert_not_called()
        connection.close.assert_called_once()


class IssueTests(unittest.TestCase):
    def setUp(self):
        self.env = patch.dict(os.environ, {"GITHUB_REPOSITORY": "owner/repo"})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.results = [{"id": "hash", "sources": ["content/a.json#/videos/0/url"],
                         "status": "network-error"}]

    def issue(self, state="open", body=None, author="github-actions[bot]"):
        return {"number": 12, "title": checker.TITLE, "state": state,
                "body": checker.issue_body(self.results) if body is None else body,
                "user": {"login": author}}

    def test_create_once_then_unchanged_run_is_read_only(self):
        api = Mock(return_value=[[]])
        checker.publish(self.results, api)
        self.assertEqual(api.call_args.args[0], "POST")
        api = Mock(return_value=[[self.issue()]])
        checker.publish(self.results, api)
        self.assertEqual(api.call_count, 1)

    def test_reopen_and_close_same_tracking_issue(self):
        api = Mock(return_value=[[self.issue(state="closed")]])
        checker.publish(self.results, api)
        self.assertEqual(api.call_args.args, (
            "PATCH", "repos/owner/repo/issues/12", {"state": "open"}))
        api = Mock(return_value=[[self.issue()]])
        checker.publish([], api)
        self.assertEqual(api.call_args.args[1], "repos/owner/repo/issues/12")
        self.assertEqual(api.call_args.args[2]["state"], "closed")

    def test_clean_run_without_tracking_issue_creates_nothing(self):
        api = Mock(return_value=[[]])
        checker.publish([], api)
        self.assertEqual(api.call_count, 1)

    def test_human_issue_is_not_updated_and_duplicate_bot_issues_fail_closed(self):
        empty_issue = self.issue(author="human")
        empty_issue["body"] = None
        api = Mock(return_value=[[empty_issue, self.issue(author="human")]])
        checker.publish(self.results, api)
        self.assertEqual(api.call_args.args[0], "POST")
        api = Mock(return_value=[[self.issue()], [self.issue()]])
        with self.assertRaises(RuntimeError):
            checker.publish(self.results, api)
        self.assertEqual(api.call_count, 1)

    def test_report_sanitizes_source_mentions_and_markdown(self):
        self.results[0]["sources"] = ["content/`@everyone[secret](url).json"]
        body = checker.issue_body(self.results)
        self.assertNotIn("@everyone", body)
        self.assertNotIn("[secret]", body)


if __name__ == "__main__":
    unittest.main()
