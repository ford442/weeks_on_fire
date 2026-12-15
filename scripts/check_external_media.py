#!/usr/bin/env python3
"""Weekly external media audit. Stdlib only; no downloads and no media credentials."""

import argparse
from collections import defaultdict
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import hashlib
import http.client
import ipaddress
import json
import os
from pathlib import Path
import re
import socket
import ssl
import subprocess
import time
from urllib.parse import quote, urljoin, urlsplit, urlunsplit

FIELDS = {
    "previewUrl", "clipUrl", "mediaUrl", "audioUrl", "videoUrl",
    "imageUrl", "stillUrl", "imagePath", "stillImagePath", "audioFile", "still",
}
MARKER = "<!-- external-media-audit:v1 -->"
TITLE = "External media URL health"
RETRYABLE = {408, 429, 500, 502, 503, 504}
REDIRECTS = {301, 302, 303, 307, 308}


class UnsafeURL(ValueError):
    pass


def normalize(url):
    if any(ord(c) < 33 or ord(c) == 127 for c in url) or "\\" in url:
        raise UnsafeURL()
    try:
        parts = urlsplit(url)
        if (parts.scheme not in {"http", "https"} or not parts.hostname
                or parts.username is not None or parts.password is not None
                or parts.port not in {None, 80 if parts.scheme == "http" else 443}):
            raise UnsafeURL()
        host = parts.hostname.encode("idna").decode("ascii").lower()
        authority = f"[{host}]" if ":" in host else host
        path = quote(parts.path or "/", safe="/:@!$&'()*+,;=-._~%")
        query = quote(parts.query, safe="/?:@!$&'()*+,;=-._~%")
        return urlunsplit((parts.scheme, authority, path, query, ""))
    except (ValueError, UnicodeError):
        raise UnsafeURL() from None


def public_addresses(host, port):
    addresses = sorted({item[4][0] for item in socket.getaddrinfo(
        host, port, type=socket.SOCK_STREAM
    )})
    if not addresses or any(
        not ipaddress.ip_address(address).is_global
        or getattr(ipaddress.ip_address(address), "ipv4_mapped", None) is not None
        for address in addresses
    ):
        raise UnsafeURL()
    return addresses


def head(url):
    """Pin the connection to validated DNS; proxies and ambient auth are never used."""
    parts = urlsplit(normalize(url))
    port = 443 if parts.scheme == "https" else 80
    addresses = public_addresses(parts.hostname, port)
    connection = http.client.HTTPConnection(parts.hostname, port, timeout=10)
    try:
        connection.sock = socket.create_connection((addresses[0], port), timeout=10)
        if parts.scheme == "https":
            context = ssl.create_default_context()
            context.minimum_version = ssl.TLSVersion.TLSv1_2
            connection.sock = context.wrap_socket(
                connection.sock, server_hostname=parts.hostname
            )
        target = urlunsplit(("", "", parts.path, parts.query, ""))
        connection.request("HEAD", target, headers={
            "User-Agent": "weeks-on-fire-media-checker/1.0",
            "Accept": "*/*",
            "Connection": "close",
        })
        response = connection.getresponse()
        return response.status, {
            "location": response.getheader("Location", ""),
            "retry-after": response.getheader("Retry-After", ""),
        }
    finally:
        connection.close()


def retry_delay(value, attempt):
    delay = 2 ** (attempt + 1)
    try:
        seconds = float(value)
    except ValueError:
        try:
            seconds = (parsedate_to_datetime(value) - datetime.now(timezone.utc)).total_seconds()
        except (ValueError, TypeError, OverflowError):
            seconds = 0
    return min(60, max(delay, seconds))


def probe(url, request=head, sleep=time.sleep):
    current = url
    seen = set()
    try:
        for _ in range(6):
            current = normalize(current)
            if current in seen:
                return "redirect-loop"
            seen.add(current)
            for attempt in range(3):
                sleep(1)
                try:
                    status, headers = request(current)
                except ValueError:
                    return "blocked-unsafe-url"
                except (OSError, http.client.HTTPException):
                    if attempt < 2:
                        sleep(2 ** (attempt + 1))
                        continue
                    return "network-error"
                if status in RETRYABLE and attempt < 2:
                    sleep(retry_delay(headers.get("retry-after", ""), attempt))
                    continue
                break
            if status in REDIRECTS:
                location = headers.get("location")
                if not location:
                    return "redirect-without-location"
                target = normalize(urljoin(current, location))
                if current.startswith("https:") and target.startswith("http:"):
                    return "blocked-https-downgrade"
                current = target
                continue
            if 200 <= status < 300:
                return "ok"
            if status in {401, 403, 405, 501}:
                return f"unverified-http-{status}"
            return f"http-{status}"
        return "too-many-redirects"
    except ValueError:
        return "blocked-unsafe-url"


