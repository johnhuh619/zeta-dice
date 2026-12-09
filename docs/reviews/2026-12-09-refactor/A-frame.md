# 영역 A 검토: 채팅 프레임 콘텐츠 스크립트(src/frame, src/zeta/selectors.ts)

검토일 2026-12-09. 읽기 전용 검토이며 저장소의 파일과 git 상태는 바꾸지 않았습니다. `npx vitest run`은 22개 파일, 345개 테스트가 모두 통과했습니다. Playwright 검사는 돌리지 않았습니다.
표기: **확인**은 코드나 실행으로 본 것, **추측**은 코드에서 짐작한 것입니다.

## 결론

프레임 영역의 응집도 문제는 거의 모두 `DiceApp`(dice-app.ts, 637줄)에 몰려 있습니다. 한 클래스가 방 상태, 저장, 눈 뽑기, 굴림 흐름, 지문 상태, 전송 확인, 이벤트 배선, 판 통로를 플래그 여섯 개로 함께 다루고, 저장소와 입력창 모듈을 바로 import해서 갈아 끼울 틈이 없습니다. 감시기(EncounterWatch, SceneWatch)는 host 주입으로 잘 나뉘어 있지만, 마지막 턴을 읽는 DOM 규칙은 두 파일과 스크립트 둘에 복사되어 있고, 결과 요약("상대 X 대 나 Y")과 지문 상태 규칙도 패널, 띠, 배지에 따로 있습니다. DiceApp에는 단위 테스트가 없으므로, 먼저 포트를 주입하고 특성 테스트를 만든 다음 그 위에서 쪼개는 순서를 권합니다.

## DiceApp이 맡은 책임(확인)

dice-app.ts는 frame 모듈 11개(badges, dice-button, encounter-watch, insert-verdict, panel-view, result-strip, roll-panel, scene-watch, send-watch, stage-link, storage)와 zeta/selectors, core 모듈 다섯, messages를 import합니다. 사전 조사의 "13개"는 selectors와 messages까지 센 값으로 보입니다. 필드는 17개입니다(51~79줄). 최근 frame 커밋 30개 가운데 14개가 이 파일을 건드렸습니다. frame에서 가장 자주 바뀌는 파일입니다.

| # | 책임 | 위치(dice-app.ts) |
|---|---|---|
| 1 | 방 상태 보관과 저장, 내가 쓴 값의 되울림 거르기, 하루 운 채우기 | 51~52, 66, 147~171, 606~624 |
| 2 | 켜짐 스위치 둘(전체, 인카운터) | 53, 73, 135~145 |
| 3 | 패널 모드 상태기계(closed, hint, ready, result)와 힌트 타이머 | 39, 54~60, 64, 283~362, 373~406 |
| 4 | 눈 뽑기 규칙(주사위 수, 뽑는 순서, id 만들기) | 437~474(446~449, 453) |
| 5 | 굴림 흐름과 연출 장소 고르기(판 또는 패널), 낭독 | 241~250, 477~546 |
| 6 | 지문 상태 판정(present, missing, copied 유지 규칙) | 395~423, 529~533 |
| 7 | 입력창 읽기(비었는지, 막혔는지) | 91, 289~295, 379~380, 408~413, 427~431 |
| 8 | 전송 확인의 보조 신호, 말풍선 data-key 잇기 | 61~63, 105~106, 548~602, 615~617 |
| 9 | 문서 이벤트 배선(pointerdown, keydown, input, focusout, blur) | 105~125 |
| 10 | 판 통로(publish, 판의 부탁 받기) | 71, 130~133, 196~214, 252~265 |
| 11 | 인카운터 host와 등장 연출 건너뛰기 창 | 43, 74~77, 87~96, 216~230 |
| 12 | 장면 host(설정 읽기 어댑터) | 78~79, 97~104 |
| 13 | 화면 맞추기(버튼, 패널, 띠, 배지)와 걷기 | 173~192, 232~235, 267~279, 626~632 |

권하는 모양(이름은 제안):

```mermaid
flowchart TD
  main[main.ts: 포트 만들기, 데모 여부 결정] --> app[DiceApp: 조정자, StageRequests 구현]
  app --> session[RoomSession: 방 상태, 저장, 운 채우기, 굴림 커밋]
  app --> flow[RollFlow: 굴림 단계와 패널 모드]
  app --> sends[SendTracker: 전송 확인 두 신호, data-key 잇기]
  app --> surfaces[FrameSurfaces: 버튼, 패널, 띠, 배지 그리기]
  app --> enc[EncounterWatch]
  app --> scene[SceneWatch]
  session --> store[(RoomStore 포트)]
  session --> draw[core/roll-draw.ts]
  flow --> composer[(Composer 포트)]
  sends --> gesture[zeta: isSendGesture]
  enc --> turns[zeta/turns.ts]
  scene --> turns
```

## 문제 목록

