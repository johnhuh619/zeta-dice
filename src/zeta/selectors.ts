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
  /** 바깥 페이지에서 본 채팅 칸. 이 주소의 iframe이고, 그 오른쪽이 판을 올리는 여백입니다. */
  chatFrame: 'iframe[src*="frame.pingpong.ai"]',
  /**
   * 바깥 페이지 위쪽의 방 제목(플롯 이름). 누르면 플롯 프로필로 가는 버튼이고, 접근성 이름이 "Open plot profile"입니다(2026-12-12 실제 제타에서 확인).
   * 테마를 고를 때 그림 주소로 플롯을 찾지 못하면 이 제목으로 공개 검색을 합니다.
   */
  roomTitle: 'button[aria-label="Open plot profile"]',
} as const;

/**
 * 채팅 프레임이 바뀜을 따라갈 때 지켜보는 속성.
 * data-key와 data-index는 가상 목록의 말풍선이 바뀌거나 저장되는 것을, disabled와 readonly는 답변을 받는 중이거나
 * 입력창을 쓸 수 없게 되는 것을 알려 줍니다.
 */
export const OBSERVED_ATTRIBUTES: readonly string[] = ['data-key', 'data-index', 'disabled', 'readonly'];

/**
 * 저장이 끝난 메시지의 data-key 접두사.
 * 실제 제타에서 방금 보낸 내 메시지는 답변을 다 받을 때까지 pending-...이다가 message-...로 바뀝니다.
 * 방금 받은 답변은 다 받은 뒤에도 local-reply-N으로 남고, 새로고침하면 message-...가 됩니다(2026-12-09에 확인).
 */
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

/** 바깥 페이지의 방 제목. 띄어쓰기를 하나로 줄이고 100자까지 읽습니다. 없으면 null입니다. */
export function readRoomTitle(root: ParentNode): string | null {
  const title = (root.querySelector(ZETA.roomTitle)?.textContent ?? '').replace(/\s+/g, ' ').trim();
  return title ? title.slice(0, 100) : null;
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
 * 내 메시지인지 판단합니다. 내 메시지는 닉네임과 글이 먼저 오고 프로필 이미지가 맨 끝에 옵니다.
 * 그래서 "프로필 이미지 뒤에 글이 더 없으면 내 메시지"로 봅니다.
 *
 * 문단(p)으로 가리지 않는 까닭: 실제 제타에서 꾸밈 없는 내 메시지("응, 맞아.")에는 문단 요소가 없었습니다
 * (2026-12-09에 확인). 그리고 서술만 있는 캐릭터의 답변에는 프로필 이미지가 없습니다.
 * 인카운터는 캐릭터 쪽의 글만 읽어야 하므로, isCharacterMessage의 반대가 아니라 이 함수로 내 메시지를 가려냅니다.
 */
export function isUserMessage(item: Element): boolean {
  const avatar = item.querySelector(ZETA.avatarImage);
  if (!avatar) return false;
  const button = avatar.closest('button') ?? avatar;
  let textBefore = false;
  for (const node of textNodes(item)) {
    const position = button.compareDocumentPosition(node);
    if (position & Node.DOCUMENT_POSITION_CONTAINED_BY) continue;
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) return false;
    textBefore = true;
  }
  return textBefore;
}

/**
 * 말풍선의 글을 읽습니다. 문단이 있으면 문단마다 한 줄로 읽고(닉네임 같은 글은 빠집니다),
 * 문단이 없는 말풍선은 버튼 밖의 글을 모두 읽습니다.
 */
export function messageText(item: Element): string {
  const paragraphs = [...item.querySelectorAll('p')].map((p) => (p.textContent ?? '').trim()).filter(Boolean);
  if (paragraphs.length > 0) return paragraphs.join('\n');
  return textNodes(item)
    .filter((node) => !node.parentElement?.closest('button'))
    .map((node) => (node.nodeValue ?? '').trim())
    .join('\n');
}

