import type { StageEncounter } from '../contract/stage-dto';
import { ENCOUNTER_FX_MS } from '../contract/timing';

/**
 * 판(바깥 페이지)의 시간표입니다. 전체 화면의 전환, 도입, 인카운터 명판, 등장 연출처럼 서로 맞물린 시간을 한곳에 둡니다.
 * 다른 값에서 나오는 값은 식으로 적어 관계를 남깁니다. CSS(stage-styles.ts, encounter-fx.ts)도 시간을 숫자로 따로 적지 않고 이 값을 끼워 넣습니다.
 * 도입의 시간 계산은 intro-plan.ts의 planIntro가 하고, 그 계획을 타이머로 돌리는 일은 stage-view.ts가 합니다.
 * 프레임과 함께 보는 값(등장 연출의 길이)은 contract/timing.ts에 있습니다.
 */

/* ---------- 전체 화면의 전환(사선 띠) ---------- */

/**
 * 열릴 때 띠가 다 덮는 때(WIPE_COVER_MS)에 장면이 드러나고, WIPE_IN_MS에 띠가 다 빠져나갑니다.
 * 닫힐 때는 덮인 채로 시작해 WIPE_OUT_MS 안에 빠져나갑니다. 들어올 때보다 빨리 나갑니다.
 * 띠는 WIPE_BANDS개이고, 띠마다 WIPE_STAGGER(닫힐 때는 WIPE_OUT_STAGGER)만큼 늦게 움직입니다.
 */
export const WIPE_BANDS = 7;
export const WIPE_STAGGER = 8;
export const WIPE_OUT_STAGGER = 6;
export const WIPE_IN_MS = 380;
export const WIPE_COVER_MS = 180;
export const WIPE_OUT_MS = 240;
/** 띠가 다 빠져나간 뒤 전환 속성(data-wipe)을 걷기까지 더 기다리는 시간 */
export const WIPE_CLEAR_GRACE_MS = 40;

/**
 * 띠가 덮은 동안 들어오는 장면. 배경과 판과 상대 패널은 띠가 다 덮은 때(WIPE_COVER_MS)에 들어오기 시작하고,
 * 위아래 필름 띠는 그보다 조금 먼저, 판 틀과 내 패널은 조금 뒤에 들어옵니다. 인물 패널은 PANEL_IN_MS 동안 미끄러져 들어옵니다.
 */
export const BARS_AT_MS = WIPE_COVER_MS - 30;
export const FRAME_AT_MS = WIPE_COVER_MS + 40;
export const FOE_PANEL_AT_MS = WIPE_COVER_MS;
export const ME_PANEL_AT_MS = WIPE_COVER_MS + 60;
export const PANEL_IN_MS = 360;

/* ---------- 인카운터에서 시작한 와이드 굴림 ---------- */

/**
 * 전환 띠가 그 종류의 색으로 칠해지고, 띠가 걷히기 시작할 때(ENC_STAMP_AT_MS) 판 가운데에 종류 명판이 찍혔다가
 * ENC_STAMP_MS 안에 옆으로 비켜납니다(ENC_STAMP_END_MS에 끝남). 우측에서는 판 모서리의 장식이 그 색으로 한 번 빛납니다(ENC_GLOW_MS).
 */
export const ENC_STAMP_AT_MS = WIPE_COVER_MS + 20;
export const ENC_STAMP_MS = 450;
export const ENC_STAMP_END_MS = ENC_STAMP_AT_MS + ENC_STAMP_MS;
export const ENC_GLOW_MS = 900;
/** 명판과 장식이 다 끝난 뒤 굴림의 종류 속성(data-roll-enc)을 걷는 때 */
export const ROLL_ENC_CLEAR_MS = Math.max(ENC_GLOW_MS, ENC_STAMP_END_MS) + 60;

/* ---------- 전체 화면의 도입 ---------- */

/*
 * 전체 화면이 열리면 사선 띠가 화면을 덮었다 걷히며(0.38초) 필름 띠와 두 인물 패널이 들어오고,
 * 1) 상대의 말풍선이 열려 상대의 말이 한 글자씩 써지고, 2) 내 말풍선이 열려 내 시도가 같은 방식으로 더 빠르게 써지고,
 * 3) 내 말풍선이 보낸 것처럼 한 번 빛나고, 4) 잠깐 쉰 뒤에 주사위를 던집니다.
 * 말이 없으면 그 단계를 건너뜁니다. 둘 다 없으면 도입 없이 바로 던집니다.
 * 다 합쳐 2.2초 안쪽입니다(상대의 말과 내 시도가 모두 길 때 2.18초). 전환이 0.16초 늘어난 만큼 글을 쓰는 시간의 끝을 줄였습니다.
 */
