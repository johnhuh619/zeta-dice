# 영역 C 검토: 입체 판과 소리 (src/stage3d)

검토일 2026-12-09. 읽기 전용 검토입니다. 저장소 파일은 고치지 않았습니다. 단위 테스트 `npx vitest run tests/stage3d.test.ts tests/roll-path.test.ts tests/stage-view.test.ts`를 돌려 3개 파일 37개가 통과하는 것을 봤고, Playwright 검사는 돌리지 않았습니다.
표기: **[확인]**은 코드나 테스트로 직접 본 것, **[추측]**은 실행해 보지 않고 코드에서 미루어 본 것입니다.

## 결론

입체 판이 page에 내놓는 계약(TableStage 메서드 15개, 콜백 둘, DiceSound 메서드 여섯)은 대체로 좁고 page 쪽 가짜 판 테스트가 지켜 주지만, 그 안의 table-stage.ts는 약 1,050줄짜리 클로저 하나에 장면, 재질, 경로, 연출, 카메라, 테마 읽기가 공유 변수 28개로 얽혀 있어서 새 연출이나 규칙 변형이 모두 이 파일 한가운데를 건드립니다. 가장 먼저 발목을 잡을 곳은 대성공과 대실패 연출이 판 안에 고정되어 끄거나 바꿀 수 없고 주사위의 화면 위치도 알려 주지 않는다는 점, 그리고 등급을 연출로 바꾸는 판단이 네 곳에 흩어져 있다는 점입니다. 순수 계산(roll-path, emphasis, skins)은 이미 잘 나뉘어 있으니 그대로 두고, 클로저 밖 함수 옮기기부터 단계적으로 나누기를 권합니다.

## table-stage.ts의 책임 목록 [확인]

`createTableStage`(237~1285줄) 하나의 클로저 안에 최상위 `let` 28개, `const` 41개, 안쪽 함수 34개가 있습니다. 1287줄 아래는 클로저 밖의 도우미 함수입니다.

| # | 책임 | 줄 | 다른 책임과 맞물리는 곳 |
|---|---|---|---|
| 1 | 공개 계약 타입(TableCallbacks, TableMark, TableRoll, TableView, TableStage) | 42~103 | page가 import |
| 2 | 수치 상수(굴림 구간, 높이, 연출 시간, 색) | 105~177 | 연출, 경로, 카메라가 함께 씀 |
| 3 | 렌더러, 장면, 자원 소유(own) | 245~274 | dispose(1267~1283) |
| 4 | 조명 만들기와 테마별 조정 | 276, 1289~1341 | applySkin |
| 5 | 판 메시(천, 벽, 선, 점) | 277~281, 1369~1457 | 선(inlay)은 운, 액운, 대성공 연출이 함께 칠함 |
| 6 | 판 그림 굽기(floorTexture, railMap, haloMap, loadImage) | 1463~1580 | applySkin |
| 7 | 주사위 모양과 자세 계산(hull, neutralPose, groundHeight) | 285~297, 624~635, 1583~1628 | 경로, 배치, 쉬는 자세 |
| 8 | 주사위 표면 상태(makeDie, paintDie, setDim, dull, setGlow, setSide) | 316~490 | look, resultColor를 applySkin이 바꿈 |
| 9 | 편의 빛 고리 | 299~344 | 그리기 직전마다 syncHalos |
| 10 | 결과 표시(markResult, shown) | 492~508 | 테마가 바뀌면 다시 칠함(1094) |
| 11 | 대성공과 대실패 연출(퍼지는 고리, 선 물들임, 카메라 흔들기) | 510~570 | 카메라 위치를 직접 씀(553~554, 565) |
| 12 | 2~11의 짧은 반응(선 밝힘, 천 어둡힘) | 572~597 | inlay를 연출 11과 나눠 씀 |
| 13 | 떠서 돌기(용수철) | 599~619 | |
| 14 | 굴림 경로와 자세 키프레임(planRoll, planPutDown, progress, poseAt, stepRoll) | 637~783 | stepRoll이 onBounce를 부르고 announce를 부름 |
| 15 | 굴림 한 번의 흐름(rolling, announce, finishRolling) | 785~823 | 반응(12)을 시작하고, 연출(11)을 시작하고, 배치(18)를 마저 적용 |
| 16 | 프레임 루프(tick, run, draw, busy, stepBeckon) | 825~890 | 모든 step을 부름 |
| 17 | 카메라 맞춤과 던질 높이 | 892~969 | view가 'full'일 때만 높이 던짐(945) |
| 18 | 배치(lineup, 굴리는 중 받은 배치 미루기) | 971~1029 | 표면 상태와 떠서 돌기를 직접 조작(1003~1011) |
| 19 | 테마 읽기(순번표로 늦게 온 그림 버리기)와 적용 | 1031~1096, 1114~1138 | 렌더러, 환경, 면 그림, 모든 주사위, 조명, 판 재질을 한꺼번에 바꿈 |
| 20 | 공개 메서드 | 1098~1285 | 위의 거의 모든 책임을 부름 |

