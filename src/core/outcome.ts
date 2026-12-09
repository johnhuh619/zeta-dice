import { answerById, pickFor } from './dice';
import type { AnswerId } from './dice-table';
import { diceOf, type PendingRoll, type RolledDice } from './room-state';

/**
 * 굴림의 결과를 화면이 쓰는 뜻으로 풉니다. 등급의 성격, 큰 연출의 종류, 눈의 요약을 여기서 한 번만 정하고
 * 프레임(패널, 띠, 배지), 판(page), 입체 판과 소리(stage3d)가 함께 씁니다. 화면과 chrome은 모릅니다.
 * 등급 이름의 글자(yes-and 같은 것)를 화면에서 다시 비교하지 말고 이 파일의 함수를 씁니다.
 */

/** 등급의 성격. crit는 대성공, good은 성공 쪽(성공, 겨우 성공), bad는 실패 쪽(아까운 실패, 실패), fumble은 대실패입니다. */
export type Tier = 'crit' | 'good' | 'bad' | 'fumble';

/** 양 끝의 두 등급입니다. 나머지는 표(dice-table)의 family로 성공 쪽과 실패 쪽을 가립니다. */
const EDGES: Partial<Record<AnswerId, Tier>> = { 'yes-and': 'crit', 'no-and': 'fumble' };

export function tierOf(id: AnswerId): Tier {
  return EDGES[id] ?? (answerById(id).family === 'yes' ? 'good' : 'bad');
}

/** 성공 쪽이면 good, 실패 쪽이면 bad. 판이 짧게 반응하는 색과 전체 화면의 결과음을 정합니다. */
export function toneOf(tier: Tier): 'good' | 'bad' {
  return tier === 'crit' || tier === 'good' ? 'good' : 'bad';
}

/**
 * 큰 연출의 종류. 대성공과 대실패에만 따로 연출(빛, 소리, 판의 터뜨림)이 있고 나머지는 null입니다.
 * 맞굴림에서는 내 눈이 12여도 상대가 받쳐 대성공이 아닐 수 있으므로, 눈이 아니라 등급으로 정합니다.
 */
export type OutcomeFx = 'crit' | 'fumble' | null;

export function outcomeFx(tier: Tier): OutcomeFx {
  return tier === 'crit' || tier === 'fumble' ? tier : null;
}

/** 굴림 하나의 요약. 판정에 쓰인 두 눈과 차이, 주사위가 하나 더 올라온 까닭을 담습니다. */
export interface RollSummary {
  dice: RolledDice;
  /** 내 쪽에서 판정에 쓰인 눈 */
  me: number;
  /** 상대 쪽에서 판정에 쓰인 눈. 예전 규칙(혼자 굴림)의 기록이면 null입니다. */
  foe: number | null;
  /** 내 눈에서 상대 눈을 뺀 차이. 상대가 없으면 null입니다. */
  diff: number | null;
  /**
   * bet은 운을 걸어 내 쪽에 주사위가 하나 더, curse는 액운으로 한 쪽에 주사위가 하나 더 올라온 굴림입니다
   * (맞굴림에서는 상대 쪽, 예전 규칙에서는 내 쪽). washed는 운과 액운이 서로 지워져 하나씩 굴린 것입니다.
   */
  extra: 'bet' | 'curse' | 'washed' | null;
  tier: Tier;
}

export type SummaryInput = Pick<PendingRoll, 'face' | 'second' | 'foe' | 'foeFinal' | 'luckUsed' | 'cursed' | 'final' | 'answerId'>;

/** 대기 중인 판정(PendingRoll)이나 끝난 굴림의 기록(RollRecord)을 요약합니다. */
export function summarizeRoll(roll: SummaryInput): RollSummary {
  const dice = diceOf(roll);
  const duel = dice.foe.length > 0;
  // 저장된 굴림에서는 foeFinal이 상대 쪽의 높은 눈과 같습니다. startRoll이 함께 적고, normalizeRoom이 둘이 함께 있는지 봅니다.
  const foe = duel ? (roll.foeFinal ?? (dice.foe[dice.foeChosen ?? 0] as number)) : null;
  // 표식은 실제로 주사위가 하나 더 올라간 굴림에만 붙습니다. 운과 액운이 겹쳐 지워졌으면 washed입니다.
  const pick = pickFor(roll.luckUsed, roll.cursed === true);
  const extraDie = dice.me.length + dice.foe.length > (duel ? 2 : 1);
  const extra = extraDie
    ? pick === 'high' ? 'bet' : pick === 'low' ? 'curse' : null
    : pick === 'one' && roll.luckUsed ? 'washed' : null;
  return { dice, me: roll.final, foe, diff: foe === null ? null : roll.final - foe, extra, tier: tierOf(roll.answerId) };
}

/**
 * 두 눈을 글로 적습니다. short는 "5 대 3", spoken은 "상대 5 대 나 3"입니다.
 * 상대가 없는 예전 기록이면 short는 "3", spoken은 "주사위 3"입니다.
 */
export function eyesText(summary: Pick<RollSummary, 'me' | 'foe'>, style: 'short' | 'spoken'): string {
  const { me, foe } = summary;
  if (style === 'short') return foe === null ? String(me) : `${foe} 대 ${me}`;
  return foe === null ? `주사위 ${me}` : `상대 ${foe} 대 나 ${me}`;
}
