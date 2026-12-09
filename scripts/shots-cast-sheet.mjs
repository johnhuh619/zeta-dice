// shots-cast.mjs로 찍은 낱장을 한 장의 비교 시트로 묶습니다. 줄은 테마와 턴, 칸은 방안(또는 창 크기)입니다.
// 저장소 루트에서: node scripts/shots-cast-sheet.mjs <폴더> <시트 이름> <칸...>
//   방안 비교: node scripts/shots-cast-sheet.mjs artifacts/cast-compare compare a-1440 b-1440 c-1440
//   고른 방안: node scripts/shots-cast-sheet.mjs artifacts/cast-chosen chosen c-1100 c-1440 c-1920
// THEMES, CASES로 줄을 고릅니다(처음 값: battle,romance / one,two,three,narration). 없는 낱장은 빈칸으로 둡니다.
// CASES에 three+mid를 넣으면 도입 중(MID=1로 찍은 것), margin을 넣으면 우측 모드(MARGIN=1로 찍은 것)의 줄을 더합니다.
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from './browser.mjs';

const [dir, name, ...columns] = process.argv.slice(2);
const list = (key, fallback) => (process.env[key] || fallback).split(',').filter(Boolean);
const THEMES = list('THEMES', 'battle,romance');
const CASES = list('CASES', 'one,two,three,narration');
const TITLES = { a: 'A 주인공과 조연 패널', b: 'B 모두 말풍선', c: 'C 대화 줄(띠 자막)' };
const CASE_NAMES = { one: '인물 하나', two: '인물 둘', three: '인물 셋', narration: '서술만', margin: '인물 셋, 우측' };
const THEME_NAMES = { battle: '판타지 전투', romance: '로맨스' };
const cell = (file) =>
  existsSync(file) ? '<img src="data:image/png;base64,' + readFileSync(file).toString('base64') + '">' : '<div class="none">없음</div>';
const head = columns.map((col) => {
  const [variant, size] = col.split('-');
  return '<th>' + (TITLES[variant] ?? variant) + ' · ' + size + '</th>';
});
const rows = THEMES.flatMap((theme) =>
  CASES.map((kind) => {
    const [base, mid] = kind.split('+');
    const cells = columns.map((col) => {
      const [variant, size] = col.split('-');
      const parts = base === 'margin' ? [theme, 'three', 'margin', size] : [theme, base, variant, size];
      return '<td>' + cell(dir + '/' + parts.join('-') + (mid ? '-' + mid : '') + '.png') + '</td>';
    });
    return '<tr><th class="side">' + (THEME_NAMES[theme] ?? theme) + '<br>' + (CASE_NAMES[base] ?? base) + (mid ? ', 도입 중' : '') + '</th>' + cells.join('') + '</tr>';
  }),
);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 120 + columns.length * 520, height: 100 } });
await page.setContent(
  '<style>body{margin:0;background:#000;color:#ccc;font:14px -apple-system,sans-serif}table{border-collapse:collapse}th{padding:8px;font-weight:600;text-align:left}' +
    'th.side{width:104px;vertical-align:middle;color:#aaa;font-weight:500}td{padding:4px}img{width:512px;display:block}.none{width:512px;height:120px;display:grid;place-items:center;color:#555}</style>' +
    '<table><tr><th></th>' + head.join('') + '</tr>' + rows.join('') + '</table>',
);
const out = dir + '/sheet-' + name + '.png';
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('묶었어요: ' + out);

