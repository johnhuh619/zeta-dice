// 운명의 주사위 · 시안 D 공통 모듈 (11개 장르 + 기본 연출 데이터, 가짜 채팅 장면, 장르별 SVG 문양, Web Audio 합성음)

export const ENCOUNTERS = {
  crisis: {
    key: 'crisis',
    name: '위기',
    enTag: 'CRISIS',
    color: '#E05268',
    bgTint: 'rgba(224, 82, 104, 0.14)',
    borderTint: 'rgba(224, 82, 104, 0.5)',
    glow: 'rgba(224, 82, 104, 0.36)',
    placeholder: '어떻게 벗어날지 적어 보세요',
  },
  conflict: {
    key: 'conflict',
    name: '대립',
    enTag: 'CLASH',
    color: '#E2A445',
    bgTint: 'rgba(226, 164, 69, 0.14)',
    borderTint: 'rgba(226, 164, 69, 0.5)',
    glow: 'rgba(226, 164, 69, 0.34)',
    placeholder: '어떻게 맞서거나 설득할지 적어 보세요',
  },
  opportunity: {
    key: 'opportunity',
    name: '기회',
    enTag: 'CHANCE',
    color: '#7C5CFF',
    bgTint: 'rgba(124, 92, 255, 0.16)',
    borderTint: 'rgba(124, 92, 255, 0.52)',
    glow: 'rgba(124, 92, 255, 0.38)',
    placeholder: '지금 어떤 말이나 행동을 할지 적어 보세요',
  },
};

export const GENRE_ORDER = [
  'vn',
  'romance',
  'modern-fantasy',
  'rofan',
  'wuxia',
  'mystery',
  'school',
  'polygon',
  'coldwar',
  'obsession',
  'bl',
];

export const ALL_GENRE_KEYS = [...GENRE_ORDER, 'default'];

