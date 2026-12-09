# 영역 B 검토: 바깥 페이지의 주사위 판(src/page)

검토 기준 커밋은 5ee8001입니다. 검토는 읽기만 했고, 저장소 파일과 git 상태는 바꾸지 않았습니다. `npx vitest run`은 22개 파일, 345개 테스트가 모두 통과했습니다. Playwright 검사(npm run check:*)는 돌리지 않았습니다.
표기는 이렇습니다. "확인"은 코드나 테스트를 직접 읽어 본 것이고, "추정"은 앞으로의 기능이 어떤 모양일지 짐작해 판단한 것입니다.

## 결론

controller와 view의 방향, 배치 계산(stage-layout), 테마 표(stage-themes), 인카운터 등장 연출(encounter-fx)은 이미 잘 나뉘어 있어서 손대지 않는 편이 낫습니다.
문제는 `stage-view.ts` 한 클래스가 열다섯 가지 책임을 지고 있고, 도입과 전환의 시간표가 TS 두 파일, CSS의 숫자 그대로 적힌 값, 프레임 쪽 주석, Playwright 스크립트에 흩어져 있다는 점입니다. 그래서 새 결과 연출(1), 장르별 등장과 재생(5), 좁은 창(8)을 붙이려면 매번 `stage-view.ts`와 645줄짜리 CSS 문자열을 함께 고쳐야 합니다.
동작을 그대로 둔 채 view를 겉 클래스(facade)와 부품 몇 개로 나누고, 시간표를 순수 함수로 꺼내고, 결과 표시를 교체할 수 있는 한 부품으로 모으는 것이 가장 큰 효과를 냅니다.

## stage-view.ts가 지금 맡은 책임(확인)

`MarginStageView`는 이름과 달리 여백과 전체 화면을 모두 그립니다. 맡은 일을 줄 번호와 함께 적으면 다음과 같습니다.

| # | 책임 | 위치(src/page/stage-view.ts) |
|---|---|---|
| 1 | Shadow host를 만들고, 큰 HTML 템플릿 한 덩어리로 30개 가까운 요소를 만들어 붙잡아 둡니다. | 146-283 |
| 2 | 입력을 처리합니다. 판의 pointer, key, click(detail 0), 운, 소리, 넘기기 단추, 전체 화면 동안 창 전체의 keydown을 받습니다. | 213-218, 285-305, 696-701 |
| 3 | 3D 판을 만들고, 받은 호출을 판에 넘깁니다(setLineup, kick, settle, skip, show, clear, putDown, beckon, setMark). StageRoll을 TableRoll로 바꾸는 일도 맡습니다. | 310-320, 368-532, 853-862 |
| 4 | 소리 장치를 만들고, 켜고 끄고, 깨우고, 굴림 소리와 결과 소리를 냅니다. | 225, 343-358, 312, 417, 840-843 |
| 5 | 자리와 크기를 잡습니다. 여백 배치와 전체 화면 배치(fullLayoutFor)로 CSS 변수 27개를 씁니다. | 325-331, 763-798 |
| 6 | 여백 HUD로 운 점, 액운, 여정 줄과 그 설명 글을 그립니다. | 548-571, 1026-1038 |
| 7 | 판 위 한 줄 자리의 우선순위를 정합니다(안내, 인카운터 낱말, "눌러서 굴리기"). | 360-364, 517-528, 703-717 |
| 8 | 인카운터를 표시합니다. 판 위 명판, 모서리 장식(aura), 인카운터에서 시작한 굴림의 표시와 해제 타이머를 맡습니다. | 420-431, 724-744 |
| 9 | 테마(배경 그림, 강조색 변수, 3D 판의 재질)와 인물 그림, 조연 얼굴을 입힙니다. | 580-617, 1003-1023 |
| 10 | 전체 화면을 열고 닫으며 사선 띠 전환, snap, rAF 두 번 기다리기를 처리합니다. | 379-412 |
| 11 | 말풍선을 채우고 별표 지문을 기울이고 한 글자씩 감쌉니다. 조연 줄을 만들고, 광고를 피해 줄 폭을 줄입니다(elementFromPoint로 짚어 봄). | 626-689, 887-997 |
| 12 | 도입 시간표를 짭니다. 상수 22개와 평소, 인카운터 두 갈래를 다룹니다. | 76-137, 433-477, 691-694 |
| 13 | 결과를 보여 줍니다. 글자, 상대 눈, 성패 반응(vfx), 번쩍임, 흔들기, 결과 소리를 맡습니다. | 800-849 |
| 14 | 화면 낭독기에 줄 글을 고릅니다. 네 군데에서 `live.textContent`를 씁니다. | 450, 525, 743, 835 |
| 15 | 화면에 보이는 한국어 문구(판 설명, 안내, 운과 액운 설명, 결과 문장, 여정 점 설명)를 갖고 있습니다. | 38-49, 559-561, 868-881, 1026-1038 |

이 가운데 1, 3, 4, 10은 겉 클래스가 맡아도 되는 조립 일입니다. 나머지는 서로 거의 독립이어서 따로 떼어 낼 수 있습니다. 같은 클래스 안에 있어서 상태 필드 34개를 함께 쓰고 있을 뿐입니다.

