// 인카운터의 기본 규칙(src/core/encounter-local.ts)을 저장해 둔 답변 86개에 돌려 정확도를 잽니다. 바깥으로 아무것도 보내지 않습니다.
// 쓰는 법: node scripts/local-rule-probe.mjs [--out 파일] [--show]
// 답변과 작성자 표시, 판단 모델의 결과는 docs/검증-기록/자료/2026-12-09-jev-rule-probe.json에서 읽습니다.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const bundled = await build({ entryPoints: ['src/core/encounter-local.ts'], bundle: true, format: 'esm', write: false, logLevel: 'error' });
const { readLocal } = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const probe = JSON.parse(readFileSync('docs/검증-기록/자료/2026-12-09-jev-rule-probe.json', 'utf8'));
const GROUPS = [
  { name: '심다은, 승부처(Y)', test: (r) => r.group === '심다은' && r.authorLabel === 'Y' },
  { name: '심다은, 애매(B)', test: (r) => r.group === '심다은' && r.authorLabel === 'B' },
  { name: '심다은, 아님(N)', test: (r) => r.group === '심다은' && r.authorLabel === 'N' },
  { name: '가벼운 실랑이(피규어)', test: (r) => r.group === 'A-피규어' },
  { name: '추격(따돌리기)', test: (r) => r.group === 'B-따돌리기' },
];

const results = probe.results.map((r) => {
  const reading = readLocal(r.reply);
  return {
    id: r.id,
    group: r.group,
    authorLabel: r.authorLabel,
    model: r.judged ? r.judged.kind ?? r.judged : null,
    local: reading.judged ? reading.judged.kind : null,
    demand: reading.demand,
    pressure: reading.pressure,
    line: reading.line,
  };
});

const table = GROUPS.map((g) => {
  const rows = results.filter((r) => g.test(probe.results.find((p) => p.id === r.id)));
  const raised = rows.filter((r) => r.local);
  return {
    group: g.name,
    replies: rows.length,
    raised: raised.length,
    clash: raised.filter((r) => r.local === 'clash').length,
    chance: raised.filter((r) => r.local === 'chance').length,
    rate: Math.round((raised.length / rows.length) * 1000) / 10,
    modelRaised: rows.filter((r) => r.model).length,
  };
});

console.table(table);
if (process.argv.includes('--show')) {
  for (const r of results) console.log([r.id, r.group, r.authorLabel ?? '-', 'model=' + (r.model ?? '-'), 'local=' + (r.local ?? '-'), r.demand.join('/'), r.pressure.join('/'), r.line].join(' | '));
}
const out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : undefined;
if (out) {
  const data = { measuredAt: new Date().toISOString(), rule: 'src/core/encounter-local.ts readLocal', source: 'docs/검증-기록/자료/2026-12-09-jev-rule-probe.json', table, results };
  writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
}
