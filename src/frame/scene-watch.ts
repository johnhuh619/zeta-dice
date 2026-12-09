import { readScenePrefs, isScenePrefKey, scenePrefKeys, type ScenePrefs } from '../core/scene-prefs';
import { CAST_LINE_CHARS, attemptText, foeLine } from '../core/scene-text';
import { CAST_MAX, type CastMember, type StageScene } from '../contract/stage-dto';
import { isGenerating } from './encounter-watch';
import {
  avatarUrl,
  findTextarea,
  isUserMessage,
  lastAvatar,
  listMessageItems,
  messageIndex,
  messageParagraphs,
  readParagraph,
  speakerBlocks,
} from '../zeta/selectors';

/**
 * 여백의 장면에 넘길 것(StageState.scene)을 채팅 화면과 설정에서 읽어 들고 있습니다.
 *   - 상대: 마지막 캐릭터 턴의 인물들(이름, 프로필 그림 주소, 그 인물이 한 말의 끝부분). 마지막에 말한 인물이 주인공입니다.
 *   - 나: 입력창에 써 둔 시도와 팝업에서 고른 기본 그림
 *   - 이 방의 테마와 전체 화면을 언제 쓸지
 *
 * 읽은 글은 판(바깥 페이지의 익스텐션 스크립트)에만 넘깁니다. 저장하지 않고, 익스텐션 밖으로 보내지 않습니다.
 * 굴림 화면을 우측(stage-full이 off)으로 고른 사람에게는 말풍선이 없으므로 글을 넘기지 않습니다.
 */

/** 입력창에 쓰는 동안은 글자마다 판에 보내지 않고, 이만큼 멈추면 보냅니다. */
export const ATTEMPT_DELAY_MS = 300;

export interface FoeView {
  portrait: string | null;
  line: string | null;
  /** 말한 순서대로의 인물. 마지막이 주인공입니다. 서술만 있는 턴이면 빈 배열, 인물마다 나눠 읽지 못했으면 없습니다. */
  cast?: CastMember[];
  /** 아직 답변을 받는 중인지. 받는 동안에는 덜 나온 글이므로 지난 값을 그대로 둡니다. */
  generating: boolean;
}

type Paragraph = { text: string; narration: boolean };

/** 말풍선에 담을 글. 기울여 쓴 서술(행동, 묘사)은 빼고 대사만 담되, 대사가 하나도 없으면 서술을 담습니다. */
function spokenText(paragraphs: Paragraph[]): string {
  const spoken = paragraphs.filter((paragraph) => !paragraph.narration);
  return (spoken.length > 0 ? spoken : paragraphs).map((paragraph) => paragraph.text).join('\n');
}

/**
 * 화면의 마지막 캐릭터 턴을 읽습니다. 마지막 말풍선이 내 메시지면(보낸 뒤 답변을 기다리는 중) 그 앞의 턴을 읽습니다.
 * 턴을 묶는 방법은 인카운터(readTail)와 같습니다. 캐릭터 턴이 화면에 없으면 null을 돌려줍니다.
 *
 * 턴은 인물 단위로 읽습니다(readCast). 그림과 말은 주인공(마지막에 말한 인물)의 것이고, 서술만 있는 턴이면 그림은 null, 말은 서술입니다.
 * 인물마다 나눠 읽지 못하면 예전처럼 턴 전체를 한 덩어리로 읽습니다. 그림은 턴에서 가장 뒤에 있는 프로필 그림이고, 말은 턴의 대사를 모두 이은 것입니다.
 */
export function readFoe(doc: ParentNode): FoeView | null {
  const items = listMessageItems(doc)
    .filter((item) => messageIndex(item) >= 0)
    .sort((a, b) => messageIndex(a) - messageIndex(b));
  let end = items.length - 1;
  while (end >= 0 && isUserMessage(items[end] as HTMLElement)) end--;
  if (end < 0) return null;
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
  // 뒤에 내 메시지가 있으면 이 턴은 이미 끝났습니다.
  const generating = end === items.length - 1 && isGenerating(doc, asked);
  const read = readCast(group);
  if (read) {
    const lead = read.people[read.people.length - 1];
    const line = foeLine(spokenText(lead ? lead.paragraphs : read.narration));
    const cast = read.people.slice(-CAST_MAX).map((person) => ({
      name: person.name,
      portrait: person.portrait,
      line: person === lead ? line : foeLine(spokenText(person.paragraphs), CAST_LINE_CHARS),
    }));
    return { portrait: lead?.portrait ?? null, line, cast, generating };
  }
  // 턴의 뒤에서부터 그림이 있는 말풍선을 찾습니다. 서술 말풍선에는 그림이 없습니다.
  let avatar: HTMLImageElement | null = null;
  for (let i = group.length - 1; i >= 0 && !avatar; i--) avatar = lastAvatar(group[i] as HTMLElement);
  // 말풍선에는 상대가 한 말을 담습니다. 기울여 쓴 서술(행동, 묘사)은 빼고, 대사가 하나도 없는 턴만 서술을 담습니다.
  // 처음에는 둘을 섞어 담았는데, 실제 제타에서 서술 한 줄이 대사 사이에 끼어 한 문장처럼 읽혔습니다.
  return {
    portrait: avatar ? avatarUrl(avatar) : null,
    line: foeLine(spokenText(group.flatMap((item) => messageParagraphs(item)))),
    generating,
  };
}

