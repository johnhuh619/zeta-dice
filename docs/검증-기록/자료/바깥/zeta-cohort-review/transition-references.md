# 화면 전환 진입 연출 레퍼런스

작성일: 2026-12-09. 유튜브 검색과 GitHub에서 찾았습니다. 영상은 제목, 채널, 조회수만 확인했고 직접 재생해 보지는 않았습니다. 움직임의 문법을 참고하는 용도이며, 게임의 그림과 소리는 가져오지 않습니다.

## 전투 진입

| 레퍼런스 | 볼 것 |
|---|---|
| [pret/pokeemerald의 battle_transition.c](https://github.com/pret/pokeemerald/blob/master/src/battle_transition.c) | 포켓몬 에메랄드의 전투 전환 구현입니다. Slice, White Bars Fade, Angled Wipes, Shred Split 같은 전환이 이름으로 정리되어 있습니다(include/battle_transition.h). |
| [Evolution of Pokemon battle transitions (G3-G5)](https://youtu.be/zGK57JhnaqI) | 3~5세대의 전투 전환을 모은 7분 영상입니다. |
| [Unused battle transitions (Pokémon Emerald)](https://youtu.be/zxve7vGm71E) | 에메랄드의 미사용 전환 29초 영상입니다. |
| [Shaders Case Study - Pokémon Battle Transitions](https://youtu.be/LnAoD7hgDxw) | 전환을 셰이더로 다시 만드는 과정을 설명하는 8분 영상입니다. |
| [gl-transitions: BandWipe](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/BandWipe.glsl) | 띠들이 양쪽에서 동시에 들어와 손가락처럼 맞물립니다. 좌우에서 선이 그어지는 연출에 가장 가깝습니다. |
| [gl-transitions: SpeedLines](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/SpeedLines.glsl), [SlashSplit](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/SlashSplit.glsl), [ImpactFrames](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/ImpactFrames.glsl) | 만화식 집중선, 칼날이 화면을 가르는 전환, 타격 순간의 흑백 정지 화면입니다. |
| [Persona 5 - Paper Tear / Boss Battle Transition](https://youtu.be/nCui7UJKGHs) | 종이가 찢기며 보스전으로 넘어가는 7초 영상입니다. |
| [A Study in Scarlet: Persona 5's UI](https://youtu.be/uhIZMrO3PdQ) | 페르소나 5의 화면 연출을 분석한 31분 영상입니다. |
| [Anime Speed Lines FX in After Effects](https://youtu.be/kRdyxiONCDg) | 집중선의 굵기, 밀도, 속도를 잡는 방법입니다. |
| [Street Fighter 6 Vs Screen](https://youtu.be/C3ghWdcGVu0) | 좌우 대치 화면이 들어오는 12초 영상입니다. |
| [Evolution of Wild Pokémon Battle (1996 - 2016)](https://youtu.be/FM--loS9hIk) | 좌상단 상대, 우하단 나의 전투 화면 구도가 세대별로 어떻게 바뀌었는지 볼 수 있습니다. |

## 로맨스 진입

| 레퍼런스 | 볼 것 |
|---|---|
| [gl-transitions: HeartWipe](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/HeartWipe.glsl) | 하트가 가운데에서 심장 박동처럼 뛰며 커져 다음 화면을 엽니다. |
| [gl-transitions: PetalGust](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/PetalGust.glsl), [Blossom](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/Blossom.glsl) | 분홍 꽃잎이 바람에 쓸려 지나가는 전환과, 꽃봉오리가 열리듯 화면이 벌어지는 전환입니다. |
| [gl-transitions: BokehDissolve](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/BokehDissolve.glsl), [GlitterDissolve](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/GlitterDissolve.glsl) | 초점이 풀리며 빛망울이 부푸는 전환과, 반짝이는 조각이 뒤집히는 전환입니다. |
| [heart transitions - after effects tutorial](https://youtu.be/za11vYzZRTw), [easy heart transition tutorial](https://youtu.be/FM4ydEcdECg) | 팬 편집 영상에서 쓰는 하트 전환의 타이밍입니다. |
| [Love Heart Particle Swirl](https://youtu.be/wH8ZsoCQjrk), [particles hearts](https://youtu.be/0-qNLXW5VEc) | 하트 입자가 소용돌이치는 모습입니다. 묘약 느낌의 참고가 됩니다. |
| [Ren'py Transitions and Animation Tutorial](https://youtu.be/0VWV_610BPw) | 비주얼 노벨에서 장면 전환을 쓰는 방식입니다. |

## 다른 테마에 쓸 만한 gl-transitions

- 무협과 시대극: BrushWipe(붓질이 화면을 칠해 나감), InkBleed(먹물이 번짐)
- 학원물: ComicPanels(비스듬한 만화 칸이 차례로 넘어감)
- 현대 판타지: Hologram(주사선이 있는 홀로그램으로 바뀜)
- 장르를 모를 때: CircleIris(원으로 닫혔다가 열림)

gl-transitions는 MIT 라이선스이고(두 개만 BSD), 미리보기는 https://gl-transitions.com 에서 볼 수 있습니다.

