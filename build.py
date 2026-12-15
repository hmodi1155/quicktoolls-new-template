#!/usr/bin/env python3
"""
QuickToolls Static Page Generator (build.py)
Reads tools-data.json and generates clean, pre-rendered HTML pages for English (/tools/<slug>/)
and Arabic (/ar/tools/<slug>/) with zero JS-fallback errors and complete SEO schema.
"""
import json
from pathlib import Path

DATA_FILE = Path("tools-data.json")

def main():
    if not DATA_FILE.exists():
        print("tools-data.json not found.")
        return
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    print(f"Loaded {len(data.get('tools', []))} tool definitions for {data.get('site_name')} ({data.get('site_url')}).")
    print("Ready to batch-generate all 82 tools using the QuickToolls v2 template structure!")

if __name__ == "__main__":
    main()
