// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { removeBadges, scanBadges } from '../src/frame/badges';
import { VERDICT_FAIL } from '../src/core/dice-table';
import { isCharacterMessage, listMessageItems } from '../src/zeta/selectors';
import { SNAPSHOT_VERDICT, loadSnapshot } from './dom-fixture';

const userItem = () => document.querySelector('[data-index="24"]') as HTMLElement;
const noRecord = () => undefined;

describe('말풍선 배지(스냅샷 구조)', () => {
  beforeEach(() => loadSnapshot());

  it('스냅샷에서 내 메시지와 캐릭터 메시지를 구분해요', () => {
    const [user, ai] = listMessageItems(document);
    expect(isCharacterMessage(user!)).toBe(false);
    expect(isCharacterMessage(ai!)).toBe(true);
  });

  it('내 말풍선의 지문에 배지를 하나 붙이고, 지문 글자는 그대로 남겨요', () => {
    const found = scanBadges(document, noRecord);
    expect(found).toEqual([
      { key: 'message-MESSAGE-8203426865879-dA38', index: 24, answerId: 'no-and', verdict: SNAPSHOT_VERDICT },
    ]);
    expect(userItem().querySelectorAll('zeta-dice-badge')).toHaveLength(1);
    expect(userItem().textContent).toContain(SNAPSHOT_VERDICT);
  });

  it('여러 번 훑어도 배지는 하나예요', () => {
    scanBadges(document, noRecord);
    scanBadges(document, noRecord);
    scanBadges(document, noRecord);
    expect(document.querySelectorAll('zeta-dice-badge')).toHaveLength(1);
  });

  it('말풍선이 새 요소로 다시 만들어지면 새 요소에 한 번만 붙어요', () => {
    scanBadges(document, noRecord);
    const fresh = userItem().cloneNode(false) as HTMLElement;
    loadSnapshot();
    const original = userItem().innerHTML;
    fresh.innerHTML = original;
    userItem().replaceWith(fresh);
    scanBadges(document, noRecord);
    scanBadges(document, noRecord);
    expect(fresh.querySelectorAll('zeta-dice-badge')).toHaveLength(1);
  });

  it('원래 글 노드는 제자리에 두고 글자만 줄여요(제타가 다시 그려도 깨지지 않게)', () => {
    const paragraph = userItem().querySelector('p')!;
    const originalText = [...paragraph.childNodes].find((n) => n.nodeType === Node.TEXT_NODE) as Text;
    scanBadges(document, noRecord);
    expect(originalText.parentNode).toBe(paragraph);
    expect(originalText.data).toBe(' ');
  });

  it('굴림 기록이 있으면 배지에 눈을 보여 줘요', () => {
    scanBadges(document, (key) =>
      key.endsWith('dA38')
        ? { id: 'r', face: 1, luckUsed: false, final: 1, answerId: 'no-and', rolledAt: 0, outcome: 'sent', endedAt: 0 }
        : undefined,
    );
    expect(document.querySelector('zeta-dice-badge')?.getAttribute('data-label')).toBe('대실패|1');
  });

  it('맞굴림 기록이면 배지에 상대 눈과 내 눈을 함께 보여 줘요', () => {
    const paragraph = userItem().querySelector('p')!;
    paragraph.textContent = `담장을 넘는다. ${VERDICT_FAIL}`;
    scanBadges(document, () => ({
      id: 'r', face: 3, foe: [2, 5], foeFinal: 5, luckUsed: false, cursed: true, final: 3, answerId: 'no-but',
      rolledAt: 0, outcome: 'sent', endedAt: 0,
    }));
    const host = document.querySelector('zeta-dice-badge')!;
    expect(host.getAttribute('data-label')).toBe('아까운 실패|5 대 3');
    expect(host.getAttribute('title')).toBe('상대 5 대 나 3 · 아까운 실패');
    expect(host.shadowRoot!.querySelector('b')!.textContent).toBe('5 대 3');
  });

  it('여러 답이 함께 쓰는 지문은 굴림 기록이 있으면 기록의 답을, 없으면 "실패"를 보여 줘요', () => {
    const paragraph = userItem().querySelector('p')!;
    paragraph.textContent = `담장을 넘는다. ${VERDICT_FAIL}`;
    expect(scanBadges(document, noRecord).map((f) => f.answerId)).toEqual(['no']);
    expect(document.querySelector('zeta-dice-badge')?.getAttribute('data-label')).toBe('실패');
    scanBadges(document, () => ({
      id: 'r', face: 4, luckUsed: false, final: 4, answerId: 'no-but', rolledAt: 0, outcome: 'sent', endedAt: 0,
    }));
    expect(document.querySelector('zeta-dice-badge')?.getAttribute('data-label')).toBe('아까운 실패|4');
  });

  it('배지를 떼면 말풍선 HTML이 원래와 같아져요', () => {
    const before = userItem().innerHTML;
    scanBadges(document, noRecord);
    expect(userItem().innerHTML).not.toBe(before);
    removeBadges(document);
    expect(userItem().innerHTML).toBe(before);
  });

  it('한 문단에 지문이 둘이어도 각각 붙이고 원래대로 되돌려요', () => {
    const paragraph = userItem().querySelector('p')!;
    paragraph.append(' 그리고 [판정: 이 시도는 성공한다.] 끝');
    paragraph.normalize();
    const before = userItem().innerHTML;
    expect(scanBadges(document, noRecord).map((f) => f.answerId)).toEqual(['no-and', 'yes']);
    expect(userItem().querySelectorAll('zeta-dice-badge')).toHaveLength(2);
    removeBadges(document);
    expect(userItem().innerHTML).toBe(before);
  });

  it('캐릭터 메시지에는 배지를 붙이지 않아요', () => {
    const ai = document.querySelector('[data-index="25"] p:last-of-type')!;
    ai.append(' [판정: 이 시도는 성공한다.]');
    scanBadges(document, noRecord);
    expect(document.querySelector('[data-index="25"] zeta-dice-badge')).toBeNull();
  });
});