### A1. DiceApp 한 클래스가 열세 가지 책임을 맡음(우산 항목)
- **위치**: src/frame/dice-app.ts:50~633
- **문제(응집도)**: 위 표대로 성격이 다른 일이 한 클래스에 있습니다. 같은 필드를 여러 책임이 함께 고칩니다. 예를 들어 `busy`는 굴림 흐름(467, 530), 패널 갱신(397), 판 부탁(254, 262), 전송 확인(568), 인카운터 권하기(91)가 모두 읽습니다. `status`는 패널(291, 311), 띠(421), 굴림 끝(529)이 씁니다.
- **기능을 붙일 때**: 기능 4(두 박자 맞굴림), 6(시연 모드), 1(새 결과 연출) 모두 이 파일의 여러 구획을 함께 고쳐야 합니다. 구체적인 수는 A2, A4, A5에 적었습니다.
- **고친 모습**: 위 그림처럼 나눕니다. DiceApp은 200줄 안팎의 조정자로 남겨 이벤트를 받고, 하위 객체를 부르고, `publish`를 하도록 합니다. 실제 순서는 A2(포트와 테스트), A3, A4, A5 순입니다.
- **위험과 공수**: L. 위험은 중간입니다. 굴림 끝(515~535)과 전송 확인(585~602)에 타이밍 경쟁을 막는 조건이 있어서, 옮기다가 순서가 바뀌면 다른 방 입력창에 지문을 붙이는 회귀가 날 수 있습니다.
- **지켜 주는 테스트**: 단위 테스트는 없습니다(확인: tests/ 어디에도 DiceApp import가 없음). scripts/check-harness.mjs(Playwright)가 굴림, 삽입, 전송, 배지, 운, 내려놓기 흐름을 85~247줄에서 검사합니다.
- **깨질 테스트**: 없습니다(DiceApp 단위 테스트가 없음).

### A2. 저장소, 입력창, 전송 감시를 바로 import해서 갈아 끼울 틈이 없음
- **위치**: dice-app.ts:29(storage import), 93~95, 99~101, 105~106, 153, 337, 529, 543, 623. main.ts:18~59.
- **문제(결합도)**: `loadRoom`, `saveRoom`, `loadValue`, `saveValue`(chrome.storage), `insertVerdict`, `removeVerdicts`(실제 입력창), `watchSends`, `watchAnySend`(문서 리스너)를 모듈 함수로 바로 부릅니다. 반면 같은 클래스 안에서 `random`(83), `judge`(89), `stage`(130)는 주입됩니다. 같은 클래스가 주입과 직접 호출을 섞어 씁니다. 눈 id는 주입한 `random`이 아니라 `Math.random`과 `Date.now`로 만듭니다(453).
- **기능을 붙일 때**: 기능 6(메시지를 보내지 않는 30초 시연)은 저장하지 않고, 입력창에 붙이지 않고, 전송을 흉내 내야 합니다. 지금은 위 아홉 곳에 `if (demo)`를 넣거나 chrome 전역을 바꿔치기해야 합니다. 포트가 있으면 main.ts에서 데모용 구현만 넘기면 됩니다.
- **고친 모습**: 생성자 인자를 `DiceAppDeps { doc; random; now; rooms: RoomStore; kv: KeyValueStore; composer: Composer; sends: SendSource; judge }`로 바꿉니다. `RoomStore { load(roomId); save(roomId, state) }`, `Composer { read(): ComposerState; insert(verdict): Promise<InsertResult>; remove(); focus() }`, `SendSource { onSend(cb: (text) => void) }`. 기본 구현은 지금 함수를 감싸는 얇은 어댑터(frame/ports.ts)입니다. 이 포트로 `tests/dice-app.test.ts` 특성 테스트(굴림, 삽입 실패 시 패널 열기, 방 바뀜 중 굴림 끝, 전송 확인 두 신호)를 먼저 씁니다.
- **위험과 공수**: M. 기계적인 옮김이라 위험은 낮습니다.
- **지켜 주는 테스트**: 단위 테스트 없음. check-harness.mjs.
- **깨질 테스트**: 없음.

### A3. 눈 뽑기 규칙이 프레임 클래스 안에 있음
- **위치**: dice-app.ts:443~449(주사위 수와 뽑는 순서), 453(id). 순서의 짝은 core/stage-state.ts:131~141(toStageRoll의 faces 순서).
- **문제(응집도, 결합도)**: "상대 주사위부터 뽑는다, 운을 걸면 내 쪽에 하나 더, 액운이면 상대 쪽에 하나 더, 겹치면 지운다"는 규칙인데 core가 아니라 DiceApp의 비공개 메서드에 있습니다. 판의 faces 순서와 맞아야 한다는 약속은 주석(445)으로만 묶여 있습니다.
- **기능을 붙일 때**: 기능 4의 두 박자 맞굴림은 상대 눈을 먼저 뽑아 보여 주고, 운을 걸지 정한 뒤 내 눈을 뽑습니다. 지금 구조로는 commitRoll을 둘로 쪼개면서 DiceApp 안의 규칙 코드를 다시 써야 합니다. 위험을 고르는 내기 모드도 주사위 수 규칙을 바꾸므로 같은 곳을 건드립니다.
- **고친 모습**: `core/roll-draw.ts`에 `drawFoe(random, pick)`, `drawMe(random, pick)`, `drawDice(random, pick) => { foe, face, second? }`를 두고 순서 약속을 그 파일 주석과 테스트로 묶습니다. id 만들기는 `now`와 `random`을 받는 `rollId(now, random)`로 옮깁니다(A2의 주입과 함께).
- **위험과 공수**: S. 위험은 낮습니다. 단, id 만들기를 주입한 random으로 바꾸면 눈을 뽑는 random 소비 순서가 바뀔 수 있으니 `Math.random`을 그대로 쓰는 쪽으로 옮겨야 동작이 같습니다.
- **지켜 주는 테스트**: tests/dice.test.ts(rollFace, diceCount), tests/room-state.test.ts(startRoll). 뽑는 순서 자체를 지키는 테스트는 없습니다.
- **깨질 테스트**: 없음.

