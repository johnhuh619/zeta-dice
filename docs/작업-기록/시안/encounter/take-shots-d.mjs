// 시안 D의 장르별 등장 연출을 프레임으로 찍고, 한 장으로 모은 그림(d-sheet.png)을 만듭니다. 저장소 루트에서 실행합니다.
//   (prototypes 폴더에서 python3 -m http.server 8766 을 띄운 뒤) node docs/작업-기록/시안/encounter/take-shots-d.mjs
import { launch } from '../../../../scripts/browser.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const out = 'docs/작업-기록/시안/encounter/shots';
mkdirSync(out, { recursive: true });
const genres = [
  ['vn', '비주얼 노벨'], ['romance', '일상/로맨스'], ['modern-fantasy', '현대 판타지'], ['rofan', '로맨스 판타지'],
  ['wuxia', '무협/시대극'], ['mystery', '미스테리/RPG'], ['school', '학원물'], ['polygon', '다각관계'],
  ['coldwar', '철벽/혐관'], ['obsession', '집착/피폐'], ['bl', 'BL'], ['default', '기본'],
];
const delay = Number(process.argv[2] || 420);
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:8766/encounter/d.html');
await page.waitForTimeout(2000);
// 전환기를 접어 화면을 가리지 않게 한다(접기 버튼이 있으면).
for (const [key] of genres) {
  const btn = page.locator('button[data-genre="' + key + '"]').first();
  if (!(await btn.count())) { errors.push('missing genre ' + key); continue; }
  await btn.click();
  await page.waitForTimeout(delay);
  await page.screenshot({ path: out + '/d-' + key + '.png' });
  await page.waitForTimeout(1700);
}
await page.screenshot({ path: out + '/d-after.png' });
// 한 장으로 모으기
const cells = genres.map(([key, name]) => {
  const b64 = readFileSync(out + '/d-' + key + '.png').toString('base64');
  return '<figure><img src="data:image/png;base64,' + b64 + '"><figcaption>' + name + '</figcaption></figure>';
}).join('');
const sheet = await browser.newPage({ viewport: { width: 1960, height: 1000 } });
await sheet.setContent('<style>body{margin:0;background:#0b0b0c;font:600 20px -apple-system,sans-serif;color:#fff}main{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px}figure{margin:0;position:relative}img{width:100%;display:block;border-radius:6px}figcaption{position:absolute;left:10px;top:8px;background:rgba(0,0,0,.72);padding:4px 10px;border-radius:999px}</style><main>' + cells + '</main>');
await sheet.waitForTimeout(500);
await sheet.screenshot({ path: out + '/d-sheet.png', fullPage: true });
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');
