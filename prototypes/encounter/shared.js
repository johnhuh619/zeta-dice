// 운명의 주사위 · 인카운터 시안 공통 모듈 (규칙, 대화 재료, 소리, 3D 주사위 + 2D 폴백)

export const MAX_LUCK = 3;
export const MIN_ATTEMPT_LEN = 4;

export const ENCOUNTERS = {
  crisis: {
    key: 'crisis',
    name: '위기',
    color: '#E05268',
    bgTint: 'rgba(224, 82, 104, 0.12)',
    borderTint: 'rgba(224, 82, 104, 0.42)',
    title: '위기가 찾아왔어요',
    prompt: '지금 움직여야 해요. 주사위로 넘겨 볼까요?',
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
    color: '#E2A445',
    bgTint: 'rgba(226, 164, 69, 0.12)',
    borderTint: 'rgba(226, 164, 69, 0.42)',
    title: '팽팽한 순간이에요',
    prompt: '쉽게 넘어가지 않을 것 같아요. 주사위에 맡겨 볼까요?',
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
    color: '#7C5CFF',
    bgTint: 'rgba(124, 92, 255, 0.14)',
    borderTint: 'rgba(124, 92, 255, 0.46)',
    title: '결정적인 순간이에요',
    prompt: '흐름을 바꿀 기회예요. 주사위를 굴려 볼까요?',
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
      pendingHint: '완벽하게 통했어요 · 보내면 운 +1',
      settledCopy: '깔끔하게 넘겼어요. 운이 1 쌓였어요',
      badgeSuffix: ' · 운 +1',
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
      pendingHint: '뜻대로 풀렸어요',
      settledCopy: '뜻대로 풀렸어요',
      badgeSuffix: '',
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
      pendingHint: '통했지만, 남은 문제가 하나 있어요',
      settledCopy: '넘겼지만 불씨가 남아 있어요',
      badgeSuffix: '',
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
      pendingHint: '주사위가 조금 모자랐어요 · 보내면 운 +1',
      settledCopy: '실패했지만 운이 1 쌓였어요',
      badgeSuffix: ' · 운 +1',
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
      pendingHint: '뜻대로 되지 않았어요',
      settledCopy: '뜻대로 풀리지 않았어요',
      badgeSuffix: '',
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
    pendingHint: '최악의 눈이에요 · 보내면 액운',
    settledCopy: '액운이 붙었어요. 다음엔 둘 중 낮은 눈을 써요',
    badgeSuffix: ' · 액운',
    luckDelta: 0,
    curseGrant: true,
    directive: '[결과: 실패]',
  };
}

export const TIER_SAMPLE_FACES = [
  { face: 12, label: '12 대성공' },
  { face: 9, label: '9 성공' },
  { face: 7, label: '7 겨우 성공' },
  { face: 5, label: '5 한 끗 실패' },
  { face: 3, label: '3 실패' },
  { face: 1, label: '1 대실패' },
];

