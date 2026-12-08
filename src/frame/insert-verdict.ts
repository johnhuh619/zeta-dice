import { appendVerdict, stripVerdicts } from '../core/verdict';
import { findTextarea } from '../zeta/selectors';

/**
 * 입력창 끝에 지문을 붙입니다.
 *
 * 제타의 입력창은 프레임워크가 값을 관리하므로, DOM의 value만 바꾸면 앱이 모를 수 있습니다.
 * 그래서 두 방법을 차례로 시도하고, 매번 잠시 기다린 뒤에도 값이 남아 있는지 확인합니다.
 *   1. 네이티브 value setter를 부른 뒤 input 이벤트를 보냅니다.
 *   2. 입력창에 포커스를 두고 document.execCommand('insertText')로 씁니다(브라우저가 낸 입력처럼 처리됩니다).
 * 둘 다 실패하면 지문을 클립보드에 복사하고, 그것도 안 되면 직접 복사하도록 안내합니다.
 */

export type InsertResult = 'inserted' | 'copied' | 'manual';

/** 값을 넣은 뒤 앱이 되돌리는지 지켜보는 시간 */
export const HOLD_CHECK_MS = 150;

type Strategy = (textarea: HTMLTextAreaElement, value: string) => void;

const setWithNativeSetter: Strategy = (textarea, value) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
  if (!setter) throw new Error('value setter를 찾지 못했어요');
  setter.call(textarea, value);
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
};

const insertWithExecCommand: Strategy = (textarea, value) => {
  textarea.focus();
  textarea.select();
  // 전체를 선택하고 새 값으로 바꿉니다. 1번이 DOM에만 남긴 값이 있어도 겹치지 않습니다.
  const done = value === '' ? textarea.ownerDocument.execCommand('delete') : textarea.ownerDocument.execCommand('insertText', false, value);
  if (!done) {
    throw new Error('insertText를 쓸 수 없어요');
  }
};

const STRATEGIES: Strategy[] = [setWithNativeSetter, insertWithExecCommand];

export async function insertVerdict(doc: Document, verdict: string): Promise<InsertResult> {
  await waitForComposition();
  const first = findTextarea(doc);
  if (!first || first.disabled || first.readOnly) return copyToClipboard(doc, verdict);

  const original = first.value;
  // 지난 지문이 남아 있으면 걷어 내고 이번 지문 하나만 붙입니다. 한 메시지에는 판정이 하나만 들어갑니다.
  const { value, caret } = appendVerdict(stripVerdicts(original), verdict);
  if (original === value) {
    placeCaret(first, caret);
    return 'inserted';
  }
  for (const strategy of STRATEGIES) {
    const textarea = findTextarea(doc);
    if (!textarea) break;
    try {
      strategy(textarea, value);
    } catch {
      continue;
    }
    if (await valueHolds(doc, verdict)) {
      const current = findTextarea(doc);
      if (current) placeCaret(current, caret);
      return 'inserted';
    }
  }
  return copyToClipboard(doc, verdict);
}

/**
 * 입력창에 남은 지문을 걷어 냅니다. 판정을 내려놓았을 때 부릅니다.
 * 걷어 내지 못해도 괜찮습니다. 다음에 굴릴 때 insertVerdict가 다시 걷어 냅니다.
 */
export async function removeVerdicts(doc: Document): Promise<void> {
  await waitForComposition();
  const first = findTextarea(doc);
  if (!first || first.disabled || first.readOnly) return;
  const value = stripVerdicts(first.value);
  if (value === first.value) return;
  for (const strategy of STRATEGIES) {
    const textarea = findTextarea(doc);
    if (!textarea) return;
    try {
      strategy(textarea, value);
    } catch {
      continue;
    }
    await sleep(HOLD_CHECK_MS);
    if (findTextarea(doc)?.value === value) return;
  }
}

/** 잠시 뒤에도 (다시 그려졌을 수 있는) 입력창에 지문이 남아 있는지 봅니다. */
async function valueHolds(doc: Document, verdict: string): Promise<boolean> {
  await sleep(HOLD_CHECK_MS);
  return findTextarea(doc)?.value.includes(verdict) ?? false;
}

function placeCaret(textarea: HTMLTextAreaElement, caret: number): void {
  textarea.focus({ preventScroll: true });
  textarea.setSelectionRange(caret, caret);
}

async function copyToClipboard(doc: Document, text: string): Promise<InsertResult> {
  try {
    await doc.defaultView?.navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    // 교차 출처 프레임에서는 Clipboard API가 막혀 있을 수 있습니다.
  }
  try {
    const helper = doc.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
    doc.body.appendChild(helper);
    helper.select();
    const ok = doc.execCommand('copy');
    helper.remove();
    if (ok) return 'copied';
  } catch {
    // 아래의 직접 복사 안내로 넘어갑니다.
  }
  return 'manual';
}

/* 한글 조합 중에 값을 바꾸면 마지막 글자가 사라질 수 있으므로, 조합이 끝나기를 기다립니다. */

let composing = false;
let composeEndWaiters: Array<() => void> = [];

export function trackComposition(doc: Document): void {
  doc.addEventListener('compositionstart', () => (composing = true), true);
  doc.addEventListener(
    'compositionend',
    () => {
      composing = false;
      composeEndWaiters.forEach((resolve) => resolve());
      composeEndWaiters = [];
    },
    true,
  );
}

function waitForComposition(timeoutMs = 500): Promise<void> {
  if (!composing) return Promise.resolve();
  return new Promise((resolve) => {
    composeEndWaiters.push(resolve);
    setTimeout(resolve, timeoutMs);
  });
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
