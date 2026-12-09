# 설명서 그림

설명서에 넣는 그림의 원본입니다. 그림마다 html 한 장이 있고, 공용 모양(figure.css)과 도우미(fig.js)를 함께 씁니다. 숫자가 있는 그림은 data/의 json에서 숫자를 읽고, json과 html 주석에 출처를 적었습니다. 맞굴림 확률(fig-06)은 json의 값을 쓰지 않고 페이지가 주사위 눈의 조합을 직접 세어 계산한 뒤 README의 값과 견줍니다.

## 다시 찍기

```
node scripts/docs-figures.mjs            # 모든 그림
node scripts/docs-figures.mjs fig-06     # 이름이 fig-06으로 시작하는 그림만
```

png는 docs/설명서/images/에 같은 이름으로 생기고, 폭 1200px(CSS 기준)을 2배 해상도로 찍습니다. 브라우저는 scripts/browser.mjs의 방식대로 엽니다. 저장소의 .cache/ms-playwright에 Chromium이 없으면 PLAYWRIGHT_BROWSERS_PATH로 받아 둔 곳을 알려 주고(예: 원본 저장소의 .cache/ms-playwright), 그것도 없으면 설치된 Chrome을 씁니다. 그림은 json을 fetch로 읽으므로, 브라우저에서 직접 열어 볼 때는 figures 폴더를 정적 서버로 띄워 엽니다(`python3 -m http.server` 등).

화면 사진을 넣는 그림(fig-10, fig-11, fig-12)은 docs/설명서/images/frames/의 JPEG 낱장을 상대 경로로 불러옵니다. 그래서 찍는 스크립트는 figures의 위 폴더(docs/설명서)를 서버로 엽니다. 낱장은 `npm run build && node scripts/docs-shots.mjs cutscene encflow themeframes`로 다시 찍고(images/SHOTS.md), cutscene은 그림에 적는 시각을 data/cutscene.json에 함께 씁니다. 이 셋은 A4 한 쪽과 README에 그대로 넣도록 높이를 1100px 안쪽으로 두었습니다.

## 그림

| 그림 | 말하는 것 | 원자료 |
|---|---|---|
| fig-01-control.png | 지금의 캐릭터 채팅은 유저가 결과까지 쓰거나(놀람이 없음) 모델이 정한 실패를 받아야 하지만(납득이 어려움), 운명의 주사위에서는 유저가 시도와 굴릴 때를, 주사위가 성패의 끝점을, 모델이 과정과 묘사를 나눠 맡습니다. | docs/작업-기록/기획.md "왜 필요한가", "핵심 규칙", "언제 굴리는가", docs/기능-상세.md "사용하기" |
| fig-02-plugin-adoption.png | 제타 공식 플러그인 열여덟 개 가운데 주사위만 인기 순위 표본 250개에서 한 곳도 켜지지 않았습니다(검색 표본 490개에서는 34개, 7%). | docs/검증-기록/자료/바깥/zeta-cohort-review/official-plugins.md, data/plugins.json |
| fig-03-dc-reasons.png | 디시 두 갤러리에서 공식 주사위를 외면한 이유는 마이너 갤러리에서 몰입 방해(15), 비용(14), 판정 빈도와 난이도(12) 순이고, 미니 갤러리에서는 몰입 방해, 끌 수 없음, 모델 지원, 플러그인 피로가 5개씩으로 고르게 갈렸습니다. | docs/검증-기록/자료/바깥/zeta-cohort-review/dc-dice-findings.md, data/dc-reasons.json |
| fig-04-pain-answer.png | 공식 주사위가 외면받은 이유 다섯(몰입 방해와 강제, 비용, 억울한 연속 실패, 끌 수 없음과 크리에이터 의존, 모델이 숫자를 엉뚱하게 다룸)에 운명의 주사위가 규칙과 화면으로 어떻게 답하는지를 잇습니다. | dc-dice-findings.md(글 수), official-plugins.md(다시 굴리기 값), README.md(사용하기, 판정 규칙, 인카운터), docs/작업-기록/기획.md(답변 68개 시험) |
| fig-05-flow.png | 한 번의 굴림은 시도 쓰기, 굴리기, 맞굴림, 지문 붙음, 유저가 보냄, 모델이 과정을 씀, 배지와 운/액운이 남음으로 이어지고, 운과 액운과 인카운터가 다음 굴림으로 되돌아갑니다. | docs/기능-상세.md "사용하기", "판정 규칙: 맞굴림", "인카운터" |
| fig-06-odds.png | 하나씩 굴리면 성공 쪽이 54.2%(78/144)이고, 운을 걸면 70.7%(1,222/1,728), 액운이면 37.6%(650/1,728)입니다. 등급별 확률은 d12 조합을 직접 세어 README 표와 맞췄습니다. | docs/기능-상세.md "판정 규칙: 맞굴림", docs/작업-기록/plans/2026-12-09-맞굴림과-테마-계획.md 2절, data/odds.json |
| fig-07-timeline-simple.png | fig-07을 단순하게 줄인 판입니다. 개발 과정을 다섯 번의 질문(판정을 따르는가, 어디에 얼마나 크게, 언제 굴릴까, 공식 주사위와 무엇이 다른가, 실제 제타에서 맞게 도는가)으로 나누고, 단계마다 정한 것, 버린 것, 근거가 된 검증 기록 ID만 적었습니다. 네 번째 단계가 전환점입니다. 시각과 커밋은 넣지 않았습니다. | docs/검증-기록/README.md "실험과 검증 목록", docs/작업-기록/handoff/02-디자인-여정.md, docs/작업-기록/plans/2026-12-09-*.md, data/timeline-simple.json |
| fig-08-verdict-test.png | 같은 장면에서 끝점 지문은 4번 가운데 3번 받아들여졌고(지문 없음 0, 계기를 맡긴 지문 1), 형식(대괄호, 별표, OOC)은 차이를 만들지 않았으며, 성패는 지켜지지만 등급의 "하나 더"는 거의 드러나지 않아 지문을 셋으로 줄였습니다. 조건마다 답변 2~26개인 작은 표본입니다. | docs/작업-기록/기획.md 검증 기록, docs/검증-기록/자료/2026-12-08-tier-sentences.json, data/verdict-test.json |
| fig-09-encounter-rule.png | 처음 인카운터 규칙은 승부처가 아닌 답변 11개 가운데 7개에도 떴고, 지금의 판단 모델과 기본 규칙은 0개입니다. 승부처와 애매 19개 가운데 판단 모델은 16개, 기본 규칙은 14개를 띄웠습니다. 표시가 작성자 한 사람의 것이고 같은 자료로 규칙을 만들었다는 한계를 함께 적었습니다. | docs/기능-상세.md "인카운터", docs/작업-기록/research/2026-12-09-인카운터-판단-규칙-문헌.md 4절과 8절, docs/작업-기록/plans/2026-12-09-인카운터-기본-규칙-계획.md 4절, docs/검증-기록/자료/2026-12-09-*.json, data/encounter.json |
| fig-10-cutscene.png | 굴림은 컷씬처럼. 와이드 굴림 한 번을 여섯 박자(전환 0초, 대치 0.15초, 상대의 말 0.36초, 내 시도와 빛남 1.14초, 높이 던짐 2.18초, 결과 명판 3.6초) 사진으로 보이고, 아래 띠에 화면 효과와 소리(차르륵, 딱, 결과음)를 시간 축에 놓았습니다. 박자마다 기준으로 삼은 게임 장면을 적었습니다. 판타지 전투 테마, 1200x1097 | data/cutscene.json(src/page/stage-timing.ts, intro-plan.ts, stage-controller.ts, styles/result.ts, src/stage3d/die-pose.ts, roll-path.ts에서 셈), src/stage3d/sound.ts, docs/기능-상세.md 와이드 굴림 1~6, docs/검증-기록/08-연출-시안-비교.md 8-5, images/frames/cut-*.jpg |
| fig-11-encounter-fx.png | 승부처를 알리는 인카운터 이펙트. 등장 연출이 지나가고, 판 위에 명판과 판 둘레의 빛이 남고, 굴리면 전환 띠가 그 종류의 색으로 열린 뒤 종류 명판이 한 번 더 찍히는 흐름(위기, 느와르)과, 종류 셋(위기 붉은색, 대립 주황, 기회 청록)과 세기 둘(크게, 작게)의 범례. 1200x854 | docs/기능-상세.md "인카운터", src/core/encounter-colors.ts, src/page/stage-timing.ts, images/frames/enc-*.jpg |
| fig-12-themes.png | 테마 일곱의 와이드 결과와 이름표(배경 한 줄, 판의 바닥과 테두리, 주사위 재질, 강조색). 바뀌는 것과 그대로인 것을 한 칸에 적었습니다. 학원은 skins.ts에 배경 주석이 없어 조명 이름(맑은 낮)을 적었습니다. 1200x1075 | src/stage3d/skins.ts(주석과 값), src/page/stage-themes.ts, images/frames/theme-*.jpg |

