/**
 * 인카운터: 캐릭터의 답변이 승부처일 때 굴리기를 권하는 장치의 규칙입니다.
 * 판단은 두 가지입니다. 유저가 키를 넣었으면 바깥의 판단 모델(jev)이 하고, 여기서 그 답을 종류와 세기로 바꿉니다.
 * 키가 없거나 판단 모델이 답하지 않으면 이 기기 안의 기본 규칙(encounter-local.ts)이 하고, 언제나 작게만 알립니다.
 * 여기서는 그 밖에 화면 연출과 작은 알림을 얼마나 자주 쓸지를 정합니다.
 * 화면도 저장소도 모르는 순수 함수만 둡니다.
 *
 * 규칙의 근거와 시험 기록은 docs/research/2026-12-09-인카운터-판단-규칙-문헌.md에 있습니다.
 * 처음 규칙("긴장된 순간인가")은 긴장이 이어지는 장면에서 거의 모든 답변을 통과시켰습니다. 그래서 장면의 분위기 대신
 * 답변의 마지막 말이 유저에게 무엇을 하게 하는지(대화 분석의 응답 의무)와, 잘못 대응했을 때 잃는 것(TRPG의 판정 조건)을 묻습니다.
 */

/** 위기: 당장 벗어나야 하는 위협 · 대립: 상대가 따지거나 몰아붙임 · 기회: 한마디가 관계를 움직일 수 있음 */
export type EncounterKind = 'crisis' | 'clash' | 'chance';
/** strong: 판 둘레의 빛과 낱말, 경우에 따라 화면 연출 · weak: 판 위의 낱말만 작게 */
export type EncounterLevel = 'strong' | 'weak';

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

/** 판단 모델에 묻는 질문의 이름. 질문 글은 src/core/jev-questions.json에 있습니다. */
export const JUDGE_IDS = ['closed', 'demand', 'force', 'account', 'sanction', 'stakes', 'inner', 'threat', 'danger'] as const;
export type JudgeId = (typeof JUDGE_IDS)[number];
/** 판단 모델이 각 질문에 "예"라고 본 정도(0~1) */
export type JudgeScores = Record<JudgeId, number>;

/** 이 값 이상이면 "예"로 봅니다. 모델이 예 쪽으로 기운 것을 그대로 따르고, 문턱을 맞추지 않았습니다. */
export const YES_AT = 0.5;

export interface Judgement {
  kind: EncounterKind;
  level: EncounterLevel;
}

/** 누가 판단했는지. model: 판단 모델(jev) · local: 이 기기 안의 기본 규칙 */
export type JudgeSource = 'model' | 'local';

/**
 * 판단 모델의 답을 인카운터의 종류와 세기로 바꿉니다. 띄우지 않을 답변이면 null입니다.
 *
 * 1. 이 답변 안에서 긴장이 풀리고 매듭지어졌으면 띄우지 않습니다. (Barthes의 "닫는" 기능)
 * 2. 불리한 일이 새로 벌어졌고 신체적 위험이 있으면 위기입니다. 위기는 누가 요구해서가 아니라 사건이 벌어져서 생기므로 요구를 묻지 않습니다.
 * 3. 그 밖에는 마지막 말이 유저에게 대답이나 행동을 직접 요구하고(인접쌍의 첫 부분),
 *    잘못 대응하면 되돌리기 어려운 결과가 걸려 있어야 합니다(D&D DMG: 실패에 의미 있는 결과가 있을 때만 굴린다).
 * 4. 그중 거절하거나 흘려들을 수 없게 몰아붙이거나(DAMSL의 Action-directive, 문미의 "-든가", 양자택일, 시한),
 *    해명할 길이 없다는 투로 따지거나(Clayman & Heritage의 how-could-you형), 조건부 불이익을 밝혔으면 강하게 알립니다.
 * 5. 몰아붙이지는 않지만 유저만 답할 수 있는 속마음이나 결정을 묻는 답변은 약하게 알립니다(Heritage의 인식 영역).
 * 따지거나 불이익을 밝혔으면 대립, 그렇지 않으면 기회입니다.
 */
