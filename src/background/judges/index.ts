import type { ReplyOf } from '../../contract/messages';
import { ENCOUNTER_ENABLED_KEY, ENCOUNTER_KEY_KEY, onUnlessFalse } from '../../contract/storage-keys';
import { jevJudge } from './jev';

/**
 * 판단 공급자: 캐릭터의 답변 글 하나를 받아 인카운터 판단(종류와 세기)을 돌려주는 것입니다. 백그라운드만 씁니다.
 * 어떤 모델에 어떤 질문으로 묻고 그 답을 어떻게 읽는지는 공급자 안의 사정이고, 밖으로는 판단만 나갑니다.
 * 그래서 모델을 바꿔도 메시지 계약(contract/messages.ts), 채팅 프레임, 인카운터 규칙(core/encounter.ts)은 그대로입니다.
 * 지금 공급자는 jev 하나입니다(jev.ts). 모델을 바꾸려면 공급자를 하나 더 만들고 아래 judge에서 고릅니다.
 * 익스텐션이 바깥으로 보내는 요청은 이 공급자의 것 하나뿐이고, 유저가 팝업에서 자기 키를 넣었을 때만 나갑니다.
 */

/** 판단 하나의 결과. 메시지 계약의 encounter-judge 답과 같은 모양입니다. */
export type JudgeResult = ReplyOf<'encounter-judge'>;

export interface Judge {
  judge(text: string): Promise<JudgeResult>;
}

/**
 * 팝업의 설정(인카운터 스위치와 판단 모델의 키)을 읽고, 쓸 수 있는 공급자에게 이 답변이 승부처인지 묻습니다.
 * 스위치는 저장된 값이 false일 때만 꺼짐입니다. 키는 선택입니다.
 * 꺼져 있으면 off, 키가 없으면 nokey로 답하고 바깥으로 아무것도 보내지 않습니다. 그때 프레임은 기기 안의 기본 규칙으로 판단합니다.
 * 마지막 판단(팝업의 한 줄)은 프레임이 기본 규칙과 함께 정해 적습니다.
 */
export async function judge(text: string): Promise<JudgeResult> {
  const items = await chrome.storage.local.get([ENCOUNTER_ENABLED_KEY, ENCOUNTER_KEY_KEY]);
  const key = typeof items[ENCOUNTER_KEY_KEY] === 'string' ? (items[ENCOUNTER_KEY_KEY] as string).trim() : '';
  if (!onUnlessFalse(items[ENCOUNTER_ENABLED_KEY])) return { ok: false, reason: 'off' };
  if (key === '') return { ok: false, reason: 'nokey' };
  return jevJudge(key).judge(text);
}
