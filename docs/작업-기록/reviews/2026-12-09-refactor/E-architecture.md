# 영역 E 검토: 전체 구조(가로지르는 관점)

검토 대상은 /Users/johnhuh619/projects/zeta-dice 의 커밋 31a32d7입니다(작업 트리에는 추적되지 않는 prototypes/ 폴더 둘만 있습니다). 저장소는 읽기만 했습니다. 단위 테스트(npx vitest run)는 22개 파일, 345개 테스트가 모두 통과했습니다. Playwright 검사(npm run check:*)는 돌리지 않았습니다.

표기: **[확인]** 은 코드를 읽거나 명령을 돌려 확인한 것이고, **[추측]** 은 구조를 보고 내린 판단이나 직접 해 보지 않은 예상입니다. 파일 경로는 저장소 루트 기준입니다.

## 결론

층의 방향은 대체로 바릅니다: core는 화면과 chrome API를 모르고, stage3d는 core의 타입만 보며, 순환은 stage3d 안의 타입 순환 하나뿐입니다[확인]. 확장을 어렵게 만드는 것은 층이 아니라 맥락 사이의 이음매입니다: 메시지를 보내는 코드가 여섯 곳에 흩어져 있고, 눈 뽑기와 굴림 생명주기가 단위 테스트 없는 DiceApp 한 클래스에 묶여 있으며, 결과와 도입 연출이 판 화면 클래스에 박혀 있고, 설정 키와 시간 상수가 맥락마다 복제되어 있습니다. 이 이음매를 아래 순서대로 풀면 기능 1, 3(모델 교체), 5, 7, 8을 붙일 때 건드리는 파일이 대략 절반으로 줄어든다고 봅니다[추측].

## 1. 층과 경계

### 1.1 import 방향 [확인]

src 아래 .ts 파일의 상대 경로 import를 모두 뽑아 영역 사이의 화살표를 세었습니다.

| 방향 | import 수 | 성격 |
|---|---|---|
| frame → core | 26 | 값과 타입 |
| frame → zeta | 10 | 선택자 |
| frame → messages | 4 | 계약 |
| page → core | 15 | 값과 타입 |
| page → messages | 3 | 계약 |
| **page → frame** | **3** | frame/shadow 2, frame/icons 1 (E1) |
| page → stage3d | 2 | 타입만. 실행 코드는 동적 import 한 군데(page/stage-loader.ts:19) |
| stage3d → core | 5 | 모두 타입 |
| popup → core | 5 | 값과 타입 |
| popup → messages, background → messages | 1, 1 | 계약 |
| messages → core | 2 | 타입 |
| core → 그 밖 | 0 | |

- 순환은 하나입니다: src/stage3d/table-stage.ts 와 src/stage3d/emphasis.ts(emphasis.ts:1이 TableRoll 타입을 table-stage에서 가져옴). 타입만 오가므로 실행에는 문제가 없습니다.
- core/stage-state.ts 가 core/room-state.ts 를 값으로 import하지만, dist/page.js 에서 normalizeRoom, refillDaily, startRoll, toStageState, judgeReply, judgeLocal 을 찾으면 0건입니다. 트리 셰이킹으로 묶음 크기 문제는 없습니다.

### 1.2 맥락과 통로

```mermaid
flowchart LR
  subgraph FR[채팅 프레임 frame.pingpong.ai]
    F[frame/*] --> Z[zeta/selectors]
  end
  subgraph PG[바깥 페이지 zeta-ai.io]
    P[page/*] -. 동적 import .-> S3[stage3d: dist/stage.js]
  end
  F -->|dice-*| BG[background]
  BG -->|stage-*| F
  P -->|stage-*, room-changed| BG
  BG -->|dice-*| P
  F -->|encounter-judge| BG
  BG -->|fetch| JEV[(jev 판단 모델)]
  PO[popup] -->|get-tab-room| BG
  ST[(chrome.storage.local)]
  F --- ST
  P --- ST
  PO --- ST
  BG --- ST
  P -. shadow, icons .-> F
```

백그라운드는 이름 접두사로 길을 정합니다(background.ts:101-110). dice- 로 시작하면 탭의 맨 위 프레임(판)으로, stage- 로 시작하면 탭 전체(프레임 스크립트만 답함)로 보냅니다.

### 1.3 공유 모듈의 자리

createShadowHost 와 아이콘은 맥락과 상관없는 화면 도구인데 frame 아래에 있어, page가 frame을 import하는 유일한 까닭이 됩니다(E1). 아이콘은 frame/icons.ts 와 page/stage-icons.ts 두 곳에 나뉘어 있고, "움직임 줄이기" 판정은 네 곳에서 각자 합니다. zeta/selectors.ts 는 잘 모여 있지만, 턴 읽기 알고리즘과 바깥 페이지의 iframe 선택자는 밖에 있습니다(E6).

## 2. 맥락 사이 자료 흐름

### 2.1 굴림 하나: 판을 눌렀을 때 [확인]

```mermaid
sequenceDiagram
  participant V as 판 화면(stage-view)
  participant C as 판 동작(stage-controller)
  participant B as 백그라운드
  participant F as 프레임(DiceApp)
  participant S as chrome.storage
  V->>C: press (누를 때마다 다시 빨라짐)
  Note over C: 380ms 쉬면 눈을 물음
  C->>B: stage-roll
  B->>F: stage-roll
  F->>F: commitRoll: 주사위 수 정하고 눈 뽑기, core startRoll
  F->>S: room:방id 저장 (그 전에 publish)
  F-->>C: dice-state (pending 포함, controller는 phase가 idle이 아니라 무시)
  F-->>C: RollReply roll=StageRoll (백그라운드 경유)
  C->>V: settle(roll), view가 TableRoll로 바꿔 3D 판에 넘김
  V->>V: 판정 주사위가 읽히는 순간 showResult
  C->>B: stage-played
  B->>F: stage-played (8초 안에 오지 않으면 프레임이 스스로 넘어감)
  F->>F: finishRoll: 입력창 끝에 지문 넣기, 띠에 알림
  F->>S: 전송 확인 뒤 기록 저장
```

1. 판 누름: src/page/stage-view.ts:280-296 의 pad 이벤트가 handlers.press 를 부르고, src/page/stage-main.ts:105 가 controller.press 로 잇습니다.
2. 눈 묻기: src/page/stage-controller.ts:266 이 { type: 'stage-roll' } 을 보냅니다.
3. 눈 뽑기: src/frame/dice-app.ts:241 rollFromStage → :437 commitRoll. 주사위 수와 뽑는 순서는 :443-449(프레임), 결과 계산은 src/core/room-state.ts:134 startRoll(core).
4. 저장: dice-app.ts:619 save → publish(판에 상태) → src/frame/storage.ts:22 saveRoom.
5. 답: toStageRoll(src/core/stage-state.ts:131)로 PendingRoll 을 StageRoll 로 바꿔 돌려줍니다.
6. 연출: StageRoll 은 stage-view.ts:853 tableRoll 에서 다시 TableRoll 로 바뀌어 stage3d로 갑니다. 같은 굴림이 세 모양(PendingRoll, StageRoll, TableRoll)을 거칩니다.
7. 끝 알림: stage-controller.ts:298 stage-played → src/frame/stage-link.ts:110 → dice-app.ts:248 finishRoll.
8. 지문과 띠: dice-app.ts:515-535 가 insertVerdict, strip.announce 를 부르고, 전송은 send-watch 와 followMessages(dice-app.ts:562)가 확인합니다.

### 2.2 상태마다 진실의 원천 [확인]