이 파일에 **없는** 것도 적어 둡니다. 입력은 판이 받지 않습니다. 누르기는 page/stage-view.ts의 `.pad`(285~302줄)가 받아 `kick()`을 부릅니다. 결과 읽기도 없습니다. 눈은 채팅 프레임이 정하고, 판은 `TableRoll.faces`에서 거꾸로 길과 회전을 짜 맞춥니다(33~34줄 주석, 741~749줄). 물리 계산도 없습니다. 모두 키프레임입니다. 이 셋이 빠져 있는 것은 좋은 설계이고, 그대로 두는 편이 낫습니다.

## page와 맺는 인터페이스 평가 [확인]

| 계약 | 평가 |
|---|---|
| StageLib(stage-loader.ts:8~11): createTableStage, createDiceSound | 좁고 안정적입니다. 동적 import 경계로 알맞습니다. |
| TableCallbacks(42~47): onBounce, onSettle | onBounce는 좋습니다. onSettle은 만들 때 한 번만 등록되는 전역 콜백이라, page가 어느 굴림이 읽혔는지 `this.settling`으로 따로 기억합니다(C6). |
| TableRoll(52~65) | grade와 tone이 함께 들어 있고, 대성공 판단은 판이, 성공 판단은 page가 합니다(C3). |
| TableStage(70~103) | 15개 가운데 setDice는 쓰는 곳이 없습니다(C10). settle이 "굴림 전체"만 다룹니다(C4). 결과 연출을 고르거나 끌 수 없고, 주사위의 화면 위치를 물을 수 없습니다(C2). |
| DiceSound(sound.ts:38~53) | settle(face)가 등급을 12와 1이라는 눈으로 흉내 내어 받습니다(C3, C9). |

## 문제 목록

### C1. table-stage.ts 하나의 클로저에 스무 가지 책임

- **위치**: src/stage3d/table-stage.ts:237~1285
- **무엇이 문제인지(응집도)** [확인]: 위 표의 책임 3~19가 같은 클로저의 변수를 직접 읽고 씁니다. 예를 들어 연출(stepFx, 553줄)이 카메라 맞춤이 정한 `cameraHome`(942줄)을 직접 덮어쓰고, 테마 적용(applySkin, 1043~1096줄)은 렌더러, 장면 환경, 면 그림, 모든 주사위, 조명, 선, 천, 벽, 점을 한 함수에서 바꾸고 결과 표시까지 다시 부릅니다. 결과 면 색(setGlow, 483줄)은 applySkin이 바꾸는 `resultColor`를 읽습니다. 어느 한 책임만 떼어 시험하거나 바꿀 수 없습니다.
- **어떤 기능에서 발목을 잡는지**: 1) 세로 판정 카드, 2) 새 테마, 4) 두 박자 맞굴림, 5) 장면 재생, 8) 다른 화면 배치 모두 이 파일의 서로 다른 구간을 고쳐야 하는데, 구간끼리 공유 변수로 묶여 있어 한 기능의 수정이 다른 구간에 번집니다. 지금 이 파일을 직접 시험하는 단위 테스트가 없어서, 번진 수정은 Playwright 검사에서나 드러납니다.
- **고친 모습**(각 단계가 따로 커밋 가능하도록 싼 순서):
  1. `stage3d/table-contract.ts`: 공개 타입만(42~103줄). main.ts가 다시 내보냅니다.
  2. `stage3d/table-mesh.ts`: 이미 클로저 밖에 있는 addLights, setLights, addTable, roundedRect, frameShape, floorTexture, railMap, haloMap, loadImage(1287~1580줄)를 그대로 옮깁니다. 약 300줄이 빠집니다.
  3. `stage3d/die-pose.ts`: uniquePoints, neutralPose, groundHeight(hull을 인자로), progress, poseAt, planRoll, planPutDown을 `(주사위 상태, model, 옵션) => RollPlan` 꼴의 순수 함수로. three의 수학 객체만 쓰므로 node에서 시험할 수 있습니다(tests/roll-path.test.ts:2~3이 이미 three와 die-model.js를 node에서 씁니다).
  4. `stage3d/die-body.ts`: Die와 표면 상태. 인터페이스 `DieBody { setDim(on), dull(), glow(face, strength, kind), setSide(side), repaint(look, faceTextures) }`.
  5. `stage3d/camera-rig.ts`: fitCamera, fitThrow, 흔들기 오프셋. `CameraRig { fit(width, height, preset), shake(dx), reset(), throwHeight }`. 연출이 카메라 위치를 직접 쓰지 않게 됩니다.
  6. `stage3d/table-fx.ts`: C2 참고.
  7. `stage3d/skin-loader.ts`: 순번표(1034~1040, 1114~1138줄)와 그림 읽기. `loadSkin(theme, assetUrl): Promise<LoadedSkin | null>`(늦게 고른 것만 이김).
  남는 table-stage.ts는 조립, 배치, 굴림 흐름, 프레임 루프, 공개 메서드만 맡습니다(약 400줄로 추정 [추측]).