## 문제 목록

### B1. stage-view.ts가 열다섯 가지 책임을 한 클래스에 모아 둡니다

- 위치: src/page/stage-view.ts:146-850 (클래스 하나가 705줄입니다.)
- 무엇이 문제인지(응집도): 위 표처럼 서로 관계가 적은 일들이 필드 34개를 함께 씁니다. 예를 들어 `syncCoach`(713)는 `hintLine`, `state`, `coach`, `grown`, `full`, `encounterChip`을 읽습니다. 그래서 안내 한 줄을 바꾸려 해도 전체 화면 상태를 알아야 합니다. `showResult`(800)는 결과 글자, 상대 눈, vfx, 번쩍임, 판 흔들기, 소리, 안내 걷기, 테두리 색을 한 함수에서 처리합니다.
- 기능을 붙일 때 생기는 문제:
  - 기능 1(세로 판정 카드)을 붙이려면 `showResult`, `clearResult`(498), 템플릿(242), `setFull`의 결과 걷기(383)를 고치고 CSS 문자열의 결과 구역(stage-styles.ts:165-189, 502-606)도 고쳐야 합니다. 모두 같은 클래스와 같은 문자열 안에 있어서 다른 연출과 부딪히지 않는지 매번 전체를 읽어야 합니다.
  - 기능 5(지난 굴림 재생)는 말풍선, 도입, 결과를 함께 다시 틀어야 하는데, 지금 세 가지가 모두 `this.state`와 `this.full`에 묶여 있습니다(B6 참고).
  - 기능 8(다른 화면 배치)을 붙이려면 `applySize`, `fitCues`, 템플릿, CSS를 모두 건드려야 합니다.
- 고친 모습: `MarginStageView`는 `StageView`를 구현하는 겉 클래스로 남기고, 다음 부품을 조립하게 합니다. 공개 메서드와 DOM의 class 이름은 그대로 둡니다.
  - `stage-dom.ts`는 템플릿과 요소 참조(`StageRefs`)를 맡습니다. 템플릿 조각(card, panel, corners, FRAME, AURA)도 여기로 옮깁니다.
  - `stage-vars.ts`는 `stageVars(layout, grown): Record<string, string>`라는 순수 함수를 둡니다. 지금의 `applySize`(763-798)가 하는 계산만 맡고, 쓰기는 겉 클래스가 합니다.
  - `board-notice.ts`(`BoardNotice`)는 안내, coach, 인카운터 명판, aura, 넘기기를 맡습니다. 우선순위 규칙(713-717)이 이 안에서 끝납니다.
  - `margin-hud.ts`(`MarginHud`)는 운, 액운, 여정 줄, 소리 단추를 맡습니다.
  - `scene-look.ts`(`SceneLook`)는 테마 변수, 배경, 인물 그림, 조연 얼굴(580-617)을 맡습니다.
  - `say-layer.ts`(`SayLayer`)는 말풍선, 조연 줄, fitCues, fillSay, splitChars, castOf를 맡습니다. 밖으로는 `fill(scene, cueRoom)`, `open(side)`, `chars(side)`, `spoken`, `showAll()`을 내놓습니다.
  - `result-view.ts`는 B3에서, `intro-plan.ts`는 B2에서 설명합니다.
- 위험과 공수: M입니다. 순서를 지켜 한 부품씩 옮기면 위험은 작습니다. 다만 `retrigger`와 `data-*` 속성 이름을 CSS가 읽고 있으므로 이름을 바꾸지 않는 것이 조건입니다.
- 지켜 주는 테스트: tests/stage-view.test.ts의 18개 테스트는 겉 메서드(render, setFull, intro, settle, show)를 부르고 shadow DOM을 읽어 확인하므로, 부품으로 나눠도 대부분 그대로 쓸 수 있습니다. Playwright의 scripts/check-extension.mjs(206-602)와 scripts/shots-intro.mjs도 같은 DOM을 봅니다(이번에는 돌리지 않았습니다).
- 깨질 테스트: stage-view.test.ts:8-29는 `typeMs`, `fillSay`, `castOf`, `safePortrait`, `resultText`와 시간 상수 13개를 `stage-view`에서 import합니다. 옮기는 동안 stage-view.ts가 다시 내보내 주면(re-export) 깨지지 않습니다. 옮긴 뒤 import 경로를 고치면 됩니다.

### B2. 도입과 전환의 시간표가 다섯 곳에 흩어져 있고, 손으로 맞춘 값이 많습니다

