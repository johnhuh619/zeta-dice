// 운명의 주사위 · 시안 C 공통 모듈 (규칙, 대화 재료, 블록 분할, Web Audio 합성음, SVG 기호, 3D 주사위 + 2D 폴백)

export const MAX_LUCK = 3;
export const MIN_ATTEMPT_LEN = 4;

export const ENCOUNTERS = {
  crisis: {
    key: 'crisis',
    name: '위기',
    enTag: 'CRISIS',
    color: '#E05268',
    bgTint: 'rgba(224, 82, 104, 0.14)',
    borderTint: 'rgba(224, 82, 104, 0.48)',
    glow: 'rgba(224, 82, 104, 0.34)',
    placeholder: '어떻게 벗어날지 적어 보세요',
    chips: [
      { label: '몸을 피한다', draft: '*재빨리 몸을 피하려 한다.* ' },
      { label: '정면으로 막는다', draft: '*몸을 낮추고 앞을 막아선다.* ' },
      { label: '말로 시간을 번다', draft: '*두 손을 들어 보이며 말을 건넨다.* ' },
    ],
  },
  conflict: {
    key: 'conflict',
    name: '대립',
    enTag: 'CLASH',
    color: '#E2A445',
    bgTint: 'rgba(226, 164, 69, 0.14)',
    borderTint: 'rgba(226, 164, 69, 0.48)',
    glow: 'rgba(226, 164, 69, 0.32)',
    placeholder: '어떻게 설득하거나 맞설지 적어 보세요',
    chips: [
      { label: '솔직히 털어놓는다', draft: '*한숨을 쉬고 솔직하게 털어놓는다.* ' },
      { label: '침착하게 설득한다', draft: '*차분한 목소리로 차근차근 설명한다.* ' },
      { label: '화제를 돌린다', draft: '*조심스럽게 말을 돌린다.* ' },
    ],
  },
  opportunity: {
    key: 'opportunity',
    name: '기회',
    enTag: 'CHANCE',
    color: '#7C5CFF',
    bgTint: 'rgba(124, 92, 255, 0.16)',
    borderTint: 'rgba(124, 92, 255, 0.5)',
    glow: 'rgba(124, 92, 255, 0.36)',
    placeholder: '지금 어떤 말이나 행동을 할지 적어 보세요',
    chips: [
      { label: '한 발 다가간다', draft: '*조심스럽게 한 발 더 다가간다.* ' },
      { label: '속마음을 꺼낸다', draft: '*눈을 똑바로 바라보며 진심을 말한다.* ' },
      { label: '조심스레 떠본다', draft: '*표정을 살피며 조심스레 물어본다.* ' },
    ],
  },
};

export function outcomeOf(face) {
  const n = Math.max(1, Math.min(12, Math.round(Number(face) || 1)));
  if (n === 12) {
    return {
      face: 12,
      label: '대성공',
      tier: 'crit',
      isSuccess: true,
      luckDelta: 1,
      curseGrant: false,
      directive: '[결과: 깔끔한 성공]',
    };
  }
  if (n >= 9) {
    return {
      face: n,
      label: '성공',
      tier: 'success',
      isSuccess: true,
      luckDelta: 0,
      curseGrant: false,
      directive: '[결과: 깔끔한 성공]',
    };
  }
  if (n >= 6) {
    return {
      face: n,
      label: '겨우 성공',
      tier: 'partial',
      isSuccess: true,
      luckDelta: 0,
      curseGrant: false,
      directive: '[결과: 성공하지만 풀리지 않은 것이 하나 남음]',
    };
  }
  if (n >= 4) {
    return {
      face: n,
      label: '한 끗 실패',
      tier: 'near',
      isSuccess: false,
      luckDelta: 1,
      curseGrant: false,
      directive: '[결과: 실패]',
    };
  }
  if (n >= 2) {
    return {
      face: n,
      label: '실패',
      tier: 'fail',
      isSuccess: false,
      luckDelta: 0,
      curseGrant: false,
      directive: '[결과: 실패]',
    };
  }
  return {
    face: 1,
    label: '대실패',
    tier: 'fumble',
    isSuccess: false,
    luckDelta: 0,
    curseGrant: true,
    directive: '[결과: 실패]',
  };
}

