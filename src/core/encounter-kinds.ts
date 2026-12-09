/**
 * 인카운터의 종류와 세기, 종류마다 화면에 보이는 문구를 한곳에 둡니다.
 * 종류를 하나 더하려면 ENCOUNTER_KINDS에 더하고, 이 파일의 문구와 encounter-colors.ts의 색을 채웁니다.
 * 둘 다 Record<EncounterKind, ...>라 빠뜨리면 컴파일러가 알려 줍니다. 판단 규칙(encounter.ts, encounter-local.ts)이
 * 언제 그 종류를 띄울지는 따로 정합니다.
 *
 * 저장된 굴림 기록과 인카운터 상태를 읽을 때도 이 목록으로 종류를 확인합니다. 목록이 하나라서,
 * 종류를 더하고 어느 한쪽을 빠뜨려 그 종류로 굴린 기록이 새로고침 뒤에 사라지는 일이 생기지 않습니다.
 */

/** 위기: 당장 벗어나야 하는 위협 · 대립: 상대가 따지거나 몰아붙임 · 기회: 한마디가 관계를 움직일 수 있음 */
export const ENCOUNTER_KINDS = ['crisis', 'clash', 'chance'] as const;
export type EncounterKind = (typeof ENCOUNTER_KINDS)[number];

/** strong: 판 둘레의 빛과 낱말, 경우에 따라 화면 연출 · weak: 판 위의 낱말만 작게 */
export const ENCOUNTER_LEVELS = ['strong', 'weak'] as const;
export type EncounterLevel = (typeof ENCOUNTER_LEVELS)[number];

export function isEncounterKind(value: unknown): value is EncounterKind {
  return (ENCOUNTER_KINDS as readonly unknown[]).includes(value);
}

export function isEncounterLevel(value: unknown): value is EncounterLevel {
  return (ENCOUNTER_LEVELS as readonly unknown[]).includes(value);
}

export interface EncounterCopy {
  /** 여백에 두는 낱말 하나 */
  word: string;
  /** 무엇이 일어났는지 */
  title: string;
  /** 굴려 보라는 권유 */
  invite: string;
  /** 시도를 쓰지 않았을 때의 안내 */
  prompt: string;
}

export const ENCOUNTER_COPY: Record<EncounterKind, EncounterCopy> = {
  crisis: {
    word: '위기',
    title: '위기가 찾아왔어요',
    invite: '지금 움직여야 해요. 주사위로 넘겨 볼까요?',
    prompt: '어떻게 벗어날지 적어 보세요',
  },
  clash: {
    word: '대립',
    title: '팽팽한 순간이에요',
    invite: '쉽게 넘어가지 않을 것 같아요. 주사위에 맡겨 볼까요?',
    prompt: '어떻게 설득하거나 맞설지 적어 보세요',
  },
  chance: {
    word: '기회',
    title: '결정적인 순간이에요',
    invite: '흐름을 바꿀 기회예요. 주사위를 굴려 볼까요?',
    prompt: '지금 어떤 말이나 행동을 할지 적어 보세요',
  },
};
