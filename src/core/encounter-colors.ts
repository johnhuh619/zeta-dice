import type { EncounterKind } from './encounter-kinds';

/**
 * 인카운터 종류의 색을 한곳에 둡니다. 등장 연출(src/page/encounter-fx.ts), 판 위의 명판과 전환 띠(src/page/stage-styles.ts),
 * 주사위 버튼의 점(src/frame/dice-button.ts)이 모두 이 값을 읽습니다.
 *
 * 위기는 붉은색, 대립은 주황, 기회는 청록입니다. 기회는 처음에 보라(#7C5CFF)였는데, 내 편의 보랏빛(#9a80ff)과 겹쳐
 * 판 위에서 "내 것"처럼 읽혀 청록으로 옮겼습니다. 세 색 모두 어두운 바탕(#0e0e10) 위 글자로 대비 5:1 이상이고,
 * 명판 바탕으로 쓸 때 검은 글자(#0b0b0e)와 대비 5:1 이상입니다.
 */
export const ENCOUNTER_RGB: Record<EncounterKind, readonly [number, number, number]> = {
  crisis: [224, 82, 104],
  clash: [226, 164, 69],
  chance: [63, 201, 180],
};

/** CSS 변수에 넣는 "r, g, b" 모양. rgb(var(--enc))나 rgba(var(--enc), 0.4)로 씁니다. */
export function encounterRgb(kind: EncounterKind): string {
  return ENCOUNTER_RGB[kind].join(', ');
}

/** #rrggbb 모양 */
export function encounterHex(kind: EncounterKind): string {
  return '#' + ENCOUNTER_RGB[kind].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/**
 * 종류마다 CSS 변수 하나를 정하는 규칙들을 만듭니다. selector는 종류를 받아 그 종류일 때의 선택자를 돌려줍니다.
 * 예: encounterVars((k) => '.root[data-enc="' + k + '"]', '--enc') → .root[data-enc="crisis"] { --enc: 224, 82, 104; } ...
 */
export function encounterVars(selector: (kind: EncounterKind) => string, name: string): string {
  return (Object.keys(ENCOUNTER_RGB) as EncounterKind[]).map((kind) => selector(kind) + ' { ' + name + ': ' + encounterRgb(kind) + '; }').join('\n');
}