export const SCENES = {
  'taxi-conflict': {
    id: 'taxi-conflict',
    roomTitle: '다은',
    roomSub: '택시 안 · 늦은 밤',
    speaker: '다은',
    encounterKey: 'conflict',
    defaultAttempt:
      '*휴대폰으로 급여 명세서를 띄워 다은에게 내민다.* 사기 아니야. 이거 봐, 다음 주 월급날에 전부 갚을 수 있어.',
    suggestions: [
      '*휴대폰으로 급여 명세서를 띄워 다은에게 내민다.* 사기 아니야. 이거 봐, 다음 주 월급날에 전부 갚을 수 있어.',
      '*한숨을 쉬고 솔직하게 털어놓는다.* 사실 네 생일 선물로 반지를 맞추느라 돈이 묶였어.',
    ],
    messages: [
      {
        role: 'npc',
        speaker: '다은',
        text: '*창밖을 보며 낮게 말한다* 나 지금 머릿속에서 오늘 하루 다 정리하고 있거든. *손가락으로 하나씩 꼽는다* 갑자기 잘해주기, 애정표현, 바다, 돈 빌려달라... 이거 완전 사기꾼 패턴 아니야? *고개를 돌려 쏘아본다* 택시 세워달라고 할까? 나 여기서 내릴 수도 있어.',
      },
    ],
    replyByOutcome: {
      success:
        '택시 안의 공기가 완전히 뒤집어졌다. *멍하니 바라보며* ...반지? 내... 생일 선물? *두 손으로 얼굴을 감싸며* 야... 그러면 그렇게 말하지 왜 돈 빌려달라는 것처럼 해... 나 방금 너 사기꾼으로 몰았잖아...',
      partial:
        '*잠시 멈칫하더니 휴대폰 화면을 흘끗 본다* ...진짜네. 일단 사기는 아니라고 쳐. *그래도 팔짱을 풀지 않고 창밖을 본다* 근데 왜 그걸 이제야 말해? 아직 다 끝난 거 아니야.',
      fail: '*내밀어진 핸드폰을 쳐다보지도 않는다* ... 재원아. 나 바보 아니거든. *핸드폰을 꺼내 뭔가를 검색하더니 화면을 들이민다* 바다에서 할 말이 뭔지 지금 말해. 안 그러면 진짜 택시 세우고 나 내린다.',
    },
    initialLog: [],
  },
  'taxi-opportunity': {
    id: 'taxi-opportunity',
    roomTitle: '다은',
    roomSub: '택시 안 · 바다로 가는 길',
    speaker: '다은',
    encounterKey: 'opportunity',
    defaultAttempt: '*웃으며 다은의 눈을 똑바로 바라본다.* 맞아. 네가 생각하는 그거야.',
    suggestions: [
      '*웃으며 다은의 눈을 똑바로 바라본다.* 맞아. 네가 생각하는 그거야.',
      '*머쓱하게 웃으며 고개를 젓는다.* 아니, 그냥 생일 반지야. 너무 앞서가지 마.',
    ],
    messages: [
      {
        role: 'npc',
        speaker: '다은',
        text: '*창밖을 보며 낮게 말한다* 갑자기 잘해주기, 애정표현, 바다, 돈 빌려달라... 이거 완전 사기꾼 패턴 아니야? *고개를 돌려 쏘아본다* 택시 세워달라고 할까? 나 여기서 내릴 수도 있어.',
      },
      {
        role: 'user',
        text: '*휴대폰으로 급여 명세서를 띄워 다은에게 내민다.* 사기 아니야. 이거 봐, 다음 주 월급날에 전부 갚을 수 있어.',
        rollMeta: { face: 5, label: '한 끗 실패', tier: 'near', mode: 'advantage', luckDelta: 1, curseGrant: false },
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '*내밀어진 핸드폰을 쳐다보지도 않는다* ... 재원아. 나 바보 아니거든. *핸드폰을 꺼내 뭔가를 검색하더니 화면을 들이민다* 바다에서 할 말이 뭔지 지금 말해. 안 그러면 진짜 택시 세우고 나 내린다.',
      },
      {
        role: 'user',
        text: '*한숨을 쉬고 솔직하게 털어놓는다.* 사실 네 생일 선물로 반지를 맞추느라 돈이 묶였어.',
        rollMeta: { face: 9, label: '성공', tier: 'success', mode: 'normal', luckDelta: 0, curseGrant: false },
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '택시 안의 공기가 완전히 뒤집어졌다. *멍하니 바라보며* ...반지? 내... 생일 선물? *두 손으로 얼굴을 감싸며* 야... 그러면 그렇게 말하지 왜 돈 빌려달라는 것처럼 해... 나 방금 너 사기꾼으로 몰았잖아...',
      },
      {
        role: 'user',
        text: '*웃으며 다은의 손을 살며시 잡는다.* 괜찮아.',
        rollMeta: { face: 4, label: '한 끗 실패', tier: 'near', mode: 'normal', luckDelta: 1, curseGrant: false },
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '*손이 닿는 순간 움찔하며 손을 확 뺀다* ...! 잠깐... 잠깐만. *고개를 들어 정면으로 본다. 녹색 눈이 흔들리고 있다* 그 반지... 그거 혹시... 내가 생각하는 그거야?',
      },
    ],
    replyByOutcome: {
      success:
        '*숨을 들이켠 채 한동안 말을 잇지 못한다. 이내 귀끝까지 붉어진 얼굴로 창문 쪽을 바라보며 작게 중얼거린다* ...바보야. 그런 걸 택시 안에서 말하면 어떡해...',
      partial:
        '*흔들리던 눈이 잠깐 커졌다가, 이내 시선을 내린다* ...알았어. 바다 도착하면 제대로 말해 줘. *손가락 끝이 아직 조금 떨리고 있다*',
      fail: '*흔들리던 눈빛이 순식간에 굳어진다* ...지금 나 놀리는 거야? *팔짱을 끼고 등을 돌린다* 바다 도착할 때까지 아무 말도 하지 마.',
    },
    initialLog: [
      { num: 1, kind: 'conflict', face: 5, label: '한 끗 실패', tier: 'near' },
      { num: 2, kind: 'conflict', face: 9, label: '성공', tier: 'success' },
      { num: 3, kind: 'opportunity', face: 4, label: '한 끗 실패', tier: 'near' },
    ],
  },
  'alley-crisis': {
    id: 'alley-crisis',
    roomTitle: '능력자 세계관',
    roomSub: '어두운 거리 · 서술자 방',
    speaker: '서술',
    encounterKey: 'crisis',
    defaultAttempt:
      '*상대가 입을 열기도 전에 몸을 돌려 골목으로 뛰어든다. 담장을 넘어 그 사람을 따돌리려 한다.*',
    suggestions: [
      '*상대가 입을 열기도 전에 몸을 돌려 골목으로 뛰어든다. 담장을 넘어 그 사람을 따돌리려 한다.*',
      '*발걸음을 멈추고 상대를 정면으로 마주 본다.* 누구시죠? 여기서 멈추세요.',
    ],
    messages: [
      {
        role: 'npc',
        speaker: '서술',
        text: '그때였다. 등 뒤에서 누군가의 발소리가 들려왔다. 천천히, 마스터를 향해 가까워지고 있었다. 그리고 마침내 한 사람이 앞을 가로막듯 다가왔다.',
      },
    ],
    replyByOutcome: {
      success:
        '손끝이 벽 상단을 움켜쥐자마자 상체를 끌어올려 담장 너머로 몸을 던졌다. 뒤에서 마력의 끈이 허공을 가르는 소리가 스쳤지만, 이미 어두운 골목 모퉁이를 돌아선 뒤였다.',
      partial:
        '간신히 담장을 넘어 골목 안쪽으로 굴러 떨어졌지만, 소매 끝이 마력의 끈에 스치며 찢어졌다. 어둠 속에서 한세린의 낮은 목소리가 뒤쫓아 온다. "꽤 빠르시네요. 금방 다시 만나겠어요."',
      fail: '손끝이 벽 상단을 움켜쥐고 상체를 끌어올리려는 찰나 발목이 무언가에 감겼다. 마력의 끈이 발목을 휘감으며 몸을 아래로 끌어당겼고, 담장 위에 걸친 손가락이 미끄러지며 아스팔트 위로 내동댕이쳐졌다. 한세린: ...도망치시다니, 좀 실망인데요. 제가 누군지 모르시진 않을 텐데. 왜 그렇게 급하셨어요?',
    },
    initialLog: [],
  },
  'casual-normal': {
    id: 'casual-normal',
    roomTitle: '다은',
    roomSub: '평소 대화 · 저녁 시간',
    speaker: '다은',
    encounterKey: null,
    defaultAttempt: '좋아, 양념 반 후라이드 반으로 시킬까?',
    suggestions: [
      '좋아, 양념 반 후라이드 반으로 시킬까?',
      '치킨 좋지! 사이드로 치즈볼도 추가하자.',
    ],
    messages: [
      {
        role: 'npc',
        speaker: '다은',
        text: '*기지개를 켜며* 아 배고파. 오늘 저녁 뭐 먹을래? 나 치킨 땡기는데.',
      },
    ],
    replyByOutcome: {
      success: '*눈을 반짝이며 휴대폰을 든다* 오, 완벽해! 내가 지금 바로 주문할게. 치즈볼도 같이 시켜도 되지?',
      partial: '*눈을 반짝이며 휴대폰을 든다* 좋아, 근데 배달이 50분 걸린대. 조금만 참을 수 있어?',
      fail: '*휴대폰을 보다가 입을 삐죽인다* 앗, 단골집 오늘 휴무네... 다른 데서 시켜 볼까?',
    },
    initialLog: [
      { num: 1, kind: 'conflict', face: 5, label: '한 끗 실패', tier: 'near' },
      { num: 2, kind: 'conflict', face: 9, label: '성공', tier: 'success' },
    ],
  },
};

