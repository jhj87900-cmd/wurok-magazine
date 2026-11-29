#!/usr/bin/env python3
"""동행복권 공식 회차 조회 API에서 로또 6/45 전 회차 당첨번호를 받아 온다.

엔드포인트: https://www.dhlottery.co.kr/lt645/selectPstLt645InfoNew.do?srchDir=center&srchLtEpsd=N
회차 N 기준 과거 10회씩 내려준다. 1회까지 모두 받아 정적 JSON으로 저장한다.
"""
import json, time, urllib.request, sys, os

API = "https://www.dhlottery.co.kr/lt645/selectPstLt645InfoNew.do"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "draws_raw.json")


def get(epsd, tries=4):
    url = f"{API}?srchDir=center&srchLtEpsd={epsd}"
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": UA,
                "Referer": "https://www.dhlottery.co.kr/lt645/result",
                "Accept": "application/json, text/javascript, */*; q=0.01",
                "X-Requested-With": "XMLHttpRequest",
            })
            with urllib.request.urlopen(req, timeout=30) as r:
                j = json.loads(r.read().decode("utf-8"))
            lst = (j.get("data") or {}).get("list") or []
            return lst
        except Exception as e:  # noqa
            last = e
            time.sleep(1.5 * (i + 1))
    raise RuntimeError(f"회차 {epsd} 조회 실패: {last}")


def main():
    by_d = {}
    # 최신 회차부터 탐색: 1300부터 10회씩 내려가며 1회까지
    top = 1300
    epsd = top
    while epsd >= 1:
        rows = get(epsd)
        if not rows:
            epsd -= 10
            continue
        for r in rows:
            d = int(r["ltEpsd"])
            by_d[d] = {
                "d": d,
                "t": r["ltRflYmd"],
                "n": [int(r[f"tm{i}WnNo"]) for i in range(1, 7)],
                "b": int(r["bnsWnNo"]),
                "p1": int(r["rnk1WnAmt"]),
                "w1": int(r["rnk1WnNope"]),
                "p3": int(r["rnk3WnAmt"]),
                "s": int(r["sumWnNope"]),
                "sales": int(r["wholEpsdSumNtslAmt"]),
            }
        lo = min(int(r["ltEpsd"]) for r in rows)
        print(f"받음 {len(by_d)}회 (최저 {lo})", flush=True)
        if lo <= 1:
            break
        epsd = lo - 1
        time.sleep(0.35)

    draws = [by_d[k] for k in sorted(by_d)]
    missing = [i for i in range(1, draws[-1]["d"] + 1) if i not in by_d]
    out = {
        "source": "동행복권 로또 6/45 공식 회차 조회 (dhlottery.co.kr selectPstLt645InfoNew.do)",
        "sourceUrl": "https://www.dhlottery.co.kr/lt645/result",
        "fetchedAt": time.strftime("%Y-%m-%dT%H:%M:%S+09:00", time.localtime()),
        "range": {"from": draws[0]["d"], "to": draws[-1]["d"], "count": len(draws)},
        "missing": missing,
        "draws": draws,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"저장 {OUT}: {len(draws)}회, {draws[0]['d']}~{draws[-1]['d']}, 빠진 회차 {missing}")


if __name__ == "__main__":
    main()
