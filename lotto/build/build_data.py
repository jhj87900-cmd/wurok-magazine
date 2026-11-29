#!/usr/bin/env python3
"""draws_raw.json → lotto/draws.js (웹앱이 불러 쓰는 정적 데이터).

형식: 회차마다 [회차, 추첨일(YYYYMMDD), 당첨번호 6개, 보너스] 압축 배열.
파일을 직접 열어도 읽히도록 출처와 갱신 방법을 머리말에 적는다.
"""
import json, os

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)  # .../lotto
RAW = os.path.join(BASE, "draws_raw.json")
OUT = os.path.join(ROOT, "draws.js")


def main():
    j = json.load(open(RAW, encoding="utf-8"))
    draws = j["draws"]
    latest = draws[-1]
    rows = []
    for d in draws:
        rows.append(f'[{d["d"]},"{d["t"]}",[{",".join(str(x) for x in d["n"])}],{d["b"]}]')
    body = ",\n".join(rows)
    head = (
        "/* 우럭여사의 행운 로또 — 역대 당첨번호 데이터\n"
        f"   출처: {j['source']}\n"
        f"   원본: {j['sourceUrl']}\n"
        f"   수집: {j['fetchedAt']}\n"
        f"   범위: 제{j['range']['from']}회 ~ 제{j['range']['to']}회 ({j['range']['count']}회, 빠진 회차 없음)\n"
        "   갱신: python3 lotto/build/fetch_draws.py && python3 lotto/build/build_data.py\n"
        "   형식: [회차, 추첨일, [당첨번호 6개], 보너스번호] */\n"
    )
    out = (
        head
        + "(function (root) {\n"
        + "  root.WUROK_LOTTO_DATA = {\n"
        + f'    "source": {json.dumps(j["source"], ensure_ascii=False)},\n'
        + f'    "sourceUrl": {json.dumps(j["sourceUrl"], ensure_ascii=False)},\n'
        + f'    "fetchedAt": {json.dumps(j["fetchedAt"])},\n'
        + f'    "latest": {{"d": {latest["d"]}, "t": "{latest["t"]}", "n": {json.dumps(latest["n"])}, "b": {latest["b"]}, "p1": {latest["p1"]}, "w1": {latest["w1"]}, "p3": {latest["p3"]}}},\n'
        + f'    "draws": [\n{body}\n    ]\n'
        + "  };\n"
        + "})(typeof window !== 'undefined' ? window : globalThis);\n"
    )
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"저장 {OUT} ({os.path.getsize(OUT):,} bytes, {len(rows)}회)")


if __name__ == "__main__":
    main()
