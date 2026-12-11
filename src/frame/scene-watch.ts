import { AUTO_THEME, readScenePrefs, isScenePrefKey, resolveTheme, scenePrefKeys, type ScenePrefs } from '../core/scene-prefs';
import { commonPlotId, facePath } from '../core/plot-theme';
import { CAST_LINE_CHARS, attemptText, foeLine } from '../core/scene-text';
import { CAST_MAX, type CastMember, type StageScene } from '../contract/stage-dto';
import type { ThemePickReply } from '../contract/messages';
import { autoThemeKey } from '../contract/storage-keys';
import { readLastCharacterTurn, readSpeakers, sortedMessages } from '../zeta/chat-read';
import { ZETA, avatarUrl, findTextarea, isUserMessage, lastAvatar, messageParagraphs, type Paragraph } from '../zeta/selectors';

/**
 * 여백의 장면에 넘길 것(StageState.scene)을 채팅 화면과 설정에서 읽어 들고 있습니다.
 *   - 상대: 마지막 캐릭터 턴의 인물들(이름, 프로필 그림 주소, 그 인물이 한 말의 끝부분). 마지막에 말한 인물이 주인공입니다.
 *   - 나: 입력창에 써 둔 시도와, 내 메시지 옆의 제타 프로필 그림(팝업에서 기본 그림을 고르지 않았을 때)
 *   - 이 방의 테마와 전체 화면을 언제 쓸지. 테마가 자동이면 캐릭터 그림에서 플롯을 알아내 백그라운드에 고르게 합니다.
 *
 * 읽은 글은 판(바깥 페이지의 익스텐션 스크립트)에만 넘깁니다. 저장하지 않고, 익스텐션 밖으로 보내지 않습니다.
 * 테마를 고를 때 백그라운드에 넘기는 것은 캐릭터 그림 주소에서 읽은 id와 캐릭터 그림 주소들뿐입니다.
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

/** 말풍선에 담을 글. 기울여 쓴 서술(행동, 묘사)은 빼고 대사만 담되, 대사가 하나도 없으면 서술을 담습니다. */
function spokenText(paragraphs: Paragraph[]): string {
  const spoken = paragraphs.filter((paragraph) => !paragraph.narration);
  return (spoken.length > 0 ? spoken : paragraphs).map((paragraph) => paragraph.text).join('\n');
}

/**
 * 화면의 마지막 캐릭터 턴을 읽습니다. 마지막 말풍선이 내 메시지면(보낸 뒤 답변을 기다리는 중) 그 앞의 턴을 읽습니다.
 * 턴을 묶는 규칙은 인카운터와 함께 zeta/chat-read.ts의 것을 씁니다. 캐릭터 턴이 화면에 없으면 null을 돌려줍니다.
 *
 * 턴은 인물 단위로 읽습니다(readSpeakers). 그림과 말은 주인공(마지막에 말한 인물)의 것이고, 서술만 있는 턴이면 그림은 null, 말은 서술입니다.
 * 인물마다 나눠 읽지 못하면 예전처럼 턴 전체를 한 덩어리로 읽습니다. 그림은 턴에서 가장 뒤에 있는 프로필 그림이고, 말은 턴의 대사를 모두 이은 것입니다.
 */
