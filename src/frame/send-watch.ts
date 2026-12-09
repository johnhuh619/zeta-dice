import { ZETA, findTextarea } from '../zeta/selectors';

/**
 * 전송 확인의 기본 신호를 맡습니다.
 * "지문이 든 상태에서 전송 버튼을 누르거나 Enter를 쳤고, 곧 입력창이 비워졌다"면 전송된 것으로 봅니다.
 * 지문은 과거 말풍선에도 그대로 남아 있으므로, 말풍선만 보면 방금 보낸 것인지 알 수 없습니다.
 * 입력창이 비는 순간은 지금 보낸 메시지에만 생기므로 기본 신호로 씁니다.
 * 보조 신호(새 말풍선에 지문이 나타남)는 badges.ts의 결과로 send-tracker.ts가 확인합니다.
 */

/** 전송 뒤 입력창이 비기를 기다리는 시간 */
export const CLEAR_WAIT_MS = 4000;
const POLL_MS = 100;

export interface PendingVerdict {
  rollId: string;
  verdict: string;
}

export function watchSends(
  doc: Document,
  currentPending: () => PendingVerdict | null,
  onSent: (rollId: string) => void,
): void {
  let timer: ReturnType<typeof setInterval> | undefined;

  const arm = () => {
    const pending = currentPending();
    const textarea = findTextarea(doc);
    if (!pending || !textarea?.value.includes(pending.verdict)) return;
    clearInterval(timer);
    const startedAt = Date.now();
    timer = setInterval(() => {
      const now = findTextarea(doc);
      const stillSame = currentPending()?.rollId === pending.rollId;
      if (stillSame && now && now.value.trim() === '') {
        clearInterval(timer);
        onSent(pending.rollId);
      } else if (!stillSame || Date.now() - startedAt > CLEAR_WAIT_MS) {
        clearInterval(timer);
      }
    }, POLL_MS);
  };

  doc.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(ZETA.sendButton)) arm();
    },
    true,
  );
  doc.addEventListener(
    'keydown',
    (event) => {
      const isSendKey = event.key === 'Enter' && !event.shiftKey && !event.isComposing;
      if (isSendKey && event.target instanceof HTMLTextAreaElement) arm();
    },
    true,
  );
}

/**
 * 지문이 있든 없든, 메시지를 보낼 때마다 보낸 글을 알려 줍니다.
 * 인카운터가 떠 있을 때 유저가 굴려서 보냈는지 그냥 보냈는지 가리는 데 씁니다.
 * 신호는 위와 같습니다. 글이 있는 채로 전송 동작을 했고, 곧 입력창이 비워졌다면 보낸 것입니다.
 */
export function watchAnySend(doc: Document, onSent: (text: string) => void): void {
  let timer: ReturnType<typeof setInterval> | undefined;

  const arm = () => {
    const text = findTextarea(doc)?.value ?? '';
    if (text.trim() === '') return;
    clearInterval(timer);
    const startedAt = Date.now();
    timer = setInterval(() => {
      const now = findTextarea(doc);
      if (now && now.value.trim() === '') {
        clearInterval(timer);
        onSent(text);
      } else if (Date.now() - startedAt > CLEAR_WAIT_MS) {
        clearInterval(timer);
      }
    }, POLL_MS);
  };

  doc.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(ZETA.sendButton)) arm();
    },
    true,
  );
  doc.addEventListener(
    'keydown',
    (event) => {
      const isSendKey = event.key === 'Enter' && !event.shiftKey && !event.isComposing;
      if (isSendKey && event.target instanceof HTMLTextAreaElement) arm();
    },
    true,
  );
}
