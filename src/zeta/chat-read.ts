import {
  avatarUrl,
  findSendButton,
  isSavedMessageKey,
  isUserMessage,
  listMessageItems,
  looseParagraphs,
  messageIndex,
  messageKey,
  messageParagraphs,
  speakerBlocks,
  type Paragraph,
} from './selectors';

/**
 * 채팅 화면에서 마지막 캐릭터 턴을 읽는 규칙을 이 파일에 모읍니다.
 * 인카운터(frame/encounter-watch.ts)와 장면(frame/scene-watch.ts)이 같은 턴을 보도록, 두 곳 모두 여기서 읽고 그 결과를 해석만 합니다.
 * 검사 스크립트(scripts/shots-encounter.mjs, scripts/shots-intro.mjs)는 브라우저 안에서 이 규칙을 줄여 다시 씁니다.
 * 규칙을 바꾸면 그 둘도 함께 봐 주세요.
 */

/** 화면에 있는 말풍선을 번호(data-index) 순서로 돌려줍니다. 번호가 없는 것은 뺍니다. */
export function sortedMessages(doc: ParentNode): HTMLElement[] {
  return listMessageItems(doc)
    .filter((item) => messageIndex(item) >= 0)
    .sort((a, b) => messageIndex(a) - messageIndex(b));
}

/**
 * 마지막 턴을 읽은 결과.
 *   - empty: 읽을 캐릭터 턴이 없습니다. 말풍선이 없거나, 끝의 내 메시지를 건너뛰었더니 남은 것이 없습니다.
 *   - user: 마지막 말풍선이 내 메시지입니다. skipTrailingUser가 false일 때만 나옵니다.
 *   - character: 마지막 캐릭터 턴입니다.
 */
export type LastTurn =
  | { kind: 'empty' }
  | { kind: 'user'; item: HTMLElement }
  | {
      kind: 'character';
      /** 턴의 말풍선들. 번호 순서이고 비어 있지 않습니다. */
      items: HTMLElement[];
      /** 턴 바로 앞의 내 메시지. 화면에 없으면 null입니다. */
      asked: HTMLElement | null;
      /** 턴 뒤에 내 메시지가 있는지. 있으면 이 턴은 이미 끝났습니다. */
      trailingUser: boolean;
      /** 아직 답변을 받는 중인지. 턴 뒤에 내 메시지가 있으면 늘 false입니다. */
      generating: boolean;
    };

export interface LastTurnOptions {
  /** 마지막 말풍선이 내 메시지면(보낸 뒤 답변을 기다리는 중) 그 앞의 캐릭터 턴을 읽습니다. false면 user를 돌려줍니다. */
  skipTrailingUser: boolean;
}

/**
 * 화면의 마지막 캐릭터 턴을 읽습니다. 내 메시지 뒤에 이어진 캐릭터 말풍선들을 한 턴으로 봅니다.
 * 뒤에서부터 훑어, 내 메시지를 만나거나 가상 목록이 사이의 말풍선을 걷어 번호가 건너뛰면 거기까지가 한 턴입니다.
 */
export function readLastCharacterTurn(doc: ParentNode, options: LastTurnOptions): LastTurn {
  const items = sortedMessages(doc);
  let end = items.length - 1;
  if (end < 0) return { kind: 'empty' };
  if (!options.skipTrailingUser && isUserMessage(items[end] as HTMLElement)) {
    return { kind: 'user', item: items[end] as HTMLElement };
  }
  while (end >= 0 && isUserMessage(items[end] as HTMLElement)) end--;
  if (end < 0) return { kind: 'empty' };
  const group: HTMLElement[] = [];
  let asked: HTMLElement | null = null;
  for (let i = end; i >= 0; i--) {
    const item = items[i] as HTMLElement;
    const next = group[0];
    if (isUserMessage(item)) {
      asked = item;
      break;
    }
    if (next && messageIndex(next) - messageIndex(item) !== 1) break;
    group.unshift(item);
  }
  const trailingUser = end !== items.length - 1;
  return { kind: 'character', items: group, asked, trailingUser, generating: !trailingUser && isGenerating(doc, asked) };
}

/**
 * 답변을 받는 중인지 봅니다. 실제 제타에서 본 신호 둘을 씁니다(2026-12-09).
 *   - 받는 동안에는 전송 버튼이 비활성입니다. 다 받으면 입력창이 비어 있어도 다시 활성이 됩니다.
 *   - 받는 동안에는 방금 보낸 내 메시지의 data-key가 pending-...이고, 다 받으면 message-...로 바뀝니다.
 * 둘 가운데 하나라도 받는 중이라고 하면 기다립니다. 잘못 기다리면 묻지 않을 뿐이고, 덜 나온 글로 묻는 것보다 낫습니다.
 * 장면도 같은 신호로, 받는 중인 답변의 글을 판에 보내지 않습니다.
 */
export function isGenerating(doc: ParentNode, asked: Element | null): boolean {
  if (findSendButton(doc)?.disabled) return true;
  return asked !== null && !isSavedMessageKey(messageKey(asked));
}

/**
 * 번호가 turnId 이상인 말풍선의 문단마다 글과 서술인지를 읽습니다. turnId는 턴의 첫 말풍선 번호를 글자로 적은 것입니다.
 * 인카운터의 기본 규칙이 대사만 골라 볼 때 씁니다. 화면이 바뀔 때마다 하지 않고 판단할 때만 따로 읽습니다.
 */
export function readTurnLines(doc: ParentNode, turnId: string): Paragraph[] {
  const items = listMessageItems(doc)
    .filter((item) => messageIndex(item) >= Number(turnId))
    .sort((a, b) => messageIndex(a) - messageIndex(b));
  return items.flatMap(messageParagraphs);
}

/** 턴에서 말한 인물 한 명 */
export interface Speaker {
  name: string | null;
  /** 프로필 그림의 절대 주소. 없으면 null입니다. */
  portrait: string | null;
  paragraphs: Paragraph[];
}

/**
 * 턴을 인물 단위로 읽습니다. 말풍선마다 인물의 덩어리(그림, 이름, 대사)를 찾고, 덩어리 밖의 문단은 서술로 모읍니다.
 * 같은 인물(이름과 그림이 같음)이 여러 번 말하면 하나로 묶고, 그 인물의 자리는 마지막에 말한 때로 옮깁니다.
 * 글이 하나도 없는 덩어리는 말한 것으로 치지 않습니다. 어느 말풍선이든 인물마다 나눌 수 없으면 null입니다.
 */
export function readSpeakers(items: readonly Element[]): { people: Speaker[]; narration: Paragraph[] } | null {
  const people = new Map<string, Speaker>();
  const narration: Paragraph[] = [];
  for (const item of items) {
    const blocks = speakerBlocks(item);
    if (!blocks) return null;
    narration.push(...looseParagraphs(item, blocks));
    for (const { avatar, name, paragraphs } of blocks) {
      if (paragraphs.length === 0) continue;
      const portrait = avatarUrl(avatar);
      const key = (name ?? '') + '\u0000' + (portrait ?? '');
      const known = people.get(key);
      people.delete(key);
      people.set(key, { name, portrait, paragraphs: [...(known?.paragraphs ?? []), ...paragraphs] });
    }
  }
  return { people: [...people.values()], narration };
}
