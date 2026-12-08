import { describe, expect, it } from 'vitest';
import { VERDICT_CLEAN, VERDICT_FAIL } from '../src/core/dice-table';
import { ATTEMPT_CHARS, FOE_LINE_CHARS, attemptText, foeLine, splitSentences } from '../src/core/scene-text';

const length = (text: string | null) => Array.from(text ?? '').length;

describe('상대의 말: 답변의 끝부분', () => {
  it('짧은 답변은 그대로 담아요', () => {
    expect(foeLine('글쎄. 네가 정해.')).toBe('글쎄. 네가 정해.');
  });

  it('지문과 대사가 섞인 여러 문단에서 끝 문장들만 64자 안쪽으로 담고 앞에 말줄임표를 붙여요', () => {
    const reply = [
      '그는 한동안 말없이 당신을 내려다본다. 창밖에서는 빗소리가 점점 굵어지고, 탁자 위의 등불이 한 번 크게 흔들린다.',
      '마침내 그가 낮은 목소리로 입을 연다.',
      '"이쯤에서 물러나라고 했을 텐데."',
      '"한 발만 더 내디디면, 그때는 나도 봐주지 않는다."',
    ].join('\n');
    const line = foeLine(reply);
    expect(line).toBe('… "이쯤에서 물러나라고 했을 텐데." "한 발만 더 내디디면, 그때는 나도 봐주지 않는다."');
    expect(length(line!.slice(2))).toBeLessThanOrEqual(FOE_LINE_CHARS);
  });

  it('스냅샷 같은 답변은 문단마다 문장으로 나눠요', () => {
    const reply = '냉장고 안은 처참했다. 시들어가는 파 한 줌만이 쓸쓸하게 자리를 차지하고 있었다.\n뒤에서 슬쩍 냉장고 안을 들여다보다가\n...야.\n이게 냉장고야 쓰레기통이야?';
    expect(splitSentences(reply)).toEqual([
      '냉장고 안은 처참했다.',
      '시들어가는 파 한 줌만이 쓸쓸하게 자리를 차지하고 있었다.',
      '뒤에서 슬쩍 냉장고 안을 들여다보다가',
      '...야.',
      '이게 냉장고야 쓰레기통이야?',
    ]);
    expect(foeLine(reply)).toBe('… 뒤에서 슬쩍 냉장고 안을 들여다보다가 ...야. 이게 냉장고야 쓰레기통이야?');
  });

  it('남긴 글이 이미 말줄임으로 시작하면 말줄임표를 겹쳐 붙이지 않아요', () => {
    const reply = '택시 안이 한참 동안 조용했다. 기사님마저 숨을 죽인 것 같았다. 창밖의 불빛만 지나간다.\n...너 진짜.';
    expect(foeLine(reply, 12)).toBe('...너 진짜.');
  });

  it('긴 한 문장은 그 문장의 끝을 64자 안쪽으로 자르고 낱말 중간에서 시작하지 않아요', () => {
    const sentence =
      '마지막 경고다 지금 당장 그 손을 내려놓고 뒤로 세 걸음 물러서지 않으면 이 방에 있는 누구도 너를 지켜 주지 못할 것이고 나 역시 더는 참지 않을 것이다.';
    const line = foeLine('앞 문장. ' + sentence);
    expect(line?.startsWith('…')).toBe(true);
    expect(length(line!.slice(1))).toBeLessThanOrEqual(FOE_LINE_CHARS);
    expect(line?.endsWith('참지 않을 것이다.')).toBe(true);
    // 잘린 자리는 낱말의 처음입니다.
    expect(sentence).toContain(' ' + line!.slice(1).split(' ')[0]);
  });

  it('빈 글은 null이에요', () => {
    expect(foeLine('')).toBeNull();
    expect(foeLine('  \n \n ')).toBeNull();
  });
});

describe('내 시도: 입력창의 글', () => {
  it('우리가 붙인 지문을 걷고 앞뒤 공백을 다듬어요', () => {
    expect(attemptText('  *넌지시 영화를 보러 가자고 한다.* ' + VERDICT_FAIL + '  ')).toBe('*넌지시 영화를 보러 가자고 한다.*');
    expect(attemptText('문을 연다\n\n조심스럽게 ' + VERDICT_CLEAN)).toBe('문을 연다 조심스럽게');
  });

  it('비었거나 지문만 남았으면 null이에요', () => {
    expect(attemptText('')).toBeNull();
    expect(attemptText('   ')).toBeNull();
    expect(attemptText(VERDICT_FAIL)).toBeNull();
  });

  it('너무 길면 앞부분만 남기고 말줄임표를 붙여요. 별표 하나가 남으면 닫아 줘요', () => {
    const long = '*' + '숨을 고르고 물러서는 척 반 발짝 뒤로 빠졌다가 '.repeat(8) + '손목을 낚아챈다*';
    const text = attemptText(long);
    expect(length(text)).toBeLessThanOrEqual(ATTEMPT_CHARS + 2);
    expect(text?.startsWith('*숨을 고르고')).toBe(true);
    expect(text?.endsWith('…*')).toBe(true);
    expect(attemptText('가'.repeat(ATTEMPT_CHARS + 10))).toBe('가'.repeat(ATTEMPT_CHARS) + '…');
  });
});
