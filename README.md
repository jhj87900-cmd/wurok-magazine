# 우럭여사 매거진

50·60대를 위한 건강·뷰티·AI 일상 웹매거진 (단일 HTML, 이미지 12장 base64 내장)

- 매거진: https://jhj87900-cmd.github.io/wurok-magazine/ (`index.html`, 168만 바이트, 외부 의존은 Google Fonts / Pretendard CDN 두 개뿐)
- 도파민 사주: https://jhj87900-cmd.github.io/wurok-magazine/saju/ (`saju/`, 만세력 사주·궁합·신년운세·대운)
- 행운 로또: https://jhj87900-cmd.github.io/wurok-magazine/lotto/ (`lotto/`, 동행복권 제1252회까지 실제 당첨번호 기반 6/45 번호 생성기)
- 무료 도구 모음(사주+로또 합본): https://jhj87900-cmd.github.io/wurok-magazine/lucky/ (`lucky/`, 큰 탭으로 두 도구 전환)

## 매거진 안의 도구 연결

- 본문 위 `#tools` 섹션에 `도파민 사주` · `행운 로또` 카드(큰 버튼)가 있습니다.
- 상단 바(`무료 도구`)·바닥글 메뉴에도 링크가 있습니다.
- 사주 화면 바닥글에서도 `행운 로또`로 갈 수 있습니다.

## 배포

`main`과 `gh-pages` 두 브랜치에 같은 내용을 push하면 GitHub Pages(gh-pages)에 반영됩니다.

```bash
git push origin main && git push origin main:gh-pages
```