| 상태 | 원천 | 사본과 파생 | 관찰 |
|---|---|---|---|
| 운, 액운, 대기 판정, 기록 | chrome.storage 의 room:방id (프레임만 씀) | DiceApp.room(메모리), StageState 의 luck, cursed, pending, journey | 다른 탭의 변경은 onStoredRoom 으로 받고, 자기 쓰기는 ownWrites 로 거릅니다(dice-app.ts:66,167,622). 원천이 하나라 건강합니다. |
| 운 걸기(bet) | DiceApp.bet (저장하지 않음) | StageState.bet | 판의 운 단추는 stage-bet 로 프레임에 토글을 부탁합니다. 원천 하나. |
| 굴릴 수 있는지(can) | 프레임이 입력창을 보고 계산 | StageState.can | 원천 하나. |
| 눈 | 프레임의 commitRoll (crypto 난수) | PendingRoll → StageRoll → TableRoll | 판은 눈을 모르고 받은 대로 그립니다. 조작 방지라는 설계 의도와 맞습니다. |
| 연출 진행 | 판: StageController.phase, view.shownId | 프레임: rolling, busy, status 플래그와 stage-link 의 waiting(8초 상한) | 두 맥락이 각자의 시간 상수로 맞춥니다(E8). |
| 판이 준비됐는지 | 판: controller 가 있는지 | 프레임: stage-link 의 ready(dice-state 의 답으로 앎) | 프레임은 이것으로 띠와 패널 중 무엇을 쓸지 정합니다. |
| 전체 화면이 떠 있는지 | 판: view.full | 프레임: stage-link 의 fullOpen(stage-full 메시지) | 채팅 칸의 키를 판에 넘기려는 사본입니다. |
| 인카운터 | chrome.storage 의 enc:방id (EncounterWatch) | EncounterWatch.state, StageState.encounter, 판의 playedEncounter, view.encounterId, 프레임의 fxUntil, shownEncounterId | "방금 떴는지"를 프레임(1400ms 창)과 판(3000ms)이 따로 판단합니다(E8). |
| 마지막 판단 | chrome.storage 의 encounter-status | 팝업이 읽음 | 원천 하나. |
| 장면의 글(상대 말, 그림, 내 시도) | 화면(DOM)에서 매번 읽음, 저장하지 않음 | SceneWatch → StageState.scene → view(전체 화면을 여는 순간 고정) | 기록(RollRecord, room-state.ts:42-59)에 글이 없어 지난 굴림을 새로고침 뒤 재생하려면 제품 결정이 먼저 필요합니다. |
| 장면 설정(테마, 와이드/우측, 내 그림) | chrome.storage | SceneWatch 가 읽어 StageState.scene 에 실음 | 판만 쓰는 설정이 프레임을 거쳐 갑니다(E5). |
| 판 설정(판 켜기, 소리, 처음 안내) | chrome.storage | 판(stage-main.ts:167-185)이 직접 읽음 | 판에 닿는 설정의 길이 둘입니다(E5). |
| 켜짐(enabled) | chrome.storage | DiceApp.enabled, 꺼지면 StageState 가 null | 원천 하나. |

판 쪽의 StageState 는 stage-main, controller, view 세 곳에 있지만 같은 객체를 가리킬 뿐이라 진실이 갈라지지 않습니다.

### 2.3 인카운터 흐름 [확인]

프레임의 MutationObserver → DiceApp.sync → EncounterWatch.observe → readTail(DOM에서 마지막 턴 읽기, encounter-watch.ts:70) → 600ms 그대로면 settle → core beginTurn → askBackground(encounter-watch.ts:371) → background judge(키와 스위치를 저장소에서 읽고 jev 호출, background.ts:25) → JudgeReply(jev 점수 아홉 개) → 프레임 judgeTurn(:167, 점수면 core judgeReply, 실패면 core judgeLocal) → encounter-status 저장(팝업용) → raiseEncounter → enc:방id 저장 → DiceApp.onEncounterChanged(fxUntil 계산, 버튼 점, publish) → StageState.encounter → 판 stage-main followEncounter(:68, 3000ms 안이면 EncounterFx.play) 와 view 의 칩. 굴리면 commitRoll 이 encounterKind 를 PendingRoll 에 적고, StageRoll.encounter 로 판의 명판과 전환 띠 색이 됩니다.

판단 모델의 답 형식(jev 질문 이름별 점수)이 계약(messages.ts:67)과 core 규칙(encounter.ts:79)과 프레임(encounter-watch.ts:168)까지 들어와 있습니다(E10).

### 2.4 장면 흐름 [확인]

SceneWatch.observe → readFoe(scene-watch.ts:54, DOM에서 마지막 캐릭터 턴과 인물들) + 입력창의 시도(입력이 멈추면 읽음) + 장면 설정(저장소) → current()(:151) → StageState.scene → 판 view.renderScene, 전체 화면을 열 때 fillSays. readFoe 는 readTail 과 같은 턴 묶기 알고리즘을 다시 구현하고, isGenerating 은 encounter-watch 에서 가져옵니다(E6). 프레임이 "우측이면 말을 보내지 않는다"는 판의 배치 판단을 합니다(scene-watch.ts:152, E5).

## 3. 문제 목록

각 항목은 응집도나 결합도의 관점에서 무엇이 문제인지, 어떤 기능을 붙일 때 발목을 잡는지, 고친 모습, 위험과 공수, 지켜 주는 테스트, 깨질 테스트 순서로 적었습니다.

### E1. 화면 도구가 frame 폴더에 있어 page가 frame에 기댑니다

- **위치**: src/frame/shadow.ts:6, src/frame/icons.ts, src/page/stage-view.ts:6-7, src/page/encounter-fx.ts:3, src/page/stage-icons.ts. 움직임 줄이기 판정은 src/frame/dice-app.ts:635, src/page/stage-controller.ts:91, src/page/encounter-fx.ts:101, src/stage3d/table-stage.ts:1188 네 곳. retrigger 는 src/page/stage-view.ts:1041 에만 있습니다.
- **문제(결합도)**: page → frame 화살표 셋이 모두 맥락과 무관한 화면 도구 때문입니다[확인]. 프레임 화면에 맞춰 frame/icons.ts 를 고치면 판의 닫기 단추와 운 점이 함께 바뀝니다. 아이콘이 두 파일에 나뉘어 있어 새 아이콘을 어디 둘지 기준이 없습니다.
- **발목**: 기능 1(카드 연출), 5(등장 연출 일곱 묶음이 각자 그림자 DOM을 만듦)에서 판 쪽 새 파일마다 frame 을 import하게 되어 page → frame 화살표가 늘어납니다[추측].
- **고친 모습**: src/ui/shadow.ts(createShadowHost), src/ui/icons.ts(diceIcon, dieFace, luckPip, closeIcon 과 stage-icons 의 것), src/ui/motion.ts(prefersReducedMotion, retrigger). ui 는 DOM만 알고 core, chrome, zeta 를 모릅니다. frame 과 page 는 ui 를 쓰고 서로를 import하지 않습니다.
- **위험과 공수**: S. 파일 이동과 import 경로만 바뀌므로 위험이 낮습니다.
- **지켜 주는 테스트**: dice-button.test, roll-panel.test, result-strip.test, badges.test, stage-view.test 가 그림자 DOM 안을 읽어 간접으로 지킵니다.
- **깨질 테스트**: 없습니다. 테스트가 shadow.ts, icons.ts 를 직접 import하지 않습니다[확인].

### E2. 맥락 사이 메시지: 요청과 답의 형식이 이어져 있지 않고, 보내는 코드가 여섯 곳에 흩어져 있습니다