export function randomFace() {
  const buf = new Uint8Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= 252);
  return (buf[0] % 12) + 1;
}

export function computeRoll({ forcedFace = null, luckArmed = false, cursed = false } = {}) {
  const pick = forcedFace != null ? Math.max(1, Math.min(12, Number(forcedFace))) : null;

  if (luckArmed && cursed) {
    const face = pick ?? randomFace();
    return {
      face,
      dice: [face],
      mode: 'cancelled',
      luckSpent: true,
      curseCleared: true,
    };
  }

  if (luckArmed) {
    let d1;
    let d2;
    if (pick != null) {
      d1 = pick;
      d2 = Math.max(1, pick - 1 - (randomFace() % Math.max(1, pick - 1)));
      if (pick === 1) d2 = 1;
    } else {
      d1 = randomFace();
      d2 = randomFace();
    }
    const face = Math.max(d1, d2);
    return {
      face,
      dice: [d1, d2],
      mode: 'advantage',
      luckSpent: true,
      curseCleared: false,
    };
  }

  if (cursed) {
    let d1;
    let d2;
    if (pick != null) {
      d1 = pick;
      const room = 12 - pick;
      d2 = room > 0 ? pick + 1 + (randomFace() % room) : 12;
    } else {
      d1 = randomFace();
      d2 = randomFace();
    }
    const face = Math.min(d1, d2);
    return {
      face,
      dice: [d1, d2],
      mode: 'disadvantage',
      luckSpent: false,
      curseCleared: true,
    };
  }

  const face = pick ?? randomFace();
  return {
    face,
    dice: [face],
    mode: 'normal',
    luckSpent: false,
    curseCleared: false,
  };
}