### A4. 굴림 흐름의 단계가 플래그 조합에 숨어 있음
- **위치**: dice-app.ts:54~60, 64(mode, bet, busy, rolling, status, confirmDrop, hintTimer). 이 조합을 읽는 조건: 254, 262, 275, 397~404, 418~422, 439, 523~533, 568.
- **문제(응집도)**: "굴리는 중, 붙이는 중, 보내기를 기다리는 중" 같은 단계가 타입으로 드러나지 않고 `busy && rolling && room.pending && mode`의 조합으로만 있습니다. 같은 뜻의 조건이 여러 번 따로 적혀 있습니다(`this.busy || this.room.pending`이 254, 262, 439에 따로 있음). 어떤 조합이 가능한지 코드에서 한눈에 볼 수 없습니다.
- **기능을 붙일 때**: 기능 4(두 박자)는 "상대 눈을 보였고 운을 걸지 고르는 중"이라는 새 단계를 넣어야 합니다. 지금은 플래그를 하나 더 만들고 위 조건 여덟 곳을 모두 다시 따져야 합니다. 바깥으로는 core/stage-state.ts의 CanRoll, messages.ts의 RollReply, stage-link.ts, panel-view.ts의 PanelView까지 최소 다섯 파일이 함께 바뀝니다(추측: 페이지 쪽은 별도). 기능 6(시연)도 단계를 대본으로 몰아가려면 단계가 드러나 있어야 합니다.
- **고친 모습**: `frame/roll-flow.ts`에 `RollPhase = idle | rolling{rollId,onStage} | inserting{rollId} | awaitingSend{rollId,status}`를 두고, 패널 모드(`closed|hint|ready|result`)는 따로 둡니다. 단계 전이는 순수 함수(`startRolling`, `finishRolling`, `inserted(result)`, `sent`)로 만들어 테스트합니다. `syncStrip`의 보일지 말지(275)는 `stripVisible(phase, mode, stageReady)` 하나로 모읍니다.
- **위험과 공수**: M~L. 위험은 중간입니다. finishRoll의 "방이 바뀌었으면 붙이지 않음"(518~522)과 "판이 사라졌으면 패널로"(523~533)를 그대로 옮겨야 합니다.
- **지켜 주는 테스트**: 단위 테스트 없음. check-harness.mjs.
- **깨질 테스트**: 없음.

### A5. 전송 확인이 세 곳에 나뉘고, 감시 함수 둘이 거의 똑같음
- **위치**: send-watch.ts:20~61과 68~103(같은 click, keydown 리스너와 폴링을 두 벌 등록), dice-app.ts:61~63, 105~106, 548~602, 615~617(보조 신호와 data-key 잇기), badges.ts:55~71(찾은 지문을 돌려줌), encounter-watch.ts:250~254, 278~281(인카운터 쪽의 보냄 판단).
- **문제(응집도, 결합도)**: "보냈다"를 판단하는 기본 신호는 send-watch에, 보조 신호와 `sentAwaitingKey`, `maxSeenIndex`는 DiceApp에 있습니다. send-watch 머리 주석(8줄)이 "보조 신호는 dice-app.ts가 확인합니다"라고 적어 책임이 갈라졌음을 스스로 밝힙니다. 기본 신호도 `watchSends`와 `watchAnySend`가 리스너 넷과 타이머 둘로 같은 동작을 따로 감시합니다.
- **기능을 붙일 때**: 기능 7(전송 버튼이나 Enter 동작이 바뀜)에서는 send-watch.ts의 두 함수 네 곳(49, 56~57, 91, 98~99)을 고쳐야 합니다. 기능 6(시연)은 보냄을 흉내 내야 하는데 들어갈 입구가 둘이고, 하나는 DiceApp 안에 있습니다.
- **고친 모습**: `frame/send-tracker.ts`. `watchSendGesture(doc, (textBefore) => void)` 하나가 보냄을 알리고, `SendTracker`가 대기 중인 지문과 견주기, afterIndex, data-key 기다리기를 맡아 `onSent(rollId, key | null)`, `onKeyed(rollId, key)`를 냅니다. DiceApp은 그 결과를 core의 confirmSent, attachMessageKey에 넘기기만 합니다. EncounterWatch.userSent도 같은 `onSend`를 받습니다(지금과 같음).
- **위험과 공수**: M. 위험은 중간입니다. 지금 `watchSends`는 폴링 중에 대기 판정이 바뀌면(stillSame) 멈추는데(35, 39), 하나로 합칠 때 이 조건을 완료 시점 검사로 옮겨야 동작이 같습니다.
- **지켜 주는 테스트**: send-watch 단위 테스트는 없습니다. encounter-watch.test.ts는 userSent를 직접 부릅니다(407~463). check-harness.mjs 141~153이 보냄, 배지, 운 증가를 검사합니다.
- **깨질 테스트**: 없음.

