import QUESTIONS from './jev-questions.json';
import { JUDGE_IDS, type JudgeScores } from './encounter';

/**
 * 인카운터 판단을 맡는 바깥 모델(jev)에 보낼 요청과 돌아온 답의 모양입니다.
 * 실제로 부르는 곳은 백그라운드(src/background.ts) 한 곳뿐입니다. 다른 모델로 바꾸려면 이 파일과 그 호출부만 고치면 됩니다.
 * 질문 아홉은 jev-questions.json에 있습니다. scripts/jev-rule-probe.mjs가 같은 파일을 읽어 저장해 둔 답변에 물어 봅니다.
 */

export const JEV_ENDPOINT = 'https://api.typesafe.ai/v1/systemone';
export const JEV_MODEL = 'jev-1.14.0';
/** 이보다 늦으면 조용히 포기합니다. 질문 아홉을 한 번에 물었을 때 중앙 0.56초, 가장 늦은 것이 0.75초였습니다. */
export const JEV_TIMEOUT_MS = 3000;
/** 보내는 글의 길이 한도. 긴 답변은 끝부분만 보냅니다. 승부처는 대개 답변의 끝에 있습니다. */
export const JEV_MAX_CHARS = 1200;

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
