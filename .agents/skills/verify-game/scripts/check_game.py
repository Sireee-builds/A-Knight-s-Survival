#!/usr/bin/env python3
"""Static and smoke checks for A Knight's Survival. Needs only Python 3 (and Node / Chrome if available).

  python3 .agents/skills/verify-game/scripts/check_game.py            # static checks + JS syntax
  python3 .agents/skills/verify-game/scripts/check_game.py --browser  # also load index.html in headless Chrome

Checks:
  1. Every local <script src> / <link href> in index.html points to a file that exists.
  2. Every js/*.js and css/*.css file is loaded by index.html (orphans are reported as warnings).
  3. All ?v= cache-busting versions in index.html are the same (mixed versions are a warning).
  4. Every js/*.js file parses (`node --check`).
  5. (--browser) index.html loads in headless Chrome with no uncaught errors in the console.
Exit code 1 if any error was found.
"""
from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
errors: list[str] = []
warnings: list[str] = []


def static_checks() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    refs = re.findall(r'(?:src|href)="([^"#:]+?\.(?:js|css))(\?v=([^"]+))?"', html)
    loaded = set()
    versions: dict[str, list[str]] = {}
    for path, _, ver in refs:
        loaded.add(path)
        if not (ROOT / path).is_file():
            errors.append(f"index.html loads {path}, which does not exist")
        if path.startswith(("js/", "css/")):
            if not ver:
                warnings.append(f"{path} has no ?v= version in index.html")
            else:
                versions.setdefault(ver, []).append(path)
    for folder, ext in (("js", "*.js"), ("css", "*.css")):
        for f in sorted((ROOT / folder).glob(ext)):
            rel = f"{folder}/{f.name}"
            if rel not in loaded:
                warnings.append(f"{rel} is not loaded by index.html")
    if len(versions) > 1:
        summary = ", ".join(f"{v} ({len(p)} files)" for v, p in sorted(versions.items(), key=lambda kv: -len(kv[1])))
        warnings.append(f"mixed ?v= versions in index.html: {summary}")
    print(f"index.html: {len(refs)} local js/css references, versions: {', '.join(versions) or 'none'}")


def syntax_checks() -> None:
    node = shutil.which("node")
    if not node:
        warnings.append("node not found; skipped JS syntax check")
        return
    files = sorted((ROOT / "js").glob("*.js"))
    for f in files:
        r = subprocess.run([node, "--check", str(f)], capture_output=True, text=True)
        if r.returncode:
            errors.append(f"syntax error in js/{f.name}:\n{r.stderr.strip()}")
    print(f"node --check: {len(files)} files")


def browser_check() -> None:
    chrome = next((shutil.which(c) for c in ("google-chrome", "chromium", "chromium-browser", "chrome") if shutil.which(c)), None)
    if not chrome:
        warnings.append("Chrome/Chromium not found; skipped browser smoke test")
        return
    with tempfile.TemporaryDirectory() as prof:
        cmd = [chrome, "--headless=new", "--disable-gpu", "--no-sandbox", "--mute-audio", f"--user-data-dir={prof}",
               "--allow-file-access-from-files", "--enable-logging=stderr", "--v=0",
               "--virtual-time-budget=8000", "--dump-dom", (ROOT / "index.html").as_uri()]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        except subprocess.TimeoutExpired:
            errors.append("headless Chrome timed out loading index.html")
            return
    console = [l for l in r.stderr.splitlines() if "CONSOLE" in l]
    bad = [l for l in console if re.search(r"Uncaught|Error|is not defined|is not a function|Cannot read", l)]
    for l in bad:
        errors.append("browser console: " + l.split("] ", 1)[-1][:400])
    if "<canvas" not in r.stdout:
        warnings.append("rendered DOM has no <canvas>; the page may not have loaded")
    print(f"browser: {len(console)} console lines, {len(bad)} errors")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--browser", action="store_true", help="also load the game in headless Chrome")
    args = ap.parse_args()
    static_checks()
    syntax_checks()
    if args.browser:
        browser_check()
    for w in warnings:
        print("WARN ", w)
    for e in errors:
        print("ERROR", e)
    print("OK" if not errors else f"{len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
