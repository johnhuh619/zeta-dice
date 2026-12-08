import { ANSWERS, MAX_LUCK } from '../core/dice-table';

/** 익스텐션 아이콘을 누르면 열리는 팝업입니다. 켜고 끄기와 규칙 요약을 보여 줍니다. */

const ENABLED_KEY = 'enabled';
/** 여백의 주사위 판만 접는 스위치. 끄면 입력창 위의 패널 안에서 굴립니다. */
const STAGE_KEY = 'stage-enabled';

const toggle = document.querySelector<HTMLButtonElement>('#toggle');
const state = document.querySelector<HTMLElement>('#state');
const stageToggle = document.querySelector<HTMLButtonElement>('#stage-toggle');
const stageState = document.querySelector<HTMLElement>('#stage-state');
const rules = document.querySelector<HTMLOListElement>('#rules');
const luck = document.querySelector<HTMLElement>('#luck');

function renderRules(): void {
  if (!rules) return;
  rules.innerHTML = [...ANSWERS]
    .reverse()
    .map((a) => {
      const faces = a.from === a.to ? `${a.from}` : `${a.from}~${a.to}`;
      return `<li><span class="faces">${faces}</span><span class="name">${a.name}</span><span class="note">${a.note}</span></li>`;
    })
    .join('');
  if (luck) {
    luck.textContent =
      `운은 날마다 하나 채워지고, 아까운 실패나 대성공이 나온 메시지를 보내면 하나 더 얻어요(최대 ${MAX_LUCK}개). ` +
      `굴리기 전에 운을 걸면 주사위를 하나 더 굴려 높은 눈을 써요. ` +
      `대실패가 나온 메시지를 보내면 다음 굴림에 액운이 붙어, 주사위 둘 가운데 낮은 눈을 써요. 운을 걸면 액운을 씻을 수 있어요.`;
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

async function main(): Promise<void> {
  renderRules();
  const items = await chrome.storage.local.get([ENABLED_KEY, STAGE_KEY]);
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
}

void main();