/** 말풍선 안의 마지막 프로필 그림. 인물이 여럿인 말풍선이면 가장 뒤에 말한 인물의 그림입니다. 없으면 null입니다. */
export function lastAvatar(item: Element): HTMLImageElement | null {
  const images = item.querySelectorAll<HTMLImageElement>(ZETA.avatarImage);
  return images[images.length - 1] ?? null;
}

/**
 * 말풍선의 문단마다 글과, 그 문단이 서술인지를 돌려줍니다.
 * 제타는 행동과 서술을 em으로 기울여 쓰고 대사는 그대로 씁니다. 문단의 글이 모두 기울임 안에 있으면 서술로 봅니다.
 * 문단 요소가 없는 말풍선(꾸밈 없는 내 메시지)은 글 전체를 대사 한 문단으로 봅니다.
 */
export function messageParagraphs(item: Element): Paragraph[] {
  const paragraphs = [...item.querySelectorAll('p')];
  if (paragraphs.length === 0) {
    const text = messageText(item);
    return text ? [{ text, narration: false }] : [];
  }
  return paragraphs.map(readParagraph).filter((paragraph) => paragraph.text !== '');
}

/** 문단 하나의 글과, 그 문단이 서술(글이 모두 기울임 안)인지 */
export function readParagraph(p: Element): Paragraph {
  return {
    text: (p.textContent ?? '').trim(),
    narration: textNodes(p).every((node) => {
      const italic = node.parentElement?.closest('em, i');
      return italic !== null && italic !== undefined && p.contains(italic);
    }),
  };
}

/** 문단 하나. narration은 글이 모두 기울임 안에 있는 서술(행동, 묘사)인지입니다. */
export interface Paragraph {
  text: string;
  narration: boolean;
}

/** 인물 하나가 말한 덩어리. 프로필 그림과, 그 그림과 이름, 대사를 함께 감싼 가장 작은 요소입니다. */
export interface SpeakerBlock {
  avatar: HTMLImageElement;
  block: Element;
  /** 그림 옆의 이름. 문단 밖에 있는 첫 글이고, 없으면 그림의 alt입니다. 둘 다 없으면 null입니다. */
  name: string | null;
  /** 이 인물의 문단. 문단 요소가 없는 덩어리는 이름을 뺀 글 전체를 대사 한 문단으로 봅니다. */
  paragraphs: Paragraph[];
}

/** 이름으로 받는 글의 길이. 이보다 길면 이름이 아니라 글로 보고 버립니다. */
const NAME_MAX = 24;

/**
 * 말풍선 하나를 인물 단위로 나눕니다. 인물이 여럿인 말풍선은 인물마다 프로필 그림 버튼, 이름, 대사 문단이 한 덩어리로 이어진다고 봅니다
 * (tests/scene-watch.test.ts의 모양. 실제 제타의 여러 인물 말풍선은 아직 보지 못했습니다).
 * 그림 버튼에서 위로 올라가며 문단을 처음 품는 요소를 그 인물의 덩어리로 잡습니다. 그 요소가 다른 인물의 그림까지 품으면
 * 인물마다 나눌 수 없는 구조이므로 null을 돌려줍니다. 부른 쪽은 그때 턴 전체를 한 덩어리로 읽던 예전 방법으로 돌아갑니다.
 * 덩어리 밖의 문단(서술 블록)은 여기에 담지 않습니다.
 */
export function speakerBlocks(item: Element): SpeakerBlock[] | null {
  const avatars = [...item.querySelectorAll<HTMLImageElement>(ZETA.avatarImage)];
  const withParagraphs = item.querySelector('p') !== null;
  const out: SpeakerBlock[] = [];
  for (const avatar of avatars) {
    const button = avatar.closest('button') ?? avatar;
    let found: Element | null = null;
    for (let at = button.parentElement; at && item.contains(at); at = at.parentElement) {
      if (at.querySelectorAll(ZETA.avatarImage).length > 1) break;
      const holds = withParagraphs ? at.querySelector('p') !== null : textNodes(at).some((node) => !button.contains(node));
      if (holds) {
        found = at;
        break;
      }
      if (at === item) break;
    }
    if (!found) return null;
    out.push({ avatar, block: found, ...speakerText(found, button, avatar) });
  }
  return out;
}