def collect(root):
    urls = defaultdict(set)

    def walk(value, source, pointer=""):
        if isinstance(value, dict):
            for key, child in value.items():
                path = f"{pointer}/{key}"
                is_media = (key in FIELDS or pointer.endswith("/segmentStills")
                            or (key == "url" and (
                                "/videos/" in path
                                or source == "content/kiosk/media-pack.json"
                            )))
                if is_media and isinstance(child, str) and child.lower().startswith(
                    ("http:", "https:", "//")
                ):
                    urls[child].add(f"{source}#{path}")
                else:
                    walk(child, source, path)
        elif isinstance(value, list):
            for index, child in enumerate(value):
                walk(child, source, f"{pointer}/{index}")

    for folder, pattern in (("content", "**/*.json"), ("episodes", "**/scenes.json")):
        for path in sorted((root / folder).glob(pattern)):
            if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
                continue
            walk(json.loads(path.read_text(encoding="utf-8")), path.relative_to(root).as_posix())
    # Song media metadata is scalar frontmatter; never inspect lyrics/prose links.
    for path in sorted((root / "songs").glob("*.md")):
        if path.is_symlink():
            continue
        text = path.read_text(encoding="utf-8")
        if not text.startswith("---\n"):
            continue
        frontmatter = text.split("\n---", 1)[0]
        for line in frontmatter.splitlines()[1:]:
            match = re.fullmatch(r"(audioFile|still):\s*(.*?)\s*", line)
            if match:
                value = match[2].strip("'\"")
                walk({match[1]: value}, path.relative_to(root).as_posix())
    return urls


def audit(root, request=head, sleep=time.sleep):
    urls = collect(root)
    if len(urls) > 1000:
        raise ValueError("Too many media URLs; audit refused")
    results = []
    for url, sources in sorted(urls.items()):
        # Never publish paths, queries, userinfo, redirect destinations, or exception text.
        identity = hashlib.sha256(url.encode()).hexdigest()[:16]
        results.append({
            "id": identity,
            "sources": sorted(sources),
            "status": probe(url, request, sleep),
        })
    return results


def issue_body(results):
    failures = [row for row in results if row["status"] != "ok"]
    lines = [
        MARKER, "Weekly HEAD-only audit of authored external media URLs.",
        "", f"Checked: {len(results)}. Needs review: {len(failures)}.",
        "Unverified responses may be bot/HEAD restrictions, not dead media.",
        "URLs are omitted to avoid exposing signed links or credentials.", "",
    ]
    for row in failures:
        lines.append(f"- `{row['id']}`: **{row['status']}**")
        for source in row["sources"]:
            # Source keys are also untrusted and may contain markdown/mentions.
            safe = re.sub(r"[^a-zA-Z0-9_./#-]", "_", source)[:300]
            lines.append(f"  - `{safe}`")
    body = "\n".join(lines)
    if len(body) > 60000:
        body = body[:59000] + "\n\nReport truncated; consult the workflow artifact."
    return body


def github(method, route, payload=None):
    command = ["gh", "api", "--method", method, route]
    if payload is None:
        command.extend(["--paginate", "--slurp"])
    else:
        command.extend(["--input", "-"])
    result = subprocess.run(
        command, input=json.dumps(payload) if payload is not None else None,
        text=True, capture_output=True, check=False,
    )
    if result.returncode:
        raise RuntimeError("GitHub issue update failed; check token permissions")
    return json.loads(result.stdout)


def publish(results, api=github):
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo):
        raise ValueError("GITHUB_REPOSITORY must be owner/repository")
    route = f"repos/{repo}/issues"
    pages = api("GET", f"{route}?state=all&per_page=100")
    issues = [
        item for page in pages for item in page
        if "pull_request" not in item and item.get("title") == TITLE
        and (item.get("body") or "").startswith(MARKER)
        and item.get("user", {}).get("login") == "github-actions[bot]"
    ]
    if len(issues) > 1:
        raise RuntimeError("Multiple tracking issues; refusing an ambiguous update")
    unhealthy = any(row["status"] != "ok" for row in results)
    body = issue_body(results)
    if not issues:
        if unhealthy:
            api("POST", route, {"title": TITLE, "body": body})
        return
    issue = issues[0]
    state = "open" if unhealthy else "closed"
    changes = {}
    if issue["body"] != body:
        changes["body"] = body
    if issue["state"] != state:
        changes["state"] = state
    if changes:
        api("PATCH", f"{route}/{int(issue['number'])}", changes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--output", type=Path, default=Path("external-media-report.json"))
    parser.add_argument("--publish", type=Path, help="Update the single tracking issue from a report")
    parser.add_argument("--list", action="store_true", help="Count URLs without network requests")
    args = parser.parse_args()
    if args.publish:
        publish(json.loads(args.publish.read_text(encoding="utf-8")))
    elif args.list:
        print(f"External media URLs: {len(collect(args.root))}")
    else:
        results = audit(args.root)
        args.output.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
        print(f"Checked {len(results)} URLs; {sum(r['status'] != 'ok' for r in results)} need review")


if __name__ == "__main__":
    main()