- **위험과 공수**: 단계마다 S~M, 전체 M~L. 위험은 값 복사 실수(재질 수치, 구간 비율)와 프레임 루프의 busy 판단이 바뀌어 그리기가 멈추는 것입니다.
- **지켜 주는 테스트**: 단위 테스트는 없습니다. page 쪽에서는 tests/stage-view.test.ts의 가짜 판(59~79줄)이 계약 모양만 지킵니다. 실제 그림은 scripts/check-extension.mjs(캔버스 1개 251줄, 테마 재질 평균 색 223~240줄과 500줄)와 shots 스크립트가 봅니다. 단계 3에서 "u=1에서 정확히 그 눈이 위를 본다", "groundHeight는 면으로 놓이면 restY와 같다" 같은 단위 테스트를 새로 두기를 권합니다.
- **깨질 테스트**: 없습니다. 판 내부를 직접 보는 테스트가 없기 때문입니다.

### C2. 결과 연출이 판 안에 고정되어 있고, 끄거나 바꾸거나 위치를 물을 자리가 없음

- **위치**: table-stage.ts:510~570(stepFx, endFx), 804~823(finishRolling), 155~163(색과 시간); emphasis.ts:16~20(fxOf); page/stage-view.ts:836~847(화면 번쩍임, 흔들림, 소리)
- **무엇이 문제인지(결합도)** [확인]: 대성공과 대실패가 나오면 판은 스스로 고리를 퍼뜨리고, 선을 물들이고, 카메라를 흔들고, 그 연출이 끝날 때까지 settle의 Promise를 붙잡습니다(815~818줄). 같은 순간 page는 따로 화면 번쩍임(flash), 전체 화면 반응(vfx), 판 흔들기(nudge), 소리를 냅니다. 두 쪽의 연출은 onSettle 한 신호로만 맞물리고, 판 쪽 연출을 고르거나 끌 방법이 계약에 없습니다. 주사위와 카메라는 클로저 안에 있어서 page는 판정에 쓰인 주사위가 화면 어디에 멈췄는지 알 수 없습니다.
- **발목을 잡는 기능**: 1) 세로 판정 카드는 (가) 판의 고리와 흔들림을 줄이거나 끄고, (나) 카드가 주사위 자리에서 솟아오르게 하려면 주사위의 화면 좌표가 필요하고, (다) 판 연출이 끝나는 때를 알아야 합니다. 지금은 table-stage.ts(510~570, 804~823), emphasis.ts, stage-view.ts(836~847), stage-styles.ts에 새 카드 모듈까지 최소 다섯 파일을 고쳐야 하고, 그중 table-stage.ts의 수정은 굴림 흐름 한가운데입니다. 5) 장르별 등장 연출과 장면 재생도 같은 자리를 건드립니다.
- **고친 모습**:
  - `stage3d/table-fx.ts`: `interface TableEffect { readonly holds: boolean; step(now: number): boolean; end(): void }`. 구현 `critEffect(ctx)`, `fumbleEffect(ctx)`, `reactEffect(ctx)`. ctx는 `{ inlay, felt, ring, camera: CameraRig, glow(die, …) }`만 받습니다. busy()는 "진행 중인 효과가 있는가"로 바뀝니다.
  - settle 옵션에 `effects?: 'table' | 'quiet'`를 더해, 새 결과 연출이 판의 효과를 끄고 직접 맡을 수 있게 합니다. 기본값은 지금 동작과 같게 'table'.
  - `TableStage.screenOf(index): { x: number; y: number; r: number } | null`(캔버스 기준 px). camera-rig가 투영해 돌려줍니다.
