import { BASE_CSS } from './styles/base';
import { BOARD_CSS, WIDE_BOARD_CSS } from './styles/board';
import { HUD_CSS } from './styles/hud';
import { REDUCED_MOTION_CSS } from './styles/motion';
import { ENCOUNTER_CSS, ENC_STAMP_CSS, HINT_CSS } from './styles/notice';
import { CAPTION_CSS, FLASH_CSS, RESULT_FX_CSS, RESULT_PLATE_CSS } from './styles/result';
import { SAY_CSS } from './styles/say';
import { MARGIN_SCENE_CSS, WIDE_SCENE_CSS } from './styles/scene';
import { WIPE_CSS } from './styles/wipe';

/**
 * 오른쪽 여백에 놓이는 주사위 판의 스타일입니다. 제타의 어두운 화면에 맞춥니다.
 * 판 자체(천, 벽, 주사위)는 3D로 그리고, 여기서는 자리와 크기, 운과 여정 줄, 결과 글자, 장면(배경과 인물 그림, 말풍선)을 맡습니다.
 * 여백에는 글자를 거의 두지 않습니다. 결과가 나왔을 때만 눈과 등급 이름이 보입니다.
 * 크기는 stage-view.ts가 --w(지금 판의 너비), --k(3D 그림의 축소 비율) 같은 변수로 넘깁니다.
 *
 * 상태는 .root의 속성으로 나눕니다.
 *   data-grown="true": 굴리는 동안과 결과. 여백에 배경이 떠오르고 판이 커지며 상대 그림이 나옵니다.
 *   data-full="true": 전체 화면. 창 전체에 가로 배경, 상대와 내 그림, 말풍선, 가운데의 넓은 판을 둡니다.
 *   data-vfx: 전체 화면에서 결과가 나온 순간의 반응(good 성공 쪽, bad 실패 쪽, crit 대성공, fumble 대실패).
 *   data-wipe: 전체 화면이 열리고(in) 닫히는(out) 동안의 사선 띠 전환.
 * 나타날 때는 부드럽게 떠오르고, 전체 화면이 닫힐 때는 기다리지 않고 바로 걷힙니다(data-snap).
 * 테마는 --accent(강조색), --frame(판 틀과 전환 띠의 선), --fail(실패 쪽 결과 명판)을 넘깁니다(stage-themes.ts).
 * 서로 맞물린 시간(전환, 도입, 명판의 때)은 숫자로 따로 적지 않고 stage-timing.ts의 값을 끼워 넣습니다.
 *
 * CSS는 부품마다 styles/ 아래의 조각으로 나눠 두고, 여기서는 예전 한 덩어리 문자열과 같은 차례로 이어 붙이기만 합니다.
 */
export const STAGE_CSS = [
  BASE_CSS,
  MARGIN_SCENE_CSS,
  FLASH_CSS,
  BOARD_CSS,
  CAPTION_CSS,
  HINT_CSS,
  ENCOUNTER_CSS,
  HUD_CSS,
  WIPE_CSS,
  WIDE_SCENE_CSS,
  SAY_CSS,
  RESULT_PLATE_CSS,
  WIDE_BOARD_CSS,
  RESULT_FX_CSS,
  ENC_STAMP_CSS,
  REDUCED_MOTION_CSS,
].join('');