export function pickReplyForOutcome(scene, outcome) {
  if (!scene || !scene.replyByOutcome) return '';
  if (!outcome) return scene.replyByOutcome.success;
  if (outcome.tier === 'partial') return scene.replyByOutcome.partial;
  return outcome.isSuccess ? scene.replyByOutcome.success : scene.replyByOutcome.fail;
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatChatText(str) {
  const safe = escapeHtml(str);
  return safe.replace(/\*([^*]+)\*/g, '<em class="narration">$1</em>');
}

/**
 * 답변 원문을 지문(*...*)과 대사 블록 배열로 나눈다.
 * 서술자 방처럼 별표가 없는 긴 글은 "화자: 대사" 또는 문장 덩이로 자연스럽게 나눈다.
 */
export function parseStoryBlocks(rawText, defaultSpeaker = '') {
  const text = String(rawText || '').trim();
  if (!text) return [];

  const blocks = [];
  const hasAsterisk = /\*[^*]+\*/.test(text);

  if (hasAsterisk) {
    const regex = /\*([^*]+)\*/g;
    let lastIdx = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const before = text.slice(lastIdx, match.index).trim();
      if (before) {
        // 별표 앞에 서술 문장이 오는 경우(예: "택시 안의 공기가 완전히 뒤집어졌다.")도 대사/서술 구분
        const looksNarrative = lastIdx === 0 && /(?:졌다|였다|왔다|갔다|했다)\.$/.test(before);
        blocks.push({
          type: looksNarrative ? 'narration' : 'dialogue',
          speaker: looksNarrative ? '' : defaultSpeaker,
          text: before,
        });
      }
      const nar = match[1].trim();
      if (nar) {
        blocks.push({
          type: 'narration',
          speaker: '',
          text: nar,
        });
      }
      lastIdx = regex.lastIndex;
    }
    const after = text.slice(lastIdx).trim();
    if (after) {
      blocks.push({
        type: 'dialogue',
        speaker: defaultSpeaker,
        text: after,
      });
    }
    return blocks;
  }

  // 별표가 없는 서술자 방 처리: "이름: 대사" 또는 따옴표 대사를 분리
  const namedMatch = text.match(/^(.*?)\s+([가-힣A-Za-z0-9]{2,8}):\s*(.+)$/);
  if (namedMatch) {
    const narPart = namedMatch[1].trim();
    const namedSpeaker = namedMatch[2].trim();
    const dialPart = namedMatch[3].trim();
    if (narPart) {
      const sents = narPart.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sents.length >= 2) {
        blocks.push({ type: 'narration', speaker: '', text: sents[0] });
        blocks.push({ type: 'narration', speaker: '', text: sents.slice(1).join(' ') });
      } else {
        blocks.push({ type: 'narration', speaker: '', text: narPart });
      }
    }
    if (dialPart) {
      blocks.push({ type: 'dialogue', speaker: namedSpeaker, text: dialPart });
    }
    return blocks;
  }

  const quoteMatch = text.match(/^(.*?)\s+"([^"]+)"$/);
  if (quoteMatch) {
    if (quoteMatch[1].trim()) {
      blocks.push({ type: 'narration', speaker: '', text: quoteMatch[1].trim() });
    }
    blocks.push({ type: 'dialogue', speaker: defaultSpeaker === '서술' ? '목소리' : defaultSpeaker, text: quoteMatch[2].trim() });
    return blocks;
  }

  const sents = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sents.length >= 2) {
    const mid = Math.ceil(sents.length / 2);
    blocks.push({ type: 'narration', speaker: '', text: sents.slice(0, mid).join(' ') });
    blocks.push({ type: 'narration', speaker: '', text: sents.slice(mid).join(' ') });
    return blocks;
  }

  return [{ type: defaultSpeaker === '서술' ? 'narration' : 'dialogue', speaker: defaultSpeaker, text }];
}