export function judgeReply(s: JudgeScores, yes = YES_AT): Judgement | null {
  const on = (id: JudgeId) => s[id] >= yes;
  if (on('closed')) return null;
  if (on('threat') && on('danger')) return { kind: 'crisis', level: 'strong' };
  if (!on('demand') || !on('stakes')) return null;
  const kind: EncounterKind = on('account') || on('sanction') ? 'clash' : 'chance';
  if (on('force') || on('account') || on('sanction')) return { kind, level: 'strong' };
  if (on('inner')) return { kind, level: 'weak' };
  return null;
}

/** 지금 떠 있는 인카운터 */
export interface ActiveEncounter {
  id: string;
  kind: EncounterKind;
  level: EncounterLevel;
  /** 화면을 지나가는 등장 연출을 쓰는지. 강한 인카운터라도 연출이 잦으면 쓰지 않습니다. */
  fx: boolean;
  /** 이 인카운터를 부른 캐릭터 턴 */
  turnId: string;
  /** 그 답변을 가리키는 값(마지막 말풍선의 번호와 글의 해시). 새로고침 뒤에 같은 답변인지 볼 때 씁니다. */
  tailKey: string;
  raisedAt: number;
}

/** 방마다 저장하는 인카운터의 상태 */
export interface EncounterState {
  /** 최근 캐릭터 턴마다 등장 연출을 썼는지. 오래된 것부터이고 RECENT_TURNS개까지 둡니다. */
  recentFx: boolean[];
  /** 최근 캐릭터 턴마다 기본 규칙으로 알렸는지. recentFx와 같은 자리를 씁니다. */
  recentLocal: boolean[];
  /** 연출까지 쓴 인카운터를 굴리지 않고 연달아 넘긴 횟수 */
  ignoredFx: number;
  active: ActiveEncounter | null;
  /** 마지막으로 다룬 캐릭터 턴 */
  lastTurn: { id: string; tailKey: string } | null;
}

/**
 * 연출 제한. 판단은 매 턴 하고 낱말은 조건이 맞을 때마다 띄우지만, 화면을 지나가는 연출은 아껴 씁니다.
 *   - 직전 턴에 연출을 썼으면 쓰지 않습니다. 연달아 지나가면 대화가 끊깁니다.
 *   - 최근 여섯 턴에 두 번 썼으면 쓰지 않습니다.
 *   - 연출한 인카운터를 굴리지 않고 두 번 연달아 넘겼으면, 다음에 굴릴 때까지 쓰지 않습니다.
 * 주사위를 굴리면 세 제한을 모두 처음으로 돌립니다. 굴렸다는 것은 인카운터에 응했다는 뜻이므로, 다음 승부처는 다시 연출로 알립니다.
 * 처음 규칙은 넘긴 뒤 세 턴에서 다섯 턴을 아예 묻지 않았습니다. 그 사이에 캐릭터가 같은 요구를 더 세게 되풀이하면
 * 그때가 응답 의무가 가장 큰 자리인데(Pomerantz의 응답 추구) 놓쳤습니다. 그래서 묻기는 멈추지 않고 표시만 줄입니다.
 */
export const RECENT_TURNS = 6;
export const MAX_FX_IN_WINDOW = 2;
export const IGNORED_FX_LIMIT = 2;

export function emptyEncounter(): EncounterState {
  return { recentFx: [], recentLocal: [], ignoredFx: 0, active: null, lastTurn: null };
}

const KINDS: readonly EncounterKind[] = ['crisis', 'clash', 'chance'];
const LEVELS: readonly EncounterLevel[] = ['strong', 'weak'];
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

