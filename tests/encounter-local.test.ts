import { describe, expect, it } from 'vitest';
import { judgeLocal, looksLikeNarration, readLocal } from '../src/core/encounter-local';

/** 서술 한 줄과 대사 한 줄로 된 답변. 저장해 둔 답변 86개와 겹치지 않게 새로 쓴 문장입니다. */
const reply = (speech: string, narration = '그가 팔짱을 낀 채 문 앞을 막아선다.') => narration + '\n' + speech;

describe('기본 규칙: 몰아붙이는 요구에만 작게 알림', () => {
  it('시한이나 양자택일로 몰아붙이며 대답을 요구하면 기회로 작게 알려요', () => {
    expect(judgeLocal(reply('어디 갔다 왔는지 지금 당장 말해.'))).toEqual({ kind: 'chance', level: 'weak' });
    expect(judgeLocal(reply('같이 갈 거야, 아니면 여기 남을 거야? 하나만 골라.'))).toEqual({ kind: 'chance', level: 'weak' });
    expect(judgeLocal(reply('따라올 거야, 말 거야?'))).toEqual({ kind: 'chance', level: 'weak' });
    expect(judgeLocal(reply('아까 그 말, 대답 안 한 거 알지?'))).toEqual({ kind: 'chance', level: 'weak' });
  });

  it('해명을 요구하거나 불이익을 밝히면 대립으로 봐요', () => {
    expect(judgeLocal(reply('너 요즘 나한테 왜 자꾸 숨겨?'))).toEqual({ kind: 'clash', level: 'weak' });
    expect(judgeLocal(reply('그걸 나한테 말도 없이 팔았다고? 그게 말이 돼?'))).toEqual({ kind: 'clash', level: 'weak' });
    expect(judgeLocal(reply('열쇠 어디 뒀는지 말해. 안 그러면 나 지금 나간다.'))).toEqual({ kind: 'clash', level: 'weak' });
    expect(judgeLocal(reply('설마 너, 처음부터 알고 있었던 거야?'))).toEqual({ kind: 'clash', level: 'weak' });
  });

  it('언제나 작게(weak)만 알리고, 위기는 내지 않아요', () => {
    const danger = reply('뒤에 칼 든 놈이 있어! 지금 당장 뛰어!', '골목 끝에서 발소리가 빨라졌다.');
    const judged = judgeLocal(danger);
    expect(judged?.level ?? 'weak').toBe('weak');
    expect(judged?.kind).not.toBe('crisis');
  });
});

describe('기본 규칙: 띄우지 않는 답변', () => {
  it('물음 하나만으로는 띄우지 않아요', () => {
    expect(judgeLocal(reply('오늘 저녁 뭐 먹을래? 나는 떡볶이.'))).toBeNull();
    expect(judgeLocal(reply('너는 왜 이렇게 느긋해?'))).toBeNull();
    expect(judgeLocal(reply('이거 내가 얼마 주고 산 건지 알아?'))).toBeNull();
  });

  it('압박 표지가 있어도 마지막 대사가 아무것도 요구하지 않으면 띄우지 않아요', () => {
    expect(judgeLocal(reply('지금 당장은 좀 피곤해. 내일 얘기하자.'))).toBeNull();
    expect(judgeLocal('너 왜 자꾸 그래?\n그가 한숨을 쉬었다.\n됐어, 나 먼저 잘게.')).toBeNull();
  });

  it('엄포("흠집 나면 너 죽어")는 불이익으로 보지 않아요', () => {
    expect(judgeLocal(reply('흠집 하나라도 나면 너 죽어. 알지?'))).toBeNull();
  });

  it('서술만 있는 답변에는 띄우지 않아요', () => {
    expect(judgeLocal('골목은 조용했다.\n바람이 쓰레기통 뚜껑을 덜컹 흔들었다.')).toBeNull();
    expect(readLocal('골목은 조용했다.').line).toBeNull();
  });

  it('서술에 든 말은 대사로 보지 않아요', () => {
    const lines = [
      { text: '"지금 당장 말해." 그 말이 목까지 차올랐지만, 그녀는 웃기만 했다.', narration: true },
      { text: '...밥이나 먹자.', narration: false },
    ];
    expect(judgeLocal(lines)).toBeNull();
  });
});

describe('글만 있을 때 서술 짐작하기', () => {
  it('문장부호 없이 끝나는 줄과 이름 줄은 서술이에요', () => {
    expect(looksLikeNarration('창밖을 보며 조용히 말한다')).toBe(true);
    expect(looksLikeNarration('정예원')).toBe(true);
    expect(looksLikeNarration('...')).toBe(true);
  });

  it('"-다."로 끝나도 일인칭, 이인칭이 있거나 높임말이면 대사예요', () => {
    expect(looksLikeNarration('택시 안의 공기가 무겁게 가라앉았다.')).toBe(true);
    expect(looksLikeNarration('그거 돈 관련이면 너 진짜 죽는다.')).toBe(false);
    expect(looksLikeNarration('히어로 협회장입니다.')).toBe(false);
    expect(looksLikeNarration('얘기 좀 합시다.')).toBe(false);
    expect(looksLikeNarration('광어 좋아? 우럭은?')).toBe(false);
  });

  it('근거로 요구와 압박 표지의 이름을 돌려줘요', () => {
    const reading = readLocal(reply('둘 중 하나만 대답해. 지금.'));
    expect(reading.demand).toEqual(expect.arrayContaining(['말해', '둘 중']));
    expect(reading.pressure).toEqual(expect.arrayContaining(['양자택일', '시한']));
    expect(reading.line).toBe('둘 중 하나만 대답해. 지금.');
  });
});