export function readFoe(doc: ParentNode): FoeView | null {
  const turn = readLastCharacterTurn(doc, { skipTrailingUser: true });
  if (turn.kind !== 'character') return null;
  const group = turn.items;
  // 뒤에 내 메시지가 있으면 이 턴은 이미 끝났으므로 받는 중이 아닙니다(chat-read가 그렇게 셉니다).
  const generating = turn.generating;
  const read = readSpeakers(group);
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

/**
 * 화면에 보이는 말풍선에서 이 방의 플롯 id, 캐릭터 그림들, 내 프로필 그림을 읽습니다.
 * 플롯 id는 캐릭터 말풍선의 프로필 그림 주소(image.zeta-ai.io/profile-image/<플롯 id>/...)에서 가장 많이 나온 것입니다.
 * faces는 캐릭터 그림의 주소(쿼리를 뗀 것)로, 백그라운드가 찾은 플롯이 맞는지 대조할 때 씁니다. 뒤에 나온 것부터 12개까지입니다.
 * 내 그림은 화면에서 가장 뒤에 있는 내 메시지의 프로필 그림입니다. 내 메시지의 그림은 플롯 id로 세지 않습니다.
 * 없으면 null입니다.
 */
export function readRoomFaces(doc: ParentNode): { plotId: string | null; faces: string[]; mine: string | null } {
  const characterFaces: (string | null)[] = [];
  let mine: string | null = null;
  for (const item of sortedMessages(doc)) {
    if (isUserMessage(item)) {
      const avatar = lastAvatar(item);
      mine = (avatar ? avatarUrl(avatar) : null) ?? mine;
      continue;
    }
    for (const img of item.querySelectorAll<HTMLImageElement>(ZETA.avatarImage)) characterFaces.push(avatarUrl(img));
  }
  const faces = [...new Set(characterFaces.map(facePath).filter((f): f is string => f !== null).reverse())].slice(0, 12);
  return { plotId: commonPlotId(characterFaces), faces, mine };
}

export interface SceneHost {
  doc: Document;
  /** 저장소에서 이 키들의 값을 읽습니다. */
  load(keys: string[]): Promise<Record<string, unknown>>;
  /** 저장소에 값 하나를 적습니다. 자동으로 고른 테마를 방마다 적어 둘 때 씁니다. 없으면 적지 않습니다. */
  save?(key: string, value: unknown): void;
  /** 방의 플롯에 맞는 테마를 고릅니다(백그라운드에 부탁). 없으면 자동 테마는 기본 테마로 남습니다. */
  pickTheme?(plotId: string | null, faces: string[]): Promise<ThemePickReply | null>;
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
  /** 화면에서 읽은 이 방의 플롯 id(캐릭터 그림 주소의 id). 모르면 null입니다. */
  private plotId: string | null = null;
  /** 화면에서 읽은 캐릭터 그림 주소들 */
  private faces: string[] = [];
  /** 화면에서 읽은 내 프로필 그림. 내 메시지가 화면에서 사라져도 이 방에 있는 동안은 기억합니다. */
  private photo: string | null = null;
  /** 지금 테마를 묻고 있는 것(from) */
  private asking: string | null = null;
  /** 고르지 못한 것(from)과 다시 물어도 되는 때. 방 제목을 아직 몰라서 못 고른 것만 잠시 뒤 다시 묻습니다(다섯 번까지). */
  private readonly failed = new Map<string, { until: number; tries: number }>();

  constructor(private readonly host: SceneHost) {}

  /** 판에 넘길 장면 */
  current(): StageScene {
    const words = this.prefs.full !== 'off';
    const { cast } = this.foe;
    const photo = this.prefs.portrait === 'zeta' ? this.photo : null;
    return {
      theme: resolveTheme(this.prefs),
      full: this.prefs.full,
      foe: {
        portrait: this.foe.portrait,
        line: words ? this.foe.line : null,
        // 우측(말풍선 없음)이면 인물의 이름과 그림만 넘기고 말은 넘기지 않습니다.
        ...(cast ? { cast: cast.map((member) => ({ ...member, line: words ? member.line : null })) } : {}),
      },
      // 제타 프로필을 골랐는데 화면에서 찾지 못했으면 기본 여자 그림입니다.
      me: { portrait: this.prefs.portrait === 'm' ? 'm' : 'f', attempt: words ? this.attempt : null, ...(photo ? { photo } : {}) },
    };
  }

  /** 방이 바뀌었습니다. 이 방의 테마를 읽고, 앞 방의 글은 버립니다. */
  async setRoom(roomId: string | null): Promise<void> {
    this.roomId = roomId;
    this.cancelTyping();
    this.foe = { portrait: null, line: null };
    this.plotId = null;
    this.faces = [];
    this.photo = null;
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
    this.pickIfNeeded();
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
    const faces = readRoomFaces(this.host.doc);
    if (faces.mine) this.photo = faces.mine;
    if (faces.plotId) this.plotId = faces.plotId;
    if (faces.faces.length > 0) this.faces = faces.faces;
    this.pickIfNeeded();
    if (this.timer === undefined) this.attempt = this.readAttempt();
  }

  /**
   * 테마가 자동이고 캐릭터 그림이 보이는데 이 방에서 아직 고르지 않았으면 백그라운드에 고르게 합니다.
   * 무엇을 보고 물었는지(from: 그림 주소의 id, 없으면 첫 캐릭터 그림)를 함께 적어, 같은 것을 다시 묻지 않습니다.
   * 고르면 방마다 적어 두고(theme-auto:<방 id>) 판에 다시 보냅니다. 고르는 동안이나 고르지 못하면 기본 테마로 둡니다.
   */
  private pickIfNeeded(): void {
    const { roomId, plotId, faces } = this;
    const pick = this.host.pickTheme;
    if (!roomId || !pick || this.prefs.theme !== AUTO_THEME) return;
    const from = plotId ?? faces[0];
    if (!from) return;
    const { picked } = this.prefs;
    if (picked && (picked.from === from || (plotId !== null && picked.plotId === plotId && picked.from === undefined))) return;
    const failed = this.failed.get(from);
    if (this.asking === from || (failed && Date.now() < failed.until)) return;
    this.asking = from;
    void pick(plotId, faces)
      .catch(() => null)
      .then((reply: ThemePickReply | null) => {
        if (this.asking === from) this.asking = null;
        if (!reply || !reply.ok) {
          const tries = (failed?.tries ?? 0) + 1;
          const retry = reply?.ok === false && reply.reason === 'notitle' && tries < 5;
          this.failed.set(from, { until: retry ? Date.now() + 3000 : Infinity, tries });
          // 방이 조용해 화면이 바뀌지 않아도 다시 묻도록 따로 깨웁니다.
          if (retry) setTimeout(() => this.roomId === roomId && this.pickIfNeeded(), 3000);
          return;
        }
        if (this.roomId !== roomId) return;
        const value = { theme: reply.theme, by: reply.by, plotId: reply.plotId, from };
        this.stored = { ...this.stored, [autoThemeKey(roomId)]: value };
        this.prefs = readScenePrefs(this.stored, roomId);
        this.host.save?.(autoThemeKey(roomId), value);
        this.host.changed();
      });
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
