/**
 * 인카운터: 캐릭터의 답변이 승부처일 때 굴리기를 권하는 장치의 규칙입니다.
 * 판단 자체는 바깥의 판단 모델(jev)이 하고, 여기서는 그 답을 종류로 바꾸고 얼마나 자주 띄울지를 정합니다.
 * 화면도 저장소도 모르는 순수 함수만 둡니다. 근거는 prototypes/encounter/CONCEPT.md 1~3장입니다.
 */

/** 위기: 당장 벗어나야 하는 위협 · 대립: 상대가 밀어붙임 · 기회: 한 발 내딛으면 크게 움직임 */
export type EncounterKind = 'crisis' | 'clash' | 'chance';

export interface EncounterCopy {
  /** 여백에 두는 낱말 하나 */
  word: string;
  /** 무엇이 일어났는지 */
  title: string;
  /** 굴려 보라는 권유 */
  invite: string;
  /** 시도를 쓰지 않았을 때의 안내 */
  prompt: string;
}

export const ENCOUNTER_COPY: Record<EncounterKind, EncounterCopy> = {
  crisis: {
    word: '위기',
    title: '위기가 찾아왔어요',
    invite: '지금 움직여야 해요. 주사위로 넘겨 볼까요?',
    prompt: '어떻게 벗어날지 적어 보세요',
  },
  clash: {
    word: '대립',
    title: '팽팽한 순간이에요',
    invite: '쉽게 넘어가지 않을 것 같아요. 주사위에 맡겨 볼까요?',
    prompt: '어떻게 설득하거나 맞설지 적어 보세요',
  },
  chance: {
    word: '기회',
    title: '결정적인 순간이에요',
    invite: '흐름을 바꿀 기회예요. 주사위를 굴려 볼까요?',
    prompt: '지금 어떤 말이나 행동을 할지 적어 보세요',
  },
};

/** 판단 모델이 네 질문에 "예"라고 본 정도(0~1)입니다. q1 무게, q2 위기, q3 대립, q4 기회 */
export interface JudgeScores {
  q1: number;
  q2: number;
  q3: number;
  q4: number;
}

/**
 * 무게 질문(q1)이 이 값을 넘어야 인카운터로 봅니다. 놓치는 편이 잘못 띄우는 것보다 덜 거슬리므로 높게 잡습니다.
 * 2026-12-08에 잰 답변 56개에서, 이 값이면 가벼운 실랑이 34개 가운데 3개만 뜨고 추격 장면 22개는 모두 떴습니다.
 */
export const GATE_AT = 0.8;
/** 종류 질문(q2~q4)은 이 값을 넘으면 "예"로 봅니다. */
export const KIND_AT = 0.5;

/** 기획서의 결정표. 위기, 대립, 기회의 순서로 먼저 걸리는 것을 고릅니다. */
export function decideKind(scores: JudgeScores, gateAt = GATE_AT, kindAt = KIND_AT): EncounterKind | null {
  if (!(scores.q1 >= gateAt)) return null;
  if (scores.q2 >= kindAt) return 'crisis';
  if (scores.q3 >= kindAt) return 'clash';
  if (scores.q4 >= kindAt) return 'chance';
  return null;
}

/** 지금 떠 있는 인카운터 */
export interface ActiveEncounter {
  id: string;
  kind: EncounterKind;
  /** 이 인카운터를 부른 캐릭터 턴 */
  turnId: string;
  /** 그 답변을 가리키는 값(마지막 말풍선의 번호와 글의 해시). 새로고침 뒤에 같은 답변인지 볼 때 씁니다. */
  tailKey: string;
  raisedAt: number;
}

/** 방마다 저장하는 인카운터의 상태 */
export interface EncounterState {
  /** 최근 캐릭터 턴마다 인카운터가 떴는지. 오래된 것부터이고 RECENT_TURNS개까지 둡니다. */
  recent: boolean[];
  /** 앞으로 묻지 않고 쉬어 갈 캐릭터 턴의 수 */
  rest: number;
  /** 뜬 인카운터를 연달아 그냥 넘긴 횟수 */
  ignored: number;
  active: ActiveEncounter | null;
  /** 마지막으로 다룬 캐릭터 턴. rested는 쉬어 가는 턴이라 묻지 않았다는 뜻입니다. */
  lastTurn: { id: string; tailKey: string; rested: boolean } | null;
}

/** 이 턴 수 안에 MAX_IN_WINDOW번 떴으면 더 쉽니다. */
export const RECENT_TURNS = 6;
export const MAX_IN_WINDOW = 2;
/** 뜬 뒤 바로 다음 턴은 쉽니다. 두 턴 연달아 뜨면 대화가 설문지처럼 느껴집니다. */
export const REST_AFTER_RAISE = 1;
/** 최근 여섯 턴에 두 번 떴으면 다음 두 턴을 쉽니다. */
export const REST_AFTER_WINDOW = 2;
/** 굴리지 않고 그냥 보냈으면 세 턴, 두 번 연달아 그랬으면 다섯 턴을 쉽니다. */
export const REST_AFTER_IGNORE = 3;
export const REST_AFTER_IGNORE_TWICE = 5;