/**
 * 전체 화면이 열린 뒤 상대의 말풍선이 열리기까지. 전환 띠가 위쪽부터 걷히고 상대 패널이 먼저 내려앉습니다.
 * 상대 패널이 들어오는 모습(FOE_PANEL_AT_MS부터 PANEL_IN_MS 동안)을 보고 정한 값입니다.
 */
export const SAY_OPEN_MS = 360;
/** 말풍선이 열리고 첫 글자가 써지기까지 */
export const TYPE_START_MS = 100;
/** 상대의 말: 한 글자에 드는 시간과 말 전체를 쓰는 시간의 범위. 짧은 말도 0.3초는 걸리고, 긴 말도 0.58초 안에 다 써집니다. */
export const TYPE_STEP_MS = 42;
export const TYPE_MIN_MS = 300;
export const TYPE_MAX_MS = 580;
/** 상대의 말을 다 쓴 뒤 내 말풍선이 열리기까지 */
export const TYPE_BEAT_MS = 100;
/**
 * 상대의 말이 없을 때 내 말풍선이 열리는 때. 전환이 끝나고 내 패널이 올라온 뒤입니다.
 * 내 패널이 들어오는 모습(ME_PANEL_AT_MS부터 PANEL_IN_MS 동안)을 보고 정한 값입니다.
 */
export const ME_ALONE_MS = 420;
/** 내 말풍선이 열리고 첫 글자가 써지기까지. 말풍선이 밀려 들어오는 동안 쓰기 시작합니다. */
export const ME_TYPE_START_MS = 80;
/**
 * 내 시도: 한 글자에 드는 시간과 전체 시간의 범위. 내가 방금 쓴 글이라 읽히기보다 보내지는 느낌을 주면 되므로 상대의 말보다 빠릅니다.
 * 시도는 120자까지 오므로, 길면 한 글자 간격을 줄여 0.48초 안에 다 써지게 합니다.
 */
export const ME_TYPE_STEP_MS = 24;
export const ME_TYPE_MIN_MS = 240;
export const ME_TYPE_MAX_MS = 480;
/** 내 시도를 다 쓴 뒤 말풍선이 한 번 빛나는 시간. CSS의 빛남(me-glow)도 이 길이입니다. */
export const ME_FLASH_MS = 280;
/** 빛남이 끝나고 주사위를 던지기까지 쉬는 시간. 주사위는 그동안 떠서 돕니다. */
export const THROW_REST_MS = 200;

/**
 * 인카운터에서 시작한 굴림의 도입. 전환 띠가 걷힐 때 종류 명판이 찍혔다 비켜나므로
 * 상대의 말풍선은 명판이 다 비켜나기 조금 전에 열립니다. 그만큼 늦어진 시간은 글을 쓰는 시간의 끝과 쉬는 시간에서 덜어
 * 가장 길 때도 2.18초로 평소와 같게 둡니다.
 */
export const ENC_SAY_OPEN_MS = ENC_STAMP_END_MS - 30;
export const ENC_TYPE_MAX_MS = 480;
export const ENC_TYPE_BEAT_MS = 80;
export const ENC_ME_TYPE_MAX_MS = 420;
export const ENC_THROW_REST_MS = 120;

/**
 * 도입의 묶음. 평소와 인카운터에서 시작한 굴림이 서로 다른 값만 담습니다.
 * 글자 간격과 가장 짧은 시간, 쓰기 시작까지의 틈, 빛남은 둘이 같아 위의 상수를 그대로 씁니다.
 * 장르마다 도입을 달리하려면 묶음을 하나 더 만들면 됩니다.
 */
export interface IntroTiming {
  /** 상대의 말풍선이 열리는 때 */
  sayOpen: number;
  /** 상대의 말이 없을 때 내 말풍선이 열리는 때 */
  meAlone: number;
  /** 상대의 말을 쓰는 가장 긴 시간 */
  typeMax: number;
  /** 상대의 말을 다 쓴 뒤 내 말풍선이 열리기까지 */
  beat: number;
  /** 내 시도를 쓰는 가장 긴 시간 */
  meTypeMax: number;
  /** 마지막 단계가 끝나고 던지기까지 쉬는 시간 */
  rest: number;
  /** 말이 하나도 없을 때의 도입 길이 */
  silent: number;
}