### A6. 마지막 턴을 읽는 DOM 규칙이 두 파일과 스크립트 둘에 복사됨
- **위치**: encounter-watch.ts:70~102(readTail), 108~113(readTurnLines), 122~125(isGenerating). scene-watch.ts:4(isGenerating을 encounter-watch에서 import), 54~72(readFoe가 같은 정렬, 거꾸로 훑기, 번호 건너뜀 규칙을 다시 씀). scripts/shots-encounter.mjs:18~24, scripts/shots-intro.mjs:108~114.
- **문제(결합도, 응집도)**: 턴 묶는 규칙(data-index로 정렬하고, 내 메시지를 만나거나 번호가 건너뛰면 끊음)이 제타 DOM 해석인데 selectors.ts 밖 두 모듈에 복사되어 있습니다. scene-watch 주석(48~49)은 "턴을 묶는 방법은 인카운터(readTail)와 같습니다"라고 적지만 코드는 공유하지 않습니다. 장면 모듈이 받는 중 판단 하나 때문에 인카운터 모듈에 의존합니다.
- **기능을 붙일 때**: 기능 7(제타가 턴 구조나 가상 목록 번호를 바꿈)이면 src 두 파일과 스크립트 두 파일을 함께 고쳐야 하고, 하나를 빠뜨리면 인카운터와 장면이 서로 다른 턴을 봅니다. 기능 3(판단 규칙 추가)에서는 encounter-watch를 열 때마다 DOM 읽기 코드 100줄을 함께 보게 됩니다. 기능 5(지난 굴림 재생, 장르별 등장)도 같은 턴 읽기를 씁니다.
- **고친 모습**: `src/zeta/turns.ts`에 `sortedMessages(doc)`, `lastCharacterTurn(doc, { skipTrailingUser })` → `{ items, asked, trailingUser }`, `isGenerating(doc, asked)`를 둡니다. readTail과 readFoe는 그 위에서 각자 결과를 만듭니다. 스크립트는 빌드된 함수를 쓰거나 주석으로 이 파일을 가리킵니다.
- **위험과 공수**: S~M. 순수 함수이고 테스트가 두터워 위험은 낮습니다.
- **지켜 주는 테스트**: encounter-watch.test.ts "마지막 말풍선 읽기" 7개(100~183), scene-watch.test.ts "화면에서 상대 읽기", "인물 단위로 읽기" 15개(60~210).
- **깨질 테스트**: encounter-watch.test.ts:5와 scene-watch.test.ts:4가 readTail, readTurnLines, readFoe를 frame 경로에서 import합니다. 원래 파일에서 다시 내보내면 깨지지 않습니다. 동작 단언은 그대로 둘 수 있습니다.

### A7. selectors.ts 밖으로 새는 제타 DOM 지식
- **위치와 증거(확인)**:
  - scene-watch.ts:116~118. `item.querySelectorAll('p')`, `item.querySelector('p')`로 문단 요소를 바로 찾습니다. 같은 지식이 selectors.ts:135~153(messageParagraphs, readParagraph)에 있습니다.
  - dice-button.ts:87~94 slotBeforeSend. 입력 상자 안의 "전송 버튼을 품은 묶음" 구조를 가정합니다.
  - send-watch.ts:49, 56~57, 91, 98~99. 보내는 동작(전송 버튼 안의 클릭, Shift 없는 Enter)을 두 번 정의합니다.
  - 입력창을 쓸 수 있는지 보는 조건 `!textarea || disabled || readOnly`가 dice-app.ts:380, 412, 429와 insert-verdict.ts:43, 76에 따로 있습니다. dice-app.ts:295만 `!textarea.disabled`로 readOnly를 빼고 봅니다. 추측: 그 뒤 view()가 blocked를 돌려주므로 보이는 동작은 같지만, 흩어진 조건이 이미 어긋나기 시작했다는 증거입니다.
- **기능을 붙일 때**: 기능 7. 입력창이 contenteditable로 바뀌거나 읽기 전용 신호가 달라지면 다섯 곳을 고쳐야 합니다. 보내는 동작이 바뀌면 두 곳을 고쳐야 합니다.
- **고친 모습**: selectors.ts에 `composerState(doc): { kind: 'missing' } | { kind: 'blocked' } | { kind: 'open'; textarea; value }`, `isSendGesture(event)`, `looseParagraphs(item, blocks)`, `diceButtonSlot(composer, send)`를 더합니다. 파일을 여러 개로 쪼갤 필요는 없습니다.
- **위험과 공수**: S. 위험은 낮습니다.
- **지켜 주는 테스트**: dice-button.test.ts 6개, scene-watch.test.ts, insert-verdict.test.ts 6개, badges.test.ts.
- **깨질 테스트**: 없음.

