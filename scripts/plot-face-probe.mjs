// 캐릭터 그림 주소에서 플롯 id를 읽는 규칙(src/core/plot-theme.ts의 plotIdOf, commonPlotId)을 인기 플롯에 재 봅니다. 익스텐션에는 들어가지 않습니다.
// 제타의 공개 플롯 API에서 플롯마다 인물의 그림 주소를 받아, 그 주소들로 규칙이 고른 플롯 id가 그 플롯의 id와 같은지 셉니다.
// 다른 id가 나오면 그 id가 공개 플롯 API에 있는 플롯인지도 봅니다(없으면 익스텐션은 테마를 고르지 못하고 기본 테마로 둡니다).
// 판단 모델은 부르지 않습니다. 쓰는 법: node scripts/plot-face-probe.mjs [--out 파일]
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const bundled = await build({ entryPoints: ['src/core/plot-theme.ts'], bundle: true, format: 'esm', write: false, logLevel: 'error' });
const { plotIdOf, commonPlotId } = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const API = 'https://api.zeta-ai.io/v1/plots/';
const getPlot = async (id) => {
  try {
    const response = await fetch(API + id, { signal: AbortSignal.timeout(20000) });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
};

const out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : undefined;
const ids = Object.keys(JSON.parse(readFileSync('docs/검증-기록/자료/바깥/zeta-cohort-review/plot-rank-sample.json', 'utf8')));
const rows = new Array(ids.length);
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < ids.length) {
    const i = next++;
    const plot = await getPlot(ids[i]);
    if (!plot) {
      rows[i] = { id: ids[i], plot: false };
      continue;
    }
    const faces = (plot.characters ?? []).map((c) => c.imageUrl ?? null);
    const picked = commonPlotId(faces);
    const verdict = picked === null ? 'none' : picked === ids[i] ? 'same' : 'other';
    const otherIsPlot = verdict === 'other' ? (await getPlot(picked)) !== null : undefined;
    rows[i] = {
      id: ids[i],
      characters: faces.length,
      withImage: faces.filter(Boolean).length,
      ownId: faces.filter((url) => plotIdOf(url) === ids[i]).length,
      otherId: faces.filter((url) => plotIdOf(url) !== null && plotIdOf(url) !== ids[i]).length,
      verdict,
      picked,
      ...(otherIsPlot === undefined ? {} : { otherIsPlot }),
    };
  }
}));

const read = rows.filter((r) => r.plot !== false);
const sum = (key) => read.reduce((acc, r) => acc + r[key], 0);
const summary = {
  plots: ids.length,
  read: read.length,
  multiCharacter: read.filter((r) => r.characters > 1).length,
  characters: sum('characters'),
  withImage: sum('withImage'),
  ownId: sum('ownId'),
  otherId: sum('otherId'),
  same: read.filter((r) => r.verdict === 'same').length,
  none: read.filter((r) => r.verdict === 'none').length,
  other: read.filter((r) => r.verdict === 'other').length,
  otherIsPlot: read.filter((r) => r.otherIsPlot === true).length,
};
console.log(JSON.stringify(summary));
if (out) writeFileSync(out, JSON.stringify({ measuredAt: new Date().toISOString(), summary, rows }, null, 1) + '\n');