export const NORMAL_INTRO: IntroTiming = {
  sayOpen: SAY_OPEN_MS,
  meAlone: ME_ALONE_MS,
  typeMax: TYPE_MAX_MS,
  beat: TYPE_BEAT_MS,
  meTypeMax: ME_TYPE_MAX_MS,
  rest: THROW_REST_MS,
  silent: 0,
};

/** 인카운터에서 시작한 굴림. 말풍선은 명판이 비켜날 때 열고, 말이 없어도 명판이 다 비켜난 뒤에 던집니다. */
export const ENCOUNTER_INTRO: IntroTiming = {
  sayOpen: ENC_SAY_OPEN_MS,
  meAlone: ENC_SAY_OPEN_MS,
  typeMax: ENC_TYPE_MAX_MS,
  beat: ENC_TYPE_BEAT_MS,
  meTypeMax: ENC_ME_TYPE_MAX_MS,
  rest: ENC_THROW_REST_MS,
  silent: ENC_STAMP_END_MS,
};

/* ---------- 여러 인물의 줄 ---------- */

/**
 * 인물이 여럿인 턴에서 조연의 줄이 위 필름 띠 안에 놓이는 때와 줄마다 늦추는 시간. 띠가 거의 다 들어온 뒤이고, 주인공의 말풍선(SAY_OPEN_MS)보다 조금 앞섭니다.
 * 인카운터에서 시작한 굴림이면 종류 명판이 비켜나기 시작할 때 놓여, 명판과 겹쳐 눈을 다투지 않게 합니다.
 */
export const CUE_AT_MS = WIPE_COVER_MS + 120;
export const ENC_CUE_AT_MS = ENC_STAMP_AT_MS + 260;
export const CUE_STEP_MS = 70;

/* ---------- 인카운터의 등장 연출과 판 위의 작은 명판 ---------- */

/** 등장 연출(encounter-fx.ts)의 길이. 프레임의 건너뛰기 창도 같은 값에서 나옵니다(contract/timing.ts). */
export const FX_MS = ENCOUNTER_FX_MS;
/** 등장 연출에서 채팅 가운데를 가리는 것(어둠, 가운데 띠, 명판)이 모두 걷히는 때 */
export const FX_COVER_MS = 550;
/**
 * 방금 뜬 인카운터의 작은 명판(판 위). 등장 연출을 쓴 것은 큰 명판이 비켜난 조금 뒤(ENC_CHIP_SLAM_AT_MS)에 찍히듯 내려앉고,
 * 한마디와 넘기기가 그 뒤(ENC_CHIP_NOTE_AT_MS)에 따라옵니다.
 */
export const ENC_CHIP_SLAM_AT_MS = FX_COVER_MS + 70;
export const ENC_CHIP_NOTE_AT_MS = ENC_CHIP_SLAM_AT_MS + 200;

/** 인카운터가 뜬 지 이만큼 안이면 방금 뜬 것으로 봅니다. 새로고침 뒤에 되살린 것은 조용히 둡니다. */
export const ENCOUNTER_FRESH_MS = 3000;

/**
 * 방금 뜬 인카운터인지. 판의 낭독과 등장 움직임(stage-view.ts)과 화면을 지나가는 등장 연출(stage-main.ts)이 이 기준 하나를 씁니다.
 */
export function isFreshEncounter(encounter: Pick<StageEncounter, 'raisedAt'>, now: number): boolean {
  return now - encounter.raisedAt <= ENCOUNTER_FRESH_MS;
}

/* ---------- 프레임에 알리는 연출 길이 ---------- */

/**
 * 던진 주사위가 멎기까지 걸리는 가장 긴 시간. 전체 화면에서 높이 던진 굴림입니다.
 * stage3d/roll-path.ts의 ROLL_MS(1250)에 stage3d/table-stage.ts의 THROW_EXTRA_MS(300)를 더한 값입니다.
 * 3D 묶음은 판을 띄울 때 따로 읽어 들이므로 여기서 가져오지 않고 값을 적어 둡니다. 저쪽을 바꾸면 여기도 맞춥니다.
 */
export const THROW_MS = 1550;
/** 결과 연출 가운데 가장 긴 것. 대성공의 연출입니다(stage3d/table-stage.ts의 FX_MS.crit). */
export const RESULT_FX_MS = 850;
/**
 * 던지기 시작한 뒤 연출이 끝나기까지 판이 예상하는 길이. 판은 여기에 던지기 전까지 남은 시간(도입, 패널 굴림의 첫 돌기)을 더해
 * 프레임에 알립니다(StageController.holdMs). 프레임은 그만큼은 연출이 끝났다는 소식을 기다립니다.
 */
export const SETTLE_HOLD_MS = THROW_MS + RESULT_FX_MS;