### A8. 결과 요약("상대 X 대 나 Y", 차이, 대성공 여부)을 다섯 군데서 따로 셈
- **위치**: panel-view.ts:139~141(crit), 162~182(rollDetail), 246~264(announceText)는 `diceOf(...).foe[foeChosen ?? 0]`으로 상대 눈을 구합니다. result-strip.ts:54와 badges.ts:139~144는 `foe && foeFinal`로 구합니다. core/stage-state.ts:146, 180은 `foe ? foeFinal ?? null : null`로 구합니다. "상대 X 대 나 Y" 문자열은 panel-view.ts:165, 258, result-strip.ts:174, badges.ts:140, 144에서 따로 만듭니다.
- **문제(응집도)**: 같은 요약을 세 가지 방법으로 셉니다. 추측: normalizeRoom이 두 값을 맞춰 두므로 지금 결과는 같겠지만, 그것을 보장하는 테스트는 없습니다.
- **기능을 붙일 때**: 기능 1(세로 판정 카드)과 기능 5(지난 굴림 재생)는 PendingRoll이나 RollRecord에서 같은 요약을 또 만들어야 합니다. 지금이라면 여섯 번째 사본이 생깁니다. 대실패를 어둡게 보이는 규칙도 panel-styles.ts:117~118과 result-strip.ts:99~100에 따로 있습니다.
- **고친 모습**: `core/roll-summary.ts`에 `summarizeRoll(roll: PendingRoll | RollRecord) => { me; foe | null; diff | null; extra: 'bet' | 'curse' | 'washed' | null; answer; crit }`를 둡니다. 글로 바꾸는 일은 `frame/roll-text.ts`의 `eyesText(summary, 'short' | 'spoken')`가 맡습니다. stage-state도 같은 요약을 쓰게 하는 일은 core 검토자 몫입니다.
- **위험과 공수**: S~M. 위험은 낮습니다. 문자열을 정확히 단언하는 테스트가 많아 회귀가 바로 드러납니다.
- **지켜 주는 테스트**: roll-panel.test.ts(.detail 문자열, announceText), result-strip.test.ts(stripParts), badges.test.ts(data-label), check-harness.mjs 126, 133, 150.
- **깨질 테스트**: result-strip.test.ts:22~32가 `stripParts` 결과를 `toEqual`로 통째 비교합니다. StripParts 모양을 바꾸면 깨지므로 모양은 유지하는 것이 좋습니다.

### A9. 지문 상태(ResultStatus)의 주인과 규칙이 흩어짐
- **위치**: 타입은 panel-view.ts:8~15에 있고 dice-app.ts:23, result-strip.ts:5, tests/result-strip.test.ts:4가 거기서 가져갑니다. 문구표는 panel-view.ts:212~220(STATUS_TEXT)과 result-strip.ts:35~43(TEXT) 두 벌입니다. "다시 붙일 수 있음"은 panel-view.ts:229와 result-strip.ts:51에, "붙이기 실패"는 dice-app.ts:402, 421, 532에 따로 있습니다.
- **문제(응집도)**: 상태 규칙이 화면 파일 하나(panel-view)에 묶여 있어서, 띠와 DiceApp이 패널 화면 파일에 의존합니다. 이어 갈 상태를 고르는 규칙 둘이 미묘하게 다릅니다. refreshPanel(400~403)은 now가 present일 때 inserted를 유지하지만, stripStatus(421)는 유지하지 않습니다. 의도인지 코드에 적혀 있지 않습니다.
- **기능을 붙일 때**: 기능 1(새 결과 연출)이나 기능 8(좁은 창의 다른 결과 표시)에서 세 번째 화면이 생기면 문구표와 규칙을 또 복사하게 됩니다.
- **고친 모습**: `frame/verdict-status.ts`에 타입, `canReinsert`, `insertFailed`, `panelStatus(prev, now)`, `stripStatus(prev, now, busy)`를 둡니다. 두 규칙이 다르다는 점은 함수 이름과 테스트로 드러냅니다. 문구표는 화면마다 길이가 달라 두 벌로 두어도 되지만, 키 목록은 같은 타입을 쓰게 합니다.
- **위험과 공수**: S. 위험은 낮습니다.
- **지켜 주는 테스트**: result-strip.test.ts(상태별 동작), roll-panel.test.ts.
- **깨질 테스트**: result-strip.test.ts:4의 타입 import 경로만 바뀝니다(다시 내보내면 그대로 둘 수 있음).

### A10. 인카운터 등장 연출의 건너뛰기 창이 페이지 연출 길이와 따로 놂
- **위치**: dice-app.ts:43(FX_WINDOW_MS = 1400), 76~77, 107~116, 217~230. 짝: src/page/encounter-fx.ts:19(FX_MS = 1250).
- **문제(결합도)**: 프레임은 등장 연출이 언제 끝나는지 상수로 짐작하고, 페이지는 자기 연출 길이를 따로 들고 있습니다(확인). 두 값을 잇는 코드나 주석은 없습니다. 추측: 1400은 1250에 여유를 더한 값입니다. 이 정책은 인카운터 표시 정책인데 DiceApp 안에 있습니다.
- **기능을 붙일 때**: 기능 5(장르별 등장 연출)로 연출 길이가 테마마다 달라지면, 프레임 상수를 페이지와 맞춰 함께 고쳐야 하고, 길이가 여럿이면 프레임이 테마까지 알아야 합니다.
- **고친 모습**: 쉬운 길은 연출 길이를 core/encounter.ts나 messages.ts의 공유 상수로 옮기는 것입니다. 더 나은 길은 `StageLink.skipFx()`를 늘 보내고, 연출이 없을 때는 페이지가 무시하게 하는 것입니다(page/stage-main.ts:161의 fx.stop() 동작은 B 영역에서 확인 필요). 그러면 프레임은 창을 몰라도 됩니다. 두 번째 길은 메시지 수가 늘어나는 동작 변화이므로, 동작을 바꾸지 않는 이번 리팩토링에서는 첫 번째 길을 권합니다.
- **위험과 공수**: S. 위험은 낮습니다.
- **지켜 주는 테스트**: 없음.
- **깨질 테스트**: 없음.

