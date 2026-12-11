import { diffRange, successChance } from '../core/dice';
import { ANSWERS, MAX_LUCK } from '../core/dice-table';
import { normalizeStatus, type EncounterStatus } from '../core/encounter';
import { ENCOUNTER_COPY } from '../core/encounter-kinds';
import {
  ENABLED_KEY,
  ENCOUNTER_DEMO_KEY,
  ENCOUNTER_ENABLED_KEY,
  ENCOUNTER_KEY_KEY,
  ENCOUNTER_STATUS_KEY,
  ME_PORTRAIT_KEY,
  STAGE_ENABLED_KEY,
  STAGE_FULL_KEY,
  onUnlessFalse,
  themeKey,
} from '../contract/storage-keys';
import {
  AUTO_THEME,
  FULL_LABELS,
  FULL_MODES,
  ME_PORTRAITS,
  PORTRAIT_LABELS,
  readScenePrefs,
  scenePrefKeys,
  type FullChoice,
  type MePortrait,
  type ScenePrefs,
  type ThemePref,
} from '../core/scene-prefs';
import { THEME_IDS, THEME_LABELS } from '../core/theme';
import { ask } from '../shared/bridge';
import { DEMO_JEV_KEY } from '../shared/demo-key';

/** 익스텐션 아이콘을 누르면 열리는 팝업입니다. 켜고 끄기와 규칙 요약을 보여 줍니다. */
/* 저장소 키는 contract/storage-keys.ts에 있습니다. 스위치는 저장된 값이 없으면 켜짐이고, 유저가 끄면 false를 저장합니다. */

/** 판단 모델이 답하지 않은 지 이만큼 안이면 팝업에 알려 줍니다. */
const STATUS_FRESH_MS = 10 * 60 * 1000;

const toggle = document.querySelector<HTMLButtonElement>('#toggle');
const state = document.querySelector<HTMLElement>('#state');
const stageToggle = document.querySelector<HTMLButtonElement>('#stage-toggle');
const stageState = document.querySelector<HTMLElement>('#stage-state');
const encounterToggle = document.querySelector<HTMLButtonElement>('#encounter-toggle');
const encounterState = document.querySelector<HTMLElement>('#encounter-state');
const encounterKeyRow = document.querySelector<HTMLElement>('#encounter-key-row');
const encounterLast = document.querySelector<HTMLElement>('#encounter-last');
const encounterKey = document.querySelector<HTMLInputElement>('#encounter-key');
const encounterDemoRow = document.querySelector<HTMLElement>('#encounter-demo-row');
const encounterDemoToggle = document.querySelector<HTMLButtonElement>('#encounter-demo-toggle');
const rules = document.querySelector<HTMLOListElement>('#rules');
const rulesHow = document.querySelector<HTMLElement>('#rules-how');
const luck = document.querySelector<HTMLElement>('#luck');
const themeSelect = document.querySelector<HTMLSelectElement>('#theme-select');
const themeState = document.querySelector<HTMLElement>('#theme-state');
const portraitPick = document.querySelector<HTMLElement>('#portrait-pick');
const portraitState = document.querySelector<HTMLElement>('#portrait-state');
const fullPick = document.querySelector<HTMLElement>('#full-pick');
const fullState = document.querySelector<HTMLElement>('#full-state');

/** 확률을 반올림한 퍼센트로 적습니다. */
const percent = (chance: number) => `${Math.round(chance * 100)}%`;

function renderRules(): void {
  if (!rules) return;
  rules.innerHTML = [...ANSWERS]
    .reverse()
    .map((a) => `<li><span class="faces">${diffRange(a)}</span><span class="name">${a.name}</span><span class="note">${a.note}</span></li>`)
    .join('');
  if (rulesHow) {
    rulesHow.textContent =
      `상대(직전 캐릭터)와 내가 주사위를 하나씩 굴려, 내 눈에서 상대 눈을 뺀 차이로 정해요. ` +
      `같은 눈이면 겨우 성공이고, 성공할 확률은 ${percent(successChance('one'))}예요.`;
  }
  if (luck) {
    luck.textContent =
      `운은 날마다 하나 채워지고, 아까운 실패나 대성공이 나온 메시지를 보내면 하나 더 얻어요(최대 ${MAX_LUCK}개). ` +
      `굴리기 전에 운을 걸면 내 주사위를 하나 더 굴려 높은 눈을 써요(성공 ${percent(successChance('high'))}). ` +
      `대실패가 나온 메시지를 보내면 다음 굴림에 액운이 붙어, 상대 주사위가 하나 더 올라와요(성공 ${percent(successChance('low'))}). ` +
      `운을 걸면 액운을 씻을 수 있어요.`;
  }
}