- 위치:
  - src/page/stage-view.ts:76-137에 SAY_OPEN_MS, TYPE_*, ME_*, THROW_REST_MS, ENC_* 다섯 개가 있습니다.
  - src/page/stage-view.ts:433-470의 `intro()` 안에 `enc ? A : B` 갈래가 여덟 개 있습니다.
  - src/page/stage-styles.ts:9-30에 WIPE_*, ENC_STAMP_*, ENC_GLOW_MS, CUE_AT_MS, ENC_CUE_AT_MS, CUE_STEP_MS가 있습니다.
  - src/page/stage-styles.ts:260-261에는 `620ms`, `820ms`가 CSS에 숫자 그대로 적혀 있습니다. 주석은 "큰 명판이 비켜난 뒤(0.62초)"라고 하므로 encounter-fx.ts의 FX_COVER_MS 550과 손으로 맞춘 값입니다.
  - src/page/stage-styles.ts의 패널과 띠 지연은 `WIPE_COVER_MS + 60`, `WIPE_COVER_MS - 30`, `WIPE_COVER_MS + 40`처럼 따로 적혀 있습니다.
  - src/frame/stage-link.ts:45-48의 PLAYED_TIMEOUT_MS 8000은 주석으로 "도입 2.2초, 굴림 1.55초, 결과 0.85초"라는 페이지의 시간에 기댑니다.
  - scripts/shots-intro.mjs:213-216은 `typeMs`, `meTypeMs` 계산을 480, 580, 300, 42, 420, 240, 24라는 숫자로 다시 적습니다.
- 무엇이 문제인지(결합도): SAY_OPEN_MS(360)와 ME_ALONE_MS(420)는 CSS의 패널 등장 시각(`WIPE_COVER_MS` 180에 0이나 60을 더한 지연과 360ms 움직임)을 보고 정한 값인데, 서로 식으로 이어져 있지 않습니다. CUE_AT_MS의 주석(stage-styles.ts:25)은 "주인공의 말풍선(0.36초)보다 조금 앞섭니다"라고 적어 다른 파일의 SAY_OPEN_MS에 기댑니다. ENC_SAY_OPEN_MS(620)도 ENC_STAMP_AT_MS + ENC_STAMP_MS(650)에서 식으로 끌어낸 값이 아닙니다. 여기까지는 확인한 사실입니다. 시간 상수는 stage-view가 stage-styles에서 import하고, stage-styles는 stage-layout에서 import하므로, "시간표"라는 한 가지 개념이 세 모듈에 걸쳐 있습니다.
- 기능을 붙일 때 생기는 문제:
  - 기능 5(장르별 등장 연출)를 붙이면 평소와 인카운터에 이어 세 번째 상수 묶음이 생기고, `intro()`의 갈래 여덟 개가 세 갈래씩으로 늘어납니다. 고칠 곳은 stage-view.ts, stage-styles.ts(TS 상수와 CSS 숫자), stage-link.ts의 기다림 시간, shots-intro.mjs로 최소 네 파일이고, 두 실행 맥락에 걸칩니다.
  - 기능 3(인카운터 종류 추가)도 종류마다 명판 시간이 다르면 같은 문제가 생깁니다(추정).
  - 기능 6(30초 시연)은 연출 전체 길이를 알아야 시나리오를 짤 수 있는데, 지금은 이 길이를 한 곳에서 계산할 수 없습니다(추정).
- 고친 모습:
  - `src/page/stage-timing.ts`로 시간 상수를 모두 옮기고 묶음(profile)으로 정리합니다. 예를 들어 `IntroTiming { sayOpen, typeMax, beat, meTypeMax, rest, ... }`를 두고 `NORMAL_INTRO`, `ENCOUNTER_INTRO`를 만듭니다. ENC_SAY_OPEN_MS처럼 다른 값에서 나오는 값은 `ENC_STAMP_AT_MS + ENC_STAMP_MS - 30`처럼 식으로 적습니다. 그러면 지금과 같은 값이면서 관계가 코드에 남습니다.
  - `src/page/intro-plan.ts`에 `planIntro({ foeChars, meChars, timing }) → { steps: { at, act }[], total }`라는 순수 함수를 둡니다. `act`는 `'foe-open' | 'foe-char' | 'me-open' | 'me-char' | 'me-flash'`입니다. view는 steps를 타이머로 돌리기만 합니다.
  - CSS의 620ms와 820ms는 `stage-timing.ts`의 상수를 끼워 넣어 만듭니다.
  - stage-link.ts의 기다림 시간은 영역 밖이므로 경계 문제로 넘깁니다(아래 참고). 상수를 core로 올리면 두 맥락이 같은 값을 보게 할 수 있습니다.
- 위험과 공수: S~M입니다. 값을 하나도 바꾸지 않는 이동이라 위험이 작습니다. `planIntro`는 지금 `intro()`의 계산을 그대로 옮기면 됩니다.
- 지켜 주는 테스트: stage-view.test.ts의 "전체 화면의 도입" 묶음(195-386)이 시각과 총 길이(2.2초 이하 포함)를 확인합니다. stage-controller.test.ts의 "전체 화면의 도입" 묶음(506-597)은 view가 돌려준 길이만큼 기다리는지 확인합니다.
- 깨질 테스트: stage-view.test.ts:7-29가 상수를 stage-view와 stage-styles에서 import하므로 경로가 바뀝니다. 시각 확인 테스트는 `planIntro`의 순수 테스트로 옮기면 가짜 타이머가 필요 없어 더 짧아집니다. scripts/shots-intro.mjs:216의 숫자는 값이 같으면 통과하지만, 다음에 값을 바꾸면 소리 없이 어긋납니다.

### B3. 결과 연출을 끼울 자리가 없고, 등급을 연출로 바꾸는 규칙이 네 곳에 있습니다