export const GENRES = {
  vn: {
    key: 'vn',
    name: '비주얼 노벨',
    shortName: '비주얼 노벨',
    defaultKind: 'opportunity',
    durationMs: 1250,
    obscureMs: 550,
    roomTitle: '서윤',
    roomSub: '비 오는 정류장 · 비주얼 노벨',
    avatar: '서',
    speaker: '서윤',
    messages: [
      {
        role: 'user',
        text: '우산 하나로 같이 쓰면 어깨 다 젖을 텐데 괜찮겠어?',
      },
      {
        role: 'npc',
        speaker: '서윤',
        text: '*우산을 살짝 기울여 네 쪽으로 씌워 준다. 빗방울이 비닐 끝에서 뚝뚝 떨어진다.* 마지막 버스도 끊겼는데… 잠깐 우리 집에 들렀다 갈래?',
      },
    ],
    suggestions: [
      '*잠시 망설이다 고개를 끄덕인다.* 응, 비 그칠 때까지만 신세 질게.',
      '*웃으며 우산 손잡이를 대신 잡는다.* 그럴까. 대신 따뜻한 차 한 잔 부탁해.',
    ],
    journey: [
      { face: 9, label: '성공', tier: 'success' },
      { face: 7, label: '겨우 성공', tier: 'partial' },
    ],
  },

  romance: {
    key: 'romance',
    name: '일상/로맨스',
    shortName: '일상/로맨스',
    defaultKind: 'opportunity',
    durationMs: 1300,
    obscureMs: 546,
    roomTitle: '다은',
    roomSub: '택시 안 · 늦은 밤',
    avatar: '다',
    speaker: '다은',
    messages: [
      {
        role: 'user',
        text: '*웃으며 다은의 손을 살며시 잡는다.* 괜찮아, 오해 풀렸으면 됐지.',
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '*손이 닿는 순간 움찔하며 고개를 든다. 녹색 눈이 흔들리고 있다.* 잠깐만… 아까 말한 그 반지, 혹시 내가 생각하는 그거야?',
      },
    ],
    suggestions: [
      '*눈을 똑바로 바라보며 웃는다.* 맞아. 네가 생각하는 그거야.',
      '*살짝 머쓱하게 웃는다.* 바다 도착하면 제대로 말해 줄게.',
    ],
    journey: [
      { face: 5, label: '한 끗 실패', tier: 'near' },
      { face: 9, label: '성공', tier: 'success' },
      { face: 4, label: '한 끗 실패', tier: 'near' },
    ],
  },

  'modern-fantasy': {
    key: 'modern-fantasy',
    name: '현대 판타지',
    shortName: '현대 판타지',
    defaultKind: 'crisis',
    durationMs: 1150,
    obscureMs: 529,
    roomTitle: '게이트 4구역',
    roomSub: '헌터 협회 긴급 구역 · 서술',
    avatar: '헌',
    speaker: '서술',
    messages: [
      {
        role: 'user',
        text: '*단말기 마력 측정기를 켜고 지하 승강장 안쪽으로 발을 들인다.*',
      },
      {
        role: 'npc',
        speaker: '서술',
        text: '지하철 승강장의 형광등이 일제히 꺼졌다. 균열 너머에서 측정 불가 마력 파동이 밀려들며, 붉은 안개가 발목을 휘감는다.',
      },
    ],
    suggestions: [
      '*즉시 방어 스킬을 전개하며 뒤로 물러선다.*',
      '*단말기의 비상 신호를 누르고 안개 너머를 정면으로 응시한다.*',
    ],
    journey: [
      { face: 12, label: '대성공', tier: 'crit' },
      { face: 6, label: '겨우 성공', tier: 'partial' },
    ],
  },

  rofan: {
    key: 'rofan',
    name: '로맨스 판타지',
    shortName: '로맨스 판타지',
    defaultKind: 'conflict',
    durationMs: 1300,
    obscureMs: 572,
    roomTitle: '황태자 카시안',
    roomSub: '겨울 궁전 연회장',
    avatar: '카',
    speaker: '카시안',
    messages: [
      {
        role: 'user',
        text: '*부채를 접고 한 걸음 물러선다.* 전하, 약혼 서약서는 오늘부로 거두어 주십시오.',
      },
      {
        role: 'npc',
        speaker: '카시안',
        text: '*샴페인 잔을 내려놓으며 서늘하게 웃는다. 주변 귀족들의 시선이 일제히 쏠린다.* 파혼을 원한다고요, 영애? 지금 이 자리에서 다시 말해 보시죠.',
      },
    ],
    suggestions: [
      '*시선을 피하지 않고 고개를 든다.* 몇 번을 물으셔도 같은 답입니다, 전하.',
      '*미소를 지으며 한 발 다가선다.* 거래 조건을 바꿀 의향이 있다면 다시 생각해 보죠.',
    ],
    journey: [
      { face: 9, label: '성공', tier: 'success' },
      { face: 5, label: '한 끗 실패', tier: 'near' },
    ],
  },

  wuxia: {
    key: 'wuxia',
    name: '무협/시대극',
    shortName: '무협/시대극',
    defaultKind: 'conflict',
    durationMs: 1150,
    obscureMs: 540,
    roomTitle: '화산 사형 백현',
    roomSub: '청죽림 · 해 질 녘',
    avatar: '백',
    speaker: '백현',
    messages: [
      {
        role: 'user',
        text: '*품속의 서찰을 감싸 쥐고 걸음을 멈춘다.* 사형, 이 일은 문파가 나설 일이 아닙니다.',
      },
      {
        role: 'npc',
        speaker: '백현',
        text: '*검자루 위에 얹힌 손등에 힘줄이 선다. 대나무 잎 하나가 둘 사이로 떨어진다.* 그 비급을 품고 나갈 생각이라면, 먼저 내 검을 넘어라.',
      },
    ],
    suggestions: [
      '*허리춤의 검을 반 치 뽑아 올린다.* 막으신다면, 어쩔 수 없습니다.',
      '*두 손을 내려 보이며 차분히 말한다.* 검을 맞대기 전에, 서찰의 첫 줄만 읽어 보십시오.',
    ],
    journey: [
      { face: 10, label: '성공', tier: 'success' },
      { face: 3, label: '실패', tier: 'fail' },
    ],
  },

  mystery: {
    key: 'mystery',
    name: '미스테리/RPG',
    shortName: '미스테리/RPG',
    defaultKind: 'crisis',
    durationMs: 1200,
    obscureMs: 552,
    roomTitle: '폐병동 302호',
    roomSub: '심야 탐사 · 마스터',
    avatar: '탐',
    speaker: '서술',
    messages: [
      {
        role: 'user',
        text: '*손전등을 낮춰 바닥을 비추며 302호 병실 안으로 들어선다.*',
      },
      {
        role: 'npc',
        speaker: '서술',
        text: '먼지 쌓인 바닥에 방금 찍힌 듯 젖은 발자국이 침대 아래로 이어져 있다. 그 순간, 등 뒤에서 철문이 천천히 닫히는 소리가 들린다.',
      },
    ],
    suggestions: [
      '*몸을 돌려 닫히기 직전의 철문 틈으로 발을 끼워 넣는다.*',
      '*숨을 죽이고 손전등을 끈 채 벽면 그림자 속으로 몸을 붙인다.*',
    ],
    journey: [
      { face: 8, label: '겨우 성공', tier: 'partial' },
      { face: 1, label: '대실패', tier: 'fumble' },
    ],
  },

  school: {
    key: 'school',
    name: '학원물',
    shortName: '학원물',
    defaultKind: 'opportunity',
    durationMs: 1000,
    obscureMs: 520,
    roomTitle: '소라',
    roomSub: '방과 후 옥상 · 종소리',
    avatar: '소',
    speaker: '소라',
    messages: [
      {
        role: 'user',
        text: '*자판기에서 뽑은 복숭아 주스를 건넨다.* 부활 끝나고 여기 있을 줄 알았어.',
      },
      {
        role: 'npc',
        speaker: '소라',
        text: '*난간에 기대 노을을 보다가 네 쪽으로 고개를 돌린다.* 있잖아, 졸업하기 전에 꼭 해 보고 싶은 게 하나 있는데… 지금 들어 줄래?',
      },
    ],
    suggestions: [
      '*난간 옆에 나란히 기대 선다.* 뭔데? 내가 도울 수 있는 거면 뭐든 말해.',
      '*장난스레 웃으며 눈을 맞춘다.* 벌써 졸업 얘기야? 좋아, 다 들어 줄게.',
    ],
    journey: [
      { face: 11, label: '성공', tier: 'success' },
      { face: 9, label: '성공', tier: 'success' },
    ],
  },

  polygon: {
    key: 'polygon',
    name: '다각관계',
    shortName: '다각관계',
    defaultKind: 'conflict',
    durationMs: 1200,
    obscureMs: 552,
    roomTitle: '유진 · 태오',
    roomSub: '공연장 뒤 복도',
    avatar: '삼',
    speaker: '유진 · 태오',
    messages: [
      {
        role: 'user',
        text: '잠깐, 둘 다 진정하고 내 말부터 들어 봐.',
      },
      {
        role: 'npc',
        speaker: '유진 · 태오',
        text: '*유진이 네 손목을 붙잡는 순간, 뒤에서 다가온 태오가 둘 사이로 끼어든다.* 먼저 약속한 건 나야. 지금 누구랑 갈지, 여기서 정해.',
      },
    ],
    suggestions: [
      '*잡힌 손목을 부드럽게 빼내며 두 사람을 번갈아 본다.* 오늘은 둘 다 같이 가자.',
      '*유진 쪽으로 반 발짝 물러서며 태오를 바라본다.* 태오야, 잠깐만 기다려 줄래?',
    ],
    journey: [
      { face: 6, label: '겨우 성공', tier: 'partial' },
      { face: 5, label: '한 끗 실패', tier: 'near' },
    ],
  },

  coldwar: {
    key: 'coldwar',
    name: '철벽/혐관',
    shortName: '철벽/혐관',
    defaultKind: 'conflict',
    durationMs: 1100,
    obscureMs: 528,
    roomTitle: '강혁',
    roomSub: '빗속 골목 · 대치',
    avatar: '강',
    speaker: '강혁',
    messages: [
      {
        role: 'user',
        text: '어깨 다쳤으면서 왜 말 안 했어. 아까 내 대신 맞은 거잖아.',
      },
      {
        role: 'npc',
        speaker: '강혁',
        text: '*무표정하게 시선을 피한다. 한 걸음 다가가자 정확히 한 걸음 물러선다.* 착각하지 마. 구해 준 건 빚지기 싫어서지, 네가 걱정돼서가 아니야.',
      },
    ],
    suggestions: [
      '*그대로 한 걸음 더 다가가 소매를 붙잡는다.* 거짓말해도 눈은 못 숨겨.',
      '*손수건을 쥐여 주며 차갑게 웃는다.* 그럼 이 빚도 지금 갚을게. 가만히 있어.',
    ],
    journey: [
      { face: 4, label: '한 끗 실패', tier: 'near' },
      { face: 7, label: '겨우 성공', tier: 'partial' },
    ],
  },

  obsession: {
    key: 'obsession',
    name: '집착/피폐',
    shortName: '집착/피폐',
    defaultKind: 'crisis',
    durationMs: 1350,
    obscureMs: 567,
    roomTitle: '이안',
    roomSub: '잠긴 서재 · 자정',
    avatar: '이',
    speaker: '이안',
    messages: [
      {
        role: 'user',
        text: '*조용히 서재 문고리에 손을 올린다.* 이안, 이제 나 좀 보내 줘.',
      },
      {
        role: 'npc',
        speaker: '이안',
        text: '*문고리를 쥔 네 손등 위로 차가운 손가락이 천천히 겹쳐진다.* 어딜 가려고. 나 말고 다른 사람 보는 건, 안 된다고 했잖아.',
      },
    ],
    suggestions: [
      '*숨을 고르며 천천히 몸을 돌려 시선을 맞춘다.* 도망치는 게 아니야. 숨 쉴 틈이 필요해.',
      '*손을 빼내려 힘을 주며 문고리를 끝까지 돌린다.*',
    ],
    journey: [
      { face: 3, label: '실패', tier: 'fail' },
      { face: 5, label: '한 끗 실패', tier: 'near' },
    ],
  },

  bl: {
    key: 'bl',
    name: 'BL',
    shortName: 'BL',
    defaultKind: 'opportunity',
    durationMs: 1250,
    obscureMs: 550,
    roomTitle: '지호',
    roomSub: '새벽 작업실 · 창가',
    avatar: '지',
    speaker: '지호',
    messages: [
      {
        role: 'user',
        text: '*외투를 챙겨 들며 문 앞에서 멈춰 선다.* 첫차 오기 전에 갈게. 너도 좀 자.',
      },
      {
        role: 'npc',
        speaker: '지호',
        text: '*창가에 기대 서 있던 그가 시선을 돌린다. 새벽빛이 두 사람 사이에 길게 내려앉는다.* 오늘 밤은 가지 마. 내가 이렇게 말하면, 남을 거냐.',
      },
    ],
    suggestions: [
      '*들고 있던 외투를 의자에 내려놓는다.* …그런 얼굴로 말하면 어떻게 가.',
      '*창가 쪽으로 천천히 걸어가 옆에 선다.* 조금만 더 같이 있을까.',
    ],
    journey: [
      { face: 9, label: '성공', tier: 'success' },
      { face: 12, label: '대성공', tier: 'crit' },
    ],
  },

  default: {
    key: 'default',
    name: '기본 (장르 미상)',
    shortName: '기본',
    defaultKind: 'conflict',
    durationMs: 1050,
    obscureMs: 504,
    roomTitle: '다은',
    roomSub: '장르 미지정 방 · 공용 연출',
    avatar: '다',
    speaker: '다은',
    messages: [
      {
        role: 'user',
        text: '잠깐만, 내 얘기 끝까지 듣고 판단해 줘.',
      },
      {
        role: 'npc',
        speaker: '다은',
        text: '*고개를 돌려 쏘아본다.* 갑자기 잘해주기, 바다, 돈 빌려달라… 이거 완전 사기꾼 패턴 아니야? 택시 세워달라고 할까?',
      },
    ],
    suggestions: [
      '*휴대폰 화면을 내밀며 차분히 설명한다.* 사기 아니야. 이거 봐.',
      '*한숨을 쉬고 솔직하게 털어놓는다.* 네 생일 선물 때문에 묶였어.',
    ],
    journey: [
      { face: 5, label: '한 끗 실패', tier: 'near' },
      { face: 9, label: '성공', tier: 'success' },
    ],
  },
};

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