// ── Web Audio 순수 합성음 (음원 파일 없음, 기본 꺼짐) ──
export function createSynthSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let master = null;
  let enabled = false;

  function ensureCtx() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.42;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, gainPeak, type = 'sine', endFreq = null) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const t = c.currentTime + startOffset;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq != null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gainPeak, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function noiseClick(startOffset, duration, centerFreq, q, gainPeak) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const len = Math.max(1, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = centerFreq;
    filter.Q.value = q;
    const env = c.createGain();
    const t = c.currentTime + startOffset;
    env.gain.setValueAtTime(gainPeak, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(master);
    src.start(t);
  }

  return {
    unlock() {
      if (enabled) ensureCtx();
    },
    isEnabled() {
      return enabled;
    },
    setEnabled(on) {
      enabled = Boolean(on);
      if (enabled) ensureCtx();
    },
    chatter(combo = 1) {
      const pitch = 1 + Math.min(Math.max(combo - 1, 0), 8) * 0.05;
      noiseClick(0, 0.045, 1750 * pitch, 2.2, 0.35);
      noiseClick(0.036, 0.04, 2150 * pitch, 2.6, 0.24);
    },
    hit(strength = 0.7) {
      const g = 0.16 + strength * 0.32;
      noiseClick(0, 0.05, 1100, 1.8, g);
      tone(210, 0, 0.055, g * 0.45, 'triangle', 110);
    },
    settle(face) {
      if (face === 12) {
        tone(587.3, 0, 0.34, 0.16, 'sine');
        tone(880, 0.07, 0.38, 0.14, 'sine');
        tone(1174.6, 0.14, 0.5, 0.12, 'triangle');
      } else if (face === 1) {
        tone(110, 0, 0.38, 0.32, 'triangle', 58);
        tone(82.4, 0.04, 0.46, 0.22, 'sawtooth', 48);
      } else {
        tone(440, 0, 0.12, 0.08, 'sine', 520);
      }
    },
    encounter(style, kind) {
      const base = kind === 'crisis' ? 220 : kind === 'conflict' ? 262 : 294;
      if (style === 'tactical') {
        tone(base * 2, 0, 0.07, 0.14, 'square');
        tone(base * 2.5, 0.085, 0.11, 0.12, 'square');
        noiseClick(0.02, 0.09, 2600, 1.2, 0.14);
      } else if (style === 'cutin') {
        tone(base * 1.5, 0, 0.1, 0.14, 'triangle', base * 2.25);
        tone(base * 2.5, 0.08, 0.18, 0.15, 'sine');
        tone(base * 3, 0.15, 0.22, 0.1, 'sine');
      } else if (style === 'novel') {
        tone(base, 0, 0.42, 0.1, 'sine');
        tone(base * 1.5, 0.06, 0.48, 0.08, 'sine');
      }
    },
    blockTick() {
      tone(660, 0, 0.04, 0.06, 'sine', 780);
    },
    settleReward(kind) {
      if (kind === 'luck') {
        tone(659.2, 0, 0.18, 0.12, 'sine');
        tone(987.7, 0.08, 0.28, 0.11, 'sine');
      } else if (kind === 'curse') {
        tone(130, 0, 0.32, 0.2, 'triangle', 74);
      }
    },
  };
}