function renderToggle(on: boolean): void {
  toggle?.setAttribute('aria-checked', String(on));
  if (state) state.textContent = on ? '켜져 있어요. 제타 채팅 입력창에 주사위 버튼이 보여요.' : '꺼져 있어요. 제타 화면은 원래대로예요.';
}

function renderStageToggle(on: boolean): void {
  stageToggle?.setAttribute('aria-checked', String(on));
  if (stageState) {
    stageState.textContent = on
      ? '넓은 창에서 채팅 오른쪽 여백에 주사위 판이 보여요.'
      : '판을 접었어요. 입력창 위의 패널 안에서 굴려요.';
  }
}

/** 낱말 끝 글자의 받침 번호. 받침이 없거나 한글이 아니면 0입니다. */
function finalOf(word: string): number {
  const last = word.charCodeAt(word.length - 1) - 0xac00;
  return last >= 0 && last < 11172 ? last % 28 : 0;
}

/** 낱말 뒤에 "로"나 "으로"를 붙입니다. 받침이 없거나 ㄹ 받침이면 "로"입니다(위기로, 대립으로). */
function withRo(word: string): string {
  const final = finalOf(word);
  return word + (final === 0 || final === 8 ? '로' : '으로');
}

/** 따옴표로 감싼 낱말 뒤에 "을"이나 "를"을 붙입니다("학원"을, "로맨스"를). */
function quotedWithEul(word: string): string {
  return '"' + word + '"' + (finalOf(word) === 0 ? '를' : '을');
}

/** 누가 판단했는지 */
const JUDGE_NAMES = { model: '판단 모델', local: '기본 규칙' } as const;

/** 판단 모델에 물을 때 쓰는 키: 유저가 넣은 키, 체험용 키, 없음. 고르는 규칙은 백그라운드의 judges/index.ts pickKey와 같습니다. */
type KeyInUse = 'own' | 'demo' | 'none';

function keyInUse(ownKey: string, demoOn: boolean): KeyInUse {
  if (ownKey.trim() !== '') return 'own';
  return demoOn && DEMO_JEV_KEY !== '' ? 'demo' : 'none';
}

/**
 * 켜 놓아도 대부분의 답변에서는 아무 일도 없으므로, 마지막 판단을 한 줄로 보여 줘 동작하고 있음을 알립니다.
 * 누가 판단했는지(판단 모델, 이 기기 안의 기본 규칙)도 함께 적습니다.
 */
function lastVerdictLine(on: boolean, status: EncounterStatus | undefined): string {
  if (!on || !status) return '';
  const minutes = Math.floor((Date.now() - status.at) / 60000);
  const when = minutes < 1 ? '방금' : minutes < 60 ? minutes + '분 전' : Math.floor(minutes / 60) + '시간 전';
  const what =
    status.verdict === 'none'
      ? '승부처가 아니라고 봤어요'
      : withRo(ENCOUNTER_COPY[status.verdict].word) +
        ' 봤어요' +
        (status.held ? '(바로 앞 턴에 알려서 이번에는 띄우지 않음)' : status.level === 'weak' ? '(작게 알림)' : '');
  const fallback = status.modelError ? ' 판단 모델이 답하지 않아 기본 규칙이 대신했어요.' : '';
  return '마지막 판단(' + JUDGE_NAMES[status.by] + '): ' + when + ' 답변을 ' + what + '.' + fallback;
}

function encounterLine(on: boolean, using: KeyInUse, status: EncounterStatus | undefined): string {
  if (!on) return '꺼져 있어요. 켜면 캐릭터의 답변이 승부처일 때 굴려 보라고 알려 줘요. 굴림은 그대로 돼요.';
  if (using === 'none') return '켜져 있어요. 캐릭터의 답변을 이 기기 안의 기본 규칙으로 보고, 승부처면 작게 알려요. 답변은 바깥으로 보내지 않아요.';
  const fresh = status !== undefined && Date.now() - status.at < STATUS_FRESH_MS;
  if (fresh && status.modelError === 'key') {
    return using === 'demo'
      ? '체험용 키가 만료됐거나 거절됐어요. 그동안은 기본 규칙으로 작게만 알려요. 자기 키가 있으면 아래 칸에 넣어 주세요.'
      : '키가 거절됐어요. 키를 다시 확인해 주세요. 그동안은 기본 규칙으로 작게만 알려요.';
  }
  if (fresh && status.modelError) {
    return '방금은 판단 모델이 답하지 않아 기본 규칙으로 판단했어요. 굴림은 그대로 돼요.';
  }
  return (
    '켜져 있어요. ' +
    (using === 'demo' ? '체험용 키로 ' : '') +
    '캐릭터의 마지막 답변 하나를 판단 모델(jev)에 보내 승부처인지 묻고, 클 때는 크게 알려요.'
  );
}

