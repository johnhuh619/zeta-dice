import { diffRange, successChance } from '../core/dice';
import { ANSWERS, MAX_LUCK } from '../core/dice-table';
import { ENCOUNTER_COPY, type EncounterKind, type EncounterLevel } from '../core/encounter';

/** 익스텐션 아이콘을 누르면 열리는 팝업입니다. 켜고 끄기와 규칙 요약을 보여 줍니다. */

const ENABLED_KEY = 'enabled';
/** 여백의 주사위 판만 접는 스위치. 끄면 입력창 위의 패널 안에서 굴립니다. */
const STAGE_KEY = 'stage-enabled';
/** 인카운터 스위치(기본 꺼짐), 판단 모델의 키, 마지막 판단 요청의 결과. 백그라운드(src/background.ts)와 같은 이름입니다. */
const ENCOUNTER_KEY = 'encounter-enabled';
const ENCOUNTER_KEY_KEY = 'encounter-key';
const ENCOUNTER_STATUS_KEY = 'encounter-status';
/** 판단 요청이 실패한 지 이만큼 안이면 팝업에 알려 줍니다. */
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
const rules = document.querySelector<HTMLOListElement>('#rules');
const rulesHow = document.querySelector<HTMLElement>('#rules-how');
const luck = document.querySelector<HTMLElement>('#luck');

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

interface EncounterStatus {
  at: number;
  result: 'ok' | 'off' | 'key' | 'timeout' | 'error';
  /** 판단 모델이 마지막 답변을 무엇으로 봤는지. 승부처가 아니면 none입니다. */
  verdict?: EncounterKind | 'none';
  /** 승부처로 봤을 때 그 세기 */
  level?: EncounterLevel;
}

/** 낱말 뒤에 "로"나 "으로"를 붙입니다. 받침이 없거나 ㄹ 받침이면 "로"입니다(위기로, 대립으로). */
function withRo(word: string): string {
  const last = word.charCodeAt(word.length - 1) - 0xac00;
  const final = last >= 0 && last < 11172 ? last % 28 : 0;
  return word + (final === 0 || final === 8 ? '로' : '으로');
}

/** 켜 놓아도 대부분의 답변에서는 아무 일도 없으므로, 마지막 판단을 한 줄로 보여 줘 동작하고 있음을 알립니다. */
function lastVerdictLine(on: boolean, status: EncounterStatus | undefined): string {
  if (!on || status?.result !== 'ok' || !status.verdict) return '';
  const minutes = Math.floor((Date.now() - status.at) / 60000);
  const when = minutes < 1 ? '방금' : minutes < 60 ? minutes + '분 전' : Math.floor(minutes / 60) + '시간 전';
  const what =
    status.verdict === 'none'
      ? '승부처가 아니라고 봤어요'
      : withRo(ENCOUNTER_COPY[status.verdict].word) + ' 봤어요' + (status.level === 'weak' ? '(작게 알림)' : '');
  return '마지막 판단: ' + when + ' 답변을 ' + what + '.';
}

function encounterLine(on: boolean, hasKey: boolean, status: EncounterStatus | undefined): string {
  if (!on) return '꺼져 있어요. 켜면 캐릭터의 답변이 승부처일 때 굴려 보라고 알려 줘요.';
  if (!hasKey) return '판단 모델(jev)의 키를 넣으면 동작해요. 키가 없어도 굴림은 그대로 돼요.';
  const fresh = status !== undefined && Date.now() - status.at < STATUS_FRESH_MS;
  if (fresh && status.result === 'key') return '키가 거절됐어요. 키를 다시 확인해 주세요.';
  if (fresh && (status.result === 'timeout' || status.result === 'error')) {
    return '방금은 판단 모델이 답하지 않았어요. 굴림은 그대로 돼요.';
  }
  return '켜져 있어요. 캐릭터의 마지막 답변 하나를 판단 모델(jev)에 보내 승부처인지 물어요.';
}

function renderEncounter(on: boolean, hasKey: boolean, status: EncounterStatus | undefined): void {
  encounterToggle?.setAttribute('aria-checked', String(on));
  if (encounterState) encounterState.textContent = encounterLine(on, hasKey, status);
  if (encounterKeyRow) encounterKeyRow.hidden = !on;
  const last = lastVerdictLine(on && hasKey, status);
  if (encounterLast) {
    encounterLast.textContent = last;
    encounterLast.hidden = last === '';
  }
}

async function main(): Promise<void> {
  renderRules();
  const items = await chrome.storage.local.get([ENABLED_KEY, STAGE_KEY, ENCOUNTER_KEY, ENCOUNTER_KEY_KEY, ENCOUNTER_STATUS_KEY]);
  let on = items[ENABLED_KEY] !== false;
  renderToggle(on);
  toggle?.addEventListener('click', async () => {
    on = !on;
    renderToggle(on);
    await chrome.storage.local.set({ [ENABLED_KEY]: on });
  });
  let stageOn = items[STAGE_KEY] !== false;
  renderStageToggle(stageOn);
  stageToggle?.addEventListener('click', async () => {
    stageOn = !stageOn;
    renderStageToggle(stageOn);
    await chrome.storage.local.set({ [STAGE_KEY]: stageOn });
  });

  let encounterOn = items[ENCOUNTER_KEY] === true;
  let key = typeof items[ENCOUNTER_KEY_KEY] === 'string' ? (items[ENCOUNTER_KEY_KEY] as string) : '';
  let status = items[ENCOUNTER_STATUS_KEY] as EncounterStatus | undefined;
  const paint = () => renderEncounter(encounterOn, key.trim() !== '', status);
  if (encounterKey) encounterKey.value = key;
  paint();
  encounterToggle?.addEventListener('click', async () => {
    encounterOn = !encounterOn;
    paint();
    await chrome.storage.local.set({ [ENCOUNTER_KEY]: encounterOn });
    if (encounterOn && key.trim() === '') encounterKey?.focus();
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
    status = changes[ENCOUNTER_STATUS_KEY]?.newValue as EncounterStatus | undefined;
    paint();
  });
}

void main();