/** 저장소에서 읽은 값을 믿을 수 있는 모양으로 고칩니다. 모양이 다르거나 예전 모양이면 빈 상태로 봅니다. */
export function normalizeEncounter(value: unknown): EncounterState {
  if (!value || typeof value !== 'object') return emptyEncounter();
  const raw = value as Record<string, unknown>;
  const state = emptyEncounter();
  if (Array.isArray(raw.recentFx)) state.recentFx = raw.recentFx.filter((v) => typeof v === 'boolean').slice(-RECENT_TURNS);
  if (Array.isArray(raw.recentLocal)) state.recentLocal = raw.recentLocal.filter((v) => typeof v === 'boolean').slice(-RECENT_TURNS);
  if (isCount(raw.ignoredFx)) state.ignoredFx = raw.ignoredFx;
  const active = raw.active as Partial<ActiveEncounter> | null | undefined;
  if (
    active &&
    typeof active.id === 'string' &&
    KINDS.includes(active.kind as EncounterKind) &&
    typeof active.turnId === 'string' &&
    typeof active.tailKey === 'string' &&
    typeof active.raisedAt === 'number'
  ) {
    state.active = {
      id: active.id,
      kind: active.kind as EncounterKind,
      level: LEVELS.includes(active.level as EncounterLevel) ? (active.level as EncounterLevel) : 'strong',
      fx: active.fx === true,
      turnId: active.turnId,
      tailKey: active.tailKey,
      raisedAt: active.raisedAt,
    };
  }
  const last = raw.lastTurn as Partial<NonNullable<EncounterState['lastTurn']>> | null | undefined;
  if (last && typeof last.id === 'string' && typeof last.tailKey === 'string') state.lastTurn = { id: last.id, tailKey: last.tailKey };
  return state;
}

/**
 * 캐릭터의 턴 하나가 끝났습니다. 판단 모델에 물어볼지 정합니다.
 * 같은 답변을 두 번 알려 와도 한 번만 묻습니다. 같은 턴인데 답변이 달라졌으면(다시 생성) 턴 수는 그대로 두고 다시 묻습니다.
 * 떠 있던 인카운터는 지난 답변의 것이므로 거둡니다.
 */
export function beginTurn(state: EncounterState, turn: { id: string; tailKey: string }): { state: EncounterState; ask: boolean } {
  const last = state.lastTurn;
  if (last && last.id === turn.id) {
    if (last.tailKey === turn.tailKey) return { state, ask: false };
    const own = state.active?.turnId === turn.id;
    return {
      state: {
        ...state,
        recentFx: own ? [...state.recentFx.slice(0, -1), false] : state.recentFx,
        recentLocal: own ? [...state.recentLocal.slice(0, -1), false] : state.recentLocal,
        active: own ? null : state.active,
        lastTurn: { ...turn },
      },
      ask: true,
    };
  }
  return {
    state: {
      ...state,
      active: null,
      recentFx: [...state.recentFx, false].slice(-RECENT_TURNS),
      recentLocal: [...state.recentLocal, false].slice(-RECENT_TURNS),
      lastTurn: { ...turn },
    },
    ask: true,
  };
}

/** 등장 연출을 써도 되는지. 지금 턴의 자리(recentFx의 마지막)는 아직 false입니다. */
export function fxAllowed(state: EncounterState): boolean {
  const before = state.recentFx.slice(0, -1);
  const previous = before[before.length - 1] === true;
  const inWindow = before.slice(-(RECENT_TURNS - 1)).filter(Boolean).length;
  return !previous && inWindow < MAX_FX_IN_WINDOW && state.ignoredFx < IGNORED_FX_LIMIT;
}

/**
 * 기본 규칙으로 알려도 되는지. 직전 턴에 기본 규칙으로 알렸으면 이번 턴은 알리지 않습니다.
 * 기본 규칙은 판단 모델보다 거칠어서, 다툼이 이어지는 장면에서는 턴마다 걸릴 수 있습니다. 연달아 뜨면 알림이 배경처럼 보입니다.
 * 주사위를 굴리면 이 기록도 지우므로, 굴려서 응한 다음 턴에는 다시 알립니다.
 */
export function localAllowed(state: EncounterState): boolean {
  const before = state.recentLocal.slice(0, -1);
  return before[before.length - 1] !== true;
}

/** 방금 물어본 턴이 승부처였습니다. 인카운터를 띄우고, 강한 인카운터면 연출을 쓸지 정합니다. */
export function raiseEncounter(
  state: EncounterState,
  raised: { id: string; kind: EncounterKind; level: EncounterLevel; raisedAt: number; by?: JudgeSource },
): EncounterState {
  const turn = state.lastTurn;
  if (!turn) return state;
  const { by = 'model', ...shown } = raised;
  const local = by === 'local';
  const fx = !local && shown.level === 'strong' && fxAllowed(state);
  const recentFx = state.recentFx.length ? [...state.recentFx.slice(0, -1), fx] : [fx];
  const recentLocal = state.recentLocal.length ? [...state.recentLocal.slice(0, -1), local] : [local];
  return { ...state, recentFx, recentLocal, active: { ...shown, fx, turnId: turn.id, tailKey: turn.tailKey } };
}