export function emptyEncounter(): EncounterState {
  return { recent: [], rest: 0, ignored: 0, active: null, lastTurn: null };
}

const KINDS: readonly EncounterKind[] = ['crisis', 'clash', 'chance'];
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

/** 저장소에서 읽은 값을 믿을 수 있는 모양으로 고칩니다. 모양이 다르면 빈 상태로 봅니다. */
export function normalizeEncounter(value: unknown): EncounterState {
  if (!value || typeof value !== 'object') return emptyEncounter();
  const raw = value as Partial<Record<keyof EncounterState, unknown>>;
  const state = emptyEncounter();
  if (Array.isArray(raw.recent)) state.recent = raw.recent.filter((v) => typeof v === 'boolean').slice(-RECENT_TURNS);
  if (isCount(raw.rest)) state.rest = Math.min(raw.rest, REST_AFTER_IGNORE_TWICE);
  if (isCount(raw.ignored)) state.ignored = raw.ignored;
  const active = raw.active as Partial<ActiveEncounter> | null | undefined;
  if (
    active &&
    typeof active.id === 'string' &&
    KINDS.includes(active.kind as EncounterKind) &&
    typeof active.turnId === 'string' &&
    typeof active.tailKey === 'string' &&
    typeof active.raisedAt === 'number'
  ) {
    state.active = { id: active.id, kind: active.kind as EncounterKind, turnId: active.turnId, tailKey: active.tailKey, raisedAt: active.raisedAt };
  }
  const last = raw.lastTurn as Partial<NonNullable<EncounterState['lastTurn']>> | null | undefined;
  if (last && typeof last.id === 'string' && typeof last.tailKey === 'string') {
    state.lastTurn = { id: last.id, tailKey: last.tailKey, rested: last.rested === true };
  }
  return state;
}

/**
 * 캐릭터의 턴 하나가 끝났습니다. 판단 모델에 물어볼지 정합니다.
 * 같은 턴을 두 번 알려 와도 한 번만 셉니다. 같은 턴인데 마지막 말풍선이 달라졌으면(다시 생성했거나 말이 이어졌으면)
 * 턴 수는 그대로 두고 다시 묻습니다. 떠 있던 인카운터는 지난 답변의 것이므로 거둡니다.
 */
export function beginTurn(state: EncounterState, turn: { id: string; tailKey: string }): { state: EncounterState; ask: boolean } {
  const last = state.lastTurn;
  if (last && last.id === turn.id) {
    if (last.tailKey === turn.tailKey) return { state, ask: false };
    if (last.rested) return { state: { ...state, lastTurn: { ...turn, rested: true } }, ask: false };
    const recent = state.active?.turnId === turn.id ? [...state.recent.slice(0, -1), false] : state.recent;
    const active = state.active?.turnId === turn.id ? null : state.active;
    return { state: { ...state, recent, active, lastTurn: { ...turn, rested: false } }, ask: true };
  }
  const rested = state.rest > 0;
  return {
    state: {
      ...state,
      // 새 턴이 왔는데 지난 인카운터가 남아 있으면 그 답변은 이미 지나갔습니다.
      active: null,
      recent: [...state.recent, false].slice(-RECENT_TURNS),
      rest: rested ? state.rest - 1 : 0,
      lastTurn: { ...turn, rested },
    },
    ask: !rested,
  };
}

/** 방금 물어본 턴이 승부처였습니다. 인카운터를 띄우고, 다음에 쉬어 갈 턴 수를 정합니다. */
export function raiseEncounter(state: EncounterState, raised: Omit<ActiveEncounter, 'turnId' | 'tailKey'>): EncounterState {
  const turn = state.lastTurn;
  if (!turn || turn.rested) return state;
  const recent = [...state.recent.slice(0, -1), true];
  const crowded = recent.filter(Boolean).length >= MAX_IN_WINDOW;
  return {
    ...state,
    recent,
    rest: Math.max(state.rest, crowded ? REST_AFTER_WINDOW : REST_AFTER_RAISE),
    active: { ...raised, turnId: turn.id, tailKey: turn.tailKey },
  };
}

/**
 * 떠 있던 인카운터가 끝났습니다.
 * rolled: 굴린 판정을 담아 보냄 · ignored: 굴리지 않고 그냥 보냈거나 넘기기를 누름 · gone: 그 답변이 화면에서 사라짐
 */
export function endEncounter(state: EncounterState, how: 'rolled' | 'ignored' | 'gone'): EncounterState {
  if (!state.active) return state;
  if (how === 'rolled') return { ...state, active: null, ignored: 0 };
  if (how === 'gone') return { ...state, active: null };
  const ignored = state.ignored + 1;
  return {
    ...state,
    active: null,
    ignored,
    rest: Math.max(state.rest, ignored >= 2 ? REST_AFTER_IGNORE_TWICE : REST_AFTER_IGNORE),
  };
}
