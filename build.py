#!/usr/bin/env python3
"""Validate QuickToolls static-site links and declared tool pages.

This project is a static HTML site. This script intentionally does not claim
to generate missing tools: it checks that every local href/src target exists
and that each tool declared in tools-data.json has its English and Arabic page.
Run: python build.py
"""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
SKIP_SCHEMES = {"http", "https", "mailto", "tel", "javascript", "data"}

class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.targets = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("href", "src", "poster"):
            value = attrs.get(key)
            if value:
                self.targets.append(value.strip())

def resolve_target(page, raw):
    parsed = urlsplit(raw)
    if parsed.scheme.lower() in SKIP_SCHEMES or raw.startswith("//"):
        return None
    path = unquote(parsed.path)
    if not path:
        return page
    target = (ROOT / path.lstrip("/")) if path.startswith("/") else (page.parent / path)
    target = target.resolve()
    if target.is_dir():
        target = target / "index.html"
    elif not target.suffix:
        directory_index = target / "index.html"
        if directory_index.exists():
            target = directory_index
    return target

def main():
    errors = []
    pages = sorted(ROOT.rglob("*.html"))
    for page in pages:
        parser = LinkParser()
        try:
            parser.feed(page.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"{page.relative_to(ROOT)}: HTML read/parse error: {exc}")
            continue
        for raw in parser.targets:
            target = resolve_target(page, raw)
            if target is not None and not target.exists():
                errors.append(f"{page.relative_to(ROOT)} -> {raw}")

    data_path = ROOT / "tools-data.json"
    if data_path.exists():
        try:
            data = json.loads(data_path.read_text(encoding="utf-8"))
            for tool in data.get("tools", []):
                slug = tool.get("slug", "")
                for lang in ("en", "ar"):
                    page = (ROOT / "tools" / slug / "index.html") if lang == "en" else (ROOT / "ar" / "tools" / slug / "index.html")
                    if not page.is_file():
                        errors.append(f"tools-data.json declares {slug} ({lang}) but page is missing: {page.relative_to(ROOT)}")
        except Exception as exc:
            errors.append(f"tools-data.json: invalid JSON: {exc}")

    if errors:
        print(f"FAILED: {len(errors)} issue(s) found across {len(pages)} HTML pages.")
        for error in errors:
            print(" - " + error)
        return 1
    print(f"PASSED: checked {len(pages)} HTML pages and all local href/src targets.")
    print("Declared tool pages are present. This validator does not generate new tools.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