- **위험과 공수**: M. 효과가 끝나는 시점이 바뀌면 settle이 끝나는 시점이 바뀌어 stage-controller의 단계 흐름(stage-controller.ts:293~299)이 영향을 받습니다. 기본값을 지금 동작과 같게 두면 위험은 낮습니다.
- **지켜 주는 테스트**: tests/stage3d.test.ts:18~30(fxOf). 판 연출 자체는 단위 테스트가 없고, scripts/check-extension.mjs가 결과 화면을 찍습니다(296, 325줄).
- **깨질 테스트**: 없습니다. 옵션과 메서드를 더하는 변경이라 tests/stage-view.test.ts의 가짜 판에 `screenOf` 한 줄을 더하면 됩니다.

### C3. 등급을 연출로 바꾸는 판단이 네 곳에 흩어짐

- **위치**: emphasis.ts:16~20(fxOf: 등급에서 crit, fumble); page/stage-view.ts:860(tone: 'yes'로 시작하면 good); stage-view.ts:836(kind: crit, fumble, good, bad); stage-view.ts:843과 sound.ts:152~161(settle(face): 등급을 눈 12와 1로 바꿔 넘김)
- **무엇이 문제인지(응집도, 결합도)** [확인]: "이 등급이 어떤 연출을 부르는가"라는 하나의 규칙이 stage3d와 page에 나뉘어 있고, 소리 계약은 등급 대신 눈을 받기 때문에 page가 `yes-and → 12`, `no-and → 1`, 나머지는 2~11로 눌러 넣는 번역을 합니다. fxOf의 "등급 없는 예전 굴림" 분기(emphasis.ts:17~19)는 실제 호출에서 쓰이지 않습니다. 판에 굴림을 넘기는 곳은 stage-view.ts의 tableRoll(853~862줄) 하나이고 늘 grade를 채웁니다.
- **발목을 잡는 기능**: 4) 내기 모드나 두 박자 맞굴림에서 등급이나 연출 단계가 늘면 emphasis.ts, stage-view.ts 두 곳, sound.ts를 함께 고쳐야 하고, 한 곳을 빠뜨리면 판은 대성공인데 소리는 평범한 식으로 어긋납니다. 1) 새 결과 연출도 같은 판단을 다섯 번째로 복사하게 됩니다.
- **고친 모습**: 순수 함수 하나 `outcomeFx(answer: AnswerId): 'crit' | 'fumble' | 'good' | 'bad'`를 three 없는 곳(src/core/outcome-fx.ts 또는 stage3d/emphasis.ts)에 둡니다. TableRoll은 grade와 tone 대신 `fx` 하나를 받거나, grade만 받고 tone을 판이 이 함수로 구합니다. DiceSound.settle(face)는 `result(fx)`로 바꿉니다. fxOf의 예전 굴림 분기는 지웁니다.
- **위험과 공수**: S~M. 동작 차이는 없어야 하고, 매핑 표를 테스트로 고정하면 안전합니다.
- **지켜 주는 테스트**: tests/stage3d.test.ts:18~30(fxOf), tests/stage-view.test.ts(결과 글).
- **깨질 테스트**: tests/stage3d.test.ts:26~30(예전 굴림 분기, 지우면 삭제)과 18~24(새 함수의 테스트로 옮김). tests/stage-view.test.ts:78의 가짜 소리 객체는 메서드 이름이 바뀌면 고쳐야 합니다.

### C4. 굴림을 "한 번에 전부"로만 다룸

