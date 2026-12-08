// 확인 스크립트가 쓰는 브라우저를 엽니다.
// 프로젝트 안 .cache/ms-playwright에 받은 Chromium을 먼저 쓰고, 없으면 설치된 Chrome을 씁니다.
//   받기: PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright-core install chromium
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const localBrowsers = resolve('.cache/ms-playwright');
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync(localBrowsers)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = localBrowsers;
}
// 익스텐션의 서비스 워커가 보내는 요청(인카운터 판단)도 확인 스크립트가 가로채 가짜로 답할 수 있게 합니다.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS ??= '1';
const { chromium } = await import('playwright-core');

export { chromium };

export async function launch(options = {}) {
  try {
    return await chromium.launch({ headless: true, ...options });
  } catch {
    return await chromium.launch({ headless: true, channel: 'chrome', ...options });
  }
}