interface Person {
  name: string | null;
  portrait: string | null;
  paragraphs: Paragraph[];
}

/**
 * 턴을 인물 단위로 읽습니다. 말풍선마다 인물의 덩어리(그림, 이름, 대사)를 찾고, 덩어리 밖의 문단은 서술로 모읍니다.
 * 같은 인물(이름과 그림이 같음)이 여러 번 말하면 하나로 묶고, 그 인물의 자리는 마지막에 말한 때로 옮깁니다.
 * 글이 하나도 없는 덩어리는 말한 것으로 치지 않습니다. 어느 말풍선이든 인물마다 나눌 수 없으면 null입니다.
 */
function readCast(group: HTMLElement[]): { people: Person[]; narration: Paragraph[] } | null {
  const people = new Map<string, Person>();
  const narration: Paragraph[] = [];
  for (const item of group) {
    const blocks = speakerBlocks(item);
    if (!blocks) return null;
    const inBlock = (node: Element) => blocks.some(({ block }) => block.contains(node));
    const loose = [...item.querySelectorAll('p')].filter((p) => !inBlock(p)).map(readParagraph).filter((p) => p.text !== '');
    // 문단 요소가 없고 인물도 없는 말풍선은 글 전체를 서술로 봅니다.
    narration.push(...(blocks.length === 0 && item.querySelector('p') === null ? messageParagraphs(item) : loose));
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

export interface SceneHost {
  doc: Document;
  /** 저장소에서 이 키들의 값을 읽습니다. */
  load(keys: string[]): Promise<Record<string, unknown>>;
  /** 장면이 바뀌었습니다. 판에 상태를 다시 보내 주세요. */
  changed(): void;
}

export class SceneWatch {
  private roomId: string | null = null;
  /** 저장소에서 읽은 설정 값 그대로. 바뀐 키만 덮어쓰고 설정은 그때마다 다시 셈합니다. */
  private stored: Record<string, unknown> = {};
  private prefs: ScenePrefs = readScenePrefs({}, null);
  private foe: StageScene['foe'] = { portrait: null, line: null };
  private attempt: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: SceneHost) {}

  /** 판에 넘길 장면 */
  current(): StageScene {
    const words = this.prefs.full !== 'off';
    const { cast } = this.foe;
    return {
      theme: this.prefs.theme,
      full: this.prefs.full,
      foe: {
        portrait: this.foe.portrait,
        line: words ? this.foe.line : null,
        // 우측(말풍선 없음)이면 인물의 이름과 그림만 넘기고 말은 넘기지 않습니다.
        ...(cast ? { cast: cast.map((member) => ({ ...member, line: words ? member.line : null })) } : {}),
      },
      me: { portrait: this.prefs.portrait, attempt: words ? this.attempt : null },
    };
  }

  /** 방이 바뀌었습니다. 이 방의 테마를 읽고, 앞 방의 글은 버립니다. */
  async setRoom(roomId: string | null): Promise<void> {
    this.roomId = roomId;
    this.cancelTyping();
    this.foe = { portrait: null, line: null };
    this.prefs = readScenePrefs(this.stored, roomId);
    let items: Record<string, unknown> = {};
    try {
      items = await this.host.load(scenePrefKeys(roomId));
    } catch {
      // 읽지 못하면 처음 값을 씁니다.
    }
    if (this.roomId !== roomId) return;
    this.stored = { ...this.stored, ...items };
    this.prefs = readScenePrefs(this.stored, roomId);
    this.observe();
  }

  /** 팝업에서 설정을 바꿨습니다. 이 방의 설정이면 판에 다시 보냅니다. */
  onStored(key: string, value: unknown): void {
    if (!isScenePrefKey(key, this.roomId)) return;
    this.stored = { ...this.stored, [key]: value };
    this.prefs = readScenePrefs(this.stored, this.roomId);
    this.host.changed();
  }

  /**
   * 화면이 바뀔 때마다 불립니다. 마지막 답변과 입력창을 읽어 둡니다. 판에 보내는 일은 부른 쪽이 합니다.
   * 답변을 받는 중에는 덜 나온 글이 글자마다 판에 가지 않게 지난 값을 둡니다.
   * 입력창에 쓰는 중(기다리는 중)이면 입력창은 나중에 읽습니다.
   */
  observe(): void {
    if (!this.roomId) return;
    const foe = readFoe(this.host.doc);
    if (foe === null) this.foe = { portrait: null, line: null };
    else if (!foe.generating) this.foe = { portrait: foe.portrait, line: foe.line, ...(foe.cast ? { cast: foe.cast } : {}) };
    if (this.timer === undefined) this.attempt = this.readAttempt();
  }

  /** 입력창에 글을 쓰고 있습니다. 잠시 멈추면 판에 보냅니다. */
  typed(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.refreshAttempt();
    }, ATTEMPT_DELAY_MS);
  }

  /** 입력창에서 손을 뗐습니다(판이나 굴리기 버튼을 눌렀습니다). 기다리지 않고 바로 읽습니다. */
  flush(): void {
    if (this.timer === undefined) return;
    this.cancelTyping();
    this.refreshAttempt();
  }

  private refreshAttempt(): void {
    const next = this.readAttempt();
    if (next === this.attempt) return;
    this.attempt = next;
    this.host.changed();
  }

  private readAttempt(): string | null {
    return attemptText(findTextarea(this.host.doc)?.value ?? '');
  }

  private cancelTyping(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
