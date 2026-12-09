// 일곱 묶음으로 줄인 등장 연출을 한 장(d-groups.png)으로 모읍니다. 저장소 루트에서 실행합니다.
//   (prototypes 폴더에서 python3 -m http.server 8766 을 띄운 뒤) node docs/작업-기록/시안/encounter/take-shots-d-groups.mjs
import { launch } from '../../../../scripts/browser.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const out = 'docs/작업-기록/시안/encounter/shots';
mkdirSync(out, { recursive: true });
// [대표로 누를 장르, 묶음 이름, 덮는 장르, 찍을 시점(ms)]
const groups = [
  ['romance', '두근', '일상/로맨스 · BL', 430],
  ['modern-fantasy', '상태창', '현대 판타지 · 미스테리/RPG', 430],
  ['wuxia', '붓획', '무협/시대극', 430],
  ['rofan', '봉랍', '로맨스 판타지', 430],
  ['school', '컷인', '학원물', 430],
  ['obsession', '조임', '집착/피폐 · 철벽/혐관', 430],
  ['vn', '장 전환', '비주얼 노벨 · 다각관계 · 장르를 모를 때', 560],
];
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:8766/encounter/d.html');
await page.waitForTimeout(2000);
// 묶음표가 실제로 적용되는지 확인: 묶인 장르를 눌렀을 때 재생되는 연출의 키
const mapped = {};
for (const key of ['bl', 'mystery', 'coldwar', 'polygon', 'default']) {
  await page.locator('button[data-genre="' + key + '"]').first().click();
  await page.waitForTimeout(200);
  mapped[key] = await page.evaluate(() => document.querySelector('[data-fx-word]').closest('[data-genre]').dataset.genre);
  await page.waitForTimeout(1500);
}
console.log('mapped', JSON.stringify(mapped));
const times = [220, 400, 580, 780];
for (const [key] of groups) {
  await page.locator('button[data-genre="' + key + '"]').first().click();
  let waited = 0;
  for (const [i, t] of times.entries()) {
    await page.waitForTimeout(t - waited - (i ? 45 : 0));
    waited = t;
    await page.screenshot({ path: out + '/d-group-' + key + '-' + i + '.png', clip: { x: 300, y: 0, width: 980, height: 800 } });
  }
  await page.waitForTimeout(1500);
}
// 묶음마다 한 줄, 시간 순서로 네 컷
const rows = groups.map(([key, name, covers]) => {
  const frames = times.map((t, i) => '<img src="data:image/png;base64,' + readFileSync(out + '/d-group-' + key + '-' + i + '.png').toString('base64') + '">').join('');
  return '<section><header><b>' + name + '</b><span>' + covers + '</span></header><div>' + frames + '</div></section>';
}).join('');
const sheet = await browser.newPage({ viewport: { width: 1960, height: 1000 } });
await sheet.setContent('<style>body{margin:0;background:#0b0b0c;font:500 18px -apple-system,sans-serif;color:#fff}section{padding:10px 10px 4px}header{display:flex;gap:10px;align-items:center;margin-bottom:6px}header b{background:#5B33F0;padding:4px 14px;border-radius:999px;font-size:21px}header span{color:rgba(255,255,255,.75)}section div{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}img{width:100%;display:block;border-radius:6px}</style>' + rows);
await sheet.waitForTimeout(600);
await sheet.screenshot({ path: out + '/d-groups.png', fullPage: true });
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');
