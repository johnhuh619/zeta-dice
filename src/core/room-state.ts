import { answerById, answerForFace, finalFace } from './dice';
import { DAILY_LUCK, DAY_STARTS_AT_HOUR, DIE_FACES, MAX_LUCK, type AnswerId } from './dice-table';

/** 굴렸지만 아직 전송하지 않은 판정입니다. 이것이 있으면 새로 굴릴 수 없습니다. */
export interface PendingRoll {
  id: string;
  /** 첫 번째 주사위의 눈 */
  face: number;
  /**
   * 운을 걸어 함께 굴린 두 번째 주사위의 눈. 운을 걸지 않았으면 없습니다.
   * 눈에 1을 더하던 예전 기록은 luckUsed가 참인데 이 값이 없습니다.
   */
  second?: number;
  luckUsed: boolean;
  /** 판정에 쓰인 눈. 주사위가 둘이면 높은 쪽입니다. */
  final: number;
  answerId: AnswerId;
  rolledAt: number;
  /** 굴린 시점에 본 가장 큰 메시지 번호(data-index). 전송 확인의 보조 신호에 씁니다. */
  afterIndex: number;
}

/** 끝난 굴림의 기록입니다. 방마다 최근 HISTORY_LIMIT개만 남깁니다. */
export interface RollRecord {
  id: string;
  face: number;
  second?: number;
  luckUsed: boolean;
  final: number;
  answerId: AnswerId;
  rolledAt: number;
  outcome: 'sent' | 'dropped';
  endedAt: number;
  /** 전송된 말풍선의 data-key. 알면 배지에 눈을 함께 보여 줍니다. */
  messageKey?: string;
}

export interface RoomState {
  luck: number;
  /** 운을 마지막으로 채운 날(luckDayOf의 값). 한 번도 채운 적이 없으면 없습니다. */
  luckDay?: string;
  pending: PendingRoll | null;
  history: RollRecord[];
}

export const HISTORY_LIMIT = 50;

export function emptyRoom(): RoomState {
  return { luck: 0, pending: null, history: [] };
}

export interface RollRequest {
  id: string;
  face: number;
  /** 운을 걸었을 때 함께 굴린 두 번째 눈 */
  second?: number;
  luckUsed: boolean;
  rolledAt: number;
  afterIndex: number;
}

export type RollOutcome =
  | { ok: true; state: RoomState; pending: PendingRoll }
  | { ok: false; reason: 'pending' | 'no-luck' | 'no-second' };

/** 굴림을 시작합니다. 대기 중인 판정이 있으면 거절하고, 건 운은 이 순간 소모됩니다. */
export function startRoll(state: RoomState, req: RollRequest): RollOutcome {
  if (state.pending) return { ok: false, reason: 'pending' };
  if (req.luckUsed && state.luck < 1) return { ok: false, reason: 'no-luck' };
  if (req.luckUsed && req.second === undefined) return { ok: false, reason: 'no-second' };
  // 운을 걸지 않았으면 두 번째 눈이 와도 쓰지 않습니다.
  const second = req.luckUsed ? req.second : undefined;
  const final = finalFace(req.face, second);
  const pending: PendingRoll = {
    id: req.id,
    face: req.face,
    ...(second === undefined ? {} : { second }),
    luckUsed: req.luckUsed,
    final,
    answerId: answerForFace(final).id,
    rolledAt: req.rolledAt,
    afterIndex: req.afterIndex,
  };
  return {
    ok: true,
    pending,
    state: { ...state, luck: state.luck - (req.luckUsed ? 1 : 0), pending },
  };
}

/** 지문이 든 메시지가 전송됐습니다. 대기를 풀고, 실패 쪽 답이면 운을 하나 줍니다(최대 3). */
export function confirmSent(state: RoomState, rollId: string, at: number): RoomState {
  const pending = state.pending;
  if (!pending || pending.id !== rollId) return state;
  const gain = answerById(pending.answerId).family === 'no' ? 1 : 0;
  return {
    ...state,
    luck: Math.min(MAX_LUCK, state.luck + gain),
    pending: null,
    history: pushHistory(state.history, toRecord(pending, 'sent', at)),
  };
}

