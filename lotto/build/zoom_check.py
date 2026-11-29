#!/usr/bin/env python3
"""부분 확대 캡처: 최신 회차 배너, 조건 번호판(고정/제외), 결과, 통계."""
import functools, http.server, socketserver, threading, os
from playwright.sync_api import sync_playwright

BASE = "/workspace/lotto"
OUT = "/workspace/lotto/build"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start():
    socketserver.TCPServer.allow_reuse_address = True
    handler = functools.partial(Quiet, directory=BASE)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def main():
    httpd, port = start()
    url = f"http://127.0.0.1:{port}/index.html"
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(700)
        page.locator(".latest").screenshot(path=os.path.join(OUT, "zoom_latest.png"))

        for n in (3, 7, 21, 45):
            page.click(f'#pad button[data-n="{n}"]')
        for n in (1, 2, 11, 30):
            page.click(f'#pad button[data-n="{n}"]')
            page.click(f'#pad button[data-n="{n}"]')
        page.locator(".gen").screenshot(path=os.path.join(OUT, "zoom_pad.png"))

        page.click('#gameSeg button[data-games="3"]')
        page.click("#genBtn")
        page.wait_for_timeout(700)
        page.locator(".result").screenshot(path=os.path.join(OUT, "zoom_result.png"))
        page.locator(".stats").screenshot(path=os.path.join(OUT, "zoom_stats.png"))
        ctx.close()
        b.close()
    httpd.shutdown()
    print("saved")


if __name__ == "__main__":
    main()