- 위치:
  - src/page/stage-view.ts:800-849의 `showResult`는 836에서 crit/good/bad/fumble로 나누고, 843에서 소리용 눈을 고르고, 844-848에서 번쩍임과 흔들기를 정합니다.
  - src/page/stage-view.ts:853-862의 `tableRoll`은 `startsWith('yes')`로 tone(good/bad)을 정합니다.
  - src/stage3d/emphasis.ts:16은 grade로 crit/fumble을 정합니다.
  - src/frame/panel-view.ts:140은 같은 등급으로 high/low를 정합니다.
  - src/page/stage-view.ts:242의 `.caption` 요소 하나를, src/page/stage-styles.ts:518이 와이드에서 `display: contents`로 바꿉니다. 같은 요소가 여백의 결과 글자와 와이드의 결과 명판을 함께 맡습니다.
  - src/page/stage-styles.ts:531-544의 와이드 결과 명판 규칙(기울기, 뒤판, 글자별 회전)은 encounter-plate.ts:11-24의 `plateCss`와 거의 같은 규칙을 다시 적은 것입니다.
- 무엇이 문제인지(응집도와 결합도): "결과를 어떻게 보여 줄지"라는 한 가지 결정이 view의 함수 하나, CSS 두 구역, 3D 묶음, 프레임 패널에 나뉘어 있습니다. 같은 DOM 요소가 두 배치를 맡고 있어서, 와이드의 결과 모양은 `.root[data-full="true"] .caption ...` 같은 덮어쓰기 규칙 30여 개로 만들어집니다. 테마가 결과 모양을 고를 방법은 `--accent`와 `--fail` 두 색뿐입니다(stage-themes.ts:8-21).
- 기능을 붙일 때 생기는 문제: 기능 1(로맨스와 학원의 세로 판정 카드)을 붙이려면 `.root[data-theme="romance"][data-full="true"] .caption ...` 규칙을 지금의 덮어쓰기 위에 또 얹어야 합니다. 그러면 stage-view.ts(템플릿과 showResult), stage-styles.ts(두 구역), stage-themes.ts(테마가 카드를 쓴다는 표시)를 고쳐야 하고, 카드 자리가 패널과 겹치지 않으려면 stage-layout.ts의 fullLayoutFor에도 자리를 더해야 합니다. 페이지만 따져도 네 파일입니다. 등급 분류를 바꾸면(예: 기능 4의 내기 모드에서 새 등급을 두는 경우) 네 곳을 함께 고쳐야 합니다.
- 고친 모습:
  - core에 `resultTone(answerId): 'crit' | 'good' | 'bad' | 'fumble'`을 둡니다(예: src/core/result-tone.ts). page, stage3d, frame이 이 함수를 씁니다. page 밖의 두 곳은 경계 문제로 넘깁니다.
  - `src/page/result-view.ts`에 `ResultPresenter { show(roll, ctx: { fresh, full }): void; clear(): void }`를 두고, 처음에는 지금 동작 그대로인 `MarginCaption`과 `WidePlate` 두 구현을 만듭니다. 와이드 결과 명판은 `.caption`과 떼어 자기 요소를 갖게 하고, 모양은 `plateCss('.result-plate')`를 다시 씁니다.
  - 결과 소리와 화면 반응(vfx, 번쩍임, 흔들기)은 `ResultPresenter` 밖의 작은 함수 `resultFx(tone, full)`로 둡니다. 그러면 새 카드도 같은 소리를 쓸 수 있습니다.
  - `ThemeLook`에 `result?: 'plate' | 'card'`를 더할 자리를 만들어 둡니다. 실제 카드는 기능 1을 만들 때 `VerdictCard` 구현 하나를 더하면 됩니다.
- 위험과 공수: M입니다. `.caption`을 둘로 나누면 DOM이 바뀌므로 Playwright 검사(check-extension.mjs:208, 313과 shots-intro.mjs:103, 149)가 보는 선택자를 함께 맞춰야 합니다. 화면 모양이 바뀌지 않았는지는 shots-*.mjs로 찍어 비교해야 합니다.
- 지켜 주는 테스트: stage-view.test.ts:99-117(결과 글과 판에 넘기는 값)과 372-385(vfx)가 지켜 줍니다. 와이드 결과 명판의 모양은 단위 테스트가 지키지 않고, Playwright 스크린샷으로만 확인할 수 있습니다.
- 깨질 테스트: stage-view.test.ts:113은 `$('.caption .word').textContent`가 '상대 5 · 성공'인지 확인하므로 여백 caption 구조에 묶여 있습니다. 여백 쪽 DOM을 그대로 두면 깨지지 않습니다.

### B4. stage-styles.ts가 645줄짜리 문자열 하나에 모든 부품의 CSS와 시간 상수를 담고 있습니다