- **위치**: table-stage.ts:787(rolling 하나), 1186~1210(settle), 855~870(모두 멈춰야 끝), 778~781(판정 주사위가 읽힐 때 알림), 1105~1108(굴리는 중 배치 미루기)
- **무엇이 문제인지(응집도)** [확인]: 주사위마다 경로(`die.plan`)는 따로 있지만, 굴림의 시작, 읽힘, 끝은 `rolling` 하나로 묶여 있습니다. 상대 주사위만 먼저 던지고 내 주사위는 떠서 돌게 두는 상태를 표현할 수 없습니다. 지금 있는 "상대가 먼저 멈춤"은 길이를 다르게 준 것(roll-path.ts:196~198)일 뿐 별도 단계가 아닙니다.
- **발목을 잡는 기능**: 4) 두 박자 맞굴림은 상대 눈을 보여 준 뒤 유저가 운을 걸지 정하고, 그 결정이 내 주사위 수를 바꿉니다(core/stage-state.ts:155 lineupFor). 지금 구조에서는 settle, finishRolling, announce, 배치 미루기를 모두 고쳐야 합니다. 굴리는 중에는 배치를 미루므로(1105~1108), 상대 주사위가 멈춘 뒤 내 주사위 수를 바꾸려면 이 규칙부터 풀어야 합니다.
- **고친 모습**: `throwDice(indices: number[], faces: number[], options): Throw`를 기본 동작으로 두고, `Throw { revealed: Promise<void>; done: Promise<void> }`를 돌려줍니다. 지금의 settle은 "모든 주사위를 한 번에 던지는" 얇은 감싸개로 남깁니다. 결과 표시(markResult)는 판정 주사위가 모두 멈춘 뒤에 한 번 부릅니다. C1의 단계 3(die-pose)이 먼저 있으면 훨씬 쉽습니다.
- **위험과 공수**: M. 굴림 흐름 상태 기계를 다시 짜는 일이라 settle과 skip, show가 겹칠 때의 경우를 새로 따져야 합니다.
- **지켜 주는 테스트**: 단위 테스트 없음. roll-path.test.ts:190~200이 상대가 먼저 멈추는 길이만 봅니다.
- **깨질 테스트**: 없음(감싸개로 기존 settle을 남기는 경우).

### C5. 난수를 주입할 수 없어 같은 굴림을 다시 그릴 수 없음

- **위치**: table-stage.ts:177(between이 Math.random), 642(planPath를 random 없이 부름), 683(planPutDown), 1008, 1171~1174(kick의 회전)
- **무엇이 문제인지(결합도)** [확인]: roll-path.ts의 planPath는 random을 받도록 이미 열려 있지만(204줄), table-stage가 그 문을 쓰지 않습니다. 같은 TableRoll을 두 번 굴려도 길이 다릅니다.
- **발목을 잡는 기능**: 5) 지난 굴림 장면 재생, 6) 30초 시연 모드(매번 같은 그림이어야 심사 영상과 맞음), 그리고 C1 단계 3의 단위 테스트.
- **고친 모습**: `createTableStage(container, callbacks, { random?: () => number })` 또는 `TableRoll.seed?: number`. 씨앗 난수 함수는 tests/roll-path.test.ts:27~35의 것을 `stage3d/seeded.ts`로 옮겨 함께 씁니다.
- **위험과 공수**: S. 기본값이 Math.random이면 동작 차이가 없습니다.
- **지켜 주는 테스트**: roll-path.test.ts(이미 random을 넘김). **깨질 테스트**: 없음.

### C6. onSettle이 굴림마다가 아니라 판에 한 번 등록됨

- **위치**: table-stage.ts:42~47, 780, 801, 1189~1192; page/stage-view.ts:311~315, 480~484, 509
- **무엇이 문제인지(결합도)** [확인]: 판은 "판정 주사위가 읽혔다"를 생성 때 받은 콜백 하나로만 알립니다. 그래서 page가 `this.settling`에 지금 굴림을 따로 들고 있다가 콜백에서 꺼내 씁니다. 같은 굴림의 끝은 Promise로, 읽힘은 전역 콜백으로 와서 한 굴림의 소식이 두 길로 갈라집니다.
- **발목을 잡는 기능**: 1) 카드 연출, 5) 장면 재생, 6) 시연 모드처럼 "이 굴림이 읽힌 순간"을 원하는 쪽이 늘면 page의 `settling` 같은 상태가 쓰는 곳마다 생깁니다.
- **고친 모습**: settle 옵션에 `onReveal?(): void`를 더하거나, C4의 `Throw.revealed` Promise로 대신합니다. onBounce는 소리용 전역 콜백으로 남깁니다.
- **위험과 공수**: S.
- **지켜 주는 테스트**: tests/stage-view.test.ts의 굴림 결과 테스트(가짜 settle이 굴림을 적음, 68줄). **깨질 테스트**: 가짜 판이 onSettle을 부르지 않으므로 새 옵션을 쓰면 가짜 settle이 onReveal을 불러 주도록 고쳐야 합니다.

### C7. 보기가 두 값으로 닫혀 있고, 판의 가로세로 비율이 두 곳에 따로 있음