function renderEncounter(on: boolean, ownKey: string, demoOn: boolean, status: EncounterStatus | undefined): void {
  const using = keyInUse(ownKey, demoOn);
  encounterToggle?.setAttribute('aria-checked', String(on));
  if (encounterState) encounterState.textContent = encounterLine(on, using, status);
  if (encounterKeyRow) encounterKeyRow.hidden = !on;
  // 체험용 키는 이 빌드에 키가 들어 있을 때만 고를 수 있습니다(scripts/build.mjs).
  if (encounterDemoRow) encounterDemoRow.hidden = !on || DEMO_JEV_KEY === '';
  encounterDemoToggle?.setAttribute('aria-checked', String(demoOn));
  if (encounterKey) encounterKey.placeholder = demoOn && DEMO_JEV_KEY !== '' ? '체험용 키를 쓰는 중이에요' : '없어도 돼요';
  const last = lastVerdictLine(on, status);
  if (encounterLast) {
    encounterLast.textContent = last;
    encounterLast.hidden = last === '';
  }
}

/* ---------- 굴릴 때의 장면 ---------- */

const FULL_LINES: Record<FullChoice, string> = {
  always: '굴릴 때마다 화면 가득 장면을 보여 줘요. 상대의 말과 내 시도가 말풍선으로 붙어요.',
  off: '오른쪽 여백의 판에서만 굴려요. 상대의 말과 내 시도는 판에 넘기지 않아요.',
};

const PORTRAIT_LINES: Record<MePortrait, string> = {
  zeta: '내 메시지 옆의 제타 프로필 그림을 써요. 찾지 못하면 기본 여자 그림이에요.',
  f: '익스텐션의 기본 여자 그림을 써요.',
  m: '익스텐션의 기본 남자 그림을 써요.',
};

/** 테마 선택에 보이는 이름. 자동이 맨 앞입니다. */
const THEME_CHOICES: readonly ThemePref[] = [AUTO_THEME, ...THEME_IDS];
const themeChoiceLabel = (pref: ThemePref) => (pref === AUTO_THEME ? '자동(플롯에 맞춰)' : THEME_LABELS[pref]);

/** 테마 줄. 자동이면 이 방에서 무엇을 누가 골랐는지 알려 줍니다. */
function themeLine(roomId: string | null, prefs: Pick<ScenePrefs, 'theme' | 'picked'>): string {
  if (!roomId) return '제타 대화방에서 고를 수 있어요.';
  if (prefs.theme !== AUTO_THEME) return '이 방에서 굴릴 때 배경과 판이 이 테마로 바뀌어요.';
  const { picked } = prefs;
  if (!picked) return '캐릭터의 그림에서 플롯을 알아내, 플롯의 공개 정보(이름, 해시태그, 소개)를 보고 골라요. 고르기 전에는 기본 테마예요.';
  const who = picked.by === 'model' ? '판단 모델(jev)' : '해시태그 낱말 규칙';
  return '이 방의 플롯을 보고 ' + who + '이 ' + quotedWithEul(THEME_LABELS[picked.theme]) + ' 골랐어요. 다른 테마로 바꿀 수 있어요.';
}

/**
 * 팝업을 연 창의 활성 탭이 제타 대화방이면 그 방 id를 돌려줍니다.
 * 탭의 주소는 읽지 않습니다(tabs 권한이 없습니다). 백그라운드가 탭마다 기억한 방 id를 물어봅니다.
 */
async function activeRoom(): Promise<string | null> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id === undefined) return null;
    const reply = await ask({ type: 'get-tab-room', tabId: tab.id });
    return reply?.roomId ?? null;
  } catch {
    return null;
  }
}

/** 나란한 단추(라디오)를 그립니다. 고르면 onPick을 부릅니다. */
function renderSeg<T extends string>(host: HTMLElement | null, name: string, values: readonly T[], labels: Record<T, string>, current: T, onPick: (value: T) => void): void {
  if (!host) return;
  host.replaceChildren(
    ...values.map((value) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = value;
      input.checked = value === current;
      input.addEventListener('change', () => input.checked && onPick(value));
      const text = document.createElement('span');
      text.textContent = labels[value];
      label.append(input, text);
      return label;
    }),
  );
}

