#!/usr/bin/env python3
"""로컬 미리보기 검증: 콘솔 오류, 최신 회차, 번호판 상태, 생성·복사, 390px·1280px 레이아웃."""
import json, os, functools, http.server, socketserver, threading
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
    errors, console = [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True,
                            user_agent="Mozilla/5.0 (Linux; Android 13; SM-F711N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Mobile Safari/537.36")
        page = ctx.new_page()
        page.on("console", lambda m: (console.append((m.type, m.text)), errors.append(m.text) if m.type == "error" else None))
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(800)

        info = {}
        info["title"] = page.title()
        info["latest_round"] = page.inner_text("#latestRound")
        info["latest_when"] = page.inner_text("#latestWhen")
        info["latest_balls"] = page.inner_text("#latestBalls").replace("\n", " ")
        info["latest_meta"] = page.inner_text("#latestMeta")
        info["latest_next"] = page.inner_text("#latestNext")
        info["stats_sub"] = page.inner_text("#statsSub")
        info["hot"] = page.inner_text("#hotRow").replace("\n", " ")
        info["cold"] = page.inner_text("#coldRow").replace("\n", " ")
        info["pad_count"] = page.eval_on_selector_all("#pad button", "els => els.length")
        info["scroll_width"] = page.evaluate("document.documentElement.scrollWidth")
        info["client_width"] = page.evaluate("document.documentElement.clientWidth")
        info["body_font"] = page.evaluate("getComputedStyle(document.body).fontSize")
        info["ball_fits"] = page.evaluate("() => {const b=document.getElementById('latestBalls');return b.scrollWidth<=b.clientWidth}")
        info["btn_size"] = page.evaluate("() => {const b=document.querySelector('#pad button');return [Math.round(b.getBoundingClientRect().width),Math.round(b.getBoundingClientRect().height)]}")
        page.screenshot(path=os.path.join(OUT, "local_home_390.png"), full_page=True)

        page.click('#gameSeg button[data-games="5"]')
        page.click('#modeList button[data-mode="hot"]')
        for n in (7, 23):
            page.click(f'#pad button[data-n="{n}"]')
        for n in (1, 44):
            page.click(f'#pad button[data-n="{n}"]')
            page.click(f'#pad button[data-n="{n}"]')
        info["fix_count"] = page.inner_text("#fixCount")
        info["ex_count"] = page.inner_text("#exCount")
        info["pad_state_7"] = page.get_attribute('#pad button[data-n="7"]', "data-state")
        info["pad_state_44"] = page.get_attribute('#pad button[data-n="44"]', "data-state")
        info["pad_overflow"] = page.evaluate("() => {const p=document.getElementById('pad');return p.scrollWidth-p.clientWidth}")

        page.click("#genBtn")
        page.wait_for_timeout(900)
        info["result_visible"] = page.is_visible("#resultCard")
        info["result_mode"] = page.inner_text("#resultMode")
        info["rows"] = page.eval_on_selector_all(".row", "els => els.map(e => e.innerText.replace(/\\n/g,' | '))")
        page.screenshot(path=os.path.join(OUT, "local_result_390.png"), full_page=True)

        try:
            ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            page.click(".row .copy")
            page.wait_for_timeout(500)
            info["toast_after_copy"] = page.inner_text("#toast")
            info["clipboard"] = page.evaluate("navigator.clipboard.readText()")
            page.click("#copyAllBtn")
            page.wait_for_timeout(400)
            info["clipboard_all"] = page.evaluate("navigator.clipboard.readText()")
        except Exception as e:
            info["clipboard_err"] = str(e)

        page.click("#resetBtn")
        for n in (2, 4, 6, 8, 10, 12):
            page.click(f'#pad button[data-n="{n}"]')
            page.wait_for_timeout(30)
        info["fix_count_after_6_taps"] = page.inner_text("#fixCount")
        info["notice"] = page.inner_text("#condNotice") if page.is_visible("#condNotice") else ""

        page2 = ctx.new_page()
        page2.set_viewport_size({"width": 1280, "height": 900})
        page2.goto(url, wait_until="networkidle")
        page2.wait_for_timeout(500)
        page2.click('#gameSeg button[data-games="3"]')
        page2.click('#modeList button[data-mode="custom"]')
        page2.click("#genBtn")
        page2.wait_for_timeout(700)
        page2.screenshot(path=os.path.join(OUT, "local_desktop_1280.png"), full_page=True)
        info["desktop_scroll"] = page2.evaluate("document.documentElement.scrollWidth")
        info["custom_rows"] = page2.eval_on_selector_all(".row", "els => els.map(e => e.innerText.replace(/\\n/g,' | '))")

        ctx.close()
        b.close()

    httpd.shutdown()
    info["console_errors"] = errors
    info["console_all"] = console
    print(json.dumps(info, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
