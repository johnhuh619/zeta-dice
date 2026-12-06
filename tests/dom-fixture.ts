import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** 실제 제타 프레임에서 수집한 스냅샷을 문서에 그대로 불러옵니다. */
export function loadSnapshot(doc: Document = document): void {
  const html = readFileSync(resolve(__dirname, '../fixtures/zeta-chat-frame.snapshot.html'), 'utf8');
  doc.body.innerHTML = html.replace(/^[\s\S]*?<body>/, '').replace(/<\/body>[\s\S]*$/, '');
}

export const SNAPSHOT_VERDICT = '[판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]';
