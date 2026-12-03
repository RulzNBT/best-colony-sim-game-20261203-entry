"""Capture screenshots of the GLOWHOLLOW game in desktop Chromium, from the game's own code.

Usage: /usr/bin/python3 shoot.py <game_dir> <out_dir>
Serves game/ over a local HTTP server and records console errors, so a broken script shows up here.
"""
import functools
import http.server
import json
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

game_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


handler = functools.partial(Quiet, directory=game_dir)
httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("request", lambda r: errors.append(f"network: {r.url}")
            if not r.url.startswith(f"http://127.0.0.1:{port}") and not r.url.startswith("data:") else None)

    steps = [
        ("1-start.png", "?shot=start&seed=7", 2, False),
        ("2-play.png", "?shot=play&seed=7", 8, False),
        ("3-build.png", "?shot=play&seed=7", 8, True),
    ]
    for name, query, wait_s, build in steps:
        page.goto(f"http://127.0.0.1:{port}/index.html{query}")
        page.wait_for_timeout(wait_s * 1000)
        if build:
            # Real player input: pick Lantern Post (key 1), then click free floor tiles near the colonists.
            page.keyboard.press("1")
            for tx, ty in [(10, 6), (14, 6), (18, 6), (14, 12)]:
                page.mouse.click(tx * 32 + 16, ty * 32 + 16)
                page.wait_for_timeout(400)
            page.keyboard.press("4")
            page.mouse.click(12 * 32 + 16, 9 * 32 + 16)
            page.wait_for_timeout(1500)
        page.screenshot(path=os.path.join(out_dir, name))
        print("saved", name)
    info = page.evaluate("() => window.GLOWHOLLOW_DEBUG ? {tick: window.GLOWHOLLOW_DEBUG.tick, placed: window.GLOWHOLLOW_DEBUG.placed, colonists: window.GLOWHOLLOW_DEBUG.colonists.map(c => ({name: c.name, task: c.task}))} : null")
    print("debug", json.dumps(info))
    browser.close()

httpd.shutdown()
print("errors", len(errors))
for e in errors[:30]:
    print(" ", e)