### A11. 저장 키가 맥락마다 복사되고, 저장 변경을 나눠 주는 곳이 둘임
- **위치**: 'encounter-enabled'는 encounter-watch.ts:42, background.ts:18, popup.ts:30에 세 벌 있습니다. 'encounter-key'는 background.ts:19, popup.ts:31에, 'enabled'는 storage.ts:9, popup.ts:22에 있습니다. 'room:'은 storage.ts:10, 'enc:'은 encounter-watch.ts:45, 'encounter-status'는 core/encounter.ts:258(규칙 모듈)에 있습니다. 변경을 나눠 주는 일은 main.ts:51~55와 dice-app.ts:162~171에 나뉘어 있습니다. 되울림 거르기(ownWrites)는 dice-app.ts:66, 167, 622와 encounter-watch.ts:189, 226, 365에 두 벌 있습니다.
- **문제(결합도)**: 키 이름이 문자열 약속으로만 맥락 셋에 묶여 있습니다. main.ts는 키 하나를 얻으려고 encounter-watch를 import합니다(5줄).
- **기능을 붙일 때**: 기능 3(판단 모델 교체로 새 설정 키 추가)이면 popup, background, frame 세 파일에 같은 문자열을 넣어야 합니다. 기능 6(시연)은 저장소를 메모리로 바꿀 때 나눠 주는 곳 둘을 모두 고쳐야 합니다.
- **고친 모습**: `src/storage-keys.ts` 하나에 모든 키와 키 함수를 둡니다(core 아래나 src 바로 아래). frame에는 `frame/kv-store.ts`의 `KeyValueStore { get; set; watch(match, cb) }`와 되울림 거르기 `EchoGuard`를 둡니다. DiceApp.onStoredRoom의 나눠 주기는 각 감시기가 `watch`로 직접 구독하게 바꿉니다.
- **위험과 공수**: S. 문자열 값이 같으면 동작은 같습니다.
- **지켜 주는 테스트**: scene-watch.test.ts:216이 키 이름('me-portrait', 'stage-full', 'theme:room-1')을 그대로 단언합니다. 다른 키는 단언하는 테스트가 없습니다.
- **깨질 테스트**: 없음.

### A12. 판이 프레임에 부탁하는 일을 하나 더하려면 네 파일을 고침
- **위치**: messages.ts:11~43, stage-link.ts:25~33(StageRequests), 88~113(switch), main.ts:21~33(어댑터), dice-app.ts의 공개 메서드(241, 253, 261, 212). stage-link.ts:145~147은 수식 키를 거르는 화면 정책을 통로 안에 둡니다.
- **문제(결합도)**: main.ts의 어댑터는 메서드 이름만 옮겨 적는 코드입니다.
- **기능을 붙일 때**: 기능 4(두 박자의 "운을 걸고 내 눈 굴리기")와 기능 5(지난 굴림 재생 요청)는 부탁을 새로 만듭니다. 지금은 프레임 쪽에서만 네 파일을 고칩니다.
- **고친 모습**: DiceApp이 `StageRequests`를 구현하고 `connectStage(app, ...)`로 넘깁니다. 그러면 세 파일이 됩니다. 수식 키 거르기는 DiceApp의 keydown 처리로 옮깁니다.
- **위험과 공수**: S. 위험은 낮습니다.
- **지켜 주는 테스트**: stage-link 단위 테스트는 없습니다.
- **깨질 테스트**: 없음.