- 위치: src/page/stage-styles.ts:46-638
- 무엇이 문제인지(응집도): 한 문자열 안에 여백 장면(74-130), 판과 결과 글자(131-200), 인카운터 명판과 aura(202-272), HUD(274-313), 전환 띠(316-337), 와이드 장면과 패널과 말풍선과 조연 줄(339-500), 결과 명판과 vfx(502-606), 인카운터 도입 명판(608-626), 움직임 줄이기(628-637)가 들어 있습니다. 파일 맨 위에서는 시간 상수도 내보냅니다(9-30). 그 밖에 이런 점도 확인했습니다.
  - stage-layout.ts:105-112의 `sayFont`, `SAY_LINES`, `SAY_PAD`는 CSS의 `clamp(15px, 1.05vw, 18px)`, `-webkit-line-clamp: 3`, `padding: 11px`(stage-styles.ts:420-426)과 주석으로만 맞춰 둔 값입니다. `CUE_ROW`처럼 CSS에 끼워 넣는 값도 있고 이렇게 주석으로만 맞춘 값도 있어서, 방식이 섞여 있습니다.
  - 움직임 줄이기 규칙(628-637)은 모든 부품의 선택자를 한 블록에 모아 두었습니다. 그래서 새 연출을 더할 때 이 블록에 넣는 것을 잊기 쉽습니다.
- 기능을 붙일 때 생기는 문제: 기능 1, 2, 5, 8을 붙일 때 모두 이 파일 한 곳을 고치게 되고, 부품의 TS와 CSS가 다른 파일에 떨어져 있습니다. 예를 들어 조연 줄을 고치려면 stage-view.ts:626-689, stage-styles.ts:462-500, stage-layout.ts:96-103을 함께 열어야 합니다.
- 고친 모습: B1의 부품마다 CSS 조각을 그 부품 옆에 둡니다(예: `say-layer.ts`가 `SAY_CSS`를 내보냄). `STAGE_CSS`는 조각을 이어 붙이는 일만 합니다. 움직임 줄이기 규칙은 조각마다 자기 블록을 갖게 합니다. 말풍선의 글자 크기, 줄 수, 안쪽 여백은 값을 그대로 둔 채 stage-layout의 상수를 CSS에 끼워 넣어 하나로 만듭니다.
- 위험과 공수: M입니다. 규칙의 순서가 바뀌면 우선순위가 같은 선택자끼리 이기는 쪽이 달라질 수 있습니다. 조각을 지금 순서대로 이어 붙이면 결과 문자열이 같아지므로, 옮긴 뒤 이어 붙인 문자열이 지금 `STAGE_CSS`와 글자 하나까지 같은지 한 번 비교하면 위험을 거의 없앨 수 있습니다(추정).
- 지켜 주는 테스트: CSS 자체를 지키는 단위 테스트는 없습니다(happy-dom은 배치를 계산하지 않습니다). Playwright 검사와 shots 스크립트가 유일한 안전망입니다.
- 깨질 테스트: stage-view.test.ts:7, 29가 `WIPE_*`, `ENC_STAMP_*`를 stage-styles에서 import하므로 경로가 바뀝니다(B2와 같이 고칩니다).

### B5. 와이드 장면이 여백 판의 수명에 묶여 있고, stage-main이 chrome API에 바로 붙어 있습니다

- 위치:
  - src/page/stage-main.ts:77-82의 `measure`는 여백이 320px보다 좁으면 null을 돌려주고, 그러면 view를 아예 만들지 않습니다.
  - src/page/stage-view.ts:779는 전체 화면 배치를 여백 배치의 `left + width`로 창 폭을 되살려 계산합니다.
  - src/page/stage-main.ts:39-199는 상태, 설정 읽기, 메시지 받기, view와 controller 만들기와 걷기를 닫힌 함수 하나에 담고, `chrome.runtime`과 `chrome.storage`를 바로 부릅니다.
  - src/page/stage-main.ts:27의 `CHAT_FRAME = 'iframe[src*="frame.pingpong.ai"]'`는 src/zeta/selectors.ts 밖에 있습니다.
- 무엇이 문제인지(결합도): `fullLayoutFor`는 창 크기만 있으면 계산되는데도(stage-layout.ts:159), 여백 판이 만들어지지 않으면 와이드 장면도 생기지 않습니다. 3D 판의 그림 요소(`.stage`)도 하나뿐이어서 여백과 와이드가 같은 요소를 CSS로 옮겨 씁니다. stage-main에는 테스트가 하나도 없습니다(tests에서 startStage를 import하는 파일이 없음을 확인했습니다). 제타 선택자를 한곳에 모은다는 selectors.ts의 규칙(1-6줄 주석)과 달리, 채팅 iframe을 찾는 선택자가 page에 따로 있습니다. 우리가 붙이는 요소 이름도 `OURS`(selectors.ts:30-37)에 모으는데, `zeta-dice-stage`(stage-view.ts:18)와 `zeta-dice-fx`(encounter-fx.ts:18)는 빠져 있습니다.
- 기능을 붙일 때 생기는 문제:
  - 기능 8(좁은 창): 여백이 좁은 창에서 와이드 장면만 쓰려면 stage-main의 만들기 조건, view의 생성자, applySize, CSS의 `.board` 자리를 함께 바꿔야 합니다. 지금 구조로는 "여백 판 없이 와이드만" 띄울 수 없습니다.
  - 기능 6(30초 시연): controller는 `send`를 주입받으므로(stage-controller.ts:124-129) 각본대로 답하는 가짜 send를 넣을 수 있습니다. 하지만 그 controller를 만드는 stage-main이 chrome 메시지와 저장소에 바로 붙어 있어서, 시연용 상태 공급원을 끼울 자리가 없습니다. 시연 모드가 프레임 없이 페이지 쪽만으로 돌아야 할 수도 있다는 점은 추정입니다.
  - 기능 7(제타 DOM 변경): iframe 주소가 바뀌면 selectors.ts가 아니라 stage-main.ts를 고쳐야 한다는 것을 따로 알아야 합니다.
