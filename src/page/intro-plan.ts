import { ME_TYPE_MAX_MS, ME_TYPE_MIN_MS, ME_TYPE_START_MS, ME_TYPE_STEP_MS, ME_FLASH_MS, TYPE_MAX_MS, TYPE_MIN_MS, TYPE_START_MS, TYPE_STEP_MS, type IntroTiming } from './stage-timing';

/**
 * 전체 화면의 도입 계획입니다. 무엇을 언제 할지 시간만 셈하고, 화면은 건드리지 않습니다.
 * stage-view.ts의 intro()가 이 계획의 걸음을 타이머로 돌립니다. 도입의 차례는 stage-timing.ts의 도입 설명에 있습니다.
 */

/**
 * 도입의 한 걸음.
 *   foe-open: 상대의 말풍선을 엶 · foe-char: 상대의 말에서 index번째 글자를 드러냄
 *   me-open: 내 말풍선을 엶 · me-char: 내 시도에서 index번째 글자를 드러냄 · me-flash: 내 말풍선이 한 번 빛남
 */
export type IntroStep =
  | { at: number; act: 'foe-open' | 'me-open' | 'me-flash' }
  | { at: number; act: 'foe-char' | 'me-char'; index: number };

export interface IntroPlan {
  /** 걸음들. 타이머를 이 순서로 걸면 같은 때의 걸음도 이 순서로 돕니다. */
  steps: IntroStep[];
  /** 도입의 길이(ms). 이만큼 지나면 주사위를 던집니다. 보여 줄 것이 없으면 묶음의 silent입니다. */
  total: number;
}

/** 상대의 말을 글자 수에 맞춰 쓰는 시간 */
export function typeMs(count: number, max = TYPE_MAX_MS): number {
  return Math.min(max, Math.max(TYPE_MIN_MS, count * TYPE_STEP_MS));
}

/** 내 시도를 글자 수에 맞춰 쓰는 시간 */
export function meTypeMs(count: number, max = ME_TYPE_MAX_MS): number {
  return Math.min(max, Math.max(ME_TYPE_MIN_MS, count * ME_TYPE_STEP_MS));
}

/**
 * 상대의 말과 내 시도의 글자 수로 도입을 짭니다. timing은 평소(NORMAL_INTRO)나 인카운터에서 시작한 굴림(ENCOUNTER_INTRO)의 묶음입니다.
 * 1) 상대의 말풍선을 열고 말을 한 글자씩, 2) 내 말풍선을 열고 시도를 한 글자씩, 3) 내 말풍선이 한 번 빛나고, 4) 쉰 뒤에 던집니다.
 * 말이 없는 단계는 건너뜁니다.
 */
export function planIntro(input: { foeChars: number; meChars: number; timing: IntroTiming }): IntroPlan {
  const { foeChars, meChars, timing } = input;
  const steps: IntroStep[] = [];
  /** 글자들을 start부터 total에 걸쳐 앞에서부터 차례로 드러냅니다. */
  const typeOut = (act: 'foe-char' | 'me-char', count: number, start: number, total: number) => {
    const step = total / count;
    for (let index = 0; index < count; index++) steps.push({ at: start + Math.round(index * step), act, index });
  };
  let at = timing.meAlone;
  if (foeChars > 0) {
    steps.push({ at: timing.sayOpen, act: 'foe-open' });
    const total = typeMs(foeChars, timing.typeMax);
    typeOut('foe-char', foeChars, timing.sayOpen + TYPE_START_MS, total);
    at = timing.sayOpen + TYPE_START_MS + total + timing.beat;
  }
  if (meChars > 0) {
    steps.push({ at, act: 'me-open' });
    const total = meTypeMs(meChars, timing.meTypeMax);
    typeOut('me-char', meChars, at + ME_TYPE_START_MS, total);
    at += ME_TYPE_START_MS + total;
    steps.push({ at, act: 'me-flash' });
    at += ME_FLASH_MS;
  } else if (foeChars === 0) {
    return { steps, total: timing.silent };
  }
  return { steps, total: at + timing.rest };
}
