/**
 * 심사용 체험 키(판단 모델 jev). 팝업 인카운터 칸의 "체험용 키 쓰기"를 켜고 자기 키를 넣지 않았을 때 백그라운드가 이 키로 묻습니다.
 * 키 글자는 scripts/build.mjs 한곳에 있고, 빌드할 때 esbuild의 define이 __DEMO_JEV_KEY__ 자리에 넣습니다.
 * ZETA_DICE_DEMO_KEY 환경 변수를 주고 빌드하면 그 값으로 바뀌고, 빈 값을 주면 체험용 키 없이 묶여 팝업에 토글이 보이지 않습니다.
 * 짧게 만료되도록 만든 키입니다. 만료되면 jev가 거절하고(401), 그 턴은 기기 안의 기본 규칙이 판단합니다.
 */
declare const __DEMO_JEV_KEY__: string | undefined;

export const DEMO_JEV_KEY: string = typeof __DEMO_JEV_KEY__ === 'string' ? __DEMO_JEV_KEY__.trim() : '';