- **위치**: src/messages.ts:11-67. chrome.runtime.sendMessage 를 직접 부르는 곳은 src/frame/stage-link.ts:66, src/page/stage-main.ts:57, src/frame/encounter-watch.ts:371, src/frame/room-link.ts:16, src/page/main.ts:26, src/popup/popup.ts:156 입니다. 판 쪽 송신은 src/page/stage-main.ts:65,106,118,120 와 src/page/stage-controller.ts:180,266,298 로 두 파일에 나뉩니다. 길 정하기는 src/background.ts:101-110.
- **문제**: (결합도) StageController 가 ExtMessage 모양을 직접 알아(Send 타입, stage-controller.ts:60) 판의 동작 규칙이 크롬 메시지 형식에 묶여 있습니다. (응집도) 판 쪽 프로토콜이 stage-main(stage-hello, stage-bet, stage-dismiss, stage-full)과 controller(stage-roll, stage-poke, stage-played)로 갈라져 있습니다. send<T> 는 답의 형식을 부르는 쪽이 캐스팅하므로, 'stage-roll' 의 답이 RollReply 라는 사실을 타입이 보장하지 않습니다. 접두사 규칙은 주석으로만 지켜집니다. 그리고 저장소 키 'stage-full'(src/core/scene-prefs.ts:15)과 메시지 이름 'stage-full'(src/messages.ts:39)이 같은 글자입니다.
- **발목**: 기능 4의 두 박자 맞굴림은 "상대 눈 보기 → 운을 걸지 정하기 → 내 눈" 사이에 요청이 하나 더 필요합니다. 기능 5의 장면 재생, 기능 6의 시연 모드도 새 요청이나 가짜 상대가 필요합니다. 지금은 메시지 하나를 더할 때 messages.ts, 보내는 쪽, 받는 쪽 switch, 방향이 새로우면 background.ts 까지 3~4개 파일을 고치고, 답 형식이 어긋나도 컴파일러가 잡지 못합니다. 시연 모드는 stage-main 의 리스너와 controller 의 send 를 따로 가로채야 합니다[추측].
- **고친 모습**:
  - src/contract/messages.ts: 요청과 답을 한 표로 묶습니다. 예: type Requests = { 'stage-roll': { req: {}; reply: RollReply }; 'dice-state': { req: { state: StageState | null }; reply: StageReady }; ... }. 메시지 이름과 페이로드는 그대로 둡니다.
  - src/bridge.ts: ask(type, payload) 와 listen(handlers). 끊긴 연결의 try/catch 와 undefined 처리를 한곳에 둡니다. 여섯 곳의 직접 호출을 이것으로 바꿉니다.
  - src/page/frame-port.ts: interface FramePort { roll(); played(id); poke(); toggleBet(); dismissEncounter(); fullChanged(on); hello(ready); onState(cb); onRolled(cb); onFxSkip(cb); onFullKey(cb) } 와 구현 ChromeFramePort. StageController 와 stage-main 은 FramePort 만 받습니다. 시연 모드는 DemoFramePort 를 하나 더 만들면 됩니다. 프레임 쪽 stage-link.ts 는 이미 StageLink/StageRequests 라는 같은 모양의 포트이므로 bridge 만 쓰게 바꿉니다.
- **위험과 공수**: M. 이미 열려 있는 탭의 옛 스크립트와 맞도록 메시지 이름과 모양은 바꾸지 않습니다. 'stage-full' 겹침은 이름을 바꾸지 말고 계약 파일에 주석으로 못 박는 편이 안전합니다.
- **지켜 주는 테스트**: stage-controller.test(641줄)가 판 쪽 송신을 봅니다. stage-link, stage-main, background 는 단위 테스트가 없고 check-extension(Playwright)만 지킵니다[확인].
- **깨질 테스트**: tests/stage-controller.test.ts:3 이 ExtMessage, RollReply 를 import해 가짜 send 가 받은 메시지 객체를 비교합니다. FramePort 로 바꾸면 가짜 포트로 고쳐야 하는, 구현 세부에 묶인 부분입니다.

### E3. 판 계약 파일(core/stage-state.ts)에 계약, 변환, 테마 목록이 함께 있습니다

- **위치**: src/core/stage-state.ts:4(room-state import), :24(THEME_IDS), :31(FullMode 의 'big'), :131-186(toStageRoll, lineupFor, toStageState). src/core/scene-prefs.ts:1, src/messages.ts:2, src/popup/popup.ts:17, src/stage3d/skins.ts:2.
- **문제**: (응집도) 한 파일이 프레임과 판 사이의 자료 형식(StageState, StageRoll, StageScene), 방 상태를 그 형식으로 바꾸는 변환, 테마 목록이라는 세 가지 일을 합니다. (결합도) 판(page, stage3d)은 형식만 필요한데 이 파일이 room-state 를 import하므로, 저장 형식(PendingRoll)이 바뀌면 판 쪽 타입 검사도 흔들립니다. 팝업과 stage3d/skins.ts 는 테마 id 하나 때문에 판 계약 파일을 import합니다. 실행 묶음 크기에는 영향이 없습니다[확인].
- **발목**: 기능 2(테마 추가가 판 계약 파일을 건드림), 4(PendingRoll 이 바뀌면 계약 파일의 변환과 형식을 함께 고침), 5(재생용 형식 추가).
- **고친 모습**: src/contract/stage-dto.ts(타입, DEFAULT_SCENE, CAST_MAX 만. core 의 타입 말고는 import 없음), src/core/theme.ts(THEME_IDS, ThemeId, 그리고 scene-prefs.ts 의 THEME_LABELS), src/core/stage-map.ts(toStageState, toStageRoll, lineupFor. 프레임만 씀).
- **위험과 공수**: S. 이동만 하므로 위험이 낮습니다.
- **지켜 주는 테스트**: stage-state.test(181줄), scene-prefs.test, stage3d.test.
- **깨질 테스트**: import 경로만 바뀝니다(stage-state.test:3, scene-prefs.test:13, stage3d.test:4, stage-view.test:3, stage-controller.test:2). 구현 세부에 묶인 것은 아닙니다.

### E4. 저장소 키와 설정 읽기가 맥락마다 따로 있습니다

- **위치**: 'enabled' 는 src/frame/storage.ts:9 와 src/popup/popup.ts:22, 'encounter-enabled' 는 src/background.ts:18, src/frame/encounter-watch.ts:42, src/popup/popup.ts:30, 'encounter-key' 는 src/background.ts:19 와 src/popup/popup.ts:31, 'stage-enabled' 는 src/page/stage-main.ts:25 와 src/popup/popup.ts:24 에 있습니다. 'stage-sound', 'stage-rolled' 는 src/page/stage-main.ts:21-23, 'room:' 은 src/frame/storage.ts:10, 'enc:' 는 src/frame/encounter-watch.ts:45, 'encounter-status' 는 src/core/encounter.ts:258, 장면 설정은 src/core/scene-prefs.ts:14-17 입니다. 스크립트 여덟 개도 'room:', 'enc:', 'theme:' 같은 키를 글자로 씁니다(예: scripts/check-harness.mjs:53).
- **문제**: (결합도) 같은 키 문자열이 두세 파일에 복제되어 있어, 한 곳만 고치면 설정이 조용히 끊깁니다. "저장된 값이 false일 때만 꺼짐"이라는 해석도 src/frame/storage.ts:33, src/frame/encounter-watch.ts:44, src/background.ts:28, src/page/stage-main.ts:170-172, 팝업에 각자 있습니다. 읽는 방식도 셋입니다: 프레임은 storage.ts 감싸개를 쓰고, 판과 팝업은 chrome.storage 를 직접 부릅니다. 자기 쓰기를 거르는 ownWrites 기법도 DiceApp(dice-app.ts:66,167,622)과 EncounterWatch(encounter-watch.ts:189,226,365)에 두 벌 있습니다.
- **발목**: 기능 2(테마별 옵션), 5(방마다 장르), 6(시연 시작 신호), 8(배치 선택)이 모두 설정 키를 더합니다. 지금은 키 하나에 팝업, 읽는 맥락, 경우에 따라 백그라운드까지 2~3개 파일에 같은 문자열을 적습니다.
- **고친 모습**: src/contract/storage-keys.ts(모든 키와 키 생성 함수, "false일 때만 꺼짐" 같은 읽기 함수), src/shared/store.ts(load, save, watch 와 자기 쓰기 거르기 도우미. frame/storage.ts 를 옮겨 판과 팝업도 씀). 키 문자열 값은 절대 바꾸지 않습니다. 바꾸면 유저의 저장 자료가 끊깁니다.
- **위험과 공수**: S. 키 값을 실수로 바꾸는 것이 유일한 위험이므로, 키 글자를 그대로 적어 고정하는 테스트를 먼저 둡니다.
- **지켜 주는 테스트**: scene-prefs.test, encounter-watch.test(가짜 저장소)가 일부를 지킵니다. 팝업, 백그라운드, stage-main 의 키는 check-extension 만 지킵니다.
- **깨질 테스트**: 사실상 없습니다(경로만 바뀜).

### E5. 판의 표시 설정이 프레임을 거쳐 판으로 갑니다