function speakerText(block: Element, button: Element, avatar: HTMLImageElement): Pick<SpeakerBlock, 'name' | 'paragraphs'> {
  const loose = textNodes(block).filter((node) => !button.contains(node) && !node.parentElement?.closest('p'));
  const hasParagraphs = block.querySelector('p') !== null;
  // 문단이 없는 덩어리에서 글이 하나뿐이면 그것은 이름이 아니라 대사입니다.
  const label = hasParagraphs || loose.length > 1 ? (loose[0]?.nodeValue ?? '').trim() : '';
  const alt = (avatar.getAttribute('alt') ?? '').trim();
  const name = label && Array.from(label).length <= NAME_MAX ? label : alt && Array.from(alt).length <= NAME_MAX ? alt : null;
  const paragraphs = [...block.querySelectorAll('p')].map(readParagraph).filter((paragraph) => paragraph.text !== '');
  if (hasParagraphs) return { name, paragraphs };
  // 문단 요소가 없으면 이름으로 잡은 글을 빼고 나머지를 대사로 봅니다.
  const text = loose
    .slice(label && name === label ? 1 : 0)
    .map((node) => (node.nodeValue ?? '').trim())
    .filter(Boolean)
    .join('\n');
  return { name, paragraphs: text ? [{ text, narration: false }] : [] };
}

/**
 * 말풍선에서 인물 덩어리(speakerBlocks) 밖에 있는 문단. 서술 블록이 여기에 담깁니다.
 * 문단 요소가 없고 인물도 없는 말풍선은 글 전체를 한 문단으로 봅니다.
 */
export function looseParagraphs(item: Element, blocks: readonly SpeakerBlock[]): Paragraph[] {
  if (blocks.length === 0 && item.querySelector('p') === null) return messageParagraphs(item);
  return [...item.querySelectorAll('p')]
    .filter((p) => !blocks.some(({ block }) => block.contains(p)))
    .map(readParagraph)
    .filter((paragraph) => paragraph.text !== '');
}

/** 전체 화면의 상대 그림을 받을 너비. 화면에는 170px 안팎으로 그리므로 고해상도 화면에서도 흐리지 않게 넉넉히 받습니다. */
export const PORTRAIT_WIDTH = 384;

/**
 * 프로필 그림의 주소. 채팅 프레임 밖(바깥 페이지)에서도 그릴 수 있게 절대 주소로 돌려줍니다.
 * 주소가 비었거나 http(s), data:image가 아니면 null입니다.
 * 제타의 그림 서버(image.zeta-ai.io)는 주소의 w로 너비를 고릅니다. 채팅의 프로필 그림은 32px로 그리려고 작은 w를 쓰므로,
 * 그대로 크게 그리면 흐립니다(2026-12-09 실제 제타에서 확인). w가 있으면 PORTRAIT_WIDTH로 바꿉니다.
 */
export function avatarUrl(img: HTMLImageElement): string | null {
  if ((img.getAttribute('src') ?? '').trim() === '' && !img.currentSrc) return null;
  const url = img.currentSrc || img.src;
  if (!/^(https?:|data:image\/)/i.test(url)) return null;
  return largerPortrait(url);
}

function largerPortrait(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'image.zeta-ai.io' || !parsed.searchParams.has('w')) return url;
    const width = Number(parsed.searchParams.get('w'));
    if (Number.isFinite(width) && width >= PORTRAIT_WIDTH) return url;
    parsed.searchParams.set('w', String(PORTRAIT_WIDTH));
    return parsed.toString();
  } catch {
    return url;
  }
}

/** 요소 안의 비어 있지 않은 글 노드를 문서 순서대로 돌려줍니다. */
function textNodes(root: Element): Text[] {
  const walker = root.ownerDocument.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if ((node.nodeValue ?? '').trim() !== '') nodes.push(node as Text);
  }
  return nodes;
}
