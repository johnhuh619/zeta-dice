import { describe, expect, it } from 'vitest';
import { meTypeMs, planIntro, typeMs, type IntroStep } from '../src/page/intro-plan';
import {
  ENCOUNTER_FRESH_MS,
  ENCOUNTER_INTRO,
  ENC_CHIP_NOTE_AT_MS,
  ENC_CHIP_SLAM_AT_MS,
  ENC_SAY_OPEN_MS,
  ENC_STAMP_AT_MS,
  ENC_STAMP_END_MS,
  ME_FLASH_MS,
  ME_TYPE_START_MS,
  NORMAL_INTRO,
  ROLL_ENC_CLEAR_MS,
  SAY_OPEN_MS,
  SETTLE_HOLD_MS,
  THROW_REST_MS,
  TYPE_BEAT_MS,
  TYPE_START_MS,
  isFreshEncounter,
} from '../src/page/stage-timing';

/**
 * 전체 화면의 도입 계획(planIntro)과 판의 시간표(stage-timing.ts)를 확인합니다.
 * 화면에서 도입이 도는 모습은 stage-view.test.ts의 "전체 화면의 도입"이 봅니다. 여기서는 타이머 없이 계획만 봅니다.
 */

const atOf = (steps: IntroStep[], act: IntroStep['act']) => steps.filter((s) => s.act === act).map((s) => s.at);

describe('도입 계획(planIntro)', () => {
  it('상대의 말을 한 글자씩 쓴 뒤 내 말풍선을 열고, 내 시도를 쓴 뒤 한 번 빛나고, 쉰 뒤에 던져요', () => {
    const { steps, total } = planIntro({ foeChars: 15, meChars: 4, timing: NORMAL_INTRO });
    const typing = typeMs(15);
    const meOpen = SAY_OPEN_MS + TYPE_START_MS + typing + TYPE_BEAT_MS;
    const flash = meOpen + ME_TYPE_START_MS + meTypeMs(4);
    expect(atOf(steps, 'foe-open')).toEqual([SAY_OPEN_MS]);
    expect(atOf(steps, 'me-open')).toEqual([meOpen]);
    expect(atOf(steps, 'me-flash')).toEqual([flash]);
    expect(total).toBe(flash + ME_FLASH_MS + THROW_REST_MS);

    const foe = steps.filter((s) => s.act === 'foe-char');
    expect(foe.map((s) => ('index' in s ? s.index : -1))).toEqual(Array.from({ length: 15 }, (_, i) => i));
    // 첫 글자는 말풍선이 열리고 조금 뒤에, 글자는 앞에서부터 차례로, 마지막 글자는 쓰는 시간이 끝나기 전에 드러납니다.
    expect(foe[0]?.at).toBe(SAY_OPEN_MS + TYPE_START_MS);
    expect(foe.every((s, i) => i === 0 || s.at >= (foe[i - 1] as IntroStep).at)).toBe(true);
    expect((foe.at(-1) as IntroStep).at).toBeLessThan(SAY_OPEN_MS + TYPE_START_MS + typing);
    const mine = atOf(steps, 'me-char');
    expect(mine).toHaveLength(4);
    expect(mine[0]).toBe(meOpen + ME_TYPE_START_MS);
    expect(Math.max(...mine)).toBeLessThan(flash);
  });

  it('걸음은 단계의 차례대로 놓여요(같은 때의 타이머도 이 차례로 돌아요)', () => {
    const { steps } = planIntro({ foeChars: 3, meChars: 2, timing: NORMAL_INTRO });
    expect(steps.map((s) => s.act)).toEqual(['foe-open', 'foe-char', 'foe-char', 'foe-char', 'me-open', 'me-char', 'me-char', 'me-flash']);
  });

  it('말이 없는 단계는 건너뛰고, 둘 다 없으면 걸음 없이 묶음의 길이만 돌려줘요', () => {
    const meOnly = planIntro({ foeChars: 0, meChars: 4, timing: NORMAL_INTRO });
    expect(atOf(meOnly.steps, 'foe-open')).toEqual([]);
    expect(atOf(meOnly.steps, 'me-open')).toEqual([NORMAL_INTRO.meAlone]);
    const foeOnly = planIntro({ foeChars: 3, meChars: 0, timing: NORMAL_INTRO });
    expect(atOf(foeOnly.steps, 'me-open')).toEqual([]);
    expect(foeOnly.total).toBe(SAY_OPEN_MS + TYPE_START_MS + typeMs(3) + TYPE_BEAT_MS + THROW_REST_MS);
    expect(planIntro({ foeChars: 0, meChars: 0, timing: NORMAL_INTRO })).toEqual({ steps: [], total: 0 });
    // 인카운터에서 시작한 굴림은 말이 없어도 명판이 다 비켜난 뒤에 던집니다.
    expect(planIntro({ foeChars: 0, meChars: 0, timing: ENCOUNTER_INTRO })).toEqual({ steps: [], total: ENC_STAMP_END_MS });
  });

  it('인카운터에서 시작한 굴림은 명판이 비켜날 때 말풍선을 열어요. 상대의 말이 없으면 내 말풍선이 그때 열려요', () => {
    expect(atOf(planIntro({ foeChars: 5, meChars: 4, timing: ENCOUNTER_INTRO }).steps, 'foe-open')).toEqual([ENC_SAY_OPEN_MS]);
    expect(atOf(planIntro({ foeChars: 0, meChars: 4, timing: ENCOUNTER_INTRO }).steps, 'me-open')).toEqual([ENC_SAY_OPEN_MS]);
    expect(ENC_SAY_OPEN_MS).toBeGreaterThan(ENC_STAMP_AT_MS);
    expect(ENC_SAY_OPEN_MS).toBeLessThan(ENC_STAMP_END_MS);
  });

  it('말과 시도가 모두 길어도 평소와 인카운터 모두 2.2초 안에 던져요', () => {
    for (const timing of [NORMAL_INTRO, ENCOUNTER_INTRO]) {
      const { total } = planIntro({ foeChars: 64, meChars: 120, timing });
      expect(total).toBe(2180);
    }
  });
});

describe('판의 시간표(stage-timing)', () => {
  it('식으로 적은 값이 예전에 숫자로 적던 값과 같아요', () => {
    expect(ENC_STAMP_END_MS).toBe(650);
    expect(ENC_SAY_OPEN_MS).toBe(620);
    expect(ROLL_ENC_CLEAR_MS).toBe(960);
    expect(ENC_CHIP_SLAM_AT_MS).toBe(620);
    expect(ENC_CHIP_NOTE_AT_MS).toBe(820);
  });

  it('인카운터가 뜬 지 3초 안이면 방금 뜬 것으로 봐요(3초 정각까지)', () => {
    const raisedAt = 50_000;
    expect(isFreshEncounter({ raisedAt }, raisedAt)).toBe(true);
    expect(isFreshEncounter({ raisedAt }, raisedAt + ENCOUNTER_FRESH_MS)).toBe(true);
    expect(isFreshEncounter({ raisedAt }, raisedAt + ENCOUNTER_FRESH_MS + 1)).toBe(false);
  });

  it('가장 긴 도입에 던짐과 결과를 더해도 프레임이 기다리는 8초 안이에요', () => {
    const longest = planIntro({ foeChars: 64, meChars: 120, timing: NORMAL_INTRO }).total;
    expect(longest + SETTLE_HOLD_MS).toBeLessThan(8000);
  });
});
