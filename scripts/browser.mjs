// 확인 스크립트가 쓰는 브라우저를 엽니다.
// 프로젝트 안 .cache/ms-playwright에 받은 Chromium을 먼저 쓰고, 없으면 설치된 Chrome을 씁니다.
//   받기: PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright-core install chromium
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const localBrowsers = resolve('.cache/ms-playwright');
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync(localBrowsers)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = localBrowsers;
}
const { chromium } = await import('playwright-core');

export { chromium };

export async function launch(options = {}) {
  try {
    return await chromium.launch({ headless: true, ...options });
  } catch {
    return await chromium.launch({ headless: true, channel: 'chrome', ...options });
  }
}