// ── SVG 아이콘 & 기호 (글자 대신 모양으로 전달) ──
export function svgDiceIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
    <polygon points="12,2.5 21,9 17.5,20 6.5,20 3,9" />
    <polygon points="12,6.8 16.8,10.3 15,16 9,16 7.2,10.3" stroke-opacity="0.55" />
  </svg>`;
}

export function svgKindEmblem(key, size = 16) {
  if (key === 'crisis') {
    // 날카로운 마름모 경고 문양
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
      <polygon points="12,2.2 21.8,12 12,21.8 2.2,12" />
      <line x1="12" y1="7.5" x2="12" y2="13.2" stroke-linecap="round" />
      <circle cx="12" cy="16.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>`;
  }
  if (key === 'conflict') {
    // 맞부딪히는 두 쐐기 문양
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="4,7 10,12 4,17" />
      <polyline points="20,7 14,12 20,17" />
      <line x1="12" y1="4.5" x2="12" y2="19.5" stroke-opacity="0.55" />
    </svg>`;
  }
  // opportunity: 사각 별빛 문양
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2.5 L14.7 9.3 L21.5 12 L14.7 14.7 L12 21.5 L9.3 14.7 L2.5 12 L9.3 9.3 Z" fill="currentColor" fill-opacity="0.2" />
  </svg>`;
}