## 원자료를 옮기며 확인한 것

- 바깥 자료 둘(official-plugins.md, dc-dice-findings.md)은 처음에 /Users/johnhuh619/Documents/Codex/2026-12-09/zeta-cohort-review/에서 읽었고, 저장소의 docs/검증-기록/자료/바깥/zeta-cohort-review/에 옮겨진 사본과 내용이 같은 것을 확인했습니다. 시험 자료 json도 docs/tests/에서 docs/검증-기록/자료/로 옮겨진 사본과 같습니다. 그림의 출처 표기는 저장소 안의 새 경로를 씁니다.
- docs/기능-상세.md "사용하기" 5의 배지 예 "실패 5 대 3"은 배지가 "상대 눈 대 내 눈" 순서(src/core/outcome.ts)이므로 차이가 -2, 곧 아까운 실패가 됩니다. 규칙과 맞지 않아 fig-05에는 README 띠의 예 "7 대 3 실패"(차이 -4)를 썼습니다.
- dc-dice-findings.md의 마이너 갤러리 표는 분류별 글 수의 합이 70으로 읽은 글 60개보다 많습니다. 한 글이 둘 이상의 분류에 들어간 것으로 보이지만 원자료에 적혀 있지 않습니다. 미니 갤러리 표의 "기타" 두 줄(4, 2)은 내용이 달라 fig-03에 따로 그렸습니다.
- fig-09의 "처음 규칙" 수(승부처 14/14, 애매 5/5, 아님 7/11, 추격 22/22, 실랑이 3/34)는 문헌 기록 4절의 표에서 옮겼고, docs/검증-기록/자료/2026-12-09-jev-linguistic-probe.json의 old 점수에 첫 인카운터 커밋(f55673e)의 문턱(q1 0.8 이상, 종류 질문 0.5 이상)을 적용해 같은 수가 나오는 것을 확인했습니다.
- 기획.md "핵심 규칙" 5와 "주사위 설계" 표는 아직 예전 규칙(주사위 하나, 액운은 둘 가운데 낮은 눈)으로 적혀 있습니다. 그림은 맞굴림 규칙(README)을 따랐습니다.

