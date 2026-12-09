# 영역 D 검토: 규칙, 상태, 계약

검토 범위: src/core/*, src/messages.ts, src/background.ts, src/popup/popup.ts (기준 커밋 31a32d7)
검토 방법: 코드를 읽고 rg로 쓰임새를 찾았습니다. `npx vitest run` 결과는 22개 파일, 345개 테스트가 모두 통과였습니다(2026-12-09 18:22). Playwright 검사는 돌리지 않았고, 저장소의 파일은 고치지 않았습니다.
표기: "확인"은 코드나 rg 결과로 직접 본 것이고, "추측"은 실행해 보지 않고 코드 흐름으로 짐작한 것입니다.

## 결론

core는 화면과 저장소를 모르는 순수 함수로 잘 나뉘어 있고 테스트도 촘촘합니다. 그래서 큰 재구성보다 경계 몇 곳을 다듬는 편이 맞습니다.
가장 큰 문제는 셋입니다. 맞굴림 규칙의 절반(주사위를 몇 개 굴릴지 정하고 눈을 뽑는 일)이 frame/dice-app.ts에 있습니다. 맥락 사이 메시지는 요청과 답의 짝이 타입으로 묶여 있지 않습니다. 판단 모델의 원시 점수는 메시지 계약을 거쳐 프레임까지 옵니다.
이 세 곳과 함께, 등급마다 연출을 고르는 판단과 인카운터 종류 목록의 중복을 고치면 두 박자 맞굴림, 판단 모델 교체, 새 결과 연출을 붙일 때 건드릴 파일이 눈에 띄게 줄어듭니다.

## 문제 목록

### D1. 맞굴림 규칙이 dice-app과 room-state에 나뉘어 있음

- 위치: src/frame/dice-app.ts:437-461 (commitRoll), src/core/room-state.ts:134-167 (startRoll), src/core/room-state.ts:174-186 (confirmSent), src/core/dice.ts:34-42
- 문제(확인, 결합도): 이번 굴림에 주사위를 몇 개 굴릴지를 dice-app.ts:446에서 `diceCount(pickFor(bet, curse))`로 한 번 계산하고 눈을 뽑습니다. startRoll은 room-state.ts:138-140에서 같은 계산을 다시 하고, 받은 눈의 수를 'no-second', 'no-foe'로 검사합니다. 같은 규칙을 프레임과 core가 따로 계산하므로 규칙의 주인이 둘입니다. dice-app.ts:434의 "눈은 여기 한 곳에서만 뽑습니다"라는 주석은 뽑는 곳에 대해서는 맞지만, 몇 개를 뽑을지 정하는 일은 두 곳에서 합니다. startRoll은 상대와 내 눈을 한꺼번에 받아 확정하는 한 박자 API입니다. 실패 이유 네 가지는 dice-app.ts:461에서 모두 'pending' 하나로 합쳐집니다. 보상 규칙은 confirmSent:181-182가 표의 `answer.luck`, `answer.curse`를 직접 읽어 적용합니다.
- 기능을 붙일 때 생기는 부담: 두 박자 맞굴림(기능 4)은 상대 눈을 먼저 확정해 저장하고, 운을 걸지 정한 다음, 내 눈을 굴립니다. 이 흐름에는 중간 상태가 필요합니다. 지금 구조에서는 dice-app(뽑는 순서), room-state(PendingRoll의 단계 필드, startRoll 분리, isRoll 검사), stage-state(반쪽 StageRoll, CanRoll의 새 값), messages(새 요청과 답), page의 stage-controller와 stage-view, stage3d/table-stage, frame/panel-view까지 적어도 9개 파일을 고쳐야 합니다. page와 stage3d 쪽의 정확한 수는 추측입니다. 내기 모드는 보상이 confirmSent 안에 박혀 있어서, 보상 규칙만 바꿔 끼울 자리가 없습니다.
- 고친 모습: core/duel.ts를 새로 만들어 굴림을 계획하는 일과 결과를 정하는 일을 모읍니다.
  - `planDuel(room, bet): DuelPlan` 는 `{ pick, foe: 1|2, me: 1|2, cursed }`를 돌려줍니다.
  - `drawDuel(plan, random): { foe: number[]; face: number; second?: number }` 는 난수를 주입받고, 지금과 같이 상대 눈부터 뽑습니다.
  - `resolveDuel(foe, mine): { final; foeFinal; answer }` 는 높은 눈을 고르고 차이로 답을 정합니다.
  - `settleAnswer(state, answer): RoomState` 는 운과 액운 보상을 적용하고, confirmSent가 이 함수를 부릅니다.
  - startRoll은 시그니처를 그대로 두고 안에서 resolveDuel을 부릅니다. dice-app은 planDuel과 drawDuel만 부르고, id, 시각, afterIndex, 인카운터 같은 맥락 값만 채웁니다. 실패 이유는 그대로 위로 올리되, 화면에는 지금처럼 'pending'으로 보이게 매핑 한 줄을 둡니다.
  - 이렇게 하면 두 박자 맞굴림은 DuelPlan에 단계를 더하고 drawDuel을 쪽마다 부르는 일로 좁혀집니다. 내기 모드는 DuelPlan에 stake를 더하고 settleAnswer를 갈아 끼우는 일로 좁혀집니다.
- 위험과 공수: M. 핵심은 눈을 뽑는 순서(상대, 내 첫째, 내 둘째)를 지키는 것입니다. 순서가 바뀌면 같은 난수에서 다른 결과가 나옵니다.
- 지켜 주는 테스트: tests/room-state.test.ts(startRoll, confirmSent, 운과 액운), tests/dice.test.ts(pickFor, diceCount, oddsFor), tests/stage-state.test.ts. dice-app.ts를 import하는 단위 테스트는 없습니다(확인). 그래서 뽑는 순서는 Playwright 검사만 지킵니다(추측).
- 리팩토링하면 깨질 테스트: startRoll 시그니처를 유지하면 없습니다. room-state.test.ts:80, 129, 196은 startRoll의 결과 전체를 toEqual로 비교하므로, 결과 모양을 바꾸면 깨집니다.

### D2. 메시지 계약에 요청과 답의 짝이 없고, 중계 경로가 이름의 앞부분에 달려 있음

- 위치: src/messages.ts:11-67, src/background.ts:101-110. 같은 send 래퍼가 여섯 곳에 있습니다: src/frame/stage-link.ts:66-73, src/page/stage-main.ts:57-64, src/page/stage-controller.ts:60 (Send 타입), src/frame/encounter-watch.ts:371-380, src/popup/popup.ts:151-161, src/page/main.ts:26.
- 문제(확인, 결합도와 타입 안전성): 답 타입 다섯 개(RollReply, PlayReply, StageReady, JudgeReply, RoomReply)는 주석으로만 요청과 이어져 있습니다. `send<T>(message)`의 T는 부르는 쪽이 마음대로 고르므로, `send<PlayReply>({ type: 'stage-roll' })`도 컴파일됩니다. 받는 쪽의 sendResponse는 any입니다. 그래서 satisfies를 붙인 곳(stage-main.ts:157, 160, background.ts)만 검사되고, stage-link.ts:93의 `requests.roll().then(sendResponse)`는 검사되지 않습니다. 중계 경로는 background.ts:102, 107에서 type이 'dice-'나 'stage-'로 시작하는지로 정합니다. 새 메시지의 이름을 이 규칙과 다르게 지으면 백그라운드가 아무 말 없이 버리고, 보낸 쪽은 undefined를 받아 "판이 없음"처럼 동작합니다. 'room-changed', 'get-room', 'room', 'get-tab-room', 'encounter-judge'는 이 규칙 밖의 예외로 따로 처리됩니다. 크롬 연결이 끊겼을 때 undefined로 바꾸는 try/catch 래퍼는 여섯 곳에 복사되어 있습니다. background.ts와 중계를 지키는 단위 테스트는 없습니다.
- 기능을 붙일 때 생기는 부담: 두 박자 맞굴림(기능 4)에는 판에서 프레임으로 "운을 걸고 마저 굴려 줘" 요청과 답, 프레임에서 판으로 "상대 눈만 굴려 보여 줘" 요청이 새로 필요합니다. 지난 굴림 재생(기능 5)에는 판에서 프레임으로 기록을 달라는 요청과 답이, 시연 모드(기능 6)에는 시연의 시작과 끝을 알리는 메시지가 필요합니다. 메시지마다 messages.ts, background.ts(앞부분 이름 맞추기), 보내는 쪽 래퍼, 받는 쪽 switch의 네 곳을 손으로 맞춰야 하고, 짝이 틀려도 컴파일러가 잡지 못합니다.
- 고친 모습: messages.ts는 지금처럼 타입만 두고, 요청마다 답을 묶는 표를 더합니다.
  ```ts
  interface ReplyOf {
    'stage-roll': RollReply; 'dice-rolled': PlayReply; 'dice-state': StageReady;
    'encounter-judge': JudgeReply; 'get-room': RoomReply; 'get-tab-room': RoomReply;
  }
  export type Reply<K extends ExtMessage['type']> = K extends keyof ReplyOf ? ReplyOf[K] : void;
  ```
  src/messaging.ts를 새로 만들어 런타임 코드를 둡니다. `send<M extends ExtMessage>(m: M): Promise<Reply<M['type']> | undefined>` 하나와, 받는 쪽이 쓰는 `answer<K>(sendResponse, value: Reply<K>)`, 그리고 `ROUTE: Record<ExtMessage['type'], 'page' | 'frame' | 'background'>` 표를 둡니다. 여섯 래퍼를 send로 바꾸고, background는 ROUTE 표를 보고 중계합니다. ROUTE는 Record이므로, 메시지를 더하면서 경로를 정하지 않으면 컴파일되지 않습니다. messages.ts를 타입 전용으로 두면 page와 stage3d 번들에 런타임 코드가 섞이지 않습니다.
- 위험과 공수: M. 'dice-', 'stage-' 판정과 ROUTE 표가 모든 type에서 같은 결과를 내는지 표 테스트 하나로 고정해 두면 동작이 바뀌지 않았음을 확인할 수 있습니다. Send 타입이 바뀌면 stage-controller에 주입하는 자리와 테스트의 가짜 send도 함께 바뀝니다.
- 지켜 주는 테스트: tests/stage-controller.test.ts가 보낸 메시지의 모양을 확인합니다(116, 125, 143행). 중계 자체를 확인하는 단위 테스트는 없고, Playwright 검사가 지킨다고 추측합니다.
- 리팩토링하면 깨질 테스트: tests/stage-controller.test.ts:78-86의 가짜 send가 `<T>(message: ExtMessage) => ... as T` 모양에 묶여 있어 고쳐야 합니다.

### D3. 판단 모델의 원시 점수가 계약을 거쳐 프레임까지 오고, encounter.ts가 네 가지 일을 맡음

- 위치: src/messages.ts:1, 67 (JudgeReply가 JudgeScores를 실음), src/core/encounter.ts:50-88 (JUDGE_IDS, YES_AT, judgeReply), src/core/jev.ts:2, 6-7, src/frame/encounter-watch.ts:167-172 (judgeTurn), src/core/encounter.ts:255-297 (팝업의 마지막 판단)
- 문제(확인, 응집도와 결합도): jev의 질문 아홉 개의 이름(JUDGE_IDS)과, 그 점수를 종류와 세기로 바꾸는 규칙(judgeReply)은 jev 질문 묶음에 딸린 것입니다. 그런데 이 둘은 encounter.ts에 있고, jev.ts가 거꾸로 encounter.ts를 import합니다. 백그라운드는 점수만 돌려주고, 프레임이 judgeReply를 돌립니다. 그래서 jev.ts:6의 "다른 모델로 바꾸려면 이 파일과 그 호출부만 고치면 됩니다"라는 주석은 실제와 다릅니다. encounter.ts는 297줄이고, 문구(ENCOUNTER_COPY), 모델 점수 해석, 연출 제한 상태 기계, 팝업의 마지막 판단 저장 형식(ENCOUNTER_STATUS_KEY, normalizeStatus)이라는 서로 다른 네 가지 일을 함께 맡고 있습니다.
- 기능을 붙일 때 생기는 부담: 판단 모델을 바꾸면(기능 3) 질문 묶음이나 답의 모양이 달라집니다. 그러면 jev.ts, jev-questions.json, encounter.ts, messages.ts, background.ts, encounter-watch.ts 여섯 파일과 tests/jev, encounter, encounter-watch 세 테스트가 함께 바뀝니다. 종류와 세기를 바로 돌려주는 분류 모델로 바꾸면 JudgeScores라는 타입 자체가 맞지 않게 됩니다.
- 고친 모습: 계약을 판단 결과 단위로 올립니다. `JudgeReply = { ok: true; judged: Judgement | null } | { ok: false; reason: ... }`로 바꿉니다. 모델마다 다른 해석은 core/judge/jev.ts에 모읍니다(지금의 jev.ts, JUDGE_IDS, YES_AT, judgeReply). background는 parseJudgeReply 뒤에 judgeReply까지 불러 Judgement를 보냅니다. encounter.ts에는 EncounterKind, EncounterLevel, Judgement, JudgeSource와 상태 기계만 남깁니다. 팝업용 저장 형식은 core/encounter-status.ts로 옮깁니다. 이렇게 하면 모델 교체는 core/judge/와 background.ts 두 곳에서 끝납니다.
- 동작 유지 근거(확인): judgeTurn은 reply.ok일 때 judgeReply의 결과를 그대로 씁니다. 같은 함수를 백그라운드에서 부르면 결과가 같습니다. 백그라운드 번들에 20줄 정도의 함수가 더해질 뿐입니다.
- 위험과 공수: S에서 M 사이. scripts/jev-rule-probe.mjs:11이 'src/core/jev-questions.json' 경로를 직접 읽으므로, json을 옮기면 이 스크립트도 고쳐야 합니다(확인).
- 지켜 주는 테스트: tests/encounter.test.ts의 judgeReply 표(30-50행 부근), tests/jev.test.ts, tests/encounter-watch.test.ts:380 (judgeTurn).
- 리팩토링하면 깨질 테스트: tests/encounter-watch.test.ts:40-47, 263, 290, 330-337은 `{ ok: true, scores }` 모양의 답을 만들어 넣으므로 `{ ok: true, judged }`로 고쳐야 합니다. tests/jev.test.ts:2와 encounter.test.ts는 import 경로가 바뀝니다.

### D4. 인카운터 종류 목록이 여러 벌이고, 그중 하나를 빠뜨리면 굴림 기록을 조용히 잃음

- 위치: src/core/encounter.ts:14 (타입), 134 (KINDS), src/core/room-state.ts:265 (ENCOUNTER_KINDS), src/core/encounter-colors.ts:11, src/core/encounter.ts:29
- 문제(확인, 응집도): `Record<EncounterKind, ...>`로 선언한 ENCOUNTER_COPY와 ENCOUNTER_RGB는 종류를 더하면 컴파일 오류로 알려 줍니다. 하지만 `readonly EncounterKind[]` 배열인 KINDS와 ENCOUNTER_KINDS는 새 종류가 빠져도 컴파일됩니다. room-state.ts:280의 isRoll은 모르는 encounterKind를 깨진 기록으로 봅니다. 그러면 normalizeRoom:240-243이 그 pending을 null로 바꾸고 그 기록을 history에서 지웁니다. 새 종류를 encounter.ts에만 더하면, 그 인카운터가 떠 있을 때 굴린 판정이 새로고침 뒤에 사라진다는 뜻입니다. 코드 흐름으로 확인했고, 실행해 보지는 않았습니다.
- 기능을 붙일 때 생기는 부담: 인카운터 종류를 하나 더하면(기능 3) core 안에서만 encounter.ts(타입, COPY, KINDS, judgeReply), room-state.ts, encounter-colors.ts, encounter-local.ts(PRESSURES의 kind) 네 파일을 고쳐야 합니다. 그중 room-state.ts는 컴파일러도 테스트도 알려 주지 않습니다.
- 고친 모습: core/encounter-kinds.ts를 새로 만들어 `export const ENCOUNTER_KINDS = ['crisis', 'clash', 'chance'] as const`, `type EncounterKind = (typeof ENCOUNTER_KINDS)[number]`, `isEncounterKind(v)`, LEVELS를 둡니다. encounter.ts:134와 room-state.ts:265가 이것을 씁니다. 종류별 문구(ENCOUNTER_COPY)와 색(ENCOUNTER_RGB)도 같은 파일에서 종류 하나가 한 줄이 되는 표로 모으면, 종류를 더하는 일이 한 파일에서 시작됩니다.
- 위험과 공수: S. 위험은 거의 없습니다.
- 지켜 주는 테스트: tests/room-state.test.ts:99-101 (encounterKind 저장), tests/encounter.test.ts:166 (모르는 종류 'boss'를 버림).
- 리팩토링하면 깨질 테스트: export 이름을 유지하면 없습니다.

### D5. 등급의 성격(대성공, 성공 쪽, 실패 쪽, 대실패)을 쓰는 곳마다 문자열로 다시 판단하고, 규칙 설명은 손으로 씀

- 위치: src/page/stage-view.ts:836, 843-845, 860, src/stage3d/emphasis.ts:16, src/frame/panel-view.ts:140. 규칙 문장은 src/popup/popup.ts:63-72, src/frame/panel-view.ts:130-136, 148-150에 있습니다.
- 문제(확인, 응집도): `answerId === 'yes-and'`나 `answerId.startsWith('yes')` 같은 비교가 세 맥락의 파일 세 개에 흩어져 있습니다. 'yes'로 시작하면 성공 쪽이라는 판단은 id의 이름 규칙에 기댄 것이고, dice-table의 family 필드가 이미 같은 정보를 담고 있습니다. 운과 액운 설명("아까운 실패나 대성공을 보내면 운을 얻어요", "상대 주사위가 하나 더 올라와요")도 dice-table의 luck, curse 값에서 만들지 않고 popup과 panel-view에 따로 적혀 있습니다.
- 기능을 붙일 때 생기는 부담: 세로 판정 카드(기능 1)는 등급마다 색, 문구, 연출의 세기를 정해야 합니다. 지금 구조라면 새 연출 파일이 같은 판단을 하나 더 복사합니다. 내기 모드(기능 4)로 보상이 바뀌면 popup과 panel-view의 문장이 표와 어긋나도 테스트가 잡지 못합니다. 운을 얻는 답을 바꾸면 dice-table, popup, panel-view 세 파일을 고쳐야 합니다.
- 고친 모습: dice-table의 Answer에 `tier: 'crit' | 'good' | 'bad' | 'fumble'`를 더하거나, dice.ts에 `tierOf(id)`를 둡니다. 화면은 tier와 family만 봅니다. StageRoll에 tier를 실어 보내면 page와 stage3d는 AnswerId 문자열을 몰라도 됩니다(stage3d/table-stage.ts:62의 grade). 규칙 설명은 core/rules-copy.ts를 새로 만들어, ANSWERS에서 luck이 0보다 큰 답의 이름을 모아 문장을 만들게 하고 popup과 panel-view가 함께 씁니다.
- 위험과 공수: S. 문장을 만들 때 조사("아까운 실패나 대성공")를 맞춰야 합니다. 지금 문장과 글자까지 같게 나오는지 테스트로 고정한 뒤에 옮기면 동작이 바뀌지 않습니다.
- 지켜 주는 테스트: tests/stage3d.test.ts:19-23 (fxOf), tests/dice.test.ts (표의 모양). 규칙 문장을 지키는 테스트는 없습니다.
- 리팩토링하면 깨질 테스트: grade 입력을 tier로 바꾸면 tests/stage3d.test.ts:19-23의 입력 모양이 바뀝니다. 지금처럼 grade를 받아 안에서 tierOf를 부르면 깨지지 않습니다.

### D6. 설정 저장 키와 기본값 규칙이 맥락마다 복사됨

- 위치: 'enabled'는 src/frame/storage.ts:9와 src/popup/popup.ts:22에 있습니다. 'stage-enabled'는 src/page/stage-main.ts:25와 popup.ts:24에, 'encounter-enabled'는 src/background.ts:18, src/frame/encounter-watch.ts:42, popup.ts:30에, 'encounter-key'는 background.ts:19와 popup.ts:31에 있습니다. "false로 저장됐을 때만 꺼짐"이라는 판정은 background.ts:28, popup.ts:226, 233, 242, stage-main.ts:170-183, frame/storage.ts:33, frame/main.ts:52, encounter-watch.ts:44에 따로 있습니다.
- 문제(확인, 결합도): 같은 문자열 키 네 개가 맥락 넷의 파일 여섯 개에 그대로 적혀 있습니다. popup.ts:26의 "백그라운드와 같은 이름입니다"라는 주석으로 맞추고 있을 뿐입니다. 키에 오타가 나도 기본값으로 조용히 동작하므로 알아채기 어렵습니다.
- 기능을 붙일 때 생기는 부담: 시연 모드(기능 6)는 프레임(전송 감시와 저장 끄기), 페이지(연출), 팝업(스위치)이 같은 키를 읽어야 하므로 복사본이 세 벌 더 생깁니다. 좁은 창에서 배치를 고르는 설정(기능 8)도 같습니다.
- 고친 모습: core/settings.ts를 새로 만들어 키와 기본값을 한곳에 둡니다. 예를 들면 `SETTINGS = { enabled: { key: 'enabled', on: true }, stage: { key: 'stage-enabled', on: true }, encounter: ..., encounterKey: ... }`와 `readFlag(items, setting)`입니다. 방마다 쓰는 키(room:, theme:), ENCOUNTER_STATUS_KEY, scene-prefs의 키도 여기서 export하면 저장소 키 목록을 한 파일에서 볼 수 있습니다.
- 위험과 공수: S.
- 지켜 주는 테스트: 없습니다.
- 리팩토링하면 깨질 테스트: 없습니다.

### D7. 굴림 기록 타입들이 필드를 복사해 갖고, 예전 규칙을 해석하는 코드가 여러 함수에 퍼짐

- 위치: src/core/room-state.ts:12-39 (PendingRoll), 42-59 (RollRecord), 108-123 (RollRequest), 267-293 (isRoll), 93-102 (diceOf), src/core/stage-state.ts:131-152 (toStageRoll), 138, 146, 180
- 문제(확인, 응집도): PendingRoll과 RollRecord는 같은 필드 12개를 따로 적은 거의 같은 타입입니다. toRecord(247행)가 afterIndex만 빼고 그대로 펼쳐 담는 것으로 확인했습니다. 필드 하나를 더하려면 인터페이스 둘, RollRequest, startRoll, isRoll의 다섯 곳을 고쳐야 합니다. room-state.ts 한 파일이 규칙 전이, 저장 형식 검사(혼자 굴림, 눈에 1을 더하던 기록, 맞굴림이라는 세 세대의 형식), 화면용 주사위 나누기(diceOf, 77행 "화면이 이것을 보고 그립니다"), 날짜 계산을 함께 맡고 있습니다. 예전 형식인지 가리는 판단은 diceOf, toStageRoll(138행의 extra, 146행의 `pending.foe ? ...`), journey 변환(180행)에서 되풀이됩니다.
- 기능을 붙일 때 생기는 부담: 지난 굴림 재생(기능 5)은 RollRecord를 판에 보내야 합니다. 하지만 toStageRoll은 afterIndex가 꼭 있어야 하는 PendingRoll만 받으므로 타입이 맞지 않습니다. JourneyDot에는 굴림 id가 없어서, 판이 "이 점의 굴림을 다시 보여 줘"라고 요청할 방법도 없습니다. 두 박자 맞굴림이나 내기 모드에서 새 필드(단계, stake)를 더하면 다섯 곳을 고쳐야 합니다.
- 고친 모습: `interface RollCore`(id부터 rolledAt까지 공통 필드)를 두고 `PendingRoll = RollCore & { afterIndex }`, `RollRecord = RollCore & { outcome; endedAt; messageKey? }`로 정의합니다. diceOf와 toStageRoll은 RollCore를 받게 합니다. 저장 형식 검사(normalizeRoom, isRoll, isPending, isRecord)는 core/room-codec.ts로, diceOf와 RolledDice는 core/roll-view.ts로 옮겨 stage-state와 frame/panel-view가 함께 씁니다. JourneyDot에 id를 더하는 것은 계약을 바꾸는 일이므로 재생 기능을 만들 때 합니다.
- 위험과 공수: S. 저장 형식은 그대로 두고 타입만 정리합니다.
- 지켜 주는 테스트: tests/room-state.test.ts(normalizeRoom의 예전 형식, diceOf 238-249행), tests/stage-state.test.ts:34-120.
- 리팩토링하면 깨질 테스트: room-state.ts에서 re-export를 남기면 없습니다. 남기지 않으면 room-state.test.ts의 import 경로만 바뀝니다.

### D8. stage-state가 판과의 계약 타입, 테마 목록, 변환 규칙을 함께 가짐

- 위치: src/core/stage-state.ts:24-25 (THEME_IDS), 31 (FullMode), 61 (DEFAULT_SCENE), 131-186 (변환), src/core/scene-prefs.ts:1, src/popup/popup.ts:17, src/stage3d/skins.ts:2, src/page/stage-themes.ts:1
- 문제(확인, 응집도): stage-state가 room-state를 import하는 방향은 맞습니다. 화면용 투영이 모델에 기대는 방향이므로 뒤집을 이유가 없습니다. 문제는 한 파일 안에 세 가지가 섞여 있다는 점입니다. 첫째는 페이지와 주고받는 타입(StageState, StageRoll, StageScene, CastMember, CanRoll)입니다. 둘째는 테마 목록 THEME_IDS와 FullMode입니다. 셋째는 toStageState와 toStageRoll 안의 규칙성 판단(149행의 big 정의, 148행의 mark)입니다. 이 때문에 팝업과 scene-prefs는 테마 목록 하나를 얻으려고 stage-state를 런타임에 import합니다. 테마의 이름(THEME_LABELS)은 scene-prefs에, 모양은 page/stage-themes에, 재질은 stage3d/skins에 있습니다.
- 기능을 붙일 때 생기는 부담: 새 테마(기능 2)를 더하려면 stage-state.ts, scene-prefs.ts, page/stage-themes.ts, stage3d/skins.ts와 그림 파일을 고쳐야 합니다. 다만 세 곳이 `Record<ThemeId, ...>`라서 컴파일러가 빠진 곳을 알려 줍니다(확인). 빠뜨릴 위험은 낮고, 고쳐서 얻는 것은 주로 위치가 분명해지는 것입니다.
- 고친 모습: core/themes.ts를 새로 만들어 THEME_IDS, ThemeId, THEME_LABELS, DEFAULT_THEME를 모읍니다. stage-state는 이것을 re-export합니다. 계약 타입과 변환 함수 둘은 지금처럼 stage-state에 두어도 됩니다. stage-view.ts:4가 CAST_MAX를 값으로 가져오지만, esbuild의 트리셰이킹 덕분에 room-state까지 번들에 끌려오지는 않을 것으로 추측합니다(번들은 확인하지 않았습니다).
- 위험과 공수: S. 얻는 것도 작아서 상위 5개에는 넣지 않았습니다.
- 지켜 주는 테스트: tests/scene-prefs.test.ts.
- 리팩토링하면 깨질 테스트: scene-prefs.test.ts:13이 THEME_IDS를 stage-state에서 가져오지만, re-export를 남기면 깨지지 않습니다.

### D9. 아무도 읽지 않는 예전 필드와 함수

- 위치: StageState.dice (src/core/stage-state.ts:115-116, 173), finalFace와 answerForFace (src/core/dice.ts:55, 68), Answer.from과 to (src/core/dice-table.ts:37-42와 각 답의 from, to), FullMode의 'big' (stage-state.ts:31, page/stage-controller.ts:81-83)
- 문제(확인, 응집도): StageState.dice를 읽는 곳은 src/page와 src/stage3d에 없습니다. finalFace와 answerForFace는 src에서 쓰는 곳이 없고 tests/dice.test.ts만 씁니다. 그래서 Answer.from과 to도 테스트에서만 쓰입니다. 'big'은 scene-prefs.ts:42의 normalizeFull이 always와 off만 돌려주므로 프레임이 판에 보낼 길이 없습니다. 페이지와 프레임은 같은 익스텐션으로 함께 배포되므로 "예전 판"과 맞출 필요는 없다고 봅니다(추측). 규칙 변형을 만들 사람이 혼자 굴리던 규칙까지 읽어야 해서 dice.ts와 dice-table.ts의 응집도가 떨어집니다.
- 고친 모습: 이 필드와 함수를 지웁니다. 예전 기록을 읽는 데 꼭 필요한 diceOf의 예전 갈래는 D7의 room-codec이나 roll-view로 모읍니다.
- 위험과 공수: S.
- 지켜 주는 테스트: 해당 없음(지우는 대상입니다).
- 리팩토링하면 깨질 테스트: tests/dice.test.ts:4, 7, 106, 124-132와 tests/stage-state.test.ts:130-132가 깨집니다. tests/stage-view.test.ts:47과 tests/stage-controller.test.ts:22, 202는 픽스처에 `dice:`를 넣고 있어서, 실행은 통과하지만 tsc로 테스트를 검사하면 걸립니다. tests/stage-controller.test.ts:307-308은 wantsFull의 'big'을 확인합니다.

### D10. 덤으로 본 것: normalizeRoom이 answerId가 문자열인지만 확인함

- 위치: src/core/room-state.ts:281
- 내용(확인): 모르는 answerId가 저장되어 있으면 answerById(dice.ts:76)가 RangeError를 던집니다. answerById를 부르는 곳은 frame/dice-app.ts:413, 529, 543, 553, 569, 594, frame/panel-view.ts:144, frame/badges.ts:138, page/stage-view.ts:805, 869, 1027입니다. 리팩토링 범위 밖의 견고성 문제이고, 저장소에는 익스텐션만 쓰므로 실제로 일어날 가능성은 낮다고 봅니다(추측). 다만 D9처럼 답의 id를 바꾸거나 지우는 일이 생기면 바로 문제가 되므로, isRoll이 id를 ANSWERS에서 확인하게 해 두는 편이 안전합니다. 이 변경은 깨진 데이터를 다루는 방식이 바뀌는 것이라 동작 변경으로 따로 다뤄야 합니다.

## 중요도 순 상위 5개

1. **D1. 맞굴림 규칙을 core/duel.ts로 모으기 (M)**: 두 박자 맞굴림과 내기 모드는 이 제품의 규칙 자체를 바꾸는 기능입니다. 지금은 규칙의 주인이 dice-app과 room-state 둘이라 9개 넘는 파일로 번집니다.
2. **D2. 메시지에 요청과 답의 짝과 경로 표를 두기 (M)**: 기능 1, 4, 5, 6이 모두 새 메시지를 요구합니다. 짝이 틀리거나 이름을 잘못 지으면 조용히 실패하고, 이것을 잡는 단위 테스트가 없습니다.
3. **D3. 판단 결과 단위로 계약을 올리고 모델 해석을 core/judge/로 옮기기 (S~M)**: 판단 모델을 바꿀 때 고칠 파일이 6개에서 2개로 줄어듭니다.
4. **D5. 등급에 tier를 두고 규칙 설명을 표에서 만들기 (S)**: 새 결과 연출(세로 판정 카드)이 다섯 번째 문자열 비교를 만들지 않게 하고, 보상 규칙이 바뀌어도 설명이 따라가게 합니다.
5. **D4. 인카운터 종류 목록을 한 벌로 줄이기 (S)**: 공수가 가장 작습니다. 종류를 더할 때 굴림 기록을 조용히 잃는 실제 위험을 없앱니다.

그다음으로는 D6(설정 키 한곳에 모으기)을 권합니다. 시연 모드를 붙이기 전에 해 두면 좋습니다.

## 손대지 않는 편이 나은 것

- **dice-table.ts의 지문 문자열과 verdict.ts**: 지문은 실제 제타에서 고른 원문이고, tests/dice.test.ts와 verdict.test.ts가 글자까지 고정합니다. 찾기, 걷어 내기, 예전 지문 인식이 한 파일에 응집되어 있습니다.
- **scene-text.ts, room-id.ts**: 순수하고 하나의 일만 하며 테스트가 있습니다.
- **encounter-local.ts**: 표지 표와 함수로 이루어져 있고 Judgement만 돌려줍니다. 판단 모델 교체와 무관하게 그대로 둘 수 있습니다.
- **encounter.ts의 상태 기계(beginTurn, raiseEncounter, endEncounter, fxAllowed, localAllowed)**: 순수하고 테스트가 촘촘합니다. D3에서 파일을 나눌 때도 로직은 그대로 옮기기만 합니다.
- **oddsFor와 successChance**: 표에서 확률을 계산하므로 규칙 변형에도 그대로 쓸 수 있습니다. 팝업이 이것으로 확률을 보여 주는 것도 좋은 구조입니다.
- **stage-state가 room-state를 import하는 방향**: 화면용 투영이 모델에 기대는 올바른 방향입니다. 뒤집거나 room-state가 화면 타입을 알게 하면 안 됩니다.
- **messages.ts를 한 파일에 모은 것**: 메시지가 15개 정도라 한 파일에서 전체를 보는 편이 낫습니다. 쪼개지 말고 D2처럼 짝과 경로만 묶으면 됩니다.
- **room-state의 불변 상태 전이 방식**: 모든 함수가 새 RoomState를 돌려주고 저장은 frame/storage.ts가 따로 합니다. 시연 모드(기능 6)에서는 저장하지 않는 메모리 방을 만들어 같은 함수를 그대로 쓸 수 있으므로 core는 고칠 것이 없습니다.
- **popup이 core를 직접 쓰는 범위**: 읽기 전용으로 dice, dice-table, encounter, scene-prefs를 써서 규칙 표와 설정 이름을 그대로 보여 줍니다. 표를 바꾸면 팝업이 따라오는 좋은 결합입니다. 고칠 것은 D5(손으로 쓴 문장), D6(키), D8(THEME_IDS 위치)뿐이고, popup 자체를 재구성할 필요는 없습니다.
- **background.ts의 크기와 책임**: 115줄에 중계, 탭별 방 id, 판단 모델 호출이 있습니다. 작고 읽기 쉬우므로 D2의 경로 표와 D3의 판단 결과 변환만 들어가면 충분합니다.

## 다른 영역 검토자에게 넘길 경계 문제

- **frame 영역(dice-app, encounter-watch, panel-view, storage)**: D1을 적용하면 dice-app.ts:437-470의 commitRoll이 planDuel과 drawDuel을 부르도록 바뀌고, 461행에서 실패 이유를 합치는 부분도 정리해야 합니다. D3을 적용하면 encounter-watch.ts:167의 judgeTurn이 점수 대신 Judgement를 받습니다. D5는 panel-view.ts:130-150의 등급 판단과 규칙 문장, D6은 frame/storage.ts:9와 encounter-watch.ts:42의 키와 관련됩니다. 또 dice-app.ts에는 단위 테스트가 없어서 D1의 순서 보존을 core 테스트만으로는 지킬 수 없습니다. frame 검토자가 commitRoll 단위 테스트의 필요성을 함께 판단해 주면 좋겠습니다.
- **page 영역(stage-view, stage-controller, stage-main)**: D5는 stage-view.ts:836-860의 등급 판단, D9는 stage-controller.ts:81-83 wantsFull의 'big' 갈래와 관련됩니다. D2는 stage-main.ts:57-64의 send 래퍼와 stage-controller.ts:60의 Send 타입을 바꿉니다. 지난 굴림 재생(기능 5)에 필요한 JourneyDot의 id(D7)는 판 쪽 요구에 맞춰 정해야 합니다.
- **stage3d 영역**: D5를 적용하면 table-stage.ts:62의 grade(AnswerId)를 tier로 바꿀 수 있습니다. emphasis.ts:16의 fxOf도 같습니다.
- **공통(색과 문구)**: D4에서 인카운터 종류 표를 만들면 frame/dice-button.ts, page/encounter-plate.ts, page/encounter-fx.ts가 그 표를 읽게 됩니다. 이 파일들의 쓰임은 각 영역에서 확인해 주세요.
