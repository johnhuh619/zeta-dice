import { ENCOUNTER_COPY, type EncounterKind } from '../core/encounter-kinds';

/**
 * 인카운터의 종류 명판. 와이드 화면의 결과 명판과 같은 모양입니다. 기울어진 판 위에 두꺼운 글자를 찍고,
 * 글자는 한 자씩 조금씩 기울고 크기를 달리하며, 뒤에 흰 글자가 한 겹 어긋나 찍히고, 명판 뒤에 검은 판이 어긋나 깔립니다.
 * 판의 색은 종류의 색(--enc, "r, g, b")이고 글자는 검정입니다. 등장 연출(encounter-fx.ts)과
 * 인카운터에서 시작한 와이드 굴림의 도입(stage-view.ts)이 함께 씁니다.
 *
 * sel: 명판 요소의 선택자. 글자 크기와 자리, 움직임은 쓰는 곳에서 정합니다.
 */
export function plateCss(sel: string): string {
  return `
${sel} {
  display: inline-block; padding: 0.1em 0.46em 0.14em; white-space: nowrap; line-height: 1; isolation: isolate;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
  font-weight: 900; letter-spacing: -0.02em; color: #0b0b0e; text-shadow: 0.055em 0.055em 0 rgba(255, 255, 255, 0.9);
}
${sel}::before, ${sel}::after { content: ""; position: absolute; inset: 0; transform: skewX(-14deg); }
${sel}::before { z-index: -1; background: rgb(var(--enc)); box-shadow: 0 16px 34px -12px rgba(0, 0, 0, 0.85); }
${sel}::after { z-index: -2; background: #050507; translate: 0.16em 0.16em; rotate: 2deg; }
${sel} .lt { display: inline-block; rotate: -3deg; }
${sel} .lt:nth-child(even) { rotate: 3deg; scale: 0.86; translate: 0 0.05em; }
${sel} .lt:first-child { scale: 1.14; rotate: -5deg; }
`;
}

/** 명판 안에 종류 낱말을 한 글자씩 감싸 넣습니다. 글은 정해진 낱말뿐이지만 textContent로 넣습니다. */
export function fillPlate(el: HTMLElement, kind: EncounterKind): void {
  const doc = el.ownerDocument;
  el.replaceChildren(
    ...Array.from(ENCOUNTER_COPY[kind].word).map((letter) => {
      const span = doc.createElement('span');
      span.className = 'lt';
      span.textContent = letter;
      return span;
    }),
  );
}