- **위치**: table-stage.ts:68, 142~146, 945, 1140~1147; page/stage-layout.ts:27(TABLE_ASPECT 1.6); roll-path.ts:19~20(FELT_X, FELT_Z)
- **무엇이 문제인지(응집도, 결합도)** [확인]: 보기는 `'margin' | 'full'`뿐이고, 높이 던지기와 headroom은 `view === 'full'`일 때만 켜집니다. 판의 비율은 page의 상수 1.6과 stage3d의 천 크기(3.7:2.25, 테두리 포함)로 따로 정해져 있고 둘을 잇는 코드는 없습니다. 카메라 맞춤(912~946줄)은 어떤 캔버스에도 판 전체를 넣으므로, 세로로 긴 캔버스에서는 주사위가 작아집니다 [추측: 세로 캔버스는 시험하지 않음].
- **발목을 잡는 기능**: 8) 좁은 창이나 다른 배치에서 새 보기를 더하려면 TableView 유니온, VIEW_ELEVATION, fitCamera의 분기, setView의 headroom 규칙 네 곳을 고칩니다. 1) 세로 카드에서 판을 카드 안에 세로로 담고 싶을 때도 같습니다.
- **고친 모습**: `interface ViewPreset { elevation: number; fov?: number; headroom: number; highThrow: boolean }`와 `VIEW_PRESETS: Record<TableView, ViewPreset>`. fitCamera는 프리셋만 봅니다. 판 비율은 three 없는 순수 모듈(roll-path.ts 또는 새 `stage3d/table-geometry.ts`)에서 내보내고, page/stage-layout.ts가 그 값을 import합니다. roll-path.ts는 core의 타입만 import하므로 page 묶음이 커지지 않습니다.
- **위험과 공수**: S~M.
- **지켜 주는 테스트**: roll-path.test.ts:52~60(판의 한계), stage-view.test.ts의 setView 호출 기록. **깨질 테스트**: 없음.

### C8. 새 테마와 새 주사위 재질을 붙이는 길이 길고 일부가 타입 검사 밖에 있음

- **위치**: skins.ts:15, 132; die-model.js:43, 363, 412~429, 539~549; die-model.d.ts:31, 46, 52; table-stage.ts:149~163; emphasis.ts:30
- **무엇이 문제인지(응집도)** [확인]:
  1. 기존 재질로 새 테마를 붙일 때는 core/stage-state.ts:24(THEME_IDS), page/stage-themes.ts:23(THEME_LOOKS), stage3d/skins.ts:132(SKINS), public/themes 그림, 필요하면 skins.ts:11(SKIN_FILES)를 고칩니다. `Record<ThemeId, …>` 덕에 빠뜨리면 컴파일 오류가 나므로 이 길은 괜찮습니다.
  2. 새 주사위 재질(DieLook)을 붙일 때는 die-model.js의 설정, 면 그림의 if 사슬, 환경맵의 삼항, die-model.d.ts의 유니온 세 곳, skins.ts의 DieLook까지 다섯 곳을 고칩니다. JS 쪽은 타입 검사 밖이라 분기를 빠뜨리면 오류 없이 obsidian 환경(die-model.js:547의 else)으로 떨어집니다.
  3. 운, 액운, 대성공, 대실패, 성공 반응의 색(table-stage.ts:151~152, 155~156, 163)과 편의 색(emphasis.ts:30)은 테마를 따르지 못하는 상수입니다. 같은 값이 page/stage-styles.ts:53, 58과 page/stage-icons.ts:11, 30, die-model.js:117에 주석으로만 이어진 채 다시 적혀 있습니다.
- **발목을 잡는 기능**: 2) 새 테마. 로맨스 테마에서 대성공 빛을 분홍으로 바꾸려면 skins.ts가 아니라 table-stage.ts를 고쳐야 하고, page의 CSS 색도 따로 맞춰야 합니다.
- **고친 모습**: die-model.js의 THEME_CONFIGS와 테마 이름 분기를 `stage3d/die-looks.ts`의 `Record<DieLook, DieLookConfig>` 데이터(면 그림 양식, 환경 패널 포함)로 옮기고, die-model.js는 설정만 읽게 합니다. TraySkin에 `fx?: Partial<{ bet: number; curse: number; crit: number; fumble: number; good: number }>`를 더하고 기본값은 지금 상수로 둡니다. 두 묶음이 함께 쓰는 색은 three 없는 팔레트 모듈 하나에서 내보내고 page의 CSS 변수도 거기서 만듭니다(경계 문제, 아래 참고).
- **위험과 공수**: S~M. 면 그림은 눈으로 봐야 확인되므로 shots 스크립트로 전후 비교가 필요합니다.
- **지켜 주는 테스트**: tests/stage3d.test.ts:42~56(모든 테마에 판이 있음, 그림 파일 목록). **깨질 테스트**: 없음.

