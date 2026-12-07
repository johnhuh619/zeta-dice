// 연습용 페이지(harness/index.html)를 실제 Chromium에서 열어 PRD 8장 4, 5, 6번과 주변 동작을 확인합니다.
// 먼저 npm run build를 실행해 주세요. 화면은 artifacts/에 저장합니다.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './browser.mjs';

const VERDICT = {
  noAnd: '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않았고, 상황이 전보다 나빠져 있다.]',
  no: '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않은 채다.]',
  yes: '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 조건이나 되묻기 없이 시도한 일이 이루어져 있다.]',
  yesBut: '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어져 있고, 작은 문제가 하나 생겨 있다.]',
  yesAnd: '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어져 있고, 뜻밖의 좋은 일이 하나 더 생겨 있다.]',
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
async function rollWith(face, { bet = false } = {}) {
  await forceFace(face);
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
check(pcts.join(',') === '8%,25%,25%,17%,17%,8%', '운 없이 확률을 보여 줘요(예, 그리고부터)', pcts.join(','));
check(await panel.locator('[data-action="toggle-bet"]').isDisabled(), '운이 없으면 운 걸기를 누를 수 없어요');
await page.waitForTimeout(250);
await page.screenshot({ path: 'artifacts/1-ready.png' });

await forceFace(2);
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
check((await panel.locator('.answer').textContent()) === '아니', '눈 2는 "아니"예요');
check((await statusText()).includes('지문을 붙였어요'), '지문을 붙였다고 알려 줘요', await statusText());
check((await textarea.inputValue()) === `${attempt} ${VERDICT.no}`, '입력창 끝에 공백 한 칸과 지문이 붙어요');
check((await page.evaluate(() => window.__harness.appValue())) === `${attempt} ${VERDICT.no}`, '앱(연습용 페이지)이 값을 인식했어요');
const caret = await textarea.evaluate((t) => [t.selectionStart, t.selectionEnd, document.activeElement === t]);
check(caret[0] === attempt.length && caret[1] === attempt.length && caret[2], '포커스가 입력창으로 가고 커서가 지문 앞에 있어요', caret.join(','));
check((await panel.locator('[role="status"]').textContent()).includes('주사위 결과 2'), 'aria-live로 결과를 알려요');
await page.screenshot({ path: 'artifacts/2-result.png' });

await page.mouse.click(5, 300);
check(!(await panel.isVisible()), '바깥을 누르면 패널이 닫혀요');
await diceButton.click();
check((await panel.locator('[data-action="roll"]').count()) === 0, '대기 중인 판정이 있으면 새로 굴릴 수 없어요');
check((await panel.locator('.answer').textContent()) === '아니', '버튼을 누르면 같은 결과를 다시 보여 줘요');
await page.keyboard.press('Escape');

const badgesBefore = await badgeCount();
await send();
check((await textarea.inputValue()) === '', '전송하면 입력창이 비어요');
check((await badgeCount()) === badgesBefore + 1, '보낸 말풍선에 배지가 붙어요');
const lastUser = page.locator('[data-key^="message-MESSAGE-h"]').last();
check((await lastUser.locator('zeta-dice-badge').count()) === 1, '보낸 말풍선의 배지는 하나예요');
await page.waitForTimeout(300);
check((await lastUser.locator('zeta-dice-badge').getAttribute('data-label')) === '아니|2', '배지에 답 이름과 눈이 보여요');
check((await lastUser.textContent()).includes(VERDICT.no), '원래 지문 글자는 말풍선에 그대로 남아 있어요(복사, 낭독기)');
let room = await stored();
check(room.luck === 1 && room.pending === null, '"아니"를 보내 운이 1이 되고 대기가 풀렸어요', JSON.stringify({ luck: room.luck, pending: room.pending }));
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
  (await page.locator('[data-key^="message-MESSAGE-h"] zeta-dice-badge').last().getAttribute('data-label')) === '아니|2',
  '다시 만든 말풍선에도 눈이 보여요',
);

section('운 걸기와 12');
await textarea.fill('*문을 박차고 들어간다.*');
await diceButton.click();
await panel.locator('[data-action="toggle-bet"]').click();
const betPcts = await panel.locator('.odds .pct').allTextContents();
check(betPcts.join(',') === '17%,25%,25%,17%,17%,0%', '운을 걸면 확률이 바뀌어요', betPcts.join(','));
await page.screenshot({ path: 'artifacts/4-bet.png' });
await forceFace(11);
await panel.locator('[data-action="roll"]').click();
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await panel.locator('.answer').textContent()) === '예, 그리고', '눈 11에 운 1을 더해 12, "예, 그리고"예요');
check((await panel.locator('.detail').textContent()).startsWith('눈 11 + 운 1 = 12'), '나온 눈과 최종 눈을 함께 보여 줘요');
check((await panel.locator('.die').getAttribute('data-crit')) === 'high', '12는 다른 연출(data-crit=high)을 써요');
room = await stored();
check(room.luck === 0, '건 운은 굴리는 순간 소모돼요');
await page.screenshot({ path: 'artifacts/5-twelve.png' });
await page.keyboard.press('Escape');
await send();
room = await stored();
check(room.luck === 0 && room.pending === null, '"예" 계열을 보내면 운이 늘지 않아요');

