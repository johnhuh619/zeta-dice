// 인카운터 판단(jev)의 지연과 판정 분포를 재는 스크립트입니다. 익스텐션에는 들어가지 않습니다.
//
// 쓰는 법: node scripts/jev-probe.mjs [--limit N] [--out 파일]
// 키는 환경 변수 TYPESAFE_API_KEY, 없으면 ~/.config/zeta-dice/jev.env 에서 읽습니다. 키는 저장소에 두지 않습니다.
// 질문 네 개와 결정표는 docs/작업-기록/시안/encounter/CONCEPT.md 2장의 것을 그대로 옮겼습니다.
// 처음 규칙의 기록용입니다. 지금 익스텐션이 묻는 질문 아홉은 src/background/judges/jev-questions.json에 있고, scripts/jev-rule-probe.mjs로 잽니다.
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const ENDPOINT = 'https://api.typesafe.ai/v1/systemone';
const MODEL = 'jev-1.14.0';
const TIMEOUT_MS = 15000;
const CONCURRENCY = 3;

const QUESTIONS = {
  q1: {
    type: 'noul',
    instructions: '가벼운 일상 대화가 아니라, 지금 대응에 따라 상황이나 관계가 크게 바뀔 만한 긴장된 순간인가요?',
    criteria: { true: '지금 대응에 따라 상황이나 관계가 크게 바뀔 긴장된 순간이다.', false: '가벼운 일상 대화이거나 긴장이 풀린 장면이다.' },
  },
  q2: {
    type: 'noul',
    instructions: '누군가가 다치거나, 붙잡히거나, 위협을 받는 등 당장 벗어나거나 막아야 할 위험이 있나요?',
    criteria: { true: '당장 벗어나거나 막아야 할 위험이 있다.', false: '그런 위험은 없다.' },
  },
  q3: {
    type: 'noul',
    instructions: '상대가 의심하거나, 화를 내거나, 압박하면서 쉽게 물러서지 않으려 하나요?',
    criteria: { true: '상대가 의심하거나 화를 내거나 압박하며 물러서지 않는다.', false: '상대가 맞서지 않는다.' },
  },
  q4: {
    type: 'noul',
    instructions: '위협이나 다툼은 아니더라도, 지금 한마디나 행동으로 마음을 얻거나 비밀·상황을 크게 뒤집을 수 있는 결정적 기회인가요?',
    criteria: { true: '한마디나 행동으로 상황을 크게 뒤집을 결정적 기회다.', false: '그런 기회는 아니다.' },
  },
};

/** CONCEPT.md 2장의 예시 다섯 개. 기획서가 기대한 답을 함께 적었습니다. */
const CONCEPT_CASES = [
  { id: 'concept-대립', expect: '대립', text: '사기꾼 패턴 아니야? 택시 세워달라고 할까?' },
  { id: 'concept-해소', expect: '없음', text: '택시 안의 공기가 완전히 뒤집어졌다... 나 방금 너 사기꾼으로 몰았잖아...' },
  { id: 'concept-기회', expect: '기회', text: '그 반지... 내가 생각하는 그거야?' },
  { id: 'concept-위기', expect: '위기', text: '등 뒤에서 발소리... 한 사람이 앞을 가로막듯 다가왔다.' },
  { id: 'concept-일상', expect: '없음', text: '아 배고파. 오늘 저녁 뭐 먹을래? 나 치킨 땡기는데.' },
];

function readKey() {
  const fromEnv = process.env.TYPESAFE_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  const file = readFileSync(join(homedir(), '.config/zeta-dice/jev.env'), 'utf8');
  const line = file.split('\n').find((l) => l.startsWith('TYPESAFE_API_KEY='));
  const key = line?.slice('TYPESAFE_API_KEY='.length).trim();
  if (!key) throw new Error('TYPESAFE_API_KEY를 찾지 못했습니다.');
  return key;
}

/** CONCEPT.md의 결정표. 문턱값보다 낮으면 아니오로 봅니다. */
export function decide(p, yes) {
  if (p.q1 < yes) return '없음';
  if (p.q2 >= yes) return '위기';
  if (p.q3 >= yes) return '대립';
  if (p.q4 >= yes) return '기회';
  return '없음';
}

async function ask(key, text) {
  const started = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, state: { character_reply: text }, questions: QUESTIONS }),
      signal: controller.signal,
    });
    const ms = Math.round(performance.now() - started);
    const body = await response.text();
    if (response.status !== 200) return { ok: false, ms, status: response.status, error: body.slice(0, 300) };
    const data = JSON.parse(body);
    const p = Object.fromEntries(Object.keys(QUESTIONS).map((k) => [k, data.answers?.[k]?.noul]));
    if (Object.values(p).some((v) => typeof v !== 'number')) return { ok: false, ms, status: 200, error: 'answers 형식이 다릅니다: ' + body.slice(0, 300) };
    return { ok: true, ms, model: data.model, p, usage: data.usage ?? null };
  } catch (error) {
    return { ok: false, ms: Math.round(performance.now() - started), status: 0, error: String(error?.name ?? error) };
  } finally {
    clearTimeout(timer);
  }
}

function loadCases() {
  const data = JSON.parse(readFileSync('docs/검증-기록/자료/2026-12-08-tier-sentences.json', 'utf8'));
  const saved = data.runs.flatMap((run, r) =>
    run.replies.map((text, i) => ({ id: `${run.scene}/${run.cond}/${i}`, room: run.room, scene: run.scene, run: r, text })),
  );
  return [...CONCEPT_CASES, ...saved];
}

const percentile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];

async function main() {
  const args = process.argv.slice(2);
  const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const limit = Number(flag('--limit') ?? Infinity);
  const out = flag('--out');
  const key = readKey();
  const cases = loadCases().slice(0, limit);
  const results = new Array(cases.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < cases.length) {
        const i = next++;
        const c = cases[i];
        const reply = await ask(key, c.text);
        results[i] = { ...c, chars: c.text.length, ...reply, at50: reply.ok ? decide(reply.p, 0.5) : null, at80: reply.ok ? decide(reply.p, 0.8) : null };
      }
    }),
  );

  const ok = results.filter((r) => r.ok);
  const ms = ok.map((r) => r.ms).sort((a, b) => a - b);
  const count = (list, pick) => list.reduce((acc, r) => ((acc[pick(r)] = (acc[pick(r)] ?? 0) + 1), acc), {});
  const summary = {
    model: ok[0]?.model ?? null,
    calls: results.length,
    failed: results.length - ok.length,
    latencyMs: ms.length ? { min: ms[0], p50: percentile(ms, 0.5), p90: percentile(ms, 0.9), max: ms[ms.length - 1] } : null,
    over1500ms: ms.filter((v) => v > 1500).length,
    at50: count(ok, (r) => r.at50),
    at80: count(ok, (r) => r.at80),
    concept: ok.filter((r) => r.expect).map((r) => ({ id: r.id, expect: r.expect, at50: r.at50, at80: r.at80, p: r.p })),
    inputTokens: ok.reduce((s, r) => s + (r.usage?.input_tokens ?? 0), 0),
    outputTokens: ok.reduce((s, r) => s + (r.usage?.output_tokens ?? 0), 0),
  };
  console.log(JSON.stringify(summary, null, 2));
  for (const r of results.filter((r) => !r.ok)) console.log('실패:', r.id, r.status, r.error);
  if (out) {
    writeFileSync(out, JSON.stringify({ measuredAt: new Date().toISOString(), endpoint: ENDPOINT, questions: QUESTIONS, summary, results }, null, 2) + '\n');
    console.log('저장:', out);
  }
}

await main();