### C9. 소리가 3D 묶음 안에 있고, 계약이 눈 번호를 받음

- **위치**: stage3d/main.ts:1~9, sound.ts 전체, scripts/build.mjs:33~40, page/stage-view.ts:225, 311~320
- **무엇이 문제인지(결합도)** [확인]: sound.ts는 three를 쓰지 않는데 dist/stage.js(668,729바이트)에 함께 묶여, 소리는 3D 묶음을 읽은 뒤에만 생깁니다. stage-view는 소리를 만든 뒤 판을 만들고, WebGL이 없어 판 만들기가 실패하면 판 전체를 걷어 내므로(318줄) 소리도 함께 사라집니다. 계약의 settle(face)는 C3에서 본 것처럼 등급을 눈으로 흉내 냅니다.
- **발목을 잡는 기능**: 1) 카드 연출, 5) 장르별 등장 연출, 6) 시연 모드에서 새 소리를 내려면 모두 StageLib을 거쳐야 하고, WebGL이 없는 기계에서는 소리를 낼 수 없습니다.
- **고친 모습**: 소리를 따로 묶은 `dist/sound.js`로 나누고 stage-loader가 따로 읽게 합니다. 녹음 약 86KB가 바이트 배열로 들어 있으므로 page.js에 합치는 것은 권하지 않습니다(모든 제타 페이지에서 읽히기 때문 [추측: 묶음 크기 영향은 재지 않음]). 계약은 `result(fx)`, `accent(tone)`처럼 뜻으로 받습니다.
- **위험과 공수**: S~M. 빌드 설정과 scripts/check-dist.mjs가 바뀝니다.
- **지켜 주는 테스트**: scripts/check-sound.mjs(Playwright, 이번에는 돌리지 않음). **깨질 테스트**: tests/stage-view.test.ts:78의 가짜 소리(메서드 이름이 바뀌면).

### C10. 쓰지 않는 호환 메서드와 this에 기대는 반환 객체

- **위치**: table-stage.ts:72, 1099~1101(setDice), 1100과 1190(this 사용)
- **무엇이 문제인지** [확인]: setDice를 부르는 곳은 src 어디에도 없고 tests/stage-view.test.ts:61의 가짜 판뿐입니다. 반환 객체의 메서드가 `this.setLineup`, `this.show`를 불러서, 메서드를 떼어 넘기면 깨집니다.
- **고친 모습**: setDice를 지우고, 안쪽 함수 이름으로 직접 부릅니다.
- **위험과 공수**: S. **깨질 테스트**: tests/stage-view.test.ts:61(한 줄 삭제).

### C11. 고칠 곳 안내 문서가 이미 코드와 어긋남

- **위치**: docs/작업-기록/handoff/03-연출.md:147~153
- **무엇이 문제인지** [확인]: ROLL_MS는 table-stage.ts가 아니라 roll-path.ts:55에 있고, RESULT_COLOR와 CAMERA_ELEVATION이라는 이름은 없습니다(지금은 TraySkin.glow, VIEW_ELEVATION). C1처럼 파일을 나누면 더 어긋납니다.
- **고친 모습**: 나누는 단계마다 이 표를 함께 고칩니다. **공수**: S. **테스트**: 해당 없음.

## 중요도 순 상위 5개

1. **C2 결과 연출 자리**: 세로 판정 카드와 장르별 연출이 가장 먼저 부딪히는 곳입니다. TableEffect로 판 연출을 떼어 내고, settle에 `effects` 옵션과 `screenOf(index)`를 더합니다. (M)
2. **C1 table-stage.ts 분해**: 다른 모든 개선의 바탕입니다. 클로저 밖 함수 옮기기(table-mesh.ts)부터 시작해 die-pose, camera-rig, die-body, skin-loader 순서로 나눕니다. (단계마다 S~M)
3. **C3 등급 해석을 한 곳으로**: 판, 화면, 소리가 같은 등급에서 다른 연출을 고르는 어긋남을 막습니다. 새 등급이나 내기 모드를 붙이기 전에 해 두면 쌉니다. (S~M)
4. **C4 굴림 단계 나누기(C5 난수 주입과 함께)**: 두 박자 맞굴림, 장면 재생, 시연 모드의 전제입니다. C5는 S라서 먼저 해도 좋습니다. (M)
5. **C8 테마와 재질 경로**: 새 주사위 재질의 타입 검사 밖 분기를 데이터로 옮기고, 연출 색을 TraySkin으로 넘깁니다. (S~M)

