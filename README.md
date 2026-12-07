# 우럭여사 매거진

50·60대를 위한 건강·뷰티·AI 일상 웹매거진 (단일 HTML, 이미지 base64 내장)

- 매거진: https://jhj87900-cmd.github.io/wurok-magazine/ (`index.html`, VOL.03 · 2026. 12. 07, 외부 의존은 Google Fonts / Pretendard CDN 두 개뿐)
- 도파민 사주: https://jhj87900-cmd.github.io/wurok-magazine/saju/ (`saju/`, 만세력 사주·궁합·신년운세·대운)
- 행운 로또: https://jhj87900-cmd.github.io/wurok-magazine/lotto/ (`lotto/`, 동행복권 실제 당첨번호 기반 6/45 번호 생성기)
- 무료 도구 모음(사주+로또 합본): https://jhj87900-cmd.github.io/wurok-magazine/lucky/ (`lucky/`, 큰 탭으로 두 도구 전환)
- 따뜻한 안부 인사 카드: https://jhj87900-cmd.github.io/wurok-magazine/greeting/ (`greeting/`, 인사말 직접 입력·추천 문구 5개·링크 복사·답장 카드)
- 태양계 공전·자전 탐험: https://jhj87900-cmd.github.io/wurok-magazine/solar-system/ (`solar-system/`, 무료 과학 놀이터)
- 매거진을 뺀 순수 도구: `saju-only/`, `lotto-only/`, `lucky-only/` (매거진·카톡 홍보 링크 없는 버전)
- `christmas/`(눈 내리는 연말 카드)는 2026-11-30 매거진 연결만 해제하고 저장소에는 그대로 둡니다. 12월 중순 이후 다시 링크하면 됩니다.

## 이번 호 (VOL.03 · 2026. 12. 07)

- 표지 제목: `차가운 바람이 불수록, 매일의 작은 습관이 나를 지킵니다` (호수 배지 `Vol.03 · WINTER SUNLIGHT`, 오늘의 한 줄 “차가운 바람일수록, 작은 습관이 나를 지킨다”)
- 칼럼 8편, 전부 새 원고: 피부·뷰티 3편(약산성 바디바 겨울 세안 / 미스트·AP24 겨울 보습 / 웰스파 iO vs 갈바닉 홈케어), 건강·이너뷰티 2편(50대 넘어 후회한 것과 매일 바꾼 습관 3가지 / 겨울 무릎 관절 온기 습관), AI·일상 3편(유튜브 `우럭여사 라이프` 첫걸음 / `클라라의 음악 살롱` 아홉 곡 / 링크로 전하는 연말 안부)
- 표지 수채화는 VOL.03용으로 새로 그려 base64로 내장했습니다(겨울 아침 햇살·김이 오르는 차·곶감·담요 위 고양이).
- VOL.02(`2026. 11. 30`) 표기·원고는 남기지 않았습니다.

## 매거진 안의 도구 연결

- 본문 위 `#tools` 섹션에 `도파민 사주` · `행운 로또` · `사주+로또` · `안부 인사 카드` 카드(큰 버튼)가 있습니다.
- 상단 바(`무료 도구`)·바닥글 메뉴에도 링크가 있습니다.
- 무료 도구 4번째 카드의 클래스는 `greet-tool`입니다. 2026-12-06 라이브까지는 `greet`를 썼는데, 상단 인사말 규칙(`.greet{align-items:baseline}`)과 부딪혀 버튼 폭·정렬이 틀어졌습니다. VOL.03에서 이름을 바꿔 네 버튼 폭을 맞췄습니다.
- 안부 소식 섹션은 이메일 폼 대신 `카카오톡 1:1 오픈채팅`·`따뜻한 안부 인사 카드` 두 버튼으로 안내합니다(이메일 소식지는 준비 중).
- 1:1 카톡 상담: https://open.kakao.com/o/sDP01VYi
- 무료 도구 페이지 하단의 `1:1 무료 피부·건강 체크` 배너(2026-12-06): 매거진 `#consult`·사주·로또·합본(`lucky/` 푸터)에 같은 문구(`✨ 내 피부·건강 나이에 딱 맞는 1:1 무료 체크 받아보실래요?` / `우럭여사가 부담 없이 봐드려요`)와 큰 카톡 버튼, 보조 링크 `우럭여사 추천템 보기`(https://link.inpock.co.kr/johyunju4143)를 넣었습니다. `*-only/`, `greeting/`, `christmas/`에는 넣지 않습니다(매거진·상담 링크 없는 순수 버전·인사 카드).

## 채널 표기 (2026-12-06)

- 인스타그램 핸들은 `@wurok_lady`(https://www.instagram.com/wurok_lady/)입니다. 옛 `@johyunju4143` / `instagram.com/johyunju4143` 표기는 매거진·사주·로또·합본·태양계 문서에서 모두 바꿨습니다. 새로 만드는 페이지에도 `@wurok_lady`를 씁니다.
- 단, 인포크링크 추천템 주소 `https://link.inpock.co.kr/johyunju4143`은 계정 슬러그가 아직 그대로여서 **바꾸지 않습니다**. 이 주소 안의 `johyunju4143`은 인스타 핸들이 아닙니다.

## 배포

`main`과 `gh-pages` 두 브랜치에 같은 내용을 push하면 GitHub Pages(gh-pages)에 반영됩니다.

```bash
git push origin main && git push origin main:gh-pages
```