// ── 공통 아이콘 & 종류 문양 ──
export function svgDiceIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
    <polygon points="12,2.5 21,9 17.5,20 6.5,20 3,9" />
    <polygon points="12,6.8 16.8,10.3 15,16 9,16 7.2,10.3" stroke-opacity="0.55" />
  </svg>`;
}

export function svgKindEmblem(key, size = 16) {
  if (key === 'crisis') {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
      <polygon points="12,2.2 21.8,12 12,21.8 2.2,12" />
      <line x1="12" y1="7.5" x2="12" y2="13.2" stroke-linecap="round" />
      <circle cx="12" cy="16.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>`;
  }
  if (key === 'conflict') {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="4,7 10,12 4,17" />
      <polyline points="20,7 14,12 20,17" />
      <line x1="12" y1="4.5" x2="12" y2="19.5" stroke-opacity="0.55" />
    </svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2.5 L14.7 9.3 L21.5 12 L14.7 14.7 L12 21.5 L9.3 14.7 L2.5 12 L9.3 9.3 Z" fill="currentColor" fill-opacity="0.2" />
  </svg>`;
}

export function svgPentagonDot(tier) {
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
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="10,10.5 16.4,10.5 15,17.2 5,17.2 3.6,10.5" fill="#e2a445" fill-opacity="0.85" />
      <polygon points="${pts}" fill="none" stroke="#e2a445" stroke-width="1.5" />
    </svg>`;
  }
  if (tier === 'near') {
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="${pts}" fill="none" stroke="#c5b4ff" stroke-width="1.5" />
      <circle cx="10" cy="10.4" r="2.1" fill="#c5b4ff" />
    </svg>`;
  }
  if (tier === 'fumble') {
    return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <polygon points="${pts}" fill="rgba(224,82,104,0.18)" stroke="#e05268" stroke-width="1.6" />
      <line x1="6.6" y1="13.6" x2="13.4" y2="6.8" stroke="#ff8295" stroke-width="1.5" stroke-linecap="round" />
    </svg>`;
  }
  return `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
    <polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.4" />
  </svg>`;
}