- **위치**: src/frame/scene-watch.ts:1, :152(words = this.prefs.full !== 'off'), :167-196. src/core/stage-state.ts:47-59(StageScene 에 theme, full 이 함께 있음). src/page/stage-main.ts:167-185(판은 소리, 처음 안내, 판 켜기를 직접 읽음). src/page/stage-controller.ts:81(wantsFull 이 state.scene.full 을 봄).
- **문제**: (응집도) 테마, 굴림 화면(와이드/우측), 내 그림은 판만 쓰는 설정인데, 프레임의 SceneWatch 가 저장소에서 읽어 StageState.scene 에 실어 보냅니다. 같은 판의 소리 설정은 판이 직접 읽으므로, 설정이 판에 닿는 길이 둘입니다. (결합도) 프레임이 "우측이면 말풍선이 없으니 말을 보내지 않는다"는 판의 배치 지식을 갖고 있습니다. 판은 주소에서 방 id를 이미 읽으므로(src/page/main.ts:19) 방마다 다른 테마도 직접 읽을 수 있습니다.
- **발목**: 기능 5의 장르별 등장 연출은 방마다 장르 설정이 필요합니다(docs/작업-기록/handoff/03-연출.md:191). 지금 길로는 popup.ts, popup.html, core/scene-prefs.ts, frame/scene-watch.ts, core/stage-state.ts, page/stage-main.ts, page/encounter-fx.ts 일곱 파일을 고칩니다. 기능 8의 배치 선택과 기능 1의 결과 연출 선택도 같은 길을 탑니다.
- **고친 모습**: src/page/stage-prefs.ts 가 판의 설정 전부(판 켜기, 소리, 처음 안내, theme:방id, stage-full, me-portrait, 앞으로의 장르)를 읽고 바뀜을 따라갑니다. StageScene 에는 채팅에서 읽은 것(foe, me.attempt)만 남기고, 프레임은 말을 늘 보내며 판이 배치에 맞춰 숨깁니다. 프레임은 scene-prefs 를 import하지 않게 됩니다.
- **위험과 공수**: M. 화면 동작은 같지만 메시지 내용은 바뀝니다(우측에서도 말이 판까지 전달됨. 익스텐션 안에서만 오가므로 바깥으로 나가는 자료는 그대로입니다). 방을 옮기는 순간 판이 앞 방의 테마를 잠깐 쓰지 않는지는 확인이 필요합니다[추측].
- **지켜 주는 테스트**: scene-watch.test(308줄), scene-prefs.test, stage-view.test.
- **깨질 테스트**: scene-watch.test 에서 테마와 words 처리를 확인하는 부분, stage-view.test 가 state.scene.theme 으로 테마를 바꾸는 부분(tests/stage-view.test.ts:150 근처). 설정이 오는 길에 묶인 테스트입니다.

### E6. "마지막 캐릭터 턴"을 읽는 코드가 두 곳에 복제되어 있습니다

- **위치**: src/frame/encounter-watch.ts:70-104(readTail), :122-125(isGenerating). src/frame/scene-watch.ts:54-77(readFoe, 같은 묶기 반복), :4(isGenerating 을 encounter-watch 에서 가져옴), :116(querySelectorAll('p') 직접 사용). src/frame/main.ts:48(attributeFilter 에 data-key, data-index 글자). src/page/stage-main.ts:27(CHAT_FRAME 선택자).
- **문제**: (응집도) 정렬, 뒤에서부터 내 메시지까지 묶기, 번호가 건너뛰면 멈추기라는 같은 알고리즘이 두 파일에 있고, scene-watch.ts 의 주석이 "턴을 묶는 방법은 인카운터(readTail)와 같습니다"라고 스스로 밝힙니다[확인]. (결합도) scene-watch 가 isGenerating 하나 때문에 encounter-watch 를 import해서, 장면 기능이 인카운터 모듈에 기댑니다. 제타 DOM 지식이 zeta/selectors.ts 밖 네 파일에 있습니다.
- **발목**: 기능 7. 메시지 목록 구조나 "답을 받는 중" 신호가 바뀌면 selectors.ts 하나가 아니라 encounter-watch.ts, scene-watch.ts, frame/main.ts, page/stage-main.ts 까지 다섯 파일을 봐야 합니다. 기능 5의 장면 재생(굴린 턴의 답변을 지문과 대사 블록으로 나눔)은 같은 읽기가 세 번째로 필요합니다.
- **고친 모습**: src/zeta/chat-read.ts 에 readLastCharacterTurn(doc, { skipTrailingUser }) (items, asked, generating, 첫 번호, 끝 번호), isGenerating, readTurnLines, readSpeakers(scene-watch 의 readCast)를 둡니다. src/zeta/selectors.ts 에 OBSERVED_ATTRIBUTES 와 바깥 페이지의 CHAT_FRAME 을 더합니다. encounter-watch 와 scene-watch 는 해석(판단, 장면 구성)만 합니다.
- **위험과 공수**: S~M. 두 함수의 작은 차이(readFoe 는 끝의 내 메시지를 건너뛰고, readTail 은 내 메시지면 user 를 돌려줌)를 옵션으로 지켜야 합니다.
- **지켜 주는 테스트**: encounter-watch.test(503줄)와 scene-watch.test(308줄)가 실제 제타 스냅샷 DOM으로 잘 지킵니다.
- **깨질 테스트**: encounter-watch.test:5 가 readTail, readTurnLines 를, scene-watch.test:4 가 readFoe 를 import합니다. 경로만 고치면 내용은 그대로 통과해야 합니다.

### E7. DiceApp 이 굴림 생명주기, 패널, 띠, 인카운터, 장면, 저장, 이벤트를 한 클래스에 묶고 있고, 단위 테스트가 없습니다

- **위치**: src/frame/dice-app.ts(637줄, frame 모듈 13개 import, 1-37행). 눈 뽑기 :437-474(특히 :443-449), 굴림 id :453(Math.random), 저장소 직접 사용 :29, :93-104, :619-624. tests/ 에 DiceApp 이나 connectStage 를 import하는 파일이 없습니다[확인].
- **문제**: (응집도) 상태 플래그 아홉 개(mode, bet, busy, rolling, status, confirmDrop, maxSeenIndex, sentAwaitingKey, fxUntil)가 한 클래스에 있고, 굴림 시작, 연출 기다림, 지문 넣기, 전송 확인, 패널 열고 닫기, 띠, 등장 연출 건너뛰기가 섞여 있습니다. (결합도) 주사위 수와 뽑는 순서("상대의 주사위부터 뽑습니다, 판의 faces 순서와 같음", :445)는 규칙인데 core 가 아니라 프레임에 있습니다. core 의 startRoll 은 뽑힌 눈을 받아 결과만 계산하므로 규칙이 core 와 프레임에 반씩 나뉩니다. 저장소를 직접 부르므로 chrome 없이 이 클래스를 만들 수 없고, 그래서 단위 테스트가 없습니다. 맥락을 가로지르는 핵심 동작(판에서 굴림 → 저장 → 연출 끝 → 지문 넣기)은 Playwright 검사만 지킵니다.
- **발목**: 기능 4(commitRoll 을 두 단계로 나누고, 운 걸기 결정을 상대 눈 뒤로 옮기고, 패널 경로도 맞춤), 6(지문을 넣지 않는 굴림), 5(굴린 턴과 그 답변을 잇는 재생)가 모두 이 클래스의 플래그 조합을 건드립니다.
- **고친 모습**(경계만 제안합니다. 안쪽 설계는 A 검토자 몫입니다):
  - src/core/roll.ts: drawRoll(room, { bet, random }) 가 RollRequest 의 눈 부분을 만듭니다(dice-app.ts:443-449 를 옮김). 규칙 변형은 여기에 RollRule 로 더합니다.
  - src/frame/roll-session.ts: 굴림 하나의 생명주기(commit, 연출 기다리기, finish, reinsert, markSent, followMessages). 입력은 RoomStore 포트, StageLink, Composer 포트(입력창 읽기와 지문 넣기).
  - src/frame/roll-ui.ts: mode, status, confirmDrop 과 패널, 띠 맞추기.
  - DiceApp 은 이벤트 연결과 위 셋의 조립만 남깁니다.
  - RoomStore 포트로 chrome 을 떼어 내면 happy-dom 스냅샷과 가짜 저장소로 단위 테스트를 만들 수 있습니다. harness/chrome-stub.ts 를 테스트에서 다시 쓸 수도 있습니다.