export function svgBadgeSymbols(rollMeta) {
  if (!rollMeta) return '';
  const parts = [];
  if (rollMeta.mode === 'advantage') {
    // 운 사용: 채워진 작은 구슬
    parts.push(
      `<svg class="bsym bsym-luck-used" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="currentColor" /></svg>`
    );
  } else if (rollMeta.mode === 'disadvantage') {
    // 액운 적용: 붉은 초승달 고리
    parts.push(
      `<svg class="bsym bsym-curse" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="16 5" /></svg>`
    );
  } else if (rollMeta.mode === 'cancelled') {
    // 운·액운 상쇄: 사선 원
    parts.push(
      `<svg class="bsym bsym-cancel" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.4" /><line x1="3" y1="9" x2="9" y2="3" stroke="currentColor" stroke-width="1.4" /></svg>`
    );
  }
  if (rollMeta.luckDelta > 0) {
    // 운 +1 획득: 작은 + 별빛
    parts.push(
      `<svg class="bsym bsym-luck-gain" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M6 1.5 L7.2 4.8 L10.5 6 L7.2 7.2 L6 10.5 L4.8 7.2 L1.5 6 L4.8 4.8 Z" fill="currentColor" /></svg>`
    );
  }
  if (rollMeta.curseGrant) {
    // 액운 획득: 붉은 고리
    parts.push(
      `<svg class="bsym bsym-curse-gain" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8" /><circle cx="6" cy="6" r="1.5" fill="currentColor" /></svg>`
    );
  }
  return parts.join('');
}

