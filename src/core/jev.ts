import type { JudgeScores } from './encounter';

/**
 * 인카운터 판단을 맡는 바깥 모델(jev)에 보낼 요청과 돌아온 답의 모양입니다.
 * 실제로 부르는 곳은 백그라운드(src/background.ts) 한 곳뿐입니다. 다른 모델로 바꾸려면 이 파일과 그 호출부만 고치면 됩니다.
 * 질문 넷은 prototypes/encounter/CONCEPT.md 2장의 것이고, scripts/jev-probe.mjs로 지연과 분포를 쟀습니다.
 */

export const JEV_ENDPOINT = 'https://api.typesafe.ai/v1/systemone';
export const JEV_MODEL = 'jev-1.14.0';
/** 이보다 늦으면 조용히 포기합니다. 잰 값은 중앙 0.5초, 가장 늦은 것이 0.6초였습니다. */
export const JEV_TIMEOUT_MS = 3000;
/** 보내는 글의 길이 한도. 긴 답변은 끝부분만 보냅니다. 승부처는 대개 답변의 끝에 있습니다. */
export const JEV_MAX_CHARS = 1200;

const QUESTIONS = {
  q1: {
    type: 'noul',
    instructions: '가벼운 일상 대화가 아니라, 지금 대응에 따라 상황이나 관계가 크게 바뀔 만한 긴장된 순간인가요?',
    criteria: { true: '지금 대응에 따라 상황이나 관계가 크게 바뀔 긴장된 순간이다.', false: '가벼운 일상 대화이거나 긴장이 풀린 장면이다.' },
  },
  q2: {
    type: 'noul',
    instructions: '누군가가 다치거나, 붙잡히거나, 위협을 받는 등 당장 벗어나거나 막아야 할 위험이 있나요?',
    criteria: { true: '당장 벗어나거나 막아야 할 위험이 있다.', false: '그런 위험은 없다.' },
  },
  q3: {
    type: 'noul',
    instructions: '상대가 의심하거나, 화를 내거나, 압박하면서 쉽게 물러서지 않으려 하나요?',
    criteria: { true: '상대가 의심하거나 화를 내거나 압박하며 물러서지 않는다.', false: '상대가 맞서지 않는다.' },
  },
  q4: {
    type: 'noul',
    instructions: '위협이나 다툼은 아니더라도, 지금 한마디나 행동으로 마음을 얻거나 비밀·상황을 크게 뒤집을 수 있는 결정적 기회인가요?',
    criteria: { true: '한마디나 행동으로 상황을 크게 뒤집을 결정적 기회다.', false: '그런 기회는 아니다.' },
  },
} as const;

/** 보낼 글을 한도에 맞춥니다. 넘치면 끝부분을 남깁니다. */
export function clipReply(text: string, max = JEV_MAX_CHARS): string {
  const trimmed = text.trim();
  return trimmed.length <= max ? trimmed : trimmed.slice(trimmed.length - max);
}

/** 캐릭터의 마지막 답변 하나만 보냅니다. 유저의 글과 지난 대화는 보내지 않습니다. */
export function buildJudgeBody(reply: string): string {
  return JSON.stringify({ model: JEV_MODEL, state: { character_reply: clipReply(reply) }, questions: QUESTIONS });
}

/** 돌아온 답에서 네 질문의 값을 꺼냅니다. 하나라도 없거나 0~1의 수가 아니면 null입니다. */
export function parseJudgeReply(data: unknown): JudgeScores | null {
  const answers = (data as { answers?: Record<string, { noul?: unknown } | undefined> } | null)?.answers;
  if (!answers || typeof answers !== 'object') return null;
  const read = (id: string): number | null => {
    const value = answers[id]?.noul;
    return typeof value === 'number' && value >= 0 && value <= 1 ? value : null;
  };
  const [q1, q2, q3, q4] = [read('q1'), read('q2'), read('q3'), read('q4')];
  if (q1 === null || q2 === null || q3 === null || q4 === null) return null;
  return { q1, q2, q3, q4 };
}