/** 판정을 내려놓습니다. 건 운은 돌아오지 않고, 실패였어도 운을 얻지 못합니다. */
export function dropPending(state: RoomState, at: number): RoomState {
  if (!state.pending) return state;
  return {
    ...state,
    pending: null,
    history: pushHistory(state.history, toRecord(state.pending, 'dropped', at)),
  };
}

/**
 * 운을 채우는 기준이 되는 "오늘"을 돌려줍니다. 하루는 현지 시각 오전 9시에 바뀝니다.
 * 오전 8시 59분까지는 전날로 칩니다.
 */
export function luckDayOf(at: number): string {
  const d = new Date(at - DAY_STARTS_AT_HOUR * 60 * 60 * 1000);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/**
 * 하루의 첫 굴림 전에 부릅니다. 오늘 아직 채우지 않았고 운이 없으면 하나로 채웁니다.
 * 이미 가진 운에 더하지는 않습니다. 바뀐 것이 없으면 받은 상태를 그대로 돌려줍니다.
 */
export function refillDaily(state: RoomState, day: string): RoomState {
  if (state.luckDay === day) return state;
  return { ...state, luck: Math.max(state.luck, DAILY_LUCK), luckDay: day };
}

/** 전송된 굴림에 말풍선의 data-key를 이어 둡니다. 이미 이어진 굴림이나 키는 건드리지 않습니다. */
export function attachMessageKey(state: RoomState, rollId: string, key: string): RoomState {
  if (state.history.some((r) => r.messageKey === key)) return state;
  const target = state.history.find((r) => r.id === rollId);
  if (!target || target.messageKey) return state;
  return {
    ...state,
    history: state.history.map((r) => (r.id === rollId ? { ...r, messageKey: key } : r)),
  };
}

export function recordForMessage(state: RoomState, key: string): RollRecord | undefined {
  return state.history.find((r) => r.messageKey === key);
}

/** 저장소에서 읽은 값은 모양을 확인합니다. 깨진 값이면 빈 방으로 봅니다. */
export function normalizeRoom(raw: unknown): RoomState {
  if (!isObject(raw)) return emptyRoom();
  const luck = typeof raw.luck === 'number' && Number.isFinite(raw.luck) ? raw.luck : 0;
  return {
    luck: Math.max(0, Math.min(MAX_LUCK, Math.floor(luck))),
    ...(typeof raw.luckDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.luckDay) ? { luckDay: raw.luckDay } : {}),
    pending: isPending(raw.pending) ? raw.pending : null,
    history: Array.isArray(raw.history)
      ? raw.history.filter(isRecord).slice(-HISTORY_LIMIT)
      : [],
  };
}

function toRecord(p: PendingRoll, outcome: RollRecord['outcome'], at: number): RollRecord {
  const { afterIndex: _unused, ...roll } = p;
  return { ...roll, outcome, endedAt: at };
}

function pushHistory(history: RollRecord[], record: RollRecord): RollRecord[] {
  return [...history, record].slice(-HISTORY_LIMIT);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isRoll(v: unknown): v is Record<string, unknown> {
  return (
    isObject(v) &&
    typeof v.id === 'string' &&
    typeof v.face === 'number' &&
    typeof v.final === 'number' &&
    (v.second === undefined || (typeof v.second === 'number' && v.second >= 1 && v.second <= DIE_FACES)) &&
    typeof v.luckUsed === 'boolean' &&
    typeof v.answerId === 'string' &&
    typeof v.rolledAt === 'number' &&
    v.final >= 1 &&
    v.final <= DIE_FACES
  );
}

function isPending(v: unknown): v is PendingRoll {
  return isRoll(v) && typeof v.afterIndex === 'number';
}

function isRecord(v: unknown): v is RollRecord {
  return isRoll(v) && (v.outcome === 'sent' || v.outcome === 'dropped') && typeof v.endedAt === 'number';
}
