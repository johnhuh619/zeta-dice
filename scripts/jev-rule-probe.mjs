
// 인카운터 판단 질문(src/background/judges/jev-questions.json)을 저장해 둔 답변에 물어, 지연과 점수를 잽니다. 익스텐션에는 들어가지 않습니다.
// 쓰는 법: node scripts/jev-rule-probe.mjs [--out 파일]
// 답변은 docs/검증-기록/자료/2026-12-09-jev-linguistic-probe.json의 86개입니다. 키는 jev-probe.mjs와 같은 곳에서 읽습니다.
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const ENDPOINT = 'https://api.typesafe.ai/v1/systemone';
const MODEL = 'jev-1.14.0';
const QUESTIONS = JSON.parse(readFileSync('src/background/judges/jev-questions.json', 'utf8'));
const MAX_CHARS = 1200;

function readKey() {
  const fromEnv = process.env.TYPESAFE_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  const file = readFileSync(join(homedir(), '.config/zeta-dice/jev.env'), 'utf8');
  const line = file.split('\n').find((l) => l.startsWith('TYPESAFE_API_KEY='));
  const key = line?.slice('TYPESAFE_API_KEY='.length).trim();
  if (!key) throw new Error('TYPESAFE_API_KEY를 찾지 못했습니다.');
  return key;
}

async function ask(key, text) {
  const started = performance.now();
  const trimmed = text.trim();
  const reply = trimmed.length <= MAX_CHARS ? trimmed : trimmed.slice(trimmed.length - MAX_CHARS);
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, state: { character_reply: reply }, questions: QUESTIONS }),
      signal: AbortSignal.timeout(15000),
    });
    const ms = Math.round(performance.now() - started);
    if (!response.ok) return { ok: false, ms, status: response.status };
    const data = await response.json();
    const p = Object.fromEntries(Object.keys(QUESTIONS).map((k) => [k, data.answers?.[k]?.noul]));
    return { ok: Object.values(p).every((v) => typeof v === 'number'), ms, p };
  } catch (error) {
    return { ok: false, ms: Math.round(performance.now() - started), error: String(error?.name ?? error) };
  }
}

const out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : undefined;
const key = readKey();
const cases = JSON.parse(readFileSync('docs/검증-기록/자료/2026-12-09-jev-linguistic-probe.json', 'utf8')).results.map((r) => ({ id: r.id, group: r.group, label: r.label ?? null, reply: r.reply }));
const results = new Array(cases.length);
let next = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  while (next < cases.length) {
    const i = next++;
    results[i] = { ...cases[i], ...(await ask(key, cases[i].reply)) };
  }
}));
const ms = results.filter((r) => r.ok).map((r) => r.ms).sort((a, b) => a - b);
const summary = { model: MODEL, calls: results.length, failed: results.filter((r) => !r.ok).length, latencyMs: { p50: ms[Math.floor(ms.length / 2)], p90: ms[Math.floor(ms.length * 0.9)], max: ms[ms.length - 1] } };
console.log(JSON.stringify(summary));
if (out) writeFileSync(out, JSON.stringify({ measuredAt: new Date().toISOString(), questions: QUESTIONS, summary, results }, null, 1) + '\n');
