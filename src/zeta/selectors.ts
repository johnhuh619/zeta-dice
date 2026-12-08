/**
 * 제타 화면에서 찾는 요소와, 익스텐션이 붙이는 요소의 이름을 모두 이 파일에 모읍니다.
 * 근거는 fixtures/zeta-chat-frame.snapshot.html입니다.
 * 제타의 Tailwind 클래스 이름은 빌드마다 바뀔 수 있으므로 쓰지 않고,
 * data-testid, data-key, data-index, aria-label, placeholder, 태그 구조만 씁니다.
 */

export const ZETA = {
  /** 입력 영역 전체. 굴림 패널을 이 요소 위쪽에 띄웁니다. */
  bottomDock: '[data-testid="chat-bottom-dock"]',
  /** 둥근 입력 상자. 안에 textarea와 버튼 묶음이 있습니다. */
  composer: '[data-testid="composer-input-box"]',
  /** 입력 상자 안에서 찾지 못할 때 쓰는 입력창 선택자 */
  textareaFallback: 'textarea[name="message"], textarea[placeholder="내용 입력하기"]',
  sendButton: '[data-testid="chat-send-button"]',
  /** 가상 목록의 메시지 한 개. 스크롤하면 사라졌다가 새 요소로 다시 생깁니다. */
  messageItem: '[data-index][data-key]',
  /** 메시지 안의 프로필 이미지 버튼 */
  avatarImage: 'button img',
} as const;

/** 저장이 끝난 메시지의 data-key 접두사. 생성 중인 답변은 local-reply-N입니다. */
export const SAVED_MESSAGE_KEY_PREFIX = 'message-';

/** 익스텐션이 화면에 붙이는 요소 */
export const OURS = {
  buttonHost: 'zeta-dice-button',
  panelHost: 'zeta-dice-panel',
  stripHost: 'zeta-dice-strip',
  badgeHost: 'zeta-dice-badge',
  verdictAttr: 'data-zeta-dice-verdict',
  verdictWrap: 'span[data-zeta-dice-verdict]',
} as const;

export function findComposer(root: ParentNode): HTMLElement | null {
  return root.querySelector<HTMLElement>(ZETA.composer);
}

export function findBottomDock(root: ParentNode): HTMLElement | null {
  return root.querySelector<HTMLElement>(ZETA.bottomDock);
}

export function findTextarea(root: ParentNode): HTMLTextAreaElement | null {
  return (
    findComposer(root)?.querySelector('textarea') ??
    root.querySelector<HTMLTextAreaElement>(ZETA.textareaFallback)
  );
}

export function findSendButton(root: ParentNode): HTMLButtonElement | null {
  return root.querySelector<HTMLButtonElement>(ZETA.sendButton);
}

export function listMessageItems(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(ZETA.messageItem)];
}

export function messageIndex(item: Element): number {
  const value = Number.parseInt(item.getAttribute('data-index') ?? '', 10);
  return Number.isFinite(value) ? value : -1;
}

export function messageKey(item: Element): string {
  return item.getAttribute('data-key') ?? '';
}

export function isSavedMessageKey(key: string): boolean {
  return key.startsWith(SAVED_MESSAGE_KEY_PREFIX);
}

/**
 * 캐릭터(AI) 메시지인지 판단합니다.
 * 스냅샷에서 캐릭터 대사는 프로필 이미지 뒤에 글 문단이 오고, 내 메시지는 글 문단 뒤에
 * 프로필 이미지가 옵니다(오른쪽 정렬). 그래서 "프로필 이미지 뒤에 문단이 있으면 캐릭터"로 봅니다.
 * 이미지가 없는 메시지는 내 메시지로 봅니다. 지문 문장은 내 메시지에만 쓰이기 때문입니다.
 */
export function isCharacterMessage(item: Element): boolean {
  const avatar = item.querySelector(ZETA.avatarImage);
  const paragraphs = item.querySelectorAll('p');
  const lastParagraph = paragraphs[paragraphs.length - 1];
  if (!avatar || !lastParagraph) return false;
  return Boolean(avatar.compareDocumentPosition(lastParagraph) & Node.DOCUMENT_POSITION_FOLLOWING);
}

/**
 * 내 메시지인지 판단합니다. 내 메시지는 글 문단 뒤에 프로필 이미지가 옵니다.
 * 인카운터는 "캐릭터 쪽의 글"을 읽어야 하는데, 서술만 있는 답변에는 프로필 이미지가 없습니다.
 * 그래서 isCharacterMessage의 반대가 아니라 이 함수로 내 메시지를 가려내고, 나머지를 캐릭터 쪽으로 봅니다.
 */
export function isUserMessage(item: Element): boolean {
  const avatar = item.querySelector(ZETA.avatarImage);
  const paragraphs = item.querySelectorAll('p');
  const lastParagraph = paragraphs[paragraphs.length - 1];
  if (!avatar || !lastParagraph) return false;
  return Boolean(lastParagraph.compareDocumentPosition(avatar) & Node.DOCUMENT_POSITION_FOLLOWING);
}

/** 말풍선의 글을 문단마다 한 줄로 읽습니다. 버튼이나 닉네임 같은 글은 넣지 않습니다. */
export function messageText(item: Element): string {
  return [...item.querySelectorAll('p')]
    .map((p) => (p.textContent ?? '').trim())
    .filter(Boolean)
    .join('\n');
}