export const SCENES = {
  'taxi-conflict': {
    id: 'taxi-conflict',
    roomTitle: '다은',
    roomSub: '택시 안 · 늦은 밤',
    speaker: '다은',
    encounterKey: 'conflict',
    jevVotes: { q1: true, q2: false, q3: true, q4: false },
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
    jevVotes: { q1: true, q2: false, q3: false, q4: true },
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
        badge: '한 끗 실패 5 · 운 사용',
        tier: 'near',
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '*내밀어진 핸드폰을 쳐다보지도 않는다* ... 재원아. 나 바보 아니거든. *핸드폰을 꺼내 뭔가를 검색하더니 화면을 들이민다* 바다에서 할 말이 뭔지 지금 말해. 안 그러면 진짜 택시 세우고 나 내린다.',
      },
      {
        role: 'user',
        text: '*한숨을 쉬고 솔직하게 털어놓는다.* 사실 네 생일 선물로 반지를 맞추느라 돈이 묶였어.',
        badge: '성공 9',
        tier: 'success',
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '택시 안의 공기가 완전히 뒤집어졌다. *멍하니 바라보며* ...반지? 내... 생일 선물? *두 손으로 얼굴을 감싸며* 야... 그러면 그렇게 말하지 왜 돈 빌려달라는 것처럼 해... 나 방금 너 사기꾼으로 몰았잖아...',
      },
      {
        role: 'user',
        text: '*웃으며 다은의 손을 살며시 잡는다.* 괜찮아.',
        badge: '한 끗 실패 4 · 운 +1',
        tier: 'near',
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
      { num: 1, kind: 'conflict', summary: '급여 명세서를 내민다', face: 5, label: '한 끗 실패', tier: 'near' },
      { num: 2, kind: 'conflict', summary: '생일 선물 반지를 털어놓는다', face: 9, label: '성공', tier: 'success' },
      { num: 3, kind: 'opportunity', summary: '다은의 손을 살며시 잡는다', face: 4, label: '한 끗 실패', tier: 'near' },
    ],
  },
  'alley-crisis': {
    id: 'alley-crisis',
    roomTitle: '능력자 세계관',
    roomSub: '어두운 거리 · 서술자 방',
    speaker: '서술',
    encounterKey: 'crisis',
    jevVotes: { q1: true, q2: true, q3: false, q4: false },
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
    jevVotes: { q1: false, q2: false, q3: false, q4: false },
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
      { num: 1, kind: 'conflict', summary: '급여 명세서를 내민다', face: 5, label: '한 끗 실패', tier: 'near' },
      { num: 2, kind: 'conflict', summary: '생일 선물 반지를 털어놓는다', face: 9, label: '성공', tier: 'success' },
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
      modifierNote: '운과 액운이 서로 지워져 하나만 굴렸어요',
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
      modifierNote: `운 사용 · ${d1}과 ${d2} 중 높은 눈 ${face}`,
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
      modifierNote: `액운 적용 · ${d1}과 ${d2} 중 낮은 눈 ${face}`,
      luckSpent: false,
      curseCleared: true,
    };
  }

  const face = pick ?? randomFace();
  return {
    face,
    dice: [face],
    mode: 'normal',
    modifierNote: '',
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

export function extractAttemptSummary(text) {
  const cleaned = String(text || '')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '행동을 시도했다';
  return cleaned.length > 20 ? cleaned.slice(0, 20) + '…' : cleaned;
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

// ── 소리: ../dice-click/sounds/ 녹음을 그대로 읽어 쓴다 (없으면 무음/합성음 폴백) ──
const SOUND_FILES = ['dice-shake-1', 'dice-shake-2', 'dice-shake-3', 'die-throw-1', 'die-throw-3', 'die-throw-4'];
const SHAKE_SLICES = [
  [2, 0.385, 0.26],
  [2, 0.68, 0.29],
  [2, 0.98, 0.3],
  [1, 0.66, 0.26],
  [1, 0.81, 0.26],
  [0, 1.03, 0.3],
  [0, 0.64, 0.3],
];
const HIT_SLICES = [
  [3, 0.15, 0.16],
  [4, 0.06, 0.16],
  [5, 0.11, 0.16],
];

export function createEncounterSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = AC ? new AC() : null;
  const buffers = [];
  let enabled = true;
  let lastShake = -1;
  let voices = 0;
  let master = null;

  if (ctx) {
    master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(ctx.destination);

    SOUND_FILES.forEach((name, i) => {
      fetch('../dice-click/sounds/' + name + '.ogg')
        .then((r) => {
          if (!r.ok) throw new Error('missing');
          return r.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .then((buf) => {
          buffers[i] = buf;
        })
        .catch(() => {});
    });
  }

  function playSlice([file, start, dur], { gain = 1, rate = 1 } = {}) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const buf = buffers[file];
    if (!buf) return;
    const t = ctx.currentTime;
    const len = dur / rate;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const env = ctx.createGain();
    const level = gain / Math.sqrt(1 + voices);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + 0.004);
    env.gain.setValueAtTime(level, t + Math.max(0.01, len - 0.05));
    env.gain.linearRampToValueAtTime(0, t + len);
    src.connect(env);
    env.connect(master);
    voices += 1;
    src.onended = () => {
      voices = Math.max(0, voices - 1);
    };
    src.start(t, start, dur);
  }

  function chime(freq, start, duration, gain, type = 'sine') {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    unlock() {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    },
    setEnabled(on) {
      enabled = Boolean(on);
    },
    chatter(combo = 1) {
      let pick = Math.floor(Math.random() * SHAKE_SLICES.length);
      if (pick === lastShake) pick = (pick + 1) % SHAKE_SLICES.length;
      lastShake = pick;
      const rate = 1 + Math.min(Math.max(combo - 1, 0), 10) * 0.018;
      playSlice(SHAKE_SLICES[pick], { gain: 0.9, rate });
    },
    hit(strength = 0.7) {
      const pick = HIT_SLICES[Math.floor(Math.random() * HIT_SLICES.length)];
      playSlice(pick, { gain: 0.2 + strength * 0.75, rate: 0.95 + Math.random() * 0.14 });
    },
    settle(face) {
      if (face === 12) {
        chime(784, 0, 0.6, 0.12);
        chime(1175, 0.09, 0.65, 0.1);
        chime(1568, 0.18, 0.8, 0.09);
      } else if (face === 1) {
        chime(92, 0, 0.55, 0.34);
        chime(69, 0.05, 0.7, 0.26, 'triangle');
      }
    },
  };
}

// ── 2D SVG 주사위 폴백 (Three.js/WebGL 로드 실패 시에도 끊김 없이 동작) ──
function createFallback2DStage(container, { callbacks = {} } = {}) {
  container.innerHTML = `
    <div class="d2-stage" data-state="idle">
      <div class="d2-ring"></div>
      <div class="d2-die">
        <svg viewBox="0 0 120 120" style="width:76%;height:76%;max-width:96px;max-height:96px" aria-hidden="true">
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

export function svgDiceIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
    <polygon points="12,2.5 21,9 17.5,20 6.5,20 3,9" />
    <polygon points="12,6.8 16.8,10.3 15,16 9,16 7.2,10.3" stroke-opacity="0.55" />
  </svg>`;
}
