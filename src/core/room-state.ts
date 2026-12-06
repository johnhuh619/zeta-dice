import { answerById, answerForFace, applyLuck } from './dice';
import { DIE_FACES, MAX_LUCK, type AnswerId } from './dice-table';

/** 굴렸지만 아직 전송하지 않은 판정입니다. 이것이 있으면 새로 굴릴 수 없습니다. */
export interface PendingRoll {
  id: string;
  /** 주사위가 보여 준 눈 */
  face: number;
  luckUsed: boolean;
  /** 운을 더한 최종 눈 */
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
  luckUsed: boolean;
  rolledAt: number;
  afterIndex: number;
}

export type RollOutcome =
  | { ok: true; state: RoomState; pending: PendingRoll }
  | { ok: false; reason: 'pending' | 'no-luck' };

/** 굴림을 시작합니다. 대기 중인 판정이 있으면 거절하고, 건 운은 이 순간 소모됩니다. */
export function startRoll(state: RoomState, req: RollRequest): RollOutcome {
  if (state.pending) return { ok: false, reason: 'pending' };
  if (req.luckUsed && state.luck < 1) return { ok: false, reason: 'no-luck' };
  const final = applyLuck(req.face, req.luckUsed);
  const pending: PendingRoll = {
    id: req.id,
    face: req.face,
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

/** 지문이 든 메시지가 전송됐습니다. 대기를 풀고, "아니" 계열이면 운을 하나 줍니다(최대 3). */
export function confirmSent(state: RoomState, rollId: string, at: number): RoomState {
  const pending = state.pending;
  if (!pending || pending.id !== rollId) return state;
  const gain = answerById(pending.answerId).family === 'no' ? 1 : 0;
  return {
    luck: Math.min(MAX_LUCK, state.luck + gain),
    pending: null,
    history: pushHistory(state.history, toRecord(pending, 'sent', at)),
  };
}

/** 판정을 내려놓습니다. 건 운은 돌아오지 않고, "아니"였어도 운을 얻지 못합니다. */
export function dropPending(state: RoomState, at: number): RoomState {
  if (!state.pending) return state;
  return {
    ...state,
    pending: null,
    history: pushHistory(state.history, toRecord(state.pending, 'dropped', at)),
  };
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