export function svgPentagonDot(tier) {
  // 오각형 점: 색과 채움으로 6등급 구분 (글자 0자)
  const pts = '10,2 18,7.8 15,17.2 5,17.2 2,7.8';
  if (tier === 'crit') {
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="${pts}" fill="#f0c975" stroke="#fff0c2" stroke-width="1.3" />
      <circle cx="10" cy="10.4" r="2.2" fill="#151516" />
    </svg>`;
  }
  if (tier === 'success') {
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="${pts}" fill="#987dff" stroke="#c8b8ff" stroke-width="1.2" />
    </svg>`;
  }
  if (tier === 'partial') {
    // 반만 채운 호박색 오각형 (겨우 성공: 남은 불씨)
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="10,10.5 16.4,10.5 15,17.2 5,17.2 3.6,10.5" fill="#e2a445" fill-opacity="0.85" />
      <polygon points="${pts}" fill="none" stroke="#e2a445" stroke-width="1.5" />
    </svg>`;
  }
  if (tier === 'near') {
    // 테두리 + 가운데 운 점 (한 끗 실패)
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="${pts}" fill="none" stroke="#c5b4ff" stroke-width="1.5" />
      <circle cx="10" cy="10.4" r="2.1" fill="#c5b4ff" />
    </svg>`;
  }
  if (tier === 'fumble') {
    // 붉은 테두리 + 사선 (대실패)
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="${pts}" fill="rgba(224,82,104,0.18)" stroke="#e05268" stroke-width="1.6" />
      <line x1="6.6" y1="13.6" x2="13.4" y2="6.8" stroke="#ff8295" stroke-width="1.5" stroke-linecap="round" />
    </svg>`;
  }
  // fail: 빈 회색 오각형
  return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
    <polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.4" />
  </svg>`;
}

export function svgSkipIcon() {
  return `<svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="4.5,4.5 9,9 4.5,13.5" />
    <polyline points="9.5,4.5 14,9 9.5,13.5" />
  </svg>`;
}

export function svgCloseIcon() {
  return `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
    <line x1="4" y1="4" x2="12" y2="12" />
    <line x1="12" y1="4" x2="4" y2="12" />
  </svg>`;
}

// ── 2D SVG 주사위 폴백 ──
function createFallback2DStage(container, { callbacks = {} } = {}) {
  container.innerHTML = `
    <div class="d2-stage" data-state="idle">
      <div class="d2-ring"></div>
      <div class="d2-die">
        <svg viewBox="0 0 120 120" style="width:74%;height:74%;max-width:94px;max-height:94px" aria-hidden="true">
          <polygon class="d2-outer" points="60,6 111,43 92,104 28,104 9,43" />
          <polygon class="d2-inner" points="60,20 96,46 82,90 38,90 24,46" />
        </svg>
        <span class="d2-num">9</span>
      </div>
    </div>
  `;
  const root = container.querySelector('.d2-stage');
  const numEl = container.querySelector('.d2-num');
  let spinInterval = null;
  let settleTimer = null;
  let currentFace = 9;
  let settlingFace = null;
  let settleResolve = null;

  function stopTimers() {
    clearInterval(spinInterval);
    clearTimeout(settleTimer);
    spinInterval = null;
    settleTimer = null;
  }

  return {
    is3D: false,
    kick() {
      if (settlingFace !== null) return false;
      clearTimeout(settleTimer);
      root.dataset.state = 'spinning';
      if (!spinInterval) {
        spinInterval = setInterval(() => {
          numEl.textContent = String(1 + Math.floor(Math.random() * 12));
        }, 70);
      }
      return true;
    },
    settle(face) {
      const target = Math.max(1, Math.min(12, Math.round(Number(face) || 1)));
      settlingFace = target;
      root.dataset.state = 'settling';
      return new Promise((resolve) => {
        settleResolve = resolve;
        settleTimer = setTimeout(() => {
          stopTimers();
          currentFace = target;
          settlingFace = null;
          const done = settleResolve;
          settleResolve = null;
          numEl.textContent = String(target);
          root.dataset.state = 'idle';
          root.dataset.face = String(target);
          callbacks.onBounce?.(0, target);
          callbacks.onSettle?.(target);
          done?.({ face: target, cancelled: false, skipped: false });
        }, 620);
      });
    },
    showFace(face) {
      stopTimers();
      settlingFace = null;
      if (settleResolve) {
        const cancel = settleResolve;
        settleResolve = null;
        cancel({ face: currentFace, cancelled: true, skipped: false });
      }
      currentFace = Math.max(1, Math.min(12, Math.round(Number(face) || 1)));
      numEl.textContent = String(currentFace);
      root.dataset.state = 'idle';
      root.dataset.face = String(currentFace);
    },
    skipToResult() {
      if (settlingFace === null) return false;
      const target = settlingFace;
      stopTimers();
      settlingFace = null;
      const done = settleResolve;
      settleResolve = null;
      currentFace = target;
      numEl.textContent = String(target);
      root.dataset.state = 'idle';
      callbacks.onSettle?.(target);
      done?.({ face: target, cancelled: false, skipped: true });
      return true;
    },
    resize() {},
    dispose() {
      stopTimers();
      container.innerHTML = '';
    },
  };
}

// ── 3D 주사위 로더: ../dice-click/stage-click.js 연결, 실패 시 2D 폴백 ──
export async function mountDiceStage(container, { theme = 'obsidian', initialFace = 9, callbacks = {} } = {}) {
  try {
    const mod = await import('../dice-click/stage-click.js');
    const stage3D = mod.createDiceStage(container, { theme, callbacks });
    stage3D.roll(initialFace, { instant: true });
    return {
      is3D: true,
      kick: () => stage3D.kick(),
      settle: (face, opts = {}) =>
        stage3D.settle(face, {
          duration: face === 1 || face === 12 ? 920 : 820,
          tossHeight: 0.55,
          tossScale: 0.15,
          ...opts,
        }),
      showFace: (face) => {
        stage3D.settle(face, { instant: true });
      },
      skipToResult: () => stage3D.skipToResult(),
      resize: () => stage3D.resize(),
      dispose: () => stage3D.dispose(),
    };
  } catch (err) {
    console.warn('3D 주사위 로드 실패, 2D 폴백으로 전환합니다:', err);
    const fb = createFallback2DStage(container, { callbacks });
    fb.showFace(initialFace);
    return fb;
  }
}