### A13. 프레임 화면 CSS의 같은 조각이 네 벌
- **위치**: 글꼴 목록은 panel-styles.ts:11과 result-strip.ts:62에, --muted는 panel-styles.ts:13과 result-strip.ts:63에 있습니다. 초점 링은 panel-styles.ts:41, result-strip.ts:82, dice-button.ts:18에, 화면 낭독기용 숨김은 panel-styles.ts:165, result-strip.ts:111, badges.ts:36에 있습니다. 주사위 면은 panel-styles.ts:103~105와 result-strip.ts:88~93에, 기본 강조색 #5B33F0은 theme.ts:6과 CSS 대체값 여러 곳에 있습니다.
- **문제(응집도)**: 화면 토큰 층이 없습니다. 띠의 CSS는 띠 파일 안에, 패널 CSS는 따로 파일에 있어 배치 규칙도 다릅니다.
- **기능을 붙일 때**: 기능 2(새 테마)에서 프레임 화면도 테마를 따르게 하려면 네 파일을 고쳐야 합니다. 지금은 프레임 화면이 제타 색을 따르고 테마는 판에만 쓰이므로(확인: theme.ts는 제타 색만 읽음) 당장 막히지는 않습니다. 기능 8(좁은 창)에서 크기를 바꿀 때도 같습니다.
- **고친 모습**: `frame/ui-css.ts`에 `FONT_STACK`, `SR_CSS`, `FOCUS_RING`, `dieCss(size)`, 색 변수를 두고 각 CSS 문자열이 끼워 씁니다. 띠 CSS도 이 방식으로 맞춥니다.
- **위험과 공수**: S. 시각 회귀 위험이 있지만 단위 테스트는 잡지 못합니다. Playwright 스크린샷으로 확인해야 합니다.
- **지켜 주는 테스트**: 없음(시각).
- **깨질 테스트**: 없음.

### A14. frame/shadow.ts와 frame/icons.ts가 사실상 공유 모듈인데 frame 아래 있음
- **위치**: page/stage-view.ts:6~7, page/encounter-fx.ts:3이 frame에서 import합니다.
- **문제(결합도)**: 페이지가 프레임 디렉터리에 의존합니다. 묶음은 따로 만들어지므로 실행에는 문제가 없지만, frame 파일을 고칠 때 페이지가 영향을 받는다는 것이 경로에서 보이지 않습니다.
- **기능을 붙일 때**: 기능 2와 1에서 아이콘을 바꾸면 프레임과 판이 함께 바뀝니다. 의도된 공유라면 그것을 경로로 드러내야 합니다.
- **고친 모습**: `src/ui/shadow.ts`, `src/ui/icons.ts`로 옮깁니다.
- **위험과 공수**: S. import 경로만 바뀝니다.
- **지켜 주는 테스트**: stage-view.test.ts가 간접으로 지킵니다.
- **깨질 테스트**: 없음(테스트가 이 두 파일을 직접 import하지 않음).

### A15. scanBadges가 그리기와 찾기를 함께 하고, "내 말풍선" 판단이 둘임
- **위치**: badges.ts:55~71, dice-app.ts:186, 580(한 sync에서 두 번 부를 수 있음). badges.ts:61은 `!isCharacterMessage`로 내 말풍선을 고르고, encounter-watch와 scene-watch는 `isUserMessage`(selectors.ts:97~109)로 고릅니다.
- **문제(응집도)**: 배지 그리기 함수의 반환값이 전송 확인 입력으로 쓰입니다. 같은 개념에 판단 함수가 둘이고 기준이 다릅니다. 프로필 그림이 없는 서술만의 캐릭터 답변은 배지 쪽에서는 내 말풍선으로 훑습니다(확인: selectors.ts:79 주석). 추측: 서술에 지문 글자가 나올 일이 드물어 지금은 문제가 드러나지 않습니다.
- **기능을 붙일 때**: 기능 7에서 말풍선 주인을 가리는 방법이 바뀌면 두 함수를 함께 고쳐야 하고, 어느 쪽을 써야 하는지 헷갈립니다.
- **고친 모습**: `findVerdictMessages(doc)`(읽기)와 `renderBadges(found, recordFor)`(쓰기)로 나눕니다. 두 판단 함수의 차이는 selectors.ts 주석에 이미 있으니, 이번 리팩토링에서는 합치지 말고 badges 쪽이 왜 isCharacterMessage를 쓰는지 한 줄 적어 둡니다. 합치는 것은 동작 변경이므로 별도 결정이 필요합니다.
- **위험과 공수**: S. 나누기만 하면 위험은 낮습니다.
- **지켜 주는 테스트**: badges.test.ts 11개, check-harness.mjs 171~188.
- **깨질 테스트**: badges.test.ts가 scanBadges를 직접 부릅니다. 이름을 유지하는 감싼 함수를 남기면 깨지지 않습니다.

### A16. 모듈 전역 상태(낮은 우선순위)
- **위치**: insert-verdict.ts:128~150(composing, 대기자. main.ts:18의 trackComposition이 켬), theme.ts:9(lastAccent).
- **문제(결합도)**: 숨은 전역이라 trackComposition을 부르지 않은 맥락(단위 테스트, 시연 모드)에서는 한글 조합 대기가 조용히 꺼집니다.
- **고친 모습**: A2의 Composer 구현이 조합 추적을 들고 있게 합니다.
- **위험과 공수**: S. 낮음.
- **지켜 주는 테스트**: insert-verdict.test.ts(조합 상황은 검사하지 않음).
- **깨질 테스트**: 없음.

## 중요도 순 상위 5개

