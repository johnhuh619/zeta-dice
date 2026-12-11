// 테마 자동 선택을 인기 플롯에 재 봅니다. 익스텐션에는 들어가지 않습니다.
// 플롯마다 제타의 공개 플롯 API에서 정보를 읽고(src/background/plot-info.ts), jev에 테마를 묻고(src/background/judges/jev-theme.ts),
// 키가 없을 때의 낱말 규칙(src/core/plot-theme.ts의 localTheme)이 고른 것도 함께 적습니다.
// 쓰는 법: node scripts/theme-probe.mjs [--limit N] [--out 파일]
// 플롯 id는 docs/검증-기록/자료/바깥/zeta-cohort-review/plot-rank-sample.json(인기 순위 표본 250개)에서 읽습니다.
// 키는 jev-probe.mjs와 같은 곳(환경 변수 TYPESAFE_API_KEY, 없으면 ~/.config/zeta-dice/jev.env)에서 읽습니다. 키는 저장소에 두지 않습니다.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const bundled = await build({
  stdin: {
    contents: "export * from './src/background/plot-info.ts'; export * from './src/background/judges/jev-theme.ts'; export { localTheme } from './src/core/plot-theme.ts'; export { JEV_ENDPOINT, JEV_TIMEOUT_MS } from './src/background/judges/jev.ts';",
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'error',
});
const lib = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

function readKey() {
  const fromEnv = process.env.TYPESAFE_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  const file = readFileSync(join(homedir(), '.config/zeta-dice/jev.env'), 'utf8');
  const line = file.split('\n').find((l) => l.startsWith('TYPESAFE_API_KEY='));
  const key = line?.slice('TYPESAFE_API_KEY='.length).trim();
  if (!key) throw new Error('TYPESAFE_API_KEY를 찾지 못했습니다.');
  return key;
}

async function askTheme(key, info) {
  const started = performance.now();
  try {
    const response = await fetch(lib.JEV_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: lib.buildThemeBody(info),
      signal: AbortSignal.timeout(15000),
    });
    const ms = Math.round(performance.now() - started);
    if (!response.ok) return { ok: false, ms, status: response.status };
    const data = await response.json();
    const picked = lib.parseThemeReply(data);
    return picked ? { ok: true, ms, theme: picked.theme, p: picked.p, probabilities: data.answers.theme.probabilities } : { ok: false, ms, error: 'parse' };
  } catch (error) {
    return { ok: false, ms: Math.round(performance.now() - started), error: String(error?.name ?? error) };
  }
}

const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const limit = Number(arg('--limit') ?? Infinity);
const out = arg('--out');
const key = readKey();
const sample = JSON.parse(readFileSync('docs/검증-기록/자료/바깥/zeta-cohort-review/plot-rank-sample.json', 'utf8'));
const ids = Object.keys(sample).slice(0, limit);
const results = new Array(ids.length);
let next = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  while (next < ids.length) {
    const i = next++;
    const info = await lib.fetchPlotInfo(ids[i]);
    if (!info) {
      results[i] = { id: ids[i], name: sample[ids[i]]?.name ?? null, info: false };
      continue;
    }
    // 소개는 jev에 보낸 것의 앞부분만 남깁니다(보낸 전문은 이 스크립트를 다시 돌리면 같은 API에서 받습니다).
    results[i] = { id: ids[i], name: info.name, hashtags: info.hashtags, description: info.description.slice(0, 120), local: lib.localTheme(info), model: await askTheme(key, info) };
  }
}));

const asked = results.filter((r) => r.info !== false);
const ok = asked.filter((r) => r.model.ok);
const ms = ok.map((r) => r.model.ms).sort((a, b) => a - b);
const count = (rows, pick) => rows.reduce((acc, r) => ((acc[pick(r)] = (acc[pick(r)] ?? 0) + 1), acc), {});
const summary = {
  plots: ids.length,
  infoMissing: results.length - asked.length,
  calls: asked.length,
  failed: asked.length - ok.length,
  overTimeout: ms.filter((v) => v > lib.JEV_TIMEOUT_MS).length,
  latencyMs: { p50: ms[Math.floor(ms.length / 2)], p90: ms[Math.floor(ms.length * 0.9)], max: ms[ms.length - 1] },
  modelThemes: count(ok, (r) => r.model.theme),
  localThemes: count(asked, (r) => r.local),
  agree: ok.filter((r) => r.local === r.model.theme).length,
};
console.log(JSON.stringify(summary));
if (out) writeFileSync(out, JSON.stringify({ measuredAt: new Date().toISOString(), question: JSON.parse(readFileSync('src/background/judges/jev-theme-question.json', 'utf8')), summary, results }, null, 1) + '\n');
