import { answerById, answerForFace, finalFace, pickFor } from './dice';
import { DAILY_LUCK, DAY_STARTS_AT_HOUR, DIE_FACES, MAX_LUCK, type AnswerId } from './dice-table';

/** 굴렸지만 아직 전송하지 않은 판정입니다. 이것이 있으면 새로 굴릴 수 없습니다. */
export interface PendingRoll {
  id: string;
  /** 첫 번째 주사위의 눈 */
  face: number;
  /**
   * 함께 굴린 두 번째 주사위의 눈. 운을 걸었거나 액운이 붙었을 때만 있습니다.
   * 운과 액운이 겹치면 서로 지워져 주사위 하나만 굴리므로 없습니다.
   * 눈에 1을 더하던 예전 기록은 luckUsed가 참인데 이 값이 없습니다.
   */
  second?: number;
  luckUsed: boolean;
  /** 액운이 붙은 굴림이면 참입니다. 운을 걸지 않았다면 두 눈 가운데 낮은 쪽을 씁니다. */
  cursed?: boolean;
  /** 판정에 쓰인 눈. 주사위가 둘이면 운을 건 굴림은 높은 쪽, 액운이 붙은 굴림은 낮은 쪽입니다. */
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
  cursed?: boolean;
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
  /**
   * 액운. 대실패가 붙은 메시지를 보내면 생기고, 다음 굴림의 메시지를 보내면 사라집니다.
   * 없을 때는 필드 자체를 두지 않습니다.
   */
  curse?: true;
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
  /** 주사위를 둘 굴릴 때(운을 걸었거나 액운이 붙었을 때) 함께 굴린 두 번째 눈 */
  second?: number;
  luckUsed: boolean;
  rolledAt: number;
  afterIndex: number;
}

export type RollOutcome =
  | { ok: true; state: RoomState; pending: PendingRoll }
  | { ok: false; reason: 'pending' | 'no-luck' | 'no-second' };

/**
 * 굴림을 시작합니다. 대기 중인 판정이 있으면 거절하고, 건 운은 이 순간 소모됩니다.
 * 액운은 여기서 지우지 않습니다. 메시지를 보내야 사라지므로, 판정을 내려놓아도 액운은 남습니다.
 */
export function startRoll(state: RoomState, req: RollRequest): RollOutcome {
  if (state.pending) return { ok: false, reason: 'pending' };
  if (req.luckUsed && state.luck < 1) return { ok: false, reason: 'no-luck' };
  const cursed = state.curse === true;
  const pick = pickFor(req.luckUsed, cursed);
  if (pick !== 'one' && req.second === undefined) return { ok: false, reason: 'no-second' };
  // 주사위를 하나만 굴리는 굴림이면 두 번째 눈이 와도 쓰지 않습니다.
  const second = pick === 'one' ? undefined : req.second;
  const final = finalFace(req.face, second, pick);
  const pending: PendingRoll = {
    id: req.id,
    face: req.face,
    ...(second === undefined ? {} : { second }),
    luckUsed: req.luckUsed,
    ...(cursed ? { cursed: true } : {}),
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

/**
 * 지문이 든 메시지가 전송됐습니다. 대기를 풀고, 답에 따라오는 규칙을 적용합니다.
 * 운은 표(dice-table.ts)의 luck만큼 얻고(최대 3), 액운은 이 답이 대실패일 때만 남습니다.
 * 액운이 붙은 굴림을 보냈다면 그 액운은 여기서 사라집니다.
 */
export function confirmSent(state: RoomState, rollId: string, at: number): RoomState {
  const pending = state.pending;
  if (!pending || pending.id !== rollId) return state;
  const answer = answerById(pending.answerId);
  const { curse: _lifted, ...rest } = state;
  return {
    ...rest,
    luck: Math.min(MAX_LUCK, state.luck + answer.luck),
    ...(answer.curse ? { curse: true as const } : {}),
    pending: null,
    history: pushHistory(state.history, toRecord(pending, 'sent', at)),
  };
}

/** 판정을 내려놓습니다. 건 운은 돌아오지 않고, 이 답으로 얻을 운도 받지 못합니다. 붙어 있던 액운은 그대로 남습니다. */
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
    ...(raw.curse === true ? { curse: true as const } : {}),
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
    (v.cursed === undefined || typeof v.cursed === 'boolean') &&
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