1. **A2 포트 주입과 DiceApp 특성 테스트**(M). 다른 모든 DiceApp 쪼개기의 안전망이고, 기능 6(시연 모드)을 main.ts 한 곳의 선택으로 바꿉니다. A1의 첫걸음입니다.
2. **A4 굴림 단계를 타입으로 드러내기, A3 눈 뽑기 규칙을 core로**(A3은 S, A4는 M~L). 기능 4(두 박자, 내기 모드)가 바로 이 자리에 붙습니다. 지금은 플래그 조건 여덟 곳과 파일 다섯 개를 함께 따져야 합니다.
3. **A6 턴 읽기를 zeta/turns.ts로**(S~M). 기능 7(제타 DOM 변경)에서 고칠 곳이 src 둘과 스크립트 둘에서 한 곳으로 줄고, scene-watch가 encounter-watch에 기대는 고리가 끊깁니다. 테스트가 두터워 가장 안전하게 시작할 수 있습니다.
4. **A5 전송 확인을 SendTracker 하나로**(M). DiceApp에서 가장 까다로운 구획(전송 확인과 data-key 잇기)을 떼어 내고, 기능 6과 7의 입구를 하나로 만듭니다.
5. **A8 결과 요약을 core/roll-summary.ts로**(S~M). 기능 1(세로 판정 카드)과 5(재생)가 여섯 번째 사본을 만들지 않게 합니다.

그다음은 A11(저장 키), A10(연출 창), A9(지문 상태), A7(나머지 DOM 새는 곳), A12, A14, A13, A15, A16 순입니다.

## 손대지 않는 편이 나은 것

- **EncounterWatch와 SceneWatch의 host 주입 구조**(encounter-watch.ts:137~150, scene-watch.ts:131~137). 저장, 판단, 알림을 이미 주입받고, 테스트가 이 경계로 가짜를 넣어 30개 넘게 검사합니다. A6으로 DOM 읽기만 빼고 클래스 모양은 그대로 두는 편이 낫습니다. DiceApp이 따라야 할 본보기이기도 합니다.
- **stage-link.ts**. 통로 하나만 맡고, 판이 없을 때를 NO_STAGE 빈 객체로 처리합니다. A12의 작은 손질 말고는 나눌 이유가 없습니다.
- **insert-verdict.ts의 붙이기 전략**. 제타(React)의 입력창 다루기 지식이 한곳에 모여 있고 테스트 6개와 Playwright 세 구획이 지킵니다.
- **badges.ts의 감싸기 알고리즘**(splits WeakMap, 원래 글 노드 유지). 제타가 다시 그려도 깨지지 않게 다듬어진 섬세한 코드이고 테스트가 많습니다. A15의 읽기와 쓰기 나누기 말고는 건드리지 않는 것이 좋습니다.
- **panel-view.ts의 문자열 렌더링**. 순수 함수이고 화면 하나에 응집되어 있습니다. 템플릿 도구로 바꾸면 roll-panel 테스트와 check-harness의 선택자(.detail, .answer, .side)를 많이 깨면서 얻는 것은 적습니다. 예전 규칙(혼자 굴림) 분기도 저장된 기록을 보여 주려면 필요합니다.
- **selectors.ts의 원칙과 크기**. Tailwind 클래스를 쓰지 않고 data 속성과 구조만 쓰는 원칙이 좋습니다. 252줄이라 A7의 함수 몇 개를 더해도 한 파일로 충분합니다. OURS(우리 요소 이름)를 따로 떼는 것도 얻는 것이 적습니다.
- **main.ts의 requestAnimationFrame 묶음과 MutationObserver**, room-link.ts, storage.ts(키 말고는). 작고 한 가지 일만 합니다.
- **dice-button.ts**. 버튼 하나만 맡습니다. slotBeforeSend의 구조 가정만 A7로 옮기면 됩니다.

## 다른 영역 검토자에게 넘길 경계 문제

- **페이지(B)**: page/stage-view.ts:6~7과 page/encounter-fx.ts:3이 frame/shadow, frame/icons를 import합니다(A14). 프레임의 FX_WINDOW_MS 1400과 page/encounter-fx.ts:19의 FX_MS 1250이 묶여 있지 않습니다(A10). dice-fx-skip을 연출이 없을 때 받아도 안전한지 확인해 주세요(page/stage-main.ts:161).
- **core**: core/stage-state.ts의 toStageRoll과 journey(146, 180)가 상대 눈을 프레임 화면과 다른 방법으로 셉니다(A8). roll-summary를 core에 두면 stage-state도 그것을 쓰는 것이 맞습니다. core/encounter.ts:258의 ENCOUNTER_STATUS_KEY는 규칙 모듈에 있는 저장 키라 storage-keys로 옮길 후보입니다(A11). encounter-watch.ts:167~172의 judgeTurn은 순수 정책이라 core/encounter.ts로 옮길 수 있습니다(기능 3의 판단 모델 교체 때 core만 보면 되게).
- **messages.ts와 background, popup**: 'encounter-enabled', 'encounter-key', 'enabled' 키가 background.ts, popup.ts에 문자열로 복사되어 있습니다(A11). 두 박자 맞굴림(기능 4)은 CanRoll, RollReply, 새 stage 부탁 메시지의 계약 변경이 필요합니다(A4, A12).
- **테스트와 스크립트**: scripts/shots-encounter.mjs:18~24와 shots-intro.mjs:108~114가 readTail 규칙을 복사해 씁니다(A6). DiceApp, send-watch, stage-link, storage에는 단위 테스트가 없고 check-harness.mjs만 흐름을 지킵니다. 리팩토링 전에 A2의 특성 테스트를 먼저 만드는 것을 권합니다.

