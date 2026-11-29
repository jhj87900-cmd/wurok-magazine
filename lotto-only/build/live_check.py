#!/usr/bin/env python3
"""라이브 배포 검증 + 보고용 스크린샷 (downloads/)."""
import json, os
from playwright.sync_api import sync_playwright

URL = "https://jhj87900-cmd.github.io/wurok-magazine/lotto/"
OUT = "/workspace/downloads"


def main():
    info = {"url": URL}
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True,
                            user_agent="Mozilla/5.0 (Linux; Android 13; SM-F711N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Mobile Safari/537.36")
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.type + ": " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        resp = page.goto(URL, wait_until="networkidle")
        info["http_status"] = resp.status
        page.wait_for_timeout(1000)

        info["title"] = page.title()
        info["latest_round"] = page.inner_text("#latestRound")
        info["latest_when"] = page.inner_text("#latestWhen")
        info["latest_balls"] = page.inner_text("#latestBalls").replace("\n", " ")
        info["latest_meta"] = page.inner_text("#latestMeta")
        info["latest_next"] = page.inner_text("#latestNext")
        info["stats_sub"] = page.inner_text("#statsSub")
        info["hot_count"] = len(page.query_selector_all("#hotRow .stat"))
        info["cold_count"] = len(page.query_selector_all("#coldRow .stat"))
        info["doc_width"] = page.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        info["scripts_ok"] = page.evaluate("typeof window.WUROK_LOTTO_DATA==='object' && typeof window.WurokLotto==='object'")

        # 홈 화면 (첫 화면 + 전체)
        page.screenshot(path=os.path.join(OUT, "wurok_lotto_home.png"))
        page.screenshot(path=os.path.join(OUT, "wurok_lotto_home_full.png"), full_page=True)

        # 5게임 · 내 조건 반영 · 고정/제외로 생성
        page.click('#gameSeg button[data-games="5"]')
        page.click('#modeList button[data-mode="custom"]')
        for n in (3, 21):
            page.click(f'#pad button[data-n="{n}"]')
        for n in (7, 45):
            page.click(f'#pad button[data-n="{n}"]')
            page.click(f'#pad button[data-n="{n}"]')
        page.click("#genBtn")
        page.wait_for_timeout(1200)
        info["result_visible"] = page.is_visible("#resultCard")
        info["result_mode"] = page.inner_text("#resultMode")
        info["rows"] = page.eval_on_selector_all(".row", "els => els.map(e => e.innerText.replace(/\\n/g,' | '))")
        info["fixed_in_all"] = page.evaluate("""() => [...document.querySelectorAll('.row')].every(r => {
            const t=[...r.querySelectorAll('.ball')].map(b=>+b.textContent.trim());
            return t.includes(3) && t.includes(21) && !t.includes(7) && !t.includes(45);
        })""")

        page.locator("#resultCard").scroll_into_view_if_needed()
        page.wait_for_timeout(600)
        page.screenshot(path=os.path.join(OUT, "wurok_lotto_result_view.png"))
        page.locator("#resultCard").screenshot(path=os.path.join(OUT, "wurok_lotto_result.png"))

        # 복사 (권한 허용 시)
        try:
            ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            page.click(".row .copy")
            page.wait_for_timeout(400)
            info["toast"] = page.inner_text("#toast")
            info["clipboard"] = page.evaluate("navigator.clipboard.readText()")
            page.locator("#resultCard").scroll_into_view_if_needed()
            page.wait_for_timeout(200)
        except Exception as e:
            info["copy_err"] = str(e)

        # 데스크톱
        page2 = ctx.new_page()
        page2.set_viewport_size({"width": 1280, "height": 900})
        page2.goto(URL, wait_until="networkidle")
        page2.wait_for_timeout(700)
        page2.screenshot(path=os.path.join(OUT, "wurok_lotto_desktop.png"))
        info["desktop_width"] = page2.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")

        ctx.close()
        b.close()
    info["console_errors"] = errors
    print(json.dumps(info, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
