import { drawDuel } from '../core/duel';
import type { RandomUint32 } from '../core/dice';
import {
  attachMessageKey,
  confirmSent,
  dropPending,
  emptyRoom,
  luckDayOf,
  normalizeRoom,
  refillDaily,
  startRoll,
  type PendingRoll,
  type RollRequest,
  type RoomState,
} from '../core/room-state';
import type { RoomStore } from './ports';

/**
 * 지금 방의 상태(운, 대기 중인 판정, 기록)를 들고 저장소와 오가는 곳입니다.
 * 규칙은 core/room-state.ts와 core/duel.ts의 순수 함수에 있고, 여기서는 그 결과를 들고 저장합니다.
 * 내가 저장한 값이 저장 변경 알림으로 되돌아오면 알아보고 무시합니다.
 */
export class RoomSession {
  private roomId: string | null = null;
  private room: RoomState = emptyRoom();
  /** 내가 저장한 값이 저장소 변경 알림으로 되돌아올 때 무시하려고 기억합니다. */
  private readonly ownWrites = new Set<string>();

  constructor(private readonly store: RoomStore) {}

  get id(): string | null {
    return this.roomId;
  }

  get state(): RoomState {
    return this.room;
  }

  /**
   * 방을 바꿉니다. id는 바로 바뀌고, 상태는 저장소에서 읽은 뒤에 바뀝니다.
   * 읽는 사이에도 id는 새 방을 가리키므로, 그동안 저장하면 새 방에 씁니다(예전과 같은 동작).
   */
  enter(roomId: string | null): void {
    this.roomId = roomId;
  }

  async load(roomId: string | null): Promise<void> {
    this.room = roomId ? await this.store.load(roomId) : emptyRoom();
  }

  /** 저장소가 바뀌었다는 알림입니다. 다른 곳(다른 탭, 팝업)이 이 방을 바꿨으면 받아들이고 true를 돌려줍니다. */
  acceptStored(key: string, value: unknown): boolean {
    if (!this.roomId || key !== this.store.key(this.roomId)) return false;
    const json = JSON.stringify(value);
    if (this.ownWrites.delete(json)) return false;
    this.room = normalizeRoom(value);
    return true;
  }

  /** 하루의 첫 굴림 전에 운이 없으면 하나 채웁니다. 채웠으면 true입니다(저장은 부른 쪽이 합니다). */
  refill(now: number): boolean {
    if (!this.roomId) return false;
    const next = refillDaily(this.room, luckDayOf(now));
    if (next === this.room) return false;
    this.room = next;
    return true;
  }

  /**
   * 눈을 뽑아 판정을 적습니다. 이미 판정이 있어 굴릴 수 없으면 null입니다.
   * 눈은 core/duel.ts의 순서대로 뽑습니다. 굴림 id는 예전처럼 시각과 Math.random으로 만듭니다(눈의 난수를 쓰지 않음).
   */
  roll(random: RandomUint32, req: { bet: boolean; encounterKind: RollRequest['encounterKind'] | null; afterIndex: () => number }): PendingRoll | null {
    const faces = drawDuel(random, { bet: req.bet, cursed: this.room.curse === true });
    const outcome = startRoll(this.room, {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      foe: faces.foe,
      face: faces.face,
      ...(faces.second === undefined ? {} : { second: faces.second }),
      luckUsed: req.bet,
      encounter: req.encounterKind !== null,
      ...(req.encounterKind ? { encounterKind: req.encounterKind } : {}),
      rolledAt: Date.now(),
      afterIndex: req.afterIndex(),
    });
    if (!outcome.ok) return null;
    this.room = outcome.state;
    return outcome.pending;
  }

  /** 대기 중인 판정을 내려놓습니다. */
  drop(now: number): void {
    this.room = dropPending(this.room, now);
  }

  /** 판정이 든 메시지가 보내졌습니다. */
  confirmSent(rollId: string, now: number): void {
    this.room = confirmSent(this.room, rollId, now);
  }

  /** 보낸 굴림을 말풍선(data-key)과 잇습니다. 배지가 그 말풍선에 눈을 보여 줍니다. */
  attachKey(rollId: string, key: string): void {
    this.room = attachMessageKey(this.room, rollId, key);
  }

  async save(): Promise<void> {
    if (!this.roomId) return;
    this.ownWrites.add(JSON.stringify(this.room));
    await this.store.save(this.roomId, this.room);
  }
}