- **위험과 공수**: L. 비동기 순서(연출을 기다리는 사이 방이 바뀌는 경우 :518, 전송 확인의 두 신호)가 얽혀 있어 회귀 위험이 큽니다. 특성 테스트를 먼저 둔 뒤 나눕니다.
- **지켜 주는 테스트**: 단위 테스트는 없습니다. room-state.test(374줄), stage-state.test, dice.test 가 규칙 쪽만 지키고, check-harness 와 check-extension 이 통합을 지킵니다.
- **깨질 테스트**: 단위 테스트는 없습니다. 다만 scripts/check-harness.mjs:29-38 이 crypto.getRandomValues 를 가로채 눈을 정해 두므로, 뽑는 순서나 난수를 부르는 횟수가 바뀌면 그 검사가 깨집니다. 구현 세부에 묶인 검사입니다.

### E8. 맥락 사이의 시간 약속을 상수 복제로 지킵니다

- **위치**: src/frame/dice-app.ts:43(FX_WINDOW_MS = 1400)과 src/page/encounter-fx.ts:18(FX_MS = 1250). src/frame/stage-link.ts:44-48(PLAYED_TIMEOUT_MS = 8000. 주석이 판의 도입 2.2초, 던짐 1.55초, 결과 0.85초로 계산함). src/page/stage-view.ts:52(ENCOUNTER_FRESH_MS = 3000).
- **문제(결합도)**: 프레임이 판의 연출 길이를 숫자로 알고 있고, 판의 연출이 길어져도 프레임은 모릅니다. 8초가 지나면 프레임은 연출이 끝났다고 보고 지문을 넣고 띠를 띄웁니다(stage-link.ts:82, dice-app.ts:248). "방금 뜬 인카운터"도 프레임(1400ms 창)과 판(3000ms)이 따로 판단합니다.
- **발목**: 기능 1(세로 카드가 결과를 더 오래 보여 줌), 5(장르별 도입과 장면 재생), 6(30초 시연). 판 쪽만 고치면 8초를 넘는 순간 결과가 보이기 전에 지문이 붙는 조용한 버그가 생깁니다[추측. 지금 가장 긴 연출은 약 4.6초라 아직은 안전합니다]. 등장 연출이 1.4초를 넘으면 채팅 칸을 눌러 건너뛰는 동작이 끝부분에서 먹지 않습니다(시안의 묶음 가운데 가장 긴 조임 1.35초는 아직 안쪽입니다).
- **고친 모습**: 길이를 아는 쪽이 알립니다. RollReply 와 PlayReply 에 선택 필드 holdMs(판이 예상하는 연출 길이)를 더하고, 프레임은 그 값에 여유를 더해 기다립니다(없으면 지금의 8초). 등장 연출은 판이 'stage-fx' { until } 을 보내 프레임의 창을 정하게 하거나, 프레임이 인카운터가 떠 있는 동안 늘 dice-fx-skip 을 보내고 판이 연출이 없으면 무시하게 합니다.
- **위험과 공수**: S. 선택 필드를 더하는 것이라 옛 스크립트와도 맞습니다.
- **지켜 주는 테스트**: stage-controller.test 가 판 쪽 시간 흐름을 지킵니다. 프레임 쪽 기다림(stage-link)은 단위 테스트가 없습니다.
- **깨질 테스트**: 없습니다. stage-link 단위 테스트를 새로 두는 것을 권합니다.

### E9. 결과 연출과 도입 연출이 판 화면 클래스 하나에 박혀 있고, 테마가 연출을 고를 자리가 없습니다

- **위치**: src/page/stage-view.ts(1045줄)의 showResult :800-850, intro :433-470, setFull :379-412, 시간 상수 :84-118(export 20개), tableRoll :853. src/page/stage-styles.ts(645줄). src/page/stage-themes.ts:8-21(ThemeLook 은 그림과 색뿐). src/page/stage-controller.ts:67-69(SHRINK_AFTER_MS, FULL_HOLD_MS 고정). src/page/encounter-fx.ts(등장 연출 한 가지가 CSS 문자열로 박힘).
- **문제**: (응집도) MarginStageView 가 판 자리 잡기, HUD, 장면(인물, 말풍선), 도입 타이핑, 결과 글자와 화면 반응, 소리, 인카운터 칩과 명판, 전환 띠를 모두 합니다. 결과 연출을 바꿀 자리가 없어 새 연출은 showResult 에 분기를 더하는 방법뿐입니다. (결합도) 결과를 얼마나 오래 보여 줄지는 controller 의 고정 상수인데, 결과 모양은 view 가 정합니다. 테마는 색과 그림만 고를 수 있습니다.
- **발목**: 기능 1. 로맨스와 학원에만 세로 판정 카드를 쓰려면 stage-themes.ts(테마가 연출을 고르는 필드), stage-view.ts(showResult, setFull, applySize 분기), stage-styles.ts(CSS), stage-layout.ts(카드 자리), stage-controller.ts(보여 주는 시간), frame/stage-link.ts(8초 상한 확인)로 여섯 파일을 고칩니다. 기능 5의 장르별 등장 연출 일곱 묶음은 encounter-fx.ts 한 파일에 일곱 벌의 CSS와 DOM을 넣는 길뿐입니다.
- **고친 모습**(경계만 제안합니다. 안쪽은 B 검토자 몫입니다): src/page/presenters/ 를 둡니다.
  - ResultPresenter { mount(root, ctx); show(roll, { full, fresh, theme }); clear(); holdMs(full): number }. 지금 것은 plate.ts, 새 것은 card.ts.
  - IntroScript { play(ctx): number; end() }. 지금 것은 default-intro.ts.
  - EncounterFxStyle { css; ms; build(root, kind) }. 지금 것은 chapter.ts(장 전환), 시안의 여섯 묶음은 파일 하나씩.
  - presenters/index.ts 가 ThemeLook(또는 장르)에서 셋을 고릅니다. ThemeLook 에 result, intro 필드를 둡니다.
  - controller 는 보여 주는 시간을 presenter 에 묻고, 그 값이 E8의 holdMs 로 프레임까지 갑니다.
- **위험과 공수**: M~L. 지금 화면을 그대로 plate.ts, default-intro.ts, chapter.ts 로 옮기는 첫 단계는 M 입니다. 인터페이스의 세부는 기능 1을 실제로 붙이면서 다듬는 편이 낫습니다[추측].
- **지켜 주는 테스트**: stage-view.test(481줄)가 화면을 자세히 지키고, stage-controller.test 가 시간 흐름을 지킵니다.
- **깨질 테스트**: tests/stage-view.test.ts:7-29 가 stage-view.ts 에서 시간 상수 열두 개와 내부 도우미(castOf, fillSay, safePortrait, resultText, typeMs, meTypeMs)를, stage-styles.ts 에서 시간 상수 다섯 개를 import합니다. 도입 길이를 구현과 같은 공식으로 다시 계산해 비교하는 검사가 있습니다(:222-226, :273, :277). 그림자 DOM 안의 클래스와 data 속성을 57번 읽습니다. 연출을 옮기면 import 경로가 바뀌고, 도입을 장르별로 나누면 공식을 되풀이하는 검사가 깨집니다. 이 검사는 "2.2초 안에 던진다"(:281) 같은 바깥 약속으로 바꾸는 편이 낫습니다.

### E10. 판단 모델의 답 형식(jev 점수)이 메시지 계약과 인카운터 규칙까지 들어와 있습니다