- 고친 모습:
  - `CHAT_FRAME`을 selectors.ts의 `ZETA.chatFrame`으로, `STAGE_HOST`와 `FX_HOST`를 `OURS`로 옮깁니다(S).
  - stage-main을 `StageHost` 클래스로 바꾸고 `StageBridge { send, onMessage(listener), loadSettings(), saveSetting(key, value), onSettingChanged(listener) }`를 주입받게 합니다. chrome 구현은 `chrome-bridge.ts`에 두고, 시연 모드는 `scripted-bridge.ts`를 끼웁니다. 그러면 build, drop, refresh의 수명 규칙을 단위 테스트로 지킬 수 있습니다(M).
  - 여백과 와이드를 떼는 일은 기능 8을 실제로 할 때 하는 것이 맞습니다(L). 지금은 배치 판단을 `placementFor(viewport, chatRight): { margin: StageLayout | null; full: FullLayout }` 한 함수로 모으는 데까지만 해 둡니다.
- 위험과 공수: 선택자 이동은 S, StageHost와 브리지는 M, 여백과 와이드를 떼는 일은 L입니다.
- 지켜 주는 테스트: stage-layout.test.ts가 배치 계산을 지킵니다. stage-main의 수명 규칙(설정을 읽기 전에 만들지 않음, WebGL 실패 뒤 다시 시도하지 않음, 방을 떠나면 걷음)은 Playwright의 check-extension.mjs:91, 249, 602만 지킵니다.
- 깨질 테스트: 지금 stage-main에 묶인 단위 테스트가 없으므로 깨질 테스트도 없습니다.

### B6. 전체 화면을 열 때 직전에 render로 받은 상태를 몰래 읽습니다

- 위치: src/page/stage-view.ts:392(`this.fillSays(this.state?.scene ?? null)`), 534-536
- 무엇이 문제인지(결합도): `setFull(true)`는 인자로 장면을 받지 않고, 마지막 `render`가 남긴 `this.state`를 읽습니다. 그래서 "render 다음에 setFull"이라는 호출 순서가 숨은 약속이 됩니다. 테스트도 모두 이 순서로 부릅니다(stage-view.test.ts:132-133 등).
- 기능을 붙일 때 생기는 문제: 기능 5(지난 굴림 재생)는 지금 방의 장면이 아니라 그 굴림 때의 말과 시도를 띄워야 합니다. 지금 구조에서는 `render`로 상태를 잠깐 바꿨다가 되돌려야 하고, 그러면 HUD, 인카운터 표시, 테마까지 함께 흔들립니다. 기능 6(시연)도 각본의 장면을 넣을 때 같은 문제를 겪습니다(추정).
- 고친 모습: `StageView.setFull(full: boolean, scene?: StageScene | null)`처럼 장면을 넘길 수 있게 하고, 넘기지 않으면 지금처럼 마지막 상태를 쓰게 합니다. controller는 지금처럼 부르면 되므로 동작이 같습니다. 장기적으로는 `openScene(scene)`과 `closeScene()`으로 나누는 편이 읽기 쉽습니다.
- 위험과 공수: S입니다.
- 지켜 주는 테스트: stage-view.test.ts:130-143, 403-447이 지켜 줍니다.
- 깨질 테스트: 선택 인자를 더하는 것이므로 깨지지 않습니다. stage-controller.test.ts의 가짜 view(52)는 인자를 무시하므로 그대로 통과합니다.

### B7. "방금 뜬 인카운터인가"라는 규칙이 view에 있고, 두 곳에서 따로 셉니다

- 위치: src/page/stage-view.ts:52(`ENCOUNTER_FRESH_MS`), 741(`>` 비교), src/page/stage-main.ts:7, 74(`<=` 비교)
- 무엇이 문제인지(결합도): stage-main이 등장 연출을 틀지 정하려고 view 모듈에서 정책 상수를 가져옵니다. 같은 판단을 두 파일이 각자 식으로 적고 있습니다.
- 기능을 붙일 때 생기는 문제: 기능 3(인카운터 종류나 판단 규칙 추가)에서 "방금"의 기준을 종류마다 다르게 하거나, 판단 모델이 늦게 답하는 경우를 다루려면 두 곳을 함께 고쳐야 합니다.
- 고친 모습: src/core/encounter.ts에 `isFreshEncounter(encounter, now)`를 두고 두 곳이 함께 씁니다.
- 위험과 공수: S입니다.
- 지켜 주는 테스트: 단위 테스트는 없습니다. Playwright의 shots-encounter.mjs가 간접적으로 볼 것으로 짐작합니다(추정).
- 깨질 테스트: 없습니다.

### B8. page가 frame의 모듈(shadow, icons)을 가져다 씁니다

