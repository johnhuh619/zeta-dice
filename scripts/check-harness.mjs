// 연습용 페이지(harness/index.html)를 실제 Chromium에서 열어 PRD 8장 4, 5, 6번과 주변 동작을 확인합니다.
// 먼저 npm run build를 실행해 주세요. 화면은 artifacts/에 저장합니다.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './browser.mjs';

// 모델에 보내는 지문은 세 가지입니다. 실패 쪽 셋은 fail, 겨우 성공은 open, 성공과 대성공은 clean을 씁니다.
const VERDICT = {
  fail: '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않은 채다.]',
  open: '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지긴 했지만 완전하지는 않다. 아직 풀리지 않은 것이 하나 남아 있다.]',
  clean: '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 조건이나 되묻기 없이 시도한 일이 이루어져 있다.]',
};
const url = pathToFileURL(resolve('harness/index.html')).href;
/** 연습용 페이지에 처음부터 있는 말풍선의 지문입니다. 예전 문장이라, 지난 말풍선에도 배지가 붙는지 함께 확인합니다. */
const SEED_VERDICT = '[판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]';
mkdirSync('artifacts', { recursive: true });

let failures = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? '통과' : '실패'}  ${label}${detail ? ` (${detail})` : ''}`);
};
const section = (title) => console.log(`\n[${title}]`);

const browser = await launch();
const context = await browser.newContext({ viewport: { width: 760, height: 820 } });
// 결과를 정해 두려고 주사위 난수를 고정합니다. 값 v는 눈 (v % 12) + 1이 됩니다.
await context.addInitScript(() => {
  const original = crypto.getRandomValues.bind(crypto);
  window.__forcedFaces = [];
  crypto.getRandomValues = (array) => {
    if (array instanceof Uint32Array && array.length === 1 && window.__forcedFaces.length) {
      array[0] = window.__forcedFaces.shift() - 1;
      return array;
    }
    return original(array);
  };
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto(url);
await page.evaluate(() => localStorage.clear());
await page.reload();

const textarea = page.locator('[data-testid="composer-input-box"] textarea');
const diceButton = page.locator('zeta-dice-button button');
const panel = page.locator('zeta-dice-panel .panel');
const stored = () =>
  page.evaluate(() => window.__harnessChrome.dump()[`room:${window.__harnessChrome.currentRoom()}`] ?? {});
const forceFace = (face) => page.evaluate((f) => window.__forcedFaces.push(f), face);
const badgeCount = () => page.locator('zeta-dice-badge').count();
const statusText = () => panel.locator('.status').textContent();
// 맞굴림은 상대의 주사위부터 뽑습니다. 액운이 붙으면 상대 눈을 둘(foe2), 운을 걸면 내 눈을 둘(second) 정해 둡니다.
async function rollWith(foe, me, { bet = false, second = 1, foe2 } = {}) {
  await forceFace(foe);
  if (foe2 !== undefined) await forceFace(foe2);
  await forceFace(me);
  if (bet) await forceFace(second);
  if (!(await panel.isVisible())) await diceButton.click();
  if (bet) await panel.locator('[data-action="toggle-bet"]').click();
  await panel.locator('[data-action="roll"]').click();
  await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
}
async function send() {
  await page.locator('[data-testid="chat-send-button"]').click();
  await page.waitForTimeout(400);
}

section('준비');
await diceButton.waitFor();
check((await page.locator('zeta-dice-button').count()) === 1, '주사위 버튼이 하나 보여요');
check((await badgeCount()) === 1, '스냅샷의 지난 말풍선 지문에 배지가 붙어요');

section('빈 입력창');
await diceButton.click();
check((await panel.textContent()).includes('시도를 먼저 써 주세요'), '빈 입력창이면 "시도를 먼저 써 주세요"를 보여 줘요');
check((await panel.locator('[data-action="roll"]').count()) === 0, '빈 입력창에서는 굴리기 버튼이 없어요');
await page.keyboard.press('Escape');
check(!(await panel.isVisible()), 'Esc로 패널이 닫혀요');

section('수용 기준 4: 시도 입력 → 패널 → 굴리기 → 지문 삽입 → 전송 → 배지 → 운 증가');
const attempt = '*"주말에 영화 보러 가자"라고 넌지시 청한다.*';
await textarea.fill(attempt);
await diceButton.click();
const pcts = await panel.locator('.odds .pct').allTextContents();
check(pcts.join(',') === '7%,24%,23%,15%,24%,7%', '운 없이 맞굴림의 확률을 보여 줘요(대성공부터)', pcts.join(','));
const ranges = await panel.locator('.odds .range').allTextContents();
check(ranges.join(',') === '+8 이상,+3~+7,0~+2,-1~-2,-3~-7,-8 이하', '등급마다 차이 구간(내 눈 - 상대 눈)을 보여 줘요', ranges.join(','));
check((await panel.locator('.summary').textContent()) === '성공 54%실패 46%상대와 맞굴림', '패널 머리에 성공과 실패의 확률을 한 줄로 보여 줘요', await panel.locator('.summary').textContent());
const readyHeight = (await panel.boundingBox())?.height ?? 999;
check(readyHeight <= 240, '굴리기 전 패널의 높이가 240px을 넘지 않아요', String(readyHeight));
// 하루의 첫 굴림 전에는 운이 하나 채워집니다(패널을 여는 순간).
check(!(await panel.locator('[data-action="toggle-bet"]').isDisabled()), '하루의 첫 굴림에는 운 하나가 채워져 있어 걸 수 있어요');
await page.waitForTimeout(150);
let room = await stored();
check(room.luck === 1 && /^\d{4}-\d{2}-\d{2}$/.test(room.luckDay ?? ''), '채운 운과 채운 날짜가 저장돼요', JSON.stringify({ luck: room.luck, luckDay: room.luckDay }));
await page.waitForTimeout(250);
await page.screenshot({ path: 'artifacts/1-ready.png' });

await forceFace(5);
await forceFace(4);
// 연출 시간은 페이지 안에서 잽니다: 굴리기 클릭부터 결과가 나오고 1, 12 연출(0.34초)이 끝날 때까지.
const timing = page.evaluate(
  () =>
    new Promise((done) => {
      const host = document.querySelector('zeta-dice-panel').shadowRoot;
      let start = 0;
      host.addEventListener('click', () => (start = performance.now()), { capture: true, once: true });
      const poll = () => {
        const answer = host.querySelector('.answer:not(.waiting)');
        if (start && answer) done(performance.now() - start + 340);
        else requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);
    }),
);
await panel.locator('[data-action="roll"]').click();
const rollMs = Math.round(await timing);
check(rollMs <= 1200, '굴림 연출이 1.2초 안에 끝나요(1, 12 연출 포함)', `${rollMs}ms`);
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await panel.locator('.answer').textContent()) === '아까운 실패', '상대 5 대 나 4(차이 -1)는 "아까운 실패"예요');
check((await panel.locator('.detail').textContent()) === '5 대 4 · 차이 -1', '두 눈과 차이를 함께 보여 줘요', await panel.locator('.detail').textContent());
check((await panel.locator('.gain').textContent()).includes('운을 하나 얻어요'), '이 결과에 따라오는 규칙(운 하나)을 알려 줘요');
check((await statusText()).includes('지문을 붙였어요'), '지문을 붙였다고 알려 줘요', await statusText());
check((await textarea.inputValue()) === `${attempt} ${VERDICT.fail}`, '입력창 끝에 공백 한 칸과 지문이 붙어요(실패 쪽은 모두 같은 지문)');
check((await page.evaluate(() => window.__harness.appValue())) === `${attempt} ${VERDICT.fail}`, '앱(연습용 페이지)이 값을 인식했어요');
const caret = await textarea.evaluate((t) => [t.selectionStart, t.selectionEnd, document.activeElement === t]);
check(caret[0] === attempt.length && caret[1] === attempt.length && caret[2], '포커스가 입력창으로 가고 커서가 지문 앞에 있어요', caret.join(','));
check((await panel.locator('[role="status"]').textContent()).includes('상대 5 대 나 4'), 'aria-live로 두 눈과 결과를 알려요');
await page.screenshot({ path: 'artifacts/2-result.png' });

await page.mouse.click(5, 300);
check(!(await panel.isVisible()), '바깥을 누르면 패널이 닫혀요');
await diceButton.click();
check((await panel.locator('[data-action="roll"]').count()) === 0, '대기 중인 판정이 있으면 새로 굴릴 수 없어요');
check((await panel.locator('.answer').textContent()) === '아까운 실패', '버튼을 누르면 같은 결과를 다시 보여 줘요');
await page.keyboard.press('Escape');

const badgesBefore = await badgeCount();
await send();
check((await textarea.inputValue()) === '', '전송하면 입력창이 비어요');
check((await badgeCount()) === badgesBefore + 1, '보낸 말풍선에 배지가 붙어요');
const lastUser = page.locator('[data-key^="message-MESSAGE-h"]').last();
check((await lastUser.locator('zeta-dice-badge').count()) === 1, '보낸 말풍선의 배지는 하나예요');
await page.waitForTimeout(300);
check((await lastUser.locator('zeta-dice-badge').getAttribute('data-label')) === '아까운 실패|5 대 4', '배지에 답 이름과 두 눈이 보여요(답 이름은 굴림 기록에서 가져와요)');
check((await lastUser.textContent()).includes(VERDICT.fail), '원래 지문 글자는 말풍선에 그대로 남아 있어요(복사, 낭독기)');
room = await stored();
check(room.luck === 2 && room.pending === null, '"아까운 실패"를 보내 운이 하나 늘고(1 → 2) 대기가 풀렸어요', JSON.stringify({ luck: room.luck, pending: room.pending }));
await page.screenshot({ path: 'artifacts/3-sent.png' });

section('수용 기준 5: 입력 영역을 통째로 다시 그려도 버튼은 하나');
for (let i = 0; i < 3; i++) {
  await page.locator('[data-tool="redraw"]').click();
  await page.waitForTimeout(80);
}
check((await page.locator('zeta-dice-button').count()) === 1, '세 번 다시 그린 뒤에도 주사위 버튼이 하나예요');
const placed = await page.evaluate(() => {
  const host = document.querySelector('zeta-dice-button');
  const send = document.querySelector('[data-testid="chat-send-button"]');
  return host?.nextElementSibling?.contains(send) === true && host.closest('[data-testid="composer-input-box"]') !== null;
});
check(placed, '버튼이 새 입력 상자의 전송 버튼 바로 앞에 있어요');
const size = await diceButton.boundingBox();
check(size?.width === 32 && size?.height === 32, '버튼 크기가 32px이에요', `${size?.width}x${size?.height}`);

section('수용 기준 6: 말풍선을 지웠다 다시 만들어도 배지는 한 번만');
const verdictBubbles = await page.evaluate(
  (vs) => [...document.querySelectorAll('[data-key]')].filter((el) => vs.some((v) => el.textContent.includes(v))).length,
  [...Object.values(VERDICT), SEED_VERDICT],
);
for (let i = 0; i < 3; i++) {
  await page.locator('[data-tool="recreate"]').click();
  await page.waitForTimeout(80);
}
const perItem = await page.evaluate(() =>
  [...document.querySelectorAll('[data-key]')].map((el) => el.querySelectorAll('zeta-dice-badge').length),
);
check(Math.max(...perItem) === 1, '어느 말풍선에도 배지가 두 개 붙지 않아요', perItem.join(','));
check((await badgeCount()) === verdictBubbles, '지문이 있는 말풍선마다 배지가 하나씩 다시 붙어요', `${await badgeCount()}/${verdictBubbles}`);
check(
  (await page.locator('[data-key^="message-MESSAGE-h"] zeta-dice-badge').last().getAttribute('data-label')) === '아까운 실패|5 대 4',
  '다시 만든 말풍선에도 두 눈이 보여요',
);

section('운 걸기와 12');
await textarea.fill('*문을 박차고 들어간다.*');
await diceButton.click();
await panel.locator('[data-action="toggle-bet"]').click();
const betPcts = await panel.locator('.odds .pct').allTextContents();
check(betPcts.join(',') === '12%,34%,25%,13%,15%,2%', '운을 걸면 확률이 바뀌어요(내 주사위 둘 가운데 높은 눈)', betPcts.join(','));
await page.screenshot({ path: 'artifacts/4-bet.png' });
await forceFace(3);
await forceFace(4);
await forceFace(12);
await panel.locator('[data-action="roll"]').click();
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await panel.locator('.answer').textContent()) === '대성공', '내 눈 4와 12 가운데 높은 12를 써서 상대 3과 차이 +9, "대성공"이에요');
check((await panel.locator('.detail').textContent()).startsWith('3 대 12 · 차이 +9'), '두 눈과 차이를 함께 보여 줘요', await panel.locator('.detail').textContent());
const pair = await panel.locator('.duel .die').evaluateAll((dice) =>
  dice.map((d) => `${d.querySelector('b').textContent}${d.hasAttribute('data-dropped') ? ':버림' : ''}${d.getAttribute('data-crit') === 'high' ? ':크게' : ''}`),
);
check(pair.join(',') === '3,4:버림,12:크게', '상대 주사위와 내 주사위 둘을 보여 주고, 쓰지 않은 쪽은 흐리게, 대성공은 다른 연출로 보여 줘요', pair.join(','));
room = await stored();
check(room.luck === 1 && room.pending?.second === 12, '건 운은 굴리는 순간 소모돼요(2 → 1)', JSON.stringify({ luck: room.luck }));
await page.screenshot({ path: 'artifacts/5-twelve.png' });
await page.keyboard.press('Escape');
await send();
room = await stored();
check(room.luck === 2 && room.pending === null, '"대성공"을 보내면 운을 하나 얻어요(1 → 2)', JSON.stringify({ luck: room.luck }));

section('주입 방법 2: 브라우저 입력만 인식하는 앱');
await page.evaluate(() => window.__harness.setInputMode('trusted'));
await textarea.focus();
await page.keyboard.type('살금살금 다가간다');
await rollWith(6, 7);
check((await statusText()).includes('지문을 붙였어요'), 'value setter가 무시되면 execCommand로 붙여요');
check((await page.evaluate(() => window.__harness.appValue())).endsWith(VERDICT.open), '앱이 지문을 인식했어요("겨우 성공"의 지문)');
await page.keyboard.press('Escape');
await send();
room = await stored();
check(room.luck === 2, '"겨우 성공"을 보내면 운은 그대로예요', JSON.stringify({ luck: room.luck }));

section('모두 실패: 키 입력만 인식하는 앱');
await page.evaluate(() => window.__harness.setInputMode('keys'));
await textarea.focus();
await page.keyboard.type('abc');
await rollWith(10, 1);
const fallback = await statusText();
check(/복사해 뒀어요|복사해서/.test(fallback), '붙이지 못하면 복사하거나 직접 복사하라고 안내해요', fallback);
check((await panel.locator('.verdict-copy').textContent()) === VERDICT.fail, '붙여넣을 지문을 보여 줘요');
check((await panel.locator('.side[data-side="me"] .die').getAttribute('data-crit')) === 'low', '대실패는 내 주사위에 다른 연출(data-crit=low)을 써요');
check((await panel.locator('.gain').textContent()).includes('액운'), '"대실패"를 보내면 액운이 붙는다고 알려 줘요');
check(!(await page.evaluate(() => window.__harness.appValue())).includes('[판정'), '앱의 값은 그대로예요');
await page.screenshot({ path: 'artifacts/6-fallback.png' });

section('내려놓기');
await panel.locator('[data-action="ask-drop"]').click();
check((await panel.textContent()).includes('건 운은 돌아오지 않고'), '내려놓기 전에 한 번 더 물어요');
await panel.locator('[data-action="drop"]').click();
await page.waitForTimeout(100);
room = await stored();
check(room.pending === null && room.luck === 2 && room.curse === undefined, '내려놓으면 대기가 풀리고, 보내지 않았으니 액운도 붙지 않아요', JSON.stringify({ luck: room.luck, curse: room.curse }));
check(room.history.at(-1)?.outcome === 'dropped', '기록에 내려놓은 굴림이 남아요');
await page.keyboard.press('Escape');
await page.evaluate(() => window.__harness.setInputMode('all'));

section('내려놓고 다시 굴려도 지문은 하나만');
const countVerdicts = async () => ((await textarea.inputValue()).match(/\[판정:/g) ?? []).length;
await textarea.fill('*문을 살짝 밀어 본다.*');
await rollWith(4, 3);
check((await countVerdicts()) === 1, '굴리면 지문이 하나 붙어요');
await panel.locator('[data-action="ask-drop"]').click();
await panel.locator('[data-action="drop"]').click();
await page.waitForTimeout(400);
check((await textarea.inputValue()) === '*문을 살짝 밀어 본다.*', '내려놓으면 입력창의 지문이 걷히고 쓴 글만 남아요', await textarea.inputValue());
await rollWith(4, 9);
check((await textarea.inputValue()) === '*문을 살짝 밀어 본다.* ' + VERDICT.clean, '다시 굴리면 새 지문 하나만 붙어요', await textarea.inputValue());
await panel.locator('[data-action="ask-drop"]').click();
await panel.locator('[data-action="drop"]').click();
await page.waitForTimeout(400);
await page.keyboard.press('Escape');
await textarea.fill('');

section('새로고침해도 결과가 잠겨 있어요');
await textarea.fill('*몰래 쪽지를 건넨다.*');
await rollWith(4, 9);
await page.reload();
await diceButton.waitFor();
await diceButton.click();
check((await panel.locator('.answer').textContent()) === '성공', '새로고침 뒤에도 같은 판정을 보여 줘요');
check((await statusText()).includes('지워졌어요'), '입력창에 지문이 없으면 다시 붙일 수 있다고 알려요');
await textarea.fill('*몰래 쪽지를 건넨다.*');
await diceButton.click();
await diceButton.click();
await panel.locator('[data-action="reinsert"]').click();
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await textarea.inputValue()).endsWith(VERDICT.clean), '"지문 다시 붙이기"로 같은 결과를 다시 넣어요');
await page.keyboard.press('Escape');
await textarea.press('Enter');
await page.waitForTimeout(400);
room = await stored();
check(room.pending === null, 'Enter로 보내도 전송을 확인해요');

section('360px, 연출 줄이기, 입력 막힘, 광고');
await page.setViewportSize({ width: 360, height: 720 });
await page.locator('[data-tool="width"]').selectOption('360');
await textarea.fill('넌지시 묻는다');
await diceButton.click();
const fits = await panel.evaluate((el) => {
  const r = el.getBoundingClientRect();
  const rows = [...el.querySelectorAll('.odds li, .luck, .roll')].every((n) => n.scrollWidth <= n.clientWidth + 1);
  return r.left >= 0 && r.right <= window.innerWidth && el.scrollWidth <= el.clientWidth && rows;
});
check(fits, '프레임 너비 360px에서도 패널 내용이 잘리지 않아요');
await page.waitForTimeout(250);
await page.screenshot({ path: 'artifacts/7-narrow.png' });
await page.emulateMedia({ reducedMotion: 'reduce' });
await forceFace(5);
await forceFace(5);
const quickStart = Date.now();
await panel.locator('[data-action="roll"]').click();
await panel.locator('.answer:not(.waiting)').waitFor();
check(Date.now() - quickStart < 300, '연출 줄이기가 켜져 있으면 결과만 바로 보여 줘요', `${Date.now() - quickStart}ms`);
await page.waitForTimeout(400);
await page.keyboard.press('Escape');
await diceButton.click();
// 패널이 열린 채로 광고 안내가 뜨는 경우입니다. 도구 버튼을 스크립트로 눌러 패널이 닫히지 않게 합니다.
await page.evaluate(() => document.querySelector('[data-tool="ad"]').click());
const covered = await page.evaluate(() => {
  const host = document.querySelector('zeta-dice-panel');
  if (!host) return false;
  const r = host.shadowRoot.querySelector('.panel').getBoundingClientRect();
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return top?.closest('.ad-overlay') !== null;
});
check(covered, '광고 안내가 덮으면 패널이 그 위로 올라오지 않아요');
await page.locator('[data-close-ad]').click();
await page.keyboard.press('Escape');
await page.locator('[data-tool="disable"]').click();
await diceButton.click();
await panel.waitFor();
check((await statusText()).includes('지금은 입력할 수 없어요'), '입력창이 비활성이면 "지금은 입력할 수 없어요"를 보여 줘요', await statusText());
await panel.locator('[data-action="ask-drop"]').click();
await panel.locator('[data-action="drop"]').click();
check((await panel.textContent()).includes('지금은 입력할 수 없어요'), '대기가 없을 때도 입력이 막혔다고 알려요');
await page.keyboard.press('Escape');
await page.locator('[data-tool="disable"]').click();

section('끄기와 켜기');
const bubbleHtml = await page.evaluate(() => document.querySelector('[data-index="24"] p').innerHTML);
await page.evaluate(() => chrome.storage.local.set({ enabled: false }));
await page.waitForTimeout(200);
check((await page.locator('zeta-dice-button, zeta-dice-badge, zeta-dice-panel').count()) === 0, '끄면 버튼과 배지가 사라져요');
const restored = await page.evaluate(() => document.querySelector('[data-index="24"] p').innerHTML);
check(restored.endsWith(SEED_VERDICT) && !restored.includes('zeta-dice'), '끄면 말풍선 글이 원래대로 돌아와요');
await page.evaluate(() => chrome.storage.local.set({ enabled: true }));
await page.waitForTimeout(200);
check((await page.locator('zeta-dice-button').count()) === 1 && (await badgeCount()) > 0, '다시 켜면 버튼과 배지가 돌아와요');
check(bubbleHtml.includes('zeta-dice-badge'), '(참고) 켜져 있을 때는 배지가 들어가 있었어요');

section('한글 조합 중에 누르기');
await page.emulateMedia({ reducedMotion: 'no-preference' });
await textarea.fill('');
await textarea.click();
const cdp = await context.newCDPSession(page);
await cdp.send('Input.insertText', { text: '안녕' });
await cdp.send('Input.imeSetComposition', { text: '하', selectionStart: 1, selectionEnd: 1 });
await diceButton.click();
await forceFace(3);
await forceFace(6);
await panel.locator('[data-action="roll"]').click();
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await textarea.inputValue()).startsWith('안녕하 [판정: 이 시도는 성공한다.'), '조합 중이던 마지막 글자가 사라지지 않아요', await textarea.inputValue());
await page.keyboard.press('Escape');
await send();


section('방마다 따로 저장');
await page.locator('[data-tool="room"]').selectOption('harness-room-b');
await page.waitForTimeout(200);
await textarea.fill('방 B에서 굴린다');
await rollWith(1, 3);
await page.keyboard.press('Escape');
const all = await page.evaluate(() => window.__harnessChrome.dump());
check(all['room:harness-room-b']?.pending?.final === 3 && all['room:harness-room-a']?.pending === null, '방 B의 판정은 방 A와 따로 저장돼요');

section('날마다 채워지는 운');
await page.locator('[data-tool="room"]').selectOption('harness-room-a');
await page.waitForTimeout(200);
const today = (await stored()).luckDay;
// 같은 날 운을 다 쓴 상태: 다시 채워 주지 않습니다.
await page.evaluate((day) => chrome.storage.local.set({ 'room:harness-room-a': { luck: 0, luckDay: day, pending: null, history: [] } }), today);
await page.waitForTimeout(200);
await textarea.fill('같은 날 다시 굴린다');
await diceButton.click();
check(await panel.locator('[data-action="toggle-bet"]').isDisabled(), '같은 날 운을 다 썼으면 다시 채워 주지 않아요');
await page.keyboard.press('Escape');
// 날이 바뀐 상태: 첫 굴림 전에 하나를 채웁니다.
await page.evaluate(() => chrome.storage.local.set({ 'room:harness-room-a': { luck: 0, luckDay: '2000-01-01', pending: null, history: [] } }));
await page.waitForTimeout(200);
await diceButton.click();
check(!(await panel.locator('[data-action="toggle-bet"]').isDisabled()), '날이 바뀌면 운을 하나 채워 줘요');
await page.waitForTimeout(150);
room = await stored();
check(room.luck === 1 && room.luckDay === today, '채운 뒤의 운과 날짜가 저장돼요', JSON.stringify({ luck: room.luck, luckDay: room.luckDay }));
// 운이 남아 있는 채로 날이 바뀐 상태: 더해 주지 않습니다.
await page.keyboard.press('Escape');
await page.evaluate(() => chrome.storage.local.set({ 'room:harness-room-a': { luck: 2, luckDay: '2000-01-01', pending: null, history: [] } }));
await page.waitForTimeout(200);
await diceButton.click();
await page.waitForTimeout(150);
room = await stored();
check(room.luck === 2 && room.luckDay === today, '운이 남아 있으면 더해 주지 않고 날짜만 바꿔요', JSON.stringify({ luck: room.luck, luckDay: room.luckDay }));
await page.keyboard.press('Escape');

section('액운: 대실패의 "하나 더"는 다음 굴림에 실려요');
await page.evaluate((day) => chrome.storage.local.set({ 'room:harness-room-a': { luck: 1, luckDay: day, pending: null, history: [] } }), today);
await page.waitForTimeout(200);
await textarea.fill('*난간 위로 뛰어오른다.*');
await rollWith(10, 1);
check((await panel.locator('.answer').textContent()) === '대실패', '상대 10 대 나 1(차이 -9)은 "대실패"예요');
await page.keyboard.press('Escape');
await send();
room = await stored();
check(room.curse === true && room.luck === 1 && room.pending === null, '"대실패"를 보내면 액운이 붙고 운은 그대로예요', JSON.stringify({ luck: room.luck, curse: room.curse }));
await textarea.fill('*다시 한 번 뛰어오른다.*');
await diceButton.click();
check((await panel.locator('.curse').textContent()).includes('상대 주사위가 하나 더'), '굴리기 전에 액운이 붙었다고 알려 줘요');
const cursePcts = await panel.locator('.odds .pct').allTextContents();
check(cursePcts.join(',') === '2%,15%,21%,16%,34%,12%', '액운이 붙으면 확률이 바뀌어요(상대 주사위 둘 가운데 높은 눈)', cursePcts.join(','));
await panel.locator('[data-action="toggle-bet"]').click();
const washedPcts = await panel.locator('.odds .pct').allTextContents();
check(washedPcts.join(',') === '7%,24%,23%,15%,24%,7%', '운을 걸면 액운과 서로 지워져 하나씩 굴리는 확률로 돌아와요', washedPcts.join(','));
await panel.locator('[data-action="toggle-bet"]').click();
await page.waitForTimeout(250);
await page.screenshot({ path: 'artifacts/8-curse.png' });
await forceFace(3);
await forceFace(11);
await forceFace(6);
await panel.locator('[data-action="roll"]').click();
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await panel.locator('.answer').textContent()) === '실패', '상대 눈 3과 11 가운데 높은 11을 써서 나 6과 차이 -5, "실패"예요');
check((await panel.locator('.detail').textContent()).startsWith('11 대 6 · 차이 -5'), '두 눈과 차이를 함께 보여 줘요', await panel.locator('.detail').textContent());
const cursedPair = await panel.locator('.duel .die').evaluateAll((dice) =>
  dice.map((d) => `${d.querySelector('b').textContent}${d.hasAttribute('data-dropped') ? ':버림' : ''}`),
);
check(cursedPair.join(',') === '3:버림,11,6', '상대 주사위 가운데 쓰지 않은 낮은 눈을 흐리게 보여 줘요', cursedPair.join(','));
await page.screenshot({ path: 'artifacts/9-curse-result.png' });
await page.keyboard.press('Escape');
await send();
room = await stored();
check(room.curse === undefined && room.pending === null && room.luck === 1, '액운이 붙은 굴림을 보내면 액운이 사라져요', JSON.stringify({ luck: room.luck, curse: room.curse }));
await page.waitForTimeout(300);
check(
  (await page.locator('[data-key^="message-MESSAGE-h"] zeta-dice-badge').last().getAttribute('data-label')) === '실패|11 대 6',
  '배지에는 양쪽에서 쓰인 눈이 보여요',
);

section('인카운터: 기본은 켜짐. 키가 없으면 기기 안의 기본 규칙으로 작게만 알려요');
// 판단 모델은 부르지 않습니다. 연습용 대역이 정해 둔 점수를 돌려주게 합니다.
// 대역의 처음 답은 "키가 없음"이라, 프레임은 이 기기 안의 기본 규칙으로 판단합니다.
const SCORES = {
  // 따지며 몰아붙임: 강한 대립
  clash: { closed: 0.05, demand: 0.95, force: 0.9, account: 0.8, sanction: 0.2, stakes: 0.7, inner: 0.9, threat: 0.1, danger: 0.05 },
  // 몰아붙이지 않고 속마음만 물음: 약한 기회
  chance: { closed: 0.05, demand: 0.95, force: 0.2, account: 0.1, sanction: 0.05, stakes: 0.7, inner: 0.95, threat: 0.05, danger: 0.03 },
  // 숨 고르기
  calm: { closed: 0.4, demand: 0.2, force: 0.1, account: 0.1, sanction: 0.05, stakes: 0.3, inner: 0.3, threat: 0.05, danger: 0.03 },
};
const setJudge = (scores) => page.evaluate((scores) => window.__harnessChrome.setJudge({ ok: true, scores }), scores);
const setJudgeReply = (reply) => page.evaluate((reply) => window.__harnessChrome.setJudge(reply), reply);
const judged = () => page.evaluate(() => window.__harnessChrome.judged());
const encounterStored = () => page.evaluate(() => window.__harnessChrome.dump()['enc:' + window.__harnessChrome.currentRoom()]);
const lastStatus = () => page.evaluate(() => window.__harnessChrome.dump()['encounter-status']);
/** 가짜 제타가 다음 답변에 쓸 대사. undefined면 처음 대사("...그래, 알았어.")로 돌아갑니다. */
const setReplyText = (line) => page.evaluate((line) => (window.__harnessReply = line), line);
const PRESSING = '너 나 가지고 노는 거야, 아니면 진짜 좋아하는 거야? 둘 중 하나만 대답해. 지금.';
const buttonEncounter = async () => {
  const kind = await diceButton.getAttribute('data-encounter');
  return kind ? kind + ':' + (await diceButton.getAttribute('data-level')) : null;
};
// 가짜 제타는 보낸 지 0.5초 뒤에 답변을 쓰기 시작해 0.6초 뒤에 다 씁니다. 그 뒤 0.6초 그대로면 묻습니다.
const replySettles = () => page.waitForTimeout(1900);
await setReplyText('광어 좋아? 우럭은?');
await textarea.fill('저녁 메뉴를 묻는다');
await send();
await replySettles();
check((await buttonEncounter()) === null, '키가 없어도 가벼운 물음에는 띄우지 않아요', await buttonEncounter());
let status = await lastStatus();
check(status?.by === 'local' && status?.verdict === 'none', '마지막 판단에 기본 규칙이 승부처가 아니라고 봤다고 적어요', JSON.stringify(status));

await setReplyText(PRESSING);
await textarea.fill('말을 돌린다');
await send();
await replySettles();
check((await buttonEncounter()) === 'chance:weak', '키가 없어도 몰아붙이는 답변이면 속이 빈 기회의 점이 켜져요', await buttonEncounter());
let encounter = await encounterStored();
check(encounter.active?.fx === false && encounter.active?.level === 'weak', '기본 규칙은 작게만 알리고 등장 연출을 쓰지 않아요', JSON.stringify(encounter.active));
status = await lastStatus();
check(status?.by === 'local' && status?.verdict === 'chance' && status?.level === 'weak' && !status?.modelError, '마지막 판단에 기본 규칙이 판단했다고 적어요', JSON.stringify(status));
await page.screenshot({ path: 'artifacts/10-encounter-local.png' });

await page.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': false }));
await page.waitForTimeout(200);
check((await buttonEncounter()) === null, '팝업에서 끄면 떠 있던 알림을 거둬요');
const askedWhileOn = (await judged()).length;
await textarea.fill('그냥 인사한다');
await send();
await replySettles();
check((await judged()).length === askedWhileOn, '끄면 판단을 부탁하지 않아요');
check((await buttonEncounter()) === null, '끄면 몰아붙이는 답변에도 버튼이 그대로예요');

// 키를 넣은 것처럼 대역이 판단 모델의 점수를 돌려주게 합니다.
await setReplyText(undefined);
await setJudge(SCORES.clash);
await page.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': true }));
await page.waitForTimeout(200);
const askedBefore = (await judged()).length;
await textarea.fill('택시에서 내리자고 한다');
await send();
await replySettles();
let asked = await judged();
check(asked.length === askedBefore + 1 && asked.at(-1).includes('알았어') && !asked.at(-1).includes('택시'), '방금 도착한 캐릭터의 답변만 판단을 부탁해요', JSON.stringify(asked.slice(askedBefore)));
check((await buttonEncounter()) === 'clash:strong', '몰아붙이는 답변이면 주사위 버튼에 대립의 점이 켜져요', await buttonEncounter());
check(/대립/.test((await diceButton.getAttribute('aria-label')) ?? ''), '버튼의 설명에 종류가 들어가요', await diceButton.getAttribute('aria-label'));
encounter = await encounterStored();
check(encounter.active?.fx === true, '처음 뜬 강한 인카운터는 등장 연출을 써요', JSON.stringify(encounter.active));
status = await lastStatus();
check(status?.by === 'model' && status?.verdict === 'clash' && status?.level === 'strong', '판단 모델이 판단하면 마지막 판단에 그렇게 적어요', JSON.stringify(status));
await page.screenshot({ path: 'artifacts/10-encounter.png' });

await textarea.fill('그냥 웃어넘긴다');
await send();
check((await buttonEncounter()) === null, '굴리지 않고 그냥 보내면 조용히 닫혀요');
encounter = await encounterStored();
check(encounter.active === null && encounter.ignoredFx === 1, '연출한 인카운터를 넘긴 것으로 세요', JSON.stringify(encounter));
await replySettles();
check((await judged()).length === askedBefore + 2, '넘긴 바로 다음 답변도 물어요');
encounter = await encounterStored();
check((await buttonEncounter()) === 'clash:strong' && encounter.active?.fx === false, '연달아 승부처면 낱말과 점은 띄우되 연출은 하지 않아요', JSON.stringify(encounter.active));

await textarea.fill('*급여 명세서를 내민다.*');
await rollWith(4, 9);
await page.keyboard.press('Escape');
check((await stored()).pending?.encounter === true, '인카운터가 떠 있을 때 굴린 판정은 큰 승부로 적어 둬요', JSON.stringify((await stored()).pending));
check((await stored()).pending?.encounterKind === 'clash', '그때 떠 있던 인카운터의 종류도 적어 둬요. 판이 그 색으로 굴림을 열어요', JSON.stringify((await stored()).pending));
encounter = await encounterStored();
check((await buttonEncounter()) === null, '굴리면 보내기 전에 바로 거둬요', await buttonEncounter());
check(encounter.active === null && encounter.ignoredFx === 0 && !encounter.recentFx.includes(true), '굴리면 넘긴 횟수와 연출 기록을 지워요', JSON.stringify(encounter));
await setJudge(SCORES.chance);
await send();
encounter = await encounterStored();
check(encounter.active === null && encounter.ignoredFx === 0, '굴린 판정을 보내도 끝난 상태 그대로예요', JSON.stringify(encounter));
await replySettles();
check((await buttonEncounter()) === 'chance:weak', '속마음만 묻는 답변이면 속이 빈 기회의 점이 켜져요', await buttonEncounter());
check((await encounterStored()).active?.fx === false, '약한 인카운터는 연출하지 않아요');

await setJudge(SCORES.calm);
await textarea.fill('저녁 뭐 먹을래');
await send();
await replySettles();
check((await judged()).length === askedBefore + 4 && (await buttonEncounter()) === null, '승부처가 아니면 띄우지 않아요');

// 판단 모델이 늦으면 그 턴은 기본 규칙이 대신합니다.
await setJudgeReply({ ok: false, reason: 'timeout' });
await setReplyText(PRESSING);
await textarea.fill('말을 돌린다');
await send();
await replySettles();
check((await buttonEncounter()) === 'chance:weak', '판단 모델이 답하지 않으면 기본 규칙으로 작게 알려요', await buttonEncounter());
status = await lastStatus();
check(status?.by === 'local' && status?.modelError === 'timeout', '마지막 판단에 기본 규칙이 대신했다고 적어요', JSON.stringify(status));
await setReplyText(undefined);
await setJudgeReply({ ok: false, reason: 'nokey' });
await page.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': false }));

section('콘솔');
check(errors.length === 0, '페이지 오류나 콘솔 오류가 없어요', errors.join(' | '));

await browser.close();
console.log(failures ? `\n실패 ${failures}개` : '\n모두 통과했어요.');
process.exit(failures ? 1 : 0);
