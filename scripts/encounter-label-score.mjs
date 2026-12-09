// 사람이 표시한 결과(encounter-labels.json)를 인카운터 규칙의 판단과 견줍니다. 익스텐션에는 들어가지 않습니다.
// 쓰는 법: node scripts/encounter-label-score.mjs <encounter-labels.json> [판단 점수 JSON]
// 판단 점수는 기본으로 docs/검증-기록/자료/2026-12-09-jev-rule-probe.json을 씁니다(scripts/jev-rule-probe.mjs로 잰 것).
// 규칙은 src/background/judges/jev.ts의 judgeReply를 그대로 옮겼습니다. 그쪽을 고치면 여기도 고쳐야 합니다.
import { readFileSync } from 'node:fs';

const [labelsPath, probePath = 'docs/검증-기록/자료/2026-12-09-jev-rule-probe.json'] = process.argv.slice(2);
if (!labelsPath) {
  console.error('쓰는 법: node scripts/encounter-label-score.mjs <encounter-labels.json> [판단 점수 JSON]');
  process.exit(1);
}

function judge(s, yes = 0.5, strongAt = yes) {
  const on = (id, at = yes) => s[id] >= at;
  if (on('closed')) return 'none';
  if (on('threat') && on('danger')) return 'strong';
  if (!on('demand') || !on('stakes')) return 'none';
  if (on('force', strongAt) || on('account', strongAt) || on('sanction', strongAt)) return 'strong';
  if (on('inner')) return 'weak';
  return 'none';
}

const labels = JSON.parse(readFileSync(labelsPath, 'utf8')).labels.filter((l) => l.label);
const scores = new Map(JSON.parse(readFileSync(probePath, 'utf8')).results.map((r) => [r.id, r.scores]));
const rows = labels.filter((l) => scores.has(l.key)).map((l) => ({ ...l, s: scores.get(l.key) }));
const missing = labels.length - rows.length;
const NAMES = { strong: '크게', weak: '작게', none: '없음' };
const LEVELS = ['strong', 'weak', 'none'];

function table(yes, strongAt) {
  const m = Object.fromEntries(LEVELS.map((a) => [a, Object.fromEntries(LEVELS.map((b) => [b, 0]))]));
  for (const r of rows) m[r.label][judge(r.s, yes, strongAt)]++;
  return m;
}
function stats(m) {
  const fired = (x) => x !== 'none';
  let tp = 0, fp = 0, fn = 0, exact = 0, n = 0;
  for (const a of LEVELS) for (const b of LEVELS) {
    const c = m[a][b];
    n += c;
    if (a === b) exact += c;
    if (fired(a) && fired(b)) tp += c;
    if (!fired(a) && fired(b)) fp += c;
    if (fired(a) && !fired(b)) fn += c;
  }
  const quiet = LEVELS.reduce((sum, b) => sum + m.none[b], 0);
  return { n, exact, tp, fp, fn, quiet, precision: tp / (tp + fp || 1), recall: tp / (tp + fn || 1), falseAlarm: fp / (quiet || 1) };
}

console.log('견준 답변 ' + rows.length + '개' + (missing ? ' (판단 점수가 없는 ' + missing + '개는 뺌)' : ''));
const m = table(0.5, 0.5);
console.log('\n사람(줄) 대 규칙(칸), 문턱 0.5');
console.log('        ' + LEVELS.map((b) => NAMES[b]).join('   '));
for (const a of LEVELS) console.log(NAMES[a] + '    ' + LEVELS.map((b) => String(m[a][b]).padStart(2)).join('     '));
const st = stats(m);
console.log('\n세 칸이 모두 같은 것 ' + st.exact + '/' + st.n);
console.log('사람이 굴릴 자리로 본 것 가운데 규칙도 띄운 비율(재현율) ' + (st.recall * 100).toFixed(0) + '%');
console.log('규칙이 띄운 것 가운데 사람도 굴릴 자리로 본 비율(정밀도) ' + (st.precision * 100).toFixed(0) + '%');
console.log('사람이 "없음"이라 한 것 가운데 규칙이 띄운 비율(잘못 뜸) ' + (st.falseAlarm * 100).toFixed(0) + '%');

console.log('\n문턱을 바꾸면 (전체 문턱 / 강하게 알리는 문턱)');
for (const yes of [0.4, 0.5, 0.6, 0.7]) for (const strongAt of [yes, yes + 0.1, yes + 0.2]) {
  if (strongAt > 0.9) continue;
  const s = stats(table(yes, strongAt));
  console.log('  ' + yes.toFixed(1) + ' / ' + strongAt.toFixed(1) + '  같음 ' + s.exact + '/' + s.n + '  재현율 ' + (s.recall * 100).toFixed(0) + '%  정밀도 ' + (s.precision * 100).toFixed(0) + '%  잘못 뜸 ' + (s.falseAlarm * 100).toFixed(0) + '%');
}

const off = rows.filter((r) => (r.label === 'none') !== (judge(r.s) === 'none'));
if (off.length) {
  console.log('\n사람과 규칙이 뜸 여부에서 갈린 답변');
  for (const r of off) console.log('  ' + r.key + '  사람 ' + NAMES[r.label] + ', 규칙 ' + NAMES[judge(r.s)] + (r.note ? '  메모: ' + r.note : ''));
}
