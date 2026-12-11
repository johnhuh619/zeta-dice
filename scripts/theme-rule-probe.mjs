// 키가 없을 때의 테마 낱말 규칙(src/core/plot-theme.ts의 localTheme)을 저장해 둔 인기 플롯 결과에 다시 돌려, jev가 고른 테마와 얼마나 같은지 셉니다.
// 바깥으로 아무것도 보내지 않습니다. 결과는 docs/검증-기록/자료/2026-12-11-theme-probe.json(scripts/theme-probe.mjs)에서 읽습니다.
// 쓰는 법: node scripts/theme-rule-probe.mjs [--show]
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const bundled = await build({ entryPoints: ['src/core/plot-theme.ts'], bundle: true, format: 'esm', write: false, logLevel: 'error' });
const { localTheme } = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const probe = JSON.parse(readFileSync('docs/검증-기록/자료/2026-12-11-theme-probe.json', 'utf8'));
const rows = probe.results.filter((r) => r.model?.ok).map((r) => ({ ...r, rule: localTheme({ hashtags: r.hashtags }) }));
const themes = ['romance', 'academy', 'noir', 'battle', 'east', 'fantasy', 'default'];
const table = themes.map((theme) => {
  const picked = rows.filter((r) => r.model.theme === theme);
  return { jev: theme, plots: picked.length, same: picked.filter((r) => r.rule === theme).length, ruleDefault: picked.filter((r) => r.rule === 'default').length };
});
const same = rows.filter((r) => r.rule === r.model.theme).length;
console.log(JSON.stringify({ plots: rows.length, same, ruleDefault: rows.filter((r) => r.rule === 'default').length }));
console.table(table);
if (process.argv.includes('--show')) {
  for (const r of rows.filter((r) => r.rule !== r.model.theme)) {
    console.log(`jev ${r.model.theme} ${r.model.p.toFixed(2)} / 규칙 ${r.rule} | ${r.name.slice(0, 24)} | ${r.hashtags.join(', ')}`);
  }
}
