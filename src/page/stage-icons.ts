import type { AnswerId } from '../core/dice-table';

/** 주사위 판의 여정 줄과 표시에 쓰는 작은 그림입니다. 여섯 등급을 색과 모양으로 구별합니다. */

const PENTAGON = '10,2 18,7.8 15,17.2 5,17.2 2,7.8';
const svg = (body: string) => '<svg viewBox="0 0 20 20" aria-hidden="true">' + body + '</svg>';

const DOTS: Record<AnswerId, string> = {
  // 대성공: 금빛으로 꽉 찬 오각형에 가운데 점
  'yes-and': svg(
    '<polygon points="' + PENTAGON + '" fill="#f0c975" stroke="#fff0c2" stroke-width="1.3"/>' +
      '<circle cx="10" cy="10.4" r="2.2" fill="#151516"/>',
  ),
  // 성공: 보랏빛으로 꽉 찬 오각형
  yes: svg('<polygon points="' + PENTAGON + '" fill="#987dff" stroke="#c8b8ff" stroke-width="1.2"/>'),
  // 겨우 성공: 아래 절반만 찬 오각형
  'yes-but': svg(
    '<polygon points="10,10.5 16.4,10.5 15,17.2 5,17.2 3.6,10.5" fill="#e2a445" fill-opacity="0.85"/>' +
      '<polygon points="' + PENTAGON + '" fill="none" stroke="#e2a445" stroke-width="1.5"/>',
  ),
  // 아까운 실패: 빈 오각형에 가운데 점(운을 하나 얻음)
  'no-but': svg(
    '<polygon points="' + PENTAGON + '" fill="none" stroke="#c5b4ff" stroke-width="1.5"/>' +
      '<circle cx="10" cy="10.4" r="2.1" fill="#c5b4ff"/>',
  ),
  // 실패: 빈 오각형
  no: svg('<polygon points="' + PENTAGON + '" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.4"/>'),
  // 대실패: 붉은 오각형에 빗금
  'no-and': svg(
    '<polygon points="' + PENTAGON + '" fill="rgba(224,82,104,0.18)" stroke="#e05268" stroke-width="1.6"/>' +
      '<line x1="6.6" y1="13.6" x2="13.4" y2="6.8" stroke="#ff8295" stroke-width="1.5" stroke-linecap="round"/>',
  ),
};

export const journeyDot = (id: AnswerId): string => DOTS[id];

/** 액운 표시: 끊어진 고리 안의 느낌표 */
export const curseIcon = (): string =>
  svg(
    '<circle cx="10" cy="10" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="9 3.2"/>' +
      '<path d="M10 6.6v4.2M10 13.2v.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  );

export const soundIcon = (on: boolean): string =>
  svg(
    '<path d="M3.5 8h2.6l3.4-3v10l-3.4-3H3.5z" fill="currentColor"/>' +
      (on
        ? '<path d="M12.4 7.4a3.6 3.6 0 0 1 0 5.2M14.6 5.4a6.4 6.4 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
        : '<path d="M12.6 8l4 4M16.6 8l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'),
  );