## 손대지 않는 편이 나은 것

| 대상 | 이유 |
|---|---|
| roll-path.ts | three 없는 순수 계산이고, 칸, 크기, 경로의 한계를 1,000번 굴림까지 테스트가 지킵니다(roll-path.test.ts:51~200). 응집도가 높고 바깥 의존은 DieSide 타입 하나입니다. |
| emphasis.ts | 작고 순수하며 테스트가 있습니다. fxOf만 C3에서 옮기면 됩니다. |
| skins.ts | 데이터와 skinFiles 하나뿐이고, 모든 테마에 판이 있는지 테스트가 봅니다. C8의 `fx` 필드만 더하면 됩니다. |
| die-model.js의 모양과 자세 계산(buildBeveledDodecahedronData, faceTargets) | 시안에서 옮긴 수학 코드이고, DIE_REACH와 모델이 맞는지 테스트가 봅니다(roll-path.test.ts:62). TS로 바꿔도 얻는 것이 적습니다. 테마 분기만 데이터로 뺍니다(C8). |
| sound.ts 안쪽(자르는 자리, 겹칠수록 줄이기, 합성음) | 한 가지 일만 하고 짧습니다. 위치와 계약(C9)만 바꿉니다. |
| stage-loader의 동적 import 경계(StageLib 두 함수) | 좁고 안정적입니다. 판이 없을 때의 대체 경로도 이 경계 덕에 단순합니다. |
| 테마 레지스트리 둘(page의 THEME_LOOKS, stage3d의 SKINS)을 하나로 합치기 | 두 묶음이 따로 읽히는 구조에 맞고, `Record<ThemeId, …>`가 이미 빠뜨림을 컴파일 오류로 잡습니다. 합치면 판 데이터가 page 묶음에 들어오는 비용만 생깁니다. |
| 입력, 결과 읽기, 물리를 판에 들이기 | 지금 판에는 셋 다 없고(누르기는 page, 눈은 프레임), 그래서 판이 받은 눈으로 정확히 멈춥니다. 이 경계는 지키는 편이 낫습니다. |

## 다른 영역 검토자에게 넘길 경계 문제

- **page 영역**: 결과 연출이 stage-view.ts:836~847(번쩍임, vfx, nudge, 소리)과 판 안(C2)에 나뉘어 있습니다. 새 결과 연출 모듈을 page에 둘 때 C2의 `effects`, `screenOf`와 함께 설계해야 합니다. stage-view.ts의 `settling` 상태(480~484, 509)는 C6을 고치면 없앨 수 있습니다. 판 비율 TABLE_ASPECT(stage-layout.ts:27)의 주인을 C7과 맞춰 정해야 합니다.
- **core 영역**: C3의 `outcomeFx`를 core에 둘지, 색 팔레트(C8)를 core에 둘지 정해야 합니다. stage3d는 core/stage-state.ts에서 DieSide와 ThemeId 타입만 가져옵니다(skins.ts:2, roll-path.ts:10, emphasis.ts:2, table-stage.ts:25~26). stage-state를 나눌 때 이 두 타입이 three 없는 가벼운 모듈에 남아야 합니다. tests/stage3d.test.ts:4는 THEME_IDS 값을 실제로 import합니다.
- **page와 core의 색 상수**: 편의 색, 운과 액운, 대성공과 대실패 색이 stage3d(table-stage.ts:151~163, emphasis.ts:30, die-model.js:117)와 page(stage-styles.ts:53, 58, stage-icons.ts:11, 30)에 주석으로만 이어져 따로 적혀 있습니다.
- **굴림 흐름 관찰(리팩토링 범위 밖)**: table-stage.ts의 settle은 굴리는 중에 다시 불리면 앞 Promise를 풀지 않고 `rolling`을 덮어씁니다(1199~1200줄). show는 앞 굴림을 풀어 줍니다(1229줄). 지금은 stage-controller가 단계(phase)로 겹침을 막는 것으로 보여 닿지 않는 경로로 추측합니다(stage-controller.ts:280~299). C4에서 settle을 두 번 부르는 흐름을 만들면 드러나므로 그때 함께 다뤄야 합니다.