- **위치**: src/messages.ts:1, :67(JudgeReply 에 JudgeScores). src/core/encounter.ts:51(JUDGE_IDS), :79-90(judgeReply 가 jev 질문 이름으로 판단). src/frame/encounter-watch.ts:167-172(judgeTurn 이 점수를 해석). src/background.ts:25-53. src/core/jev.ts, src/core/jev-questions.json. public/manifest.json 의 host_permissions. scripts/check-dist.mjs:62-71(주소와 fetch(JEV_ENDPOINT 글자를 검사). scripts/check-extension.mjs(jev 답 모양 흉내).
- **문제(결합도)**: 어떤 모델이 어떤 질문으로 판단하는지는 백그라운드 안의 사정인데, 그 점수 형식이 맥락 사이 계약과 core 규칙과 프레임 코드에 퍼져 있습니다. jev.ts 머리 주석은 "다른 모델로 바꾸려면 이 파일과 그 호출부만 고치면 됩니다"라고 하지만, 실제로는 encounter.ts 의 판단 규칙과 계약도 jev 질문 이름에 묶여 있습니다[확인].
- **발목**: 기능 3의 모델 교체는 jev.ts, jev-questions.json, core/encounter.ts, messages.ts, background.ts, frame/encounter-watch.ts, popup.ts(키 입력과 이유 문구), manifest.json, check-dist.mjs, check-extension.mjs 로 열 파일입니다(테스트 jev.test, encounter.test, encounter-watch.test 는 별도). 반면 인카운터 종류 추가는 이미 쉬운 편입니다. encounter.ts(타입, ENCOUNTER_COPY, KINDS, judgeReply), encounter-colors.ts, 필요하면 encounter-local.ts 의 두세 파일이고, 화면 쪽은 Record 타입과 encounterVars 덕분에 자동으로 따라옵니다.
- **고친 모습**: src/background/judges/ 에 판단 공급자를 둡니다. interface Judge { judge(text): Promise<JudgeResult> }, JudgeResult = { ok: true; judged: Judgement | null } | { ok: false; reason }. jev.ts, JUDGE_IDS, judgeReply 는 judges/jev.ts 로 옮겨, 한 파일이 "jev에 묻고 그 답을 종류와 세기로 바꾸기"를 맡습니다. 계약은 Judgement 만 실어 나르고, core/encounter.ts 에는 종류, 세기, 문구, 연출 제한만 남습니다. KINDS(encounter.ts:134)는 ENCOUNTER_COPY 의 키에서 만들어 타입과 목록이 어긋나지 않게 합니다.
- **위험과 공수**: M. 판단 결과가 같아야 하므로 encounter.test 의 judgeReply 검사를 그대로 옮겨 씁니다.
- **지켜 주는 테스트**: encounter.test(245줄), jev.test, encounter-watch.test, encounter-local.test.
- **깨질 테스트**: tests/encounter-watch.test.ts:3, :6 이 JudgeScores, JudgeReply 모양으로 가짜 답을 만듭니다. scripts/check-dist.mjs:69 는 묶음 안의 변수 이름(fetch(JEV_ENDPOINT)을 검사하므로 이름이 바뀌면 깨집니다. 구현 세부에 묶인 검사라 같은 커밋에서 고쳐야 합니다.

### E11. 결과 등급의 분류(대성공, 성공 쪽, 실패 쪽, 대실패)를 화면마다 글자로 다시 계산합니다

- **위치**: src/page/stage-view.ts:836, :843-845, :860. src/stage3d/emphasis.ts:16. src/frame/panel-view.ts:140. 반면 src/core/dice-table.ts 의 Answer 에는 family 가 이미 있습니다.
- **문제(결합도)**: 'yes-and', 'no-and' 같은 id 글자와 startsWith('yes') 가 세 맥락 다섯 곳에 흩어져 있습니다. 등급의 뜻(성공 쪽인지, 큰 연출을 쓰는지)은 규칙인데 화면이 각자 정합니다.
- **발목**: 기능 1(카드 연출에도 같은 분류가 필요), 4(내기 모드에서 큰 연출의 기준이 바뀌면 다섯 곳을 고침).
- **고친 모습**: core 에 gradeOf(answerId): 'crit' | 'good' | 'bad' | 'fumble' 을 두고, 판과 패널과 stage3d 가 이것을 씁니다(StageRoll 에 grade 를 실어 보내도 됩니다).
- **위험과 공수**: S. 위험이 낮습니다.
- **지켜 주는 테스트**: stage-view.test, stage3d.test(fxOf), roll-panel.test.
- **깨질 테스트**: 사실상 없습니다. stage3d.test 가 fxOf 의 입력 모양에 묶여 있다면 고쳐야 합니다[추측].

### E12. 맥락을 잇는 코드가 단위 테스트 밖에 있고, 검사 스크립트가 서로 복제되어 있습니다

- **위치**: tests/(22개 파일), scripts/check-*.mjs, scripts/shots-*.mjs, harness/, scripts/build.mjs.
- **근거** [확인]:
  - 단위 테스트가 없는 곳은 frame/dice-app.ts, frame/stage-link.ts, frame/storage.ts, frame/main.ts, page/stage-main.ts, page/main.ts, background.ts, popup/popup.ts 입니다. 맥락 사이를 잇는 코드가 모두 여기 있습니다.
  - 구현 세부에 묶인 테스트는 stage-view.test(E9), stage-controller.test 의 메시지 객체 비교(E2), check-dist.mjs:69 의 변수 이름 검사(E10), check-harness.mjs:29-38 의 난수 호출 순서 가로채기(E7)입니다.
  - 익스텐션을 띄우고 요청을 가로채고 가짜 바깥 페이지와 프레임 페이지를 만드는 코드가 check-extension, check-sound, shots-cast, shots-encounter, shots-intro, shots-review, shots-sides, shots-stage 여덟 파일에 각자 있습니다. check-harness.mjs:9-13 은 지문 세 문장을 다시 적었고, 저장소 키, jev 주소, jev 점수 모양도 스크립트마다 글자로 있습니다.
  - harness 는 프레임만 흉내 냅니다(harness/index.html 은 dist/frame.js 만 읽음). 판까지 포함한 확인은 check-extension 이 dist 를 실제 익스텐션으로 올려서 합니다. 이 나눔은 합리적입니다.
  - scripts/build.mjs 는 진입점 네 개(iife) + stage(esm, 압축, ogg 를 바이트로) + harness 둘로 단순하고 맞습니다. 다만 dist 가 git 에 들어 있어(추적 파일 31개, "빌드:" 커밋이 따로 있음) 리팩토링 커밋마다 dist 차이가 생깁니다.
- **발목**: 기능 6(시연 모드 검사), 7(DOM이 바뀌면 fixture, fake-zeta, 스크립트의 가짜 페이지를 함께 고침), 그리고 이 문서의 모든 단계에서 Playwright 없이 안전을 판단하기 어렵게 만듭니다.
- **고친 모습**: scripts/lib/ext-env.mjs(launchExtension(viewport, { judge }), 가짜 페이지, check, section). build.mjs 에 진입점 하나를 더해 src 의 저장소 키와 지문을 harness/build/contract.js 로 묶어 내고, 스크립트는 그것을 읽습니다. 단위 테스트에는 E7의 RoomStore 와 E2의 bridge 를 가짜로 바꿔 DiceApp, stage-link, 백그라운드 길 정하기 테스트를 더합니다.
- **위험과 공수**: M. 스크립트 정리는 제품 동작에 영향이 없지만 Playwright 로 확인해야 하므로 기계가 한가할 때 합니다.

## 4. 기능별로 건드릴 파일(지금과 목표)

세는 방법: 호출 경로를 따라가 코드를 고쳐야 하는 src 파일과 설정 파일을 셌고, 그림 파일과 테스트는 따로 적었습니다. 실제로 구현해 본 것은 아니므로 한두 개의 오차가 있을 수 있습니다[추측].

| 기능 | 지금 건드릴 파일 | 수 | 목표 구조에서 | 수 | 줄어드는 까닭 |
|---|---|---|---|---|---|
| 1. 세로 판정 카드(로맨스, 학원) | page/stage-themes.ts, page/stage-view.ts, page/stage-styles.ts, page/stage-layout.ts, page/stage-controller.ts, frame/stage-link.ts | 6 | page/presenters/card.ts(새), page/presenters/index.ts, page/stage-themes.ts | 3 | E9 슬롯, E8 holdMs |
| 2. 새 테마 | core/stage-state.ts, core/scene-prefs.ts, page/stage-themes.ts, stage3d/skins.ts, 그림(public/themes 의 bg, bgw, 필요하면 tx) | 4 + 그림 | core/theme.ts, page/stage-themes.ts, stage3d/skins.ts, 그림 | 3 + 그림 | E3. 이득이 작습니다. Record<ThemeId> 가 빠진 곳을 이미 컴파일 단계에서 잡아 줍니다. |
| 3a. 인카운터 종류 추가 | core/encounter.ts, core/encounter-colors.ts, (core/encounter-local.ts) | 2~3 | 같음 | 2~3 | 이미 잘 나뉘어 있습니다. KINDS 만 COPY 에서 만들게 합니다. |
| 3b. 판단 규칙 변경 | core/encounter.ts 또는 core/encounter-local.ts | 1 | background/judges/jev.ts 또는 core/encounter-local.ts | 1 | 같음 |
| 3c. 판단 모델 교체 | core/jev.ts, core/jev-questions.json, core/encounter.ts, messages.ts, background.ts, frame/encounter-watch.ts, popup/popup.ts, public/manifest.json, scripts/check-dist.mjs, scripts/check-extension.mjs | 10 | background/judges/새모델.ts(새), background/judges/index.ts, public/manifest.json, scripts/check-dist.mjs | 4 | E10 |
| 4. 두 박자 맞굴림, 내기 모드 | core/dice.ts, core/dice-table.ts, core/room-state.ts, core/stage-state.ts, messages.ts, frame/dice-app.ts, frame/stage-link.ts, frame/panel-view.ts, frame/roll-panel.ts, page/stage-main.ts, page/stage-controller.ts, page/stage-view.ts, stage3d/table-stage.ts, popup/popup.ts | 14 | core/roll.ts, core/room-state.ts, contract/stage-dto.ts, contract/messages.ts, frame/roll-session.ts, frame/panel-view.ts, page/stage-controller.ts, page/presenters/(결과), stage3d/table-stage.ts, popup/popup.ts | 10 | E2, E7. 규칙 변형은 본래 규칙, 계약, 두 화면, 입체 판을 다 건드립니다. 큰 이득은 파일 수보다 "뽑기 규칙은 core 한곳, 굴림 단계는 roll-session 한곳"이 되는 데 있습니다. |
| 5a. 장르별 등장 연출 | popup/popup.ts, public/popup.html, core/scene-prefs.ts, frame/scene-watch.ts, core/stage-state.ts, page/stage-main.ts, page/encounter-fx.ts (+묶음 여섯의 CSS) | 7 | contract/storage-keys.ts, popup/popup.ts, public/popup.html, page/stage-prefs.ts, page/presenters/fx/index.ts (+묶음 파일 여섯) | 5 + 묶음 | E5, E9, E4. 장르를 플롯 해시태그에서 자동으로 읽는다면 zeta 쪽 읽기가 하나 더 붙습니다. |
| 5b. 굴린 턴 장면 재생 | frame/scene-watch.ts 또는 encounter-watch.ts(턴 읽기 세 번째 복제), frame/dice-app.ts(어느 굴림의 답변인지), core/room-state.ts, core/stage-state.ts, messages.ts, page/stage-main.ts, page/stage-controller.ts, page/stage-view.ts, page/stage-styles.ts, frame/stage-link.ts(8초 상한) | 10 | zeta/chat-read.ts(재사용), frame/roll-session.ts, contract/stage-dto.ts, page/stage-controller.ts, page/presenters/replay.ts(새) | 5 | E6, E7, E9, E8. 새로고침 뒤의 지난 굴림까지 재생하려면 글을 기록에 남길지 정하는 제품 결정이 먼저입니다. |
| 6. 30초 시연 모드 | page/stage-main.ts(프레임 상태를 무시하고 가짜 상태와 가짜 send 주입), page/demo.ts(새), popup/popup.ts, public/popup.html, 시작 신호(저장소 키를 각 파일에 글자로, 또는 messages.ts 와 background.ts 에 팝업에서 판으로 가는 길) | 4~6 | page/demo.ts(DemoFramePort, 새), page/stage-main.ts(포트 고르기 한 줄), contract/storage-keys.ts, popup/popup.ts, public/popup.html | 5 | 수는 비슷합니다. 이득은 stage-main 곳곳의 "시연 중이면" 분기가 포트 하나로 바뀌는 데 있습니다(E2). 판은 원래 입력창에 쓸 수 없으므로 "보내지 않는" 조건은 지금 구조가 이미 보장합니다. |
| 7. 제타 DOM 변경 | zeta/selectors.ts, frame/encounter-watch.ts, frame/scene-watch.ts, frame/main.ts, page/stage-main.ts (+fixtures 스냅샷, harness/fake-zeta.ts) | 5 (+2) | zeta/selectors.ts, zeta/chat-read.ts (+스냅샷, fake-zeta) | 1~2 (+2) | E6 |
| 8. 좁은 창, 다른 배치 | page/stage-layout.ts, page/stage-main.ts, page/stage-view.ts, page/stage-styles.ts, stage3d/table-stage.ts(TableView 가 margin, full 둘뿐), frame/scene-watch.ts(우측이면 말을 안 보냄), frame/dice-app.ts(판이 없으면 패널, 띠 판단) | 7 | page/stage-layout.ts, page/stage-view.ts, page/stage-styles.ts, (새 시점이 필요할 때만 stage3d/table-stage.ts) | 3~4 | E5. 프레임은 "판이 있는지"만 알면 됩니다. |

## 5. 테스트와 도구의 구조 요약

- 규칙(core)과 화면 조각(배지, 패널, 띠, 버튼, 판 화면, 판 동작)은 단위 테스트가 두텁습니다. 맥락을 잇는 조립 코드(dice-app, stage-link, stage-main, background, popup)는 단위 테스트가 없고 Playwright 만 지킵니다(E12).
- stage-controller.test 는 StageView 인터페이스에 가짜를 꽂아 동작을 확인하는 좋은 모양입니다. 송신 쪽만 메시지 객체에 묶여 있습니다(E2).
- stage-view.test 는 구현 세부(시간 공식, 내부 도우미, DOM 클래스)에 가장 많이 묶여 있습니다(E9).
- 검사 스크립트는 익스텐션 띄우기와 가짜 페이지가 여덟 벌 복제되어 있고, 키와 지문과 jev 모양을 글자로 들고 있습니다(E12).
- build.mjs 는 손댈 곳이 없습니다. dist 가 git 에 있으므로 리팩토링 커밋과 빌드 커밋을 나누는 지금 관례를 유지합니다.

## 6. 단계별 리팩토링 순서

각 단계는 따로 커밋할 수 있고, 동작을 바꾸지 않으며, 적어 둔 테스트가 지킵니다. 빌드 결과(dist)는 저장소 관례대로 "빌드:" 커밋으로 따로 둡니다. "Playwright" 표시는 그 단계 뒤에 기계가 한가할 때 check-harness 와 check-extension 을 돌려야 한다는 뜻입니다.

| 단계 | 내용 | 지키는 테스트 | 공수 | Playwright |
|---|---|---|---|---|
| 0 | 안전망만 더함: tests/storage-keys.test.ts(키 글자 고정), tests/stage-link.test.ts(가짜 chrome.runtime 으로 같은 상태 거르기, played 기다림, ready 전환), tests/dice-app.test.ts(스냅샷 DOM, 가짜 저장소, 가짜 StageLink 로 패널 굴림, 판 굴림 뒤 지문, 연출 중 방 바뀜). 코드는 고치지 않음 | 새 테스트 자체 | M | 아니요 |
| 1 | E1: src/ui 로 shadow, icons, motion 옮김 | DOM 테스트 다섯 개 | S | 아니요 |
| 2 | E4: contract/storage-keys.ts 와 shared/store.ts | 0단계의 키 고정 테스트, scene-prefs.test | S | 권장 |
| 3 | E3: contract/stage-dto.ts, core/theme.ts, core/stage-map.ts 로 나눔 | stage-state.test, scene-prefs.test, stage3d.test | S | 아니요 |
| 4 | E11: core 의 gradeOf | stage-view.test, stage3d.test, roll-panel.test | S | 아니요 |
| 5 | E6: zeta/chat-read.ts | encounter-watch.test, scene-watch.test | S~M | 권장 |
| 6 | E2: contract/messages.ts 요청과 답 표, bridge.ts, page/frame-port.ts | stage-controller.test(가짜 포트로 고침), 0단계 stage-link.test | M | 필요 |
| 7 | E8: holdMs 선택 필드, 등장 연출 창 | stage-controller.test, stage-link.test | S | 필요 |
| 8 | E10: background/judges, 계약에서 점수 빼기, KINDS 를 COPY 에서 | encounter.test, jev.test, encounter-watch.test, check-dist 같은 커밋에서 고침 | M | 필요 |
| 9 | E5: page/stage-prefs.ts, StageScene 에서 설정 빼기 | scene-watch.test, stage-view.test | M | 필요 |
| 10 | E7: core/roll.ts 로 눈 뽑기 옮기고 DiceApp 을 roll-session, roll-ui 로 나눔(A 검토자와 맞춤) | 0단계 dice-app.test, room-state.test | L | 필요 |
| 11 | E9: 지금 연출을 presenters 의 plate, default-intro, chapter 로 옮기기까지(B 검토자와 맞춤). card.ts 는 기능 1을 붙일 때 | stage-view.test(경로 고침, 공식 검사는 바깥 약속으로) | M~L | 필요 |
| 12 | E12: scripts/lib 정리(아무 때나 가능) | 스크립트 자체 | M | 필요 |

1~5단계는 서로 독립이라 순서를 바꿔도 됩니다. 6단계(메시지 다리)를 7, 9, 10, 11단계보다 먼저 하면 뒤의 단계가 새 메시지를 더할 때 한 번에 타입 검사를 받습니다.

## 7. 중요도 순 상위 5개

1. **E2 메시지 다리와 FramePort** (M): 기능 4, 5, 6이 모두 새 요청이나 가짜 상대를 필요로 하고, 지금은 송신이 여섯 곳, 판 쪽 프로토콜이 두 파일에 나뉘어 답 형식을 타입이 보장하지 않습니다.
2. **E7 DiceApp 과 눈 뽑기 규칙** (L): 기능 4와 6이 이 클래스의 플래그 아홉 개를 건드리는데, 단위 테스트가 없고 뽑기 규칙이 core 와 프레임에 반씩 있습니다. 0단계 안전망을 먼저 둡니다.
3. **E9 연출 슬롯** (M~L): 기능 1은 지금 여섯 파일, 기능 5의 등장 연출 일곱 묶음은 파일 하나에 몰아넣는 길뿐입니다.
4. **E5 판의 표시 설정을 판이 직접 읽기** (M, E4와 함께): 장르, 배치, 결과 연출 선택처럼 앞으로 더할 설정이 모두 지금은 프레임을 거쳐 일곱 파일을 지납니다.
5. **E8 맥락 사이 시간 약속** (S): 기능 1, 5, 6으로 연출이 8초를 넘으면 결과가 보이기 전에 지문이 붙는 조용한 버그가 생깁니다. 작게 고칠 수 있으니 연출을 늘리기 전에 합니다.

싸게 바로 할 만한 것은 E1, E6, E11 입니다.

## 8. 손대지 않는 편이 나은 것

- **core 의 순수 규칙**(dice, dice-table, verdict, scene-text, encounter-local, room-id): 화면과 chrome 을 모르고 테스트가 두텁습니다(dice.test 222줄, room-state.test 374줄 등). 나눌 이유가 없습니다.
- **stage3d 묶음 경계**: core 의 타입만 보고, 판과는 StageLib 인터페이스와 동적 import 한 군데(page/stage-loader.ts)로만 만납니다. three.js 를 page.js 에서 떼어 놓는 이 경계는 유지합니다. 테마 자료를 판 쪽 하나로 합치려고 stage3d/skins.ts 를 옮기는 일도 이득이 적습니다. Record<ThemeId, ...> 가 빠진 테마를 이미 컴파일 단계에서 잡아 줍니다.
- **StageController 와 StageView 사이 인터페이스**: 쓰는 쪽(controller)이 정의하고 테스트가 가짜 view 로 동작을 지킵니다. view 가 타입 하나 때문에 controller 를 import하는 것은 의존 역전으로 맞는 방향입니다.
- **인카운터 색 한곳**(core/encounter-colors.ts 의 encounterVars): 세 맥락이 한 값을 씁니다. 다른 공유 값도 이 모양을 따르면 됩니다.
- **background.ts 의 얇음**: 길 정하기와 판단 호출 둘뿐입니다. 규칙을 여기로 옮기지 않습니다. E10의 공급자도 "모델의 답을 Judgement 로 바꾸기"까지만 맡습니다.
- **판 쪽 StageState 세 사본**: 같은 객체를 가리킬 뿐이라 진실이 갈라지지 않습니다.
- **core/stage-state 가 room-state 를 import하는 것의 묶음 크기**: page.js 에 room-state 함수가 들어가지 않음을 확인했습니다. E3은 크기가 아니라 경계 때문에 권합니다.
- **build.mjs 의 진입점 구성**: 맥락과 일대일이고, stage 만 esm 으로 따로 묶는 까닭이 주석에 있습니다.
- **stage-styles.ts 가 stage-layout.ts 의 상수로 CSS를 만드는 것**: 자리 계산과 CSS가 한 값을 쓰게 하는 좋은 결합입니다.
- **zeta/selectors.ts 의 모음 방식**: Tailwind 클래스를 쓰지 않고 data-testid, data-key 같은 안정된 표지만 쓰는 원칙이 좋습니다. E6은 이 파일 밖으로 샌 것을 거둬들이는 것이지 이 파일을 바꾸자는 것이 아닙니다.
- **prototypes/**: 추적되지 않는 시안 작업이라 구조 검토에서 뺐습니다. stage3d/skins.ts:6 이 값의 출처를 prototypes/theme-kit/themes.js 라고 적고 있으니, 앞으로 값의 원천은 src 라고 문서에 적어 두는 정도면 충분합니다.

## 9. 다른 검토자에게 넘길 경계 문제

- **A(프레임)**: DiceApp 의 플래그(mode, busy, rolling, status, confirmDrop)를 상태 기계로 바꾸는 일과 roll-session, roll-ui 의 안쪽 경계(E7). scene-watch 의 words 처리(E5)를 바꿀 때 맞출 것. 자기 쓰기 거르기 도우미(E4). 굴림 id 를 Math.random 으로 만드는 것(dice-app.ts:453)은 crypto 를 쓰는 눈과 달라 시험에서 고정하기 어렵습니다.
- **B(페이지)**: stage-view 의 연출 슬롯(E9). applySize 가 CSS 변수 서른 개 가까이를 한 번에 넣는 구조(stage-view.ts:763-798). stage-main 의 조립(E2, E5).
- **B와 C 사이**: page/stage-layout.ts:122-131 의 TRAY_SIDE, TRAY_TOP, TRAY_BOTTOM, THROW_APEX 는 3D 판의 카메라를 "1440x900에서 잰 값"입니다. 판의 시점이나 쟁반 모양이 바뀌면 페이지의 틀과 명판 자리가 조용히 어긋납니다. stage3d 가 쟁반의 화면 비율을 계산해 내주는 편이 낫습니다. 기능 8의 새 배치와 기능 2의 새 판 모양에서 문제가 됩니다.
- **C(입체 판)**: table-stage.ts 와 emphasis.ts 의 타입 순환(emphasis.ts:1). TableView 가 'margin' | 'full' 둘뿐이라 기능 8에서 시점을 더할 자리. table-stage.ts:1188 이 움직임 줄이기를 스스로 읽는 것(E1의 motion 과 맞추기).
- **D(규칙과 계약)**: gradeOf(E11). KINDS 와 타입의 중복(encounter.ts:134). 계약에서 JudgeScores 빼기(E10). 옛 판 호환 필드 StageState.dice(stage-state.ts:115-116)와 FullMode 의 'big'(stage-state.ts:31)을 언제 지울지. 계약 파일 나누기(E3). 저장소 키와 메시지 이름 'stage-full' 의 겹침(E2).

