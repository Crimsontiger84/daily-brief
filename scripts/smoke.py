#!/usr/bin/env python3
"""데일리 브리프 배포 전 로컬 Playwright 스모크 테스트 (375px 라이트·다크).

점검 대상:
  - 오늘 브리핑(/) + 지난 호 1개(/?date=YYYY-MM-DD), 375px 라이트·다크
점검 항목:
  - 가로 스크롤 0px, 콘솔/페이지 에러 0건, 로컬 깨진 이미지 0건, 지난 호 배너 표시 확인
"""
from __future__ import annotations

import http.server
import json
import sys
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent

for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = lambda *a, **kw: QuietHandler(*a, directory=str(ROOT), **kw)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def pick_past_date() -> str:
    idx_path = ROOT / "data" / "archive" / "index.json"
    if not idx_path.is_file():
        return ""
    issues = json.loads(idx_path.read_text(encoding="utf-8")).get("issues", [])
    return issues[1]["date"] if len(issues) >= 2 else ""


def main() -> int:
    t0 = time.perf_counter()
    past_date = pick_past_date()
    targets = [("today", "/", False)]
    if past_date:
        targets.append((f"past-{past_date}", f"/?date={past_date}", True))

    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}"
    failures: list[str] = []
    checked = 0

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="msedge", headless=True)
            for theme in ("light", "dark"):
                ctx = browser.new_context(
                    viewport={"width": 375, "height": 812},
                    color_scheme=theme,
                    service_workers="block",
                )
                page = ctx.new_page()
                page.add_init_script(f"localStorage.setItem('daily_brief_theme', {theme!r});")

                for name, path, expect_past in targets:
                    errs: list[str] = []
                    on_console = lambda m, _e=errs: _e.append(f"console.{m.type}: {m.text}") if m.type == "error" else None
                    on_pageerr = lambda e, _e=errs: _e.append(f"pageerror: {e}")
                    page.on("console", on_console)
                    page.on("pageerror", on_pageerr)
                    try:
                        resp = page.goto(base + path, wait_until="domcontentloaded", timeout=20000)
                        if resp is None or resp.status >= 400:
                            failures.append(f"[{theme}] {name}: HTTP {resp.status if resp else 'None'}")
                            continue
                        page.wait_for_selector("#top-story-container article", timeout=12000)
                        page.wait_for_timeout(180)
                        info = page.evaluate(
                            """(origin) => {
                                const overflow = document.documentElement.scrollWidth - window.innerWidth;
                                const broken = [];
                                for (const img of document.querySelectorAll('img')) {
                                    const s = getComputedStyle(img);
                                    if (s.display === 'none' || s.visibility === 'hidden' || img.offsetWidth === 0) continue;
                                    const src = img.currentSrc || img.src || '';
                                    if (src.startsWith(origin) && (!img.complete || img.naturalWidth === 0)) {
                                        broken.push(src);
                                    }
                                }
                                const banner = document.getElementById('archive-past-banner');
                                const pastVisible = banner ? !banner.classList.contains('hidden') : false;
                                return { overflow, broken, pastVisible };
                            }""",
                            base,
                        )
                        checked += 1
                        if info["overflow"] > 0:
                            failures.append(f"[{theme}] {name}: horizontal overflow {info['overflow']}px")
                        if info["broken"]:
                            failures.append(f"[{theme}] {name}: broken local images {info['broken'][:2]}")
                        if expect_past and not info["pastVisible"]:
                            failures.append(f"[{theme}] {name}: past issue banner not visible")
                        if not expect_past and info["pastVisible"]:
                            failures.append(f"[{theme}] {name}: past issue banner unexpectedly visible on today")
                        if errs:
                            failures.append(f"[{theme}] {name}: {errs[0]}")
                    except Exception as exc:
                        failures.append(f"[{theme}] {name}: {type(exc).__name__}: {exc}")
                    finally:
                        page.remove_listener("console", on_console)
                        page.remove_listener("pageerror", on_pageerr)
                ctx.close()
            browser.close()
    finally:
        httpd.shutdown()

    elapsed = time.perf_counter() - t0
    if failures:
        print(f"SMOKE FAIL (daily-brief): {len(failures)} issue(s) across {checked} views ({elapsed:.2f}s)")
        for f in failures[:15]:
            print(f"  - {f}")
        return 1
    print(f"SMOKE PASS (daily-brief): {checked} views (375px light+dark), 0 overflow, 0 errors, 0 broken images ({elapsed:.2f}s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
