import QUESTIONS from './jev-questions.json';
import type { Judgement } from '../../core/encounter';
import type { EncounterKind } from '../../core/encounter-kinds';
import type { Judge } from './index';

/**
 * 판단 모델 jev에 묻고, 그 답을 인카운터 판단(종류와 세기)으로 바꾸는 일을 이 파일이 맡습니다.
 * 질문 아홉은 jev-questions.json에 있습니다. scripts/jev-rule-probe.mjs가 같은 파일을 읽어 저장해 둔 답변에 물어 봅니다.
 * 질문의 이름(JUDGE_IDS)과 그 점수를 판단으로 바꾸는 규칙(judgeReply)은 이 질문 묶음에 딸린 것이라 여기에 둡니다.
 * 밖으로는 판단만 나갑니다. 다른 모델로 바꾸려면 judges/ 안에 공급자를 하나 더 만들고 index.ts에서 고르면 됩니다.
 *
 * 앞부분(요청 만들기, 답 읽기, 점수를 판단으로 바꾸기)은 chrome도 네트워크도 모르는 순수 함수입니다.
 * 실제로 부르는 일은 맨 아래 askJev 하나가 합니다. 테마 고르기(jev-theme.ts)도 같은 함수로 묻습니다.
 */

export const JEV_ENDPOINT = 'https://api.typesafe.ai/v1/systemone';
export const JEV_MODEL = 'jev-1.14.0';
/** 이보다 늦으면 조용히 포기합니다. 질문 아홉을 한 번에 물었을 때 중앙 0.56초, 가장 늦은 것이 0.75초였습니다. */
export const JEV_TIMEOUT_MS = 3000;
/** 보내는 글의 길이 한도. 긴 답변은 끝부분만 보냅니다. 승부처는 대개 답변의 끝에 있습니다. */
export const JEV_MAX_CHARS = 1200;

/** 판단 모델에 묻는 질문의 이름. 질문 글은 jev-questions.json에 같은 순서로 있습니다. */
export const JUDGE_IDS = ['closed', 'demand', 'force', 'account', 'sanction', 'stakes', 'inner', 'threat', 'danger'] as const;
export type JudgeId = (typeof JUDGE_IDS)[number];
/** 판단 모델이 각 질문에 "예"라고 본 정도(0~1) */
export type JudgeScores = Record<JudgeId, number>;

/** 이 값 이상이면 "예"로 봅니다. 모델이 예 쪽으로 기운 것을 그대로 따르고, 문턱을 맞추지 않았습니다. */
export const YES_AT = 0.5;

/** 보낼 글을 한도에 맞춥니다. 넘치면 끝부분을 남깁니다. */
export function clipReply(text: string, max = JEV_MAX_CHARS): string {
  const trimmed = text.trim();
  return trimmed.length <= max ? trimmed : trimmed.slice(trimmed.length - max);
}

/** 캐릭터의 마지막 답변 하나만 보냅니다. 유저의 글과 지난 대화는 보내지 않습니다. */
export function buildJudgeBody(reply: string): string {
  return JSON.stringify({ model: JEV_MODEL, state: { character_reply: clipReply(reply) }, questions: QUESTIONS });
}

/** 돌아온 답에서 질문마다의 값을 꺼냅니다. 하나라도 없거나 0~1의 수가 아니면 null입니다. */
export function parseJudgeReply(data: unknown): JudgeScores | null {
  const answers = (data as { answers?: Record<string, { noul?: unknown } | undefined> } | null)?.answers;
  if (!answers || typeof answers !== 'object') return null;
  const scores: Partial<JudgeScores> = {};
  for (const id of JUDGE_IDS) {
    const value = answers[id]?.noul;
    if (typeof value !== 'number' || !(value >= 0 && value <= 1)) return null;
    scores[id] = value;
  }
  return scores as JudgeScores;
}

/**
 * 판단 모델의 답을 인카운터의 종류와 세기로 바꿉니다. 띄우지 않을 답변이면 null입니다.
 * 규칙의 근거와 시험 기록은 docs/작업-기록/research/2026-12-09-인카운터-판단-규칙-문헌.md에 있습니다.
 * 처음 규칙("긴장된 순간인가")은 긴장이 이어지는 장면에서 거의 모든 답변을 통과시켰습니다. 그래서 장면의 분위기 대신
 * 답변의 마지막 말이 유저에게 무엇을 하게 하는지(대화 분석의 응답 의무)와, 잘못 대응했을 때 잃는 것(TRPG의 판정 조건)을 묻습니다.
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

/** jev에 묻지 못한 까닭. 401과 403은 key, JEV_TIMEOUT_MS 안에 답이 없으면 timeout, 그 밖은 error입니다. */
export type JevFailure = 'key' | 'timeout' | 'error';

/**
 * 이 키로 jev에 한 번 묻고 답(JSON)을 돌려줍니다. 익스텐션에서 jev로 나가는 요청은 모두 이 함수를 지납니다.
 * 늦거나 실패하면 조용히 포기하고 그 까닭을 돌려줍니다.
 */
export async function askJev(key: string, body: string): Promise<{ ok: true; data: unknown } | { ok: false; reason: JevFailure }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), JEV_TIMEOUT_MS);
  try {
    const response = await fetch(JEV_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body,
      signal: controller.signal,
    });
    if (response.status === 401 || response.status === 403) return { ok: false, reason: 'key' };
    if (!response.ok) return { ok: false, reason: 'error' };
    return { ok: true, data: await response.json() };
  } catch {
    return { ok: false, reason: controller.signal.aborted ? 'timeout' : 'error' };
  } finally {
    clearTimeout(timer);
  }
}

/** 이 키로 jev에 묻는 판단 공급자. 캐릭터의 답변 하나를 보내고, 돌아온 점수를 판단으로 바꿔 돌려줍니다. */
export function jevJudge(key: string): Judge {
  return {
    async judge(text) {
      const asked = await askJev(key, buildJudgeBody(text));
      if (!asked.ok) return asked;
      const scores = parseJudgeReply(asked.data);
      return scores ? { ok: true, judged: judgeReply(scores) } : { ok: false, reason: 'error' };
    },
  };
}