// ── 장르별 고유 SVG 문양 (12종) ──
export function svgGenreMotif(genreKey) {
  switch (genreKey) {
    case 'vn':
      // 비주얼 노벨: 마름모 책갈피 오너먼트
      return `<svg viewBox="0 0 64 24" width="64" height="24" fill="none" aria-hidden="true">
        <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" stroke-width="1" stroke-opacity="0.65" />
        <line x1="42" y1="12" x2="62" y2="12" stroke="currentColor" stroke-width="1" stroke-opacity="0.65" />
        <polygon points="32,3 40,12 32,21 24,12" stroke="currentColor" stroke-width="1.4" />
        <polygon points="32,7.5 36.2,12 32,16.5 27.8,12" fill="currentColor" />
      </svg>`;

    case 'romance':
      // 일상/로맨스: 맞닿은 두 원호와 4각 빛망울
      return `<svg viewBox="0 0 44 32" width="44" height="32" fill="none" aria-hidden="true">
        <circle cx="17" cy="16" r="10" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.72" />
        <circle cx="27" cy="16" r="10" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.72" />
        <path d="M22 10 L23.5 14.5 L28 16 L23.5 17.5 L22 22 L20.5 17.5 L16 16 L20.5 14.5 Z" fill="currentColor" />
      </svg>`;

    case 'modern-fantasy':
      // 현대 판타지: 육각 게이트 코어 + 조준 틱
      return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" aria-hidden="true">
        <polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" stroke="currentColor" stroke-width="1.6" />
        <polygon points="18,9 25.8,13.5 25.8,22.5 18,27 10.2,22.5 10.2,13.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.2" />
        <line x1="18" y1="0.5" x2="18" y2="5.5" stroke="currentColor" stroke-width="1.6" />
        <line x1="18" y1="30.5" x2="18" y2="35.5" stroke="currentColor" stroke-width="1.6" />
      </svg>`;

    case 'rofan':
      // 로맨스 판타지: 황실 봉랍 인장 안의 백합·왕관 문장
      return `<svg viewBox="0 0 64 64" width="60" height="60" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" />
        <circle cx="32" cy="32" r="22.5" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2.5" stroke-opacity="0.8" />
        <path d="M32 14 C35 20 35 26 32 33 C29 26 29 20 32 14 Z" fill="currentColor" />
        <path d="M32 33 C24 28 19 31 19 37 C23 36 27 36 32 33 Z" fill="currentColor" fill-opacity="0.88" />
        <path d="M32 33 C40 28 45 31 45 37 C41 36 37 36 32 33 Z" fill="currentColor" fill-opacity="0.88" />
        <line x1="23" y1="39.5" x2="41" y2="39.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        <path d="M27 44 L32 49 L37 44" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>`;

    case 'wuxia':
      // 무협/시대극: 사각 전각 낙관 문양
      return `<svg viewBox="0 0 36 36" width="34" height="34" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="31" height="31" rx="3" stroke="currentColor" stroke-width="2.2" />
        <rect x="6.5" y="6.5" width="23" height="23" rx="1" stroke="currentColor" stroke-width="1" stroke-opacity="0.7" />
        <path d="M12 12 H24 M18 12 V24 M12 18 H24 M13 24 H23" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" />
      </svg>`;

    case 'mystery':
      // 미스테리/RPG: 조준 원형 렌즈 + 다각형 궤도
      return `<svg viewBox="0 0 44 44" width="38" height="38" fill="none" aria-hidden="true">
        <circle cx="22" cy="22" r="15" stroke="currentColor" stroke-width="1.5" stroke-dasharray="16 6" />
        <polygon points="22,9 33,17 29,31 15,31 11,17" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.78" />
        <line x1="22" y1="2" x2="22" y2="9" stroke="currentColor" stroke-width="1.6" />
        <line x1="22" y1="35" x2="22" y2="42" stroke="currentColor" stroke-width="1.6" />
        <line x1="2" y1="22" x2="9" y2="22" stroke="currentColor" stroke-width="1.6" />
        <line x1="35" y1="22" x2="42" y2="22" stroke="currentColor" stroke-width="1.6" />
        <circle cx="22" cy="22" r="2.6" fill="currentColor" />
      </svg>`;

    case 'school':
      // 학원물: 학교 종과 울림 파동
      return `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" aria-hidden="true">
        <path d="M18 7 C13 7 10.5 11 10.5 16.5 V22 L8 25.5 H28 L25.5 22 V16.5 C25.5 11 23 7 18 7 Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
        <path d="M15 26 C15.6 28.4 20.4 28.4 21 26" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M6.5 12 C4.5 14.5 4.5 18 6.5 20.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.8" />
        <path d="M29.5 12 C31.5 14.5 31.5 18 29.5 20.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.8" />
      </svg>`;

    case 'polygon':
      // 다각관계: 세 꼭짓점이 교차하는 삼각 시선 문양
      return `<svg viewBox="0 0 44 40" width="38" height="34" fill="none" aria-hidden="true">
        <polygon points="22,4 39,34 5,34" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.85" />
        <polygon points="22,35 37,11 7,11" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.45" />
        <circle cx="22" cy="4" r="2.6" fill="currentColor" />
        <circle cx="39" cy="34" r="2.6" fill="currentColor" />
        <circle cx="5" cy="34" r="2.6" fill="currentColor" />
      </svg>`;

    case 'coldwar':
      // 철벽/혐관: 갈라진 얼음 결정 문양
      return `<svg viewBox="0 0 44 44" width="34" height="34" fill="none" aria-hidden="true">
        <polygon points="22,3 37,12 37,32 22,41 7,32 7,12" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.8" />
        <polyline points="22,3 25,14 18,22 26,30 22,41" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
        <line x1="18" y1="22" x2="10" y2="19" stroke="currentColor" stroke-width="1.3" />
        <line x1="26" y1="30" x2="34" y2="26" stroke="currentColor" stroke-width="1.3" />
      </svg>`;

    case 'obsession':
      // 집착/피폐: 팽팽하게 감긴 가는 실 매듭
      return `<svg viewBox="0 0 64 26" width="60" height="24" fill="none" aria-hidden="true">
        <path d="M2 13 H22 C26 13 28 5 32 5 C36 5 38 21 32 21 C26 21 28 13 42 13 H62" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        <circle cx="32" cy="13" r="2.2" fill="currentColor" />
      </svg>`;

    case 'bl':
      // BL: 두 가닥의 섬세한 곡선 교차 문양
      return `<svg viewBox="0 0 64 32" width="60" height="30" fill="none" aria-hidden="true">
        <path d="M4 22 C18 6, 46 6, 60 22" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.85" />
        <path d="M4 10 C18 26, 46 26, 60 10" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.85" />
        <polygon points="32,11 36,16 32,21 28,16" fill="currentColor" />
      </svg>`;

    default:
      // 기본: 운명의 주사위 이중 오각형 문양
      return `<svg viewBox="0 0 40 40" width="34" height="34" fill="none" aria-hidden="true">
        <polygon points="20,3 36,14.6 30,33.4 10,33.4 4,14.6" stroke="currentColor" stroke-width="1.6" />
        <polygon points="20,10 29.5,17 26,28.5 14,28.5 10.5,17" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.65" fill="currentColor" fill-opacity="0.16" />
      </svg>`;
  }
}

