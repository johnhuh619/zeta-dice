// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { insertVerdict, removeVerdicts } from '../src/frame/insert-verdict';
import { loadSnapshot } from './dom-fixture';

const VERDICT = '[판정: 이 시도는 성공한다.]';
const textarea = () => document.querySelector('textarea')!;

/** 제타처럼 input 이벤트가 와야 값을 받아들이고, 아니면 앱의 값으로 되돌리는 입력창 */
function controlledTextarea(accept: (event: Event) => boolean): () => string {
  let appValue = textarea().value;
  textarea().addEventListener('input', (event) => {
    if (accept(event)) appValue = textarea().value;
    else textarea().value = appValue;
  });
  return () => appValue;
}

describe('지문 삽입', () => {
  beforeEach(() => {
    loadSnapshot();
    textarea().value = '문을 연다';
  });

  it('value setter와 input 이벤트로 붙이고, 커서를 지문 앞에 둬요', async () => {
    const appValue = controlledTextarea(() => true);
    await expect(insertVerdict(document, VERDICT)).resolves.toBe('inserted');
    expect(appValue()).toBe(`문을 연다 ${VERDICT}`);
    expect(textarea().selectionStart).toBe('문을 연다'.length);
  });

  it('이미 지문이 있으면 다시 붙이지 않아요', async () => {
    textarea().value = `문을 연다 ${VERDICT}`;
    await expect(insertVerdict(document, VERDICT)).resolves.toBe('inserted');
    expect(textarea().value).toBe(`문을 연다 ${VERDICT}`);
  });

  it('지난 지문이 남아 있으면 걷어 내고 이번 지문 하나만 붙여요', async () => {
    const appValue = controlledTextarea(() => true);
    textarea().value = '문을 연다 [판정: 이 시도는 실패한다.] [판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]';
    await expect(insertVerdict(document, VERDICT)).resolves.toBe('inserted');
    expect(appValue()).toBe('문을 연다 ' + VERDICT);
  });

  it('판정을 내려놓으면 입력창의 지문을 걷어 내요', async () => {
    const appValue = controlledTextarea(() => true);
    textarea().value = '문을 연다 ' + VERDICT;
    await removeVerdicts(document);
    expect(appValue()).toBe('문을 연다');
  });

  it('앱이 받아들이지 않으면 클립보드에 복사해요', async () => {
    const appValue = controlledTextarea(() => false);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    document.execCommand = () => false;
    await expect(insertVerdict(document, VERDICT)).resolves.toBe('copied');
    expect(writeText).toHaveBeenCalledWith(VERDICT);
    expect(appValue()).toBe('문을 연다');
  });

  it('입력창이 비활성이면 값을 바꾸지 않고 복사로 넘어가요', async () => {
    textarea().disabled = true;
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('막힘')) },
      configurable: true,
    });
    document.execCommand = () => false;
    await expect(insertVerdict(document, VERDICT)).resolves.toBe('manual');
    expect(textarea().value).toBe('문을 연다');
  });
});