- 위치: src/page/stage-view.ts:6-7, src/page/encounter-fx.ts:3, src/frame/shadow.ts, src/frame/icons.ts:47-59
- 무엇이 문제인지(결합도): `createShadowHost`는 두 맥락이 함께 쓰는 도구인데 frame 폴더에 있습니다. `luckPip`은 SVG에 `class="pip"`을 붙이고, 그 크기는 page의 CSS(stage-styles.ts:297의 `.pip`)가 정합니다. 그래서 frame 쪽에서 아이콘을 고치면 page의 판이 소리 없이 바뀔 수 있습니다. page에도 아이콘 모듈(stage-icons.ts)이 따로 있어서 아이콘이 두 곳에 나뉘어 있습니다.
- 기능을 붙일 때 생기는 문제: 기능 2(새 테마)에서 운 점이나 닫기 아이콘을 테마에 맞추려 하면 frame 파일을 고쳐야 하고, 그러면 프레임의 패널까지 바뀝니다. 당장의 피해는 작지만, "page는 frame을 모른다"는 경계가 이미 깨져 있어서 다른 import가 따라 들어오기 쉽습니다.
- 고친 모습: `src/ui/shadow.ts`와 `src/ui/icons.ts`(두 맥락이 함께 쓰는 것만)로 옮기고, frame과 page가 모두 거기서 가져옵니다. 판에서만 쓰는 아이콘은 stage-icons.ts에 둡니다.
- 위험과 공수: S입니다. esbuild는 진입점마다 따로 묶으므로 묶음 크기는 거의 그대로일 것입니다(추정).
- 지켜 주는 테스트: 프레임 쪽 테스트가 간접적으로 지킵니다. shadow 자체를 겨눈 테스트는 없습니다.
- 깨질 테스트: tests에서 frame/shadow나 frame/icons를 직접 import하는 파일이 없음을 확인했으므로, 깨질 테스트는 없습니다.

### B9. 등급 색과 규칙 설명 문구가 여러 곳에 그대로 적혀 있습니다