// ── Web Audio 장르별 짧은 합성음 (음원 파일 없음, 기본 꺼짐) ──
export function createGenreSynthSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let master = null;
  let enabled = false;

  function ensureCtx() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.36;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, gainPeak, type = 'sine', endFreq = null, attack = 0.01) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const t = c.currentTime + startOffset;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq != null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t + duration);
    }
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gainPeak, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  function noise(startOffset, duration, centerFreq, q, gainPeak) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const len = Math.max(1, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.34));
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
    setEnabled(on) {
      enabled = Boolean(on);
      if (enabled) ensureCtx();
    },
    isEnabled() {
      return enabled;
    },
    clickTick() {
      tone(640, 0, 0.05, 0.07, 'sine', 760, 0.005);
    },
    playGenre(genreKey, kindKey) {
      if (!enabled) return;
      ensureCtx();
      // 종류에 따른 음정 성격: 위기(긴장 단음) / 대립(5도) / 기회(밝은 장음)
      const ratio = kindKey === 'crisis' ? 0.89 : kindKey === 'conflict' ? 1.0 : 1.12;

      switch (genreKey) {
        case 'vn':
          tone(293.6 * ratio, 0, 0.48, 0.11, 'sine', null, 0.04);
          tone(440 * ratio, 0.07, 0.52, 0.09, 'sine', null, 0.05);
          break;

        case 'romance':
          // 심장 박동 2연타 + 따뜻한 벨
          tone(96, 0, 0.14, 0.24, 'sine', 54, 0.015);
          tone(104, 0.21, 0.18, 0.22, 'sine', 58, 0.015);
          tone(523.2 * ratio, 0.22, 0.36, 0.07, 'sine', null, 0.03);
          break;

        case 'modern-fantasy':
          // 홀로그램 시스템 락온 비프
          tone(740 * ratio, 0, 0.06, 0.12, 'square', 880 * ratio, 0.004);
          tone(1108 * ratio, 0.075, 0.11, 0.1, 'triangle', null, 0.005);
          noise(0.01, 0.08, 3200, 1.8, 0.11);
          break;

        case 'rofan':
          // 봉랍 도장 저음 + 오르골 3음
          tone(128, 0.05, 0.16, 0.2, 'triangle', 76, 0.008);
          tone(587.3 * ratio, 0.09, 0.28, 0.09, 'triangle', null, 0.008);
          tone(739.9 * ratio, 0.17, 0.3, 0.08, 'sine', null, 0.008);
          tone(880 * ratio, 0.25, 0.36, 0.07, 'sine', null, 0.008);
          break;

        case 'wuxia':
          // 붓질/검풍 스윕 + 북 단타 + 현 1음
          noise(0, 0.16, 1500, 1.1, 0.24);
          tone(110, 0.09, 0.24, 0.26, 'triangle', 62, 0.006);
          tone(392 * ratio, 0.14, 0.42, 0.1, 'triangle', 385 * ratio, 0.006);
          break;

        case 'mystery':
          // 셔터 클릭 + 긴장 단2도
          noise(0.02, 0.06, 2600, 2.5, 0.18);
          tone(330 * ratio, 0.08, 0.36, 0.1, 'sine', null, 0.015);
          tone(311 * ratio, 0.18, 0.42, 0.09, 'triangle', null, 0.02);
          break;

        case 'school':
          // 경쾌한 3음 차임
          tone(523.2 * ratio, 0, 0.12, 0.11, 'triangle', null, 0.006);
          tone(659.2 * ratio, 0.075, 0.16, 0.12, 'sine', null, 0.006);
          tone(783.9 * ratio, 0.15, 0.24, 0.1, 'sine', null, 0.006);
          break;

        case 'polygon':
          // 세 음이 엇갈리며 부딪히는 서스펜디드 화음
          tone(349.2 * ratio, 0, 0.32, 0.09, 'triangle', null, 0.015);
          tone(466.1 * ratio, 0.055, 0.32, 0.08, 'sine', null, 0.015);
          tone(523.2 * ratio, 0.11, 0.34, 0.08, 'sine', null, 0.015);
          break;

        case 'coldwar':
          // 얼음/유리 균열 크랙 + 차가운 고음
          noise(0.02, 0.07, 4600, 3.2, 0.22);
          noise(0.08, 0.09, 3400, 2.8, 0.14);
          tone(1174 * ratio, 0.04, 0.28, 0.07, 'sine', 1140 * ratio, 0.005);
          break;

        case 'obsession':
          // 낮은 숨 막히는 드론 + 가는 고음 현
          tone(68, 0, 0.58, 0.18, 'sine', 62, 0.09);
          tone(622 * ratio, 0.1, 0.45, 0.06, 'sine', 640 * ratio, 0.08);
          break;

        case 'bl':
          // 두 음역이 천천히 포개지는 장7도 화음
          tone(261.6 * ratio, 0, 0.48, 0.1, 'sine', null, 0.06);
          tone(493.8 * ratio, 0.09, 0.48, 0.08, 'triangle', null, 0.06);
          break;

        default:
          // 기본 공용 차임
          tone(440 * ratio, 0, 0.22, 0.1, 'sine', null, 0.01);
          tone(659.2 * ratio, 0.07, 0.3, 0.08, 'sine', null, 0.015);
          break;
      }
    },
  };
}
