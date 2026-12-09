import { defineConfig } from 'vitest/config';

export default defineConfig({
  // 테스트에서는 진짜 체험용 키 대신 이 글자가 들어갑니다(scripts/build.mjs의 define과 같은 자리).
  define: { __DEMO_JEV_KEY__: JSON.stringify('demo-test-key') },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