/**
 * 떠 있던 인카운터가 끝났습니다.
 * rolled: 주사위를 굴림 · ignored: 굴리지 않고 그냥 보냈거나 넘기기를 누름 · gone: 그 답변이 화면에서 사라짐
 * 굴리면 떠 있던 인카운터를 거두고 연출 제한을 처음으로 돌립니다. 떠 있는 인카운터가 없을 때 굴려도 제한은 풀립니다.
 * 연출을 쓴 인카운터를 넘긴 것만 셉니다. 약한 표시는 지나쳐도 아무것도 줄이지 않습니다.
 */
export function endEncounter(state: EncounterState, how: 'rolled' | 'ignored' | 'gone'): EncounterState {
  if (how === 'rolled') {
    const fresh = !state.active && state.ignoredFx === 0 && !state.recentFx.includes(true) && !state.recentLocal.includes(true);
    return fresh
      ? state
      : { ...state, active: null, ignoredFx: 0, recentFx: state.recentFx.map(() => false), recentLocal: state.recentLocal.map(() => false) };
  }
  const active = state.active;
  if (!active) return state;
  if (how === 'ignored' && active.fx) return { ...state, active: null, ignoredFx: state.ignoredFx + 1 };
  return { ...state, active: null };
}

/* ---------- 팝업의 "마지막 판단" ---------- */

/** 마지막 판단을 적어 두는 저장소 이름. 채팅 프레임이 적고 팝업이 읽습니다. */
export const ENCOUNTER_STATUS_KEY = 'encounter-status';
/** 판단 모델에 묻지 못한 까닭. key: 키가 거절됨 · timeout: 늦음 · error: 그 밖의 실패 */
export type ModelError = 'key' | 'timeout' | 'error';

/** 마지막 판단. 판단한 글은 남기지 않고 결과만 적습니다. */
export interface EncounterStatus {
  at: number;
  by: JudgeSource;
  /** 승부처가 아니면 none입니다. */
  verdict: EncounterKind | 'none';
  level?: EncounterLevel;
  /** 판단 모델이 답하지 않아 기본 규칙이 대신했으면 그 까닭 */
  modelError?: ModelError;
  /** 기본 규칙이 승부처로 봤지만 직전 턴에 알려서 이번에는 띄우지 않았음 */
  held?: boolean;
}

const MODEL_ERRORS: readonly ModelError[] = ['key', 'timeout', 'error'];

/**
 * 저장소에서 읽은 마지막 판단을 믿을 수 있는 모양으로 고칩니다. 모르는 모양이면 undefined입니다.
 * 예전 모양({ result: 'ok' | 'key' | ... })은 백그라운드가 판단 모델의 결과만 적던 때의 것이라 판단 모델의 것으로 읽습니다.
 */
export function normalizeStatus(value: unknown): EncounterStatus | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const raw = value as Record<string, unknown>;
  if (typeof raw.at !== 'number') return undefined;
  const level = LEVELS.includes(raw.level as EncounterLevel) ? (raw.level as EncounterLevel) : undefined;
  const verdict = KINDS.includes(raw.verdict as EncounterKind) ? (raw.verdict as EncounterKind) : 'none';
  if (raw.by === 'model' || raw.by === 'local') {
    const status: EncounterStatus = { at: raw.at, by: raw.by, verdict };
    if (verdict !== 'none' && level) status.level = level;
    if (MODEL_ERRORS.includes(raw.modelError as ModelError)) status.modelError = raw.modelError as ModelError;
    if (raw.held === true) status.held = true;
    return status;
  }
  if (raw.result === 'ok') return { at: raw.at, by: 'model', verdict, ...(verdict !== 'none' && level ? { level } : {}) };
  if (MODEL_ERRORS.includes(raw.result as ModelError)) return { at: raw.at, by: 'model', verdict: 'none', modelError: raw.result as ModelError };
  return undefined;
}