section('주입 방법 2: 브라우저 입력만 인식하는 앱');
await page.evaluate(() => window.__harness.setInputMode('trusted'));
await textarea.focus();
await page.keyboard.type('살금살금 다가간다');
await rollWith(7);
check((await statusText()).includes('지문을 붙였어요'), 'value setter가 무시되면 execCommand로 붙여요');
check((await page.evaluate(() => window.__harness.appValue())).endsWith(VERDICT.yesBut), '앱이 지문을 인식했어요');
await page.keyboard.press('Escape');
await send();

section('모두 실패: 키 입력만 인식하는 앱');
await page.evaluate(() => window.__harness.setInputMode('keys'));
await textarea.focus();
await page.keyboard.type('abc');
await rollWith(1);
const fallback = await statusText();
check(/복사해 뒀어요|복사해서/.test(fallback), '붙이지 못하면 복사하거나 직접 복사하라고 안내해요', fallback);
check((await panel.locator('.verdict-copy').textContent()) === VERDICT.noAnd, '붙여넣을 지문을 보여 줘요');
check((await panel.locator('.die').getAttribute('data-crit')) === 'low', '1은 다른 연출(data-crit=low)을 써요');
check(!(await page.evaluate(() => window.__harness.appValue())).includes('[판정'), '앱의 값은 그대로예요');
await page.screenshot({ path: 'artifacts/6-fallback.png' });

section('내려놓기');
await panel.locator('[data-action="ask-drop"]').click();
check((await panel.textContent()).includes('건 운은 돌아오지 않고'), '내려놓기 전에 한 번 더 물어요');
await panel.locator('[data-action="drop"]').click();
await page.waitForTimeout(100);
room = await stored();
check(room.pending === null && room.luck === 0, '내려놓으면 대기가 풀리고 운을 얻지 못해요');
check(room.history.at(-1)?.outcome === 'dropped', '기록에 내려놓은 굴림이 남아요');
await page.keyboard.press('Escape');
await page.evaluate(() => window.__harness.setInputMode('all'));

section('새로고침해도 결과가 잠겨 있어요');
await textarea.fill('*몰래 쪽지를 건넨다.*');
await rollWith(9);
await page.reload();
await diceButton.waitFor();
await diceButton.click();
check((await panel.locator('.answer').textContent()) === '예', '새로고침 뒤에도 같은 판정을 보여 줘요');
check((await statusText()).includes('지워졌어요'), '입력창에 지문이 없으면 다시 붙일 수 있다고 알려요');
await textarea.fill('*몰래 쪽지를 건넨다.*');
await diceButton.click();
await diceButton.click();
await panel.locator('[data-action="reinsert"]').click();
await panel.locator('.status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
check((await textarea.inputValue()).endsWith(VERDICT.yes), '"지문 다시 붙이기"로 같은 결과를 다시 넣어요');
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
await rollWith(3);
await page.keyboard.press('Escape');
const all = await page.evaluate(() => window.__harnessChrome.dump());
check(all['room:harness-room-b']?.pending?.final === 3 && all['room:harness-room-a']?.pending === null, '방 B의 판정은 방 A와 따로 저장돼요');

section('콘솔');
check(errors.length === 0, '페이지 오류나 콘솔 오류가 없어요', errors.join(' | '));

await browser.close();
console.log(failures ? `\n실패 ${failures}개` : '\n모두 통과했어요.');
process.exit(failures ? 1 : 0);