async function setupScene(): Promise<void> {
  const roomId = await activeRoom();
  const prefs = readScenePrefs(await chrome.storage.local.get(scenePrefKeys(roomId)), roomId);

  if (themeSelect) {
    themeSelect.replaceChildren(
      ...THEME_CHOICES.map((id) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = themeChoiceLabel(id);
        return option;
      }),
    );
    themeSelect.value = prefs.theme;
    themeSelect.disabled = roomId === null;
    themeSelect.addEventListener('change', () => {
      if (!roomId) return;
      const theme = themeSelect.value as ThemePref;
      if (themeState) themeState.textContent = themeLine(roomId, { theme, picked: prefs.picked });
      void chrome.storage.local.set({ [themeKey(roomId)]: theme });
    });
  }
  if (themeState) themeState.textContent = themeLine(roomId, prefs);

  const paintPortrait = (portrait: MePortrait) => {
    if (portraitState) portraitState.textContent = PORTRAIT_LINES[portrait];
  };
  paintPortrait(prefs.portrait);
  renderSeg(portraitPick, 'me-portrait', ME_PORTRAITS, PORTRAIT_LABELS, prefs.portrait, (value) => {
    paintPortrait(value);
    void chrome.storage.local.set({ [ME_PORTRAIT_KEY]: value });
  });
  const paintFull = (mode: FullChoice) => {
    if (fullState) fullState.textContent = FULL_LINES[mode];
  };
  paintFull(prefs.full);
  renderSeg(fullPick, 'stage-full', FULL_MODES, FULL_LABELS, prefs.full, (value) => {
    paintFull(value);
    void chrome.storage.local.set({ [STAGE_FULL_KEY]: value });
  });
}

async function main(): Promise<void> {
  renderRules();
  void setupScene();
  const items = await chrome.storage.local.get([
    ENABLED_KEY,
    STAGE_ENABLED_KEY,
    ENCOUNTER_ENABLED_KEY,
    ENCOUNTER_KEY_KEY,
    ENCOUNTER_DEMO_KEY,
    ENCOUNTER_STATUS_KEY,
  ]);
  let on = onUnlessFalse(items[ENABLED_KEY]);
  renderToggle(on);
  toggle?.addEventListener('click', async () => {
    on = !on;
    renderToggle(on);
    await chrome.storage.local.set({ [ENABLED_KEY]: on });
  });
  let stageOn = onUnlessFalse(items[STAGE_ENABLED_KEY]);
  renderStageToggle(stageOn);
  stageToggle?.addEventListener('click', async () => {
    stageOn = !stageOn;
    renderStageToggle(stageOn);
    await chrome.storage.local.set({ [STAGE_ENABLED_KEY]: stageOn });
  });

  // 저장된 값이 없으면 켜짐입니다. 유저가 끈 적이 있을 때만 false가 저장되어 있습니다.
  let encounterOn = onUnlessFalse(items[ENCOUNTER_ENABLED_KEY]);
  let key = typeof items[ENCOUNTER_KEY_KEY] === 'string' ? (items[ENCOUNTER_KEY_KEY] as string) : '';
  // 체험용 키 스위치는 처음에 꺼져 있고, true로 저장돼 있을 때만 켜짐입니다.
  let demoOn = items[ENCOUNTER_DEMO_KEY] === true;
  let status = normalizeStatus(items[ENCOUNTER_STATUS_KEY]);
  const paint = () => renderEncounter(encounterOn, key, demoOn, status);
  if (encounterKey) encounterKey.value = key;
  paint();
  encounterToggle?.addEventListener('click', async () => {
    encounterOn = !encounterOn;
    paint();
    await chrome.storage.local.set({ [ENCOUNTER_ENABLED_KEY]: encounterOn });
  });
  encounterDemoToggle?.addEventListener('click', async () => {
    demoOn = !demoOn;
    // 쓰는 키가 바뀌면 지난 실패 기록은 더 맞지 않습니다.
    status = undefined;
    paint();
    await chrome.storage.local.set({ [ENCOUNTER_DEMO_KEY]: demoOn });
    await chrome.storage.local.remove(ENCOUNTER_STATUS_KEY);
  });
  encounterKey?.addEventListener('input', async () => {
    key = encounterKey.value.trim();
    // 키를 바꾸면 지난 실패 기록은 더 맞지 않습니다.
    status = undefined;
    paint();
    await chrome.storage.local.set({ [ENCOUNTER_KEY_KEY]: key });
    await chrome.storage.local.remove(ENCOUNTER_STATUS_KEY);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(ENCOUNTER_STATUS_KEY in changes)) return;
    status = normalizeStatus(changes[ENCOUNTER_STATUS_KEY]?.newValue);
    paint();
  });
}

void main();