- 위치:
  - 등급 색은 src/page/stage-icons.ts:10-31(#f0c975, #987dff, #e2a445, #e05268 등), src/page/stage-styles.ts:53, 182-185, src/stage3d/table-stage.ts(같은 색 4곳)에 있습니다.
  - 규칙 설명은 src/page/stage-view.ts:38-49, 559-561, 1031-1038과 src/frame/panel-view.ts:35, 104에 있습니다.
- 무엇이 문제인지(응집도): 인카운터 색은 core/encounter-colors.ts 한 곳에 모아 두었는데, 등급 색은 그렇게 하지 않았습니다. 운과 액운의 규칙("운을 걸면 내 주사위를 하나 더 굴려 높은 눈을 써요")은 page와 frame에 다른 말로 두 번 적혀 있습니다.
- 기능을 붙일 때 생기는 문제: 기능 4(두 박자 맞굴림, 내기 모드)를 붙이면 운과 액운의 설명이 바뀌므로 page와 frame의 문구를 함께 고쳐야 합니다. 기능 2(테마)에서 등급 색을 테마에 맞추려면 page 두 파일과 stage3d 한 파일을 고쳐야 합니다.
- 고친 모습: `src/core/answer-colors.ts`(encounter-colors와 같은 모양)와, 규칙 설명을 모은 `src/core/rule-copy.ts`를 둡니다. 판에만 있는 문구(PAD_TIPS, HINTS)는 `src/page/stage-copy.ts`로 옮깁니다.
- 위험과 공수: S입니다.
- 지켜 주는 테스트: stage-view.test.ts는 문구를 거의 보지 않고, resultText(100-106)만 지킵니다.
- 깨질 테스트: 없습니다.

## 중요도 순 상위 5개

1. B2 시간표 모으기(S~M): 값을 바꾸지 않는 이동이라 가장 싸고, 기능 5, 3, 6의 바탕이 됩니다. B1을 나눌 때 도입 부분의 기준도 됩니다.
2. B1 stage-view를 겉 클래스와 부품으로 나누기(M): 기능 1, 5, 8이 모두 이 파일에서 막힙니다. 공개 메서드와 DOM을 그대로 두면 지금 테스트가 거의 그대로 지켜 줍니다.
3. B3 결과 표시를 교체할 수 있는 부품으로 만들기(M): 기능 1(세로 판정 카드)을 붙일 자리를 직접 만듭니다. 등급을 연출로 바꾸는 규칙을 core로 올리는 일은 다른 영역과 함께 해야 합니다.
4. B5 stage-main에 브리지를 주입하고 선택자를 정리하기(S~M): 기능 6(시연)과 기능 7(선택자)에 바로 쓰입니다. 여백과 와이드를 떼는 큰 일(L)은 기능 8을 할 때로 미룹니다.
5. B6 setFull에 장면을 넘길 수 있게 하기(S): 작은 수정으로 기능 5(재생)와 기능 6(시연)의 숨은 호출 순서 약속을 없앱니다.

B4(CSS 나누기)는 B1과 함께 하는 것이 자연스러워서 따로 순위에 넣지 않았습니다. 다만 Playwright 스크린샷 비교 없이 하면 위험하므로, 기계가 한가할 때 shots 스크립트로 전후를 비교할 수 있을 때 하기를 권합니다.

## 손대지 않는 편이 나은 것

- controller와 view의 방향(stage-controller.ts:22-58): `StageView` 인터페이스는 controller가 갖고 있고, view는 그 타입만 가져옵니다(stage-view.ts:9는 `import type`입니다). 이는 의존을 뒤집은 올바른 방향이므로, 의뢰에 적힌 "stage-view가 stage-controller를 import함"은 문제가 아닙니다. controller에는 DOM이 없고, `send`, `now`, `reducedMotion`을 주입받으며, stage-controller.test.ts의 40여 개 테스트가 가짜 view로 상태 기계를 촘촘히 지킵니다. 인터페이스가 메서드 17개로 넓기는 하지만, 구현이 하나뿐이라 여러 인터페이스로 쪼개도 얻는 것이 적습니다.
- controller의 단계 기계(idle, spinning, asking, holding, settling): 기능 4의 두 박자 맞굴림에는 새 단계와 새 메시지가 필요할 것입니다. 하지만 규칙이 아직 정해지지 않았으므로, 지금 일반화하면 맞지 않는 추상화가 됩니다. 규칙이 정해질 때 단계를 하나 더하는 편이 쌉니다. 그때는 3D 판(TableStage)에 모든 주사위를 한 번에 멈추는 `settle`만 있어서 "상대 주사위만 먼저 멈춤"을 할 수 없다는 점이 더 큰 제약이 됩니다(stage3d 영역).
- stage-layout.ts: DOM이 없는 순수 계산이고, stage-layout.test.ts의 11개 테스트가 넓은 창 크기 범위를 지킵니다. B4에서 말한 CSS 값 맞추기만 정리하면 됩니다.
- stage-themes.ts: 테마를 `Record<ThemeId, ThemeLook>` 표 하나로 둡니다. 새 테마를 더하면 타입 검사가 빠진 곳(core의 THEME_IDS와 scene-prefs 이름표, stage3d의 SKINS)을 컴파일 단계에서 알려 줍니다. 페이지 쪽에서는 이 파일에 한 줄을 더하고 그림을 넣으면 됩니다. 결과 모양 같은 필드는 필요할 때 더하면 됩니다.
- encounter-fx.ts와 encounter-plate.ts: 판과 독립된 등장 연출이고, 판이 없는 좁은 창에서도 돕니다. 시간 상수와 CSS가 한 파일 안에서 `at(ms)`로 이어져 있어서, 시간과 CSS를 잘 묶은 본보기입니다. 인카운터 종류는 `ENCOUNTER_COPY`와 `ENCOUNTER_RGB`에서 흘러오므로, 기능 3에서 종류를 더해도 페이지 쪽은 고칠 것이 거의 없습니다. shadow import(B8)만 고치면 됩니다.
- stage-loader.ts와 main.ts: 작고 한 가지 일만 합니다.
- `retrigger` 같은 작은 도우미가 두 파일에 따로 있는 것: 합쳐도 얻는 것이 거의 없습니다.

## 다른 영역 검토자에게 넘길 경계 문제

- frame과 messages 담당: src/frame/stage-link.ts:45-48의 PLAYED_TIMEOUT_MS(8000)는 페이지의 도입(2.2초), 굴림(1.55초), 결과(0.85초) 길이에 주석으로만 기대고 있습니다. 페이지 시간표(B2)를 core 상수로 올리면 두 맥락이 같은 값을 보게 할 수 있습니다.
- frame 담당: src/frame/panel-view.ts:140의 등급 분류(high/low)와 35, 104의 운과 액운 설명 문구가 page와 따로 있습니다(B3, B9).
- stage3d 담당: src/stage3d/emphasis.ts:16의 등급 분류와 table-stage.ts의 등급 색이 page와 따로 있습니다(B3, B9). 기능 4(두 박자 맞굴림)에는 `TableStage`가 주사위를 편마다 따로 멈추는 API가 필요하므로, 1628줄짜리 table-stage.ts를 나누는 일과 함께 보아야 합니다.
- core 담당: core/stage-state.ts:4가 room-state를 가져와 `toStageState`와 `toStageRoll`을 만듭니다. page는 stage-state의 타입만 쓰므로 페이지 묶음에는 영향이 없습니다. 다만 "판에 보내는 계약"과 "방 상태에서 계약을 만드는 변환"이 한 파일에 있는 것은 core 쪽에서 판단할 일입니다. `isFreshEncounter`(B7), `resultTone`(B3), `answer-colors`(B9)를 core에 두자는 제안도 core 검토와 맞춰야 합니다.
- 선택자 담당: src/page/stage-main.ts:27의 `CHAT_FRAME`과, `OURS`에 빠진 `zeta-dice-stage`, `zeta-dice-fx`가 있습니다(B5).
- 테스트와 스크립트 담당: scripts/shots-intro.mjs:216은 페이지의 `typeMs`와 `meTypeMs`를 숫자로 다시 적고 있어서, 시간을 바꾸면 소리 없이 어긋납니다. scripts/check-extension.mjs는 판의 class 이름과 data 속성(.caption, .foe-say, .cues, data-full, data-vfx, data-roll-enc 등)에 28군데 기대고 있으므로, B1과 B3에서 DOM을 바꿀 때 함께 고쳐야 합니다.

