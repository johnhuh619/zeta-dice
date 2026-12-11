# 원자료

검증 기록의 근거가 되는 원자료입니다. 이 폴더의 파일은 측정하거나 받아 온 그대로 두고 고치지 않습니다. 2026-12-09에 docs/tests/에서 이 자리로 옮겼고, 이 파일을 읽는 스크립트 네 개(scripts/jev-probe.mjs, jev-rule-probe.mjs, encounter-label-score.mjs, local-rule-probe.mjs)의 경로도 함께 고쳤습니다.

## 저장소에서 만든 자료

| 파일 | 무엇인가 | 쓰인 곳 |
|---|---|---|
| [2026-12-08-tier-sentences.json](2026-12-08-tier-sentences.json) | 실제 제타에서 받은 답변 원문 56개(조건 15개: 등급 문장 시험 44개와 대실패 문장의 형식 비교 12개). meta.note에 적힌 대로 일부 조건은 세션 기록의 도구 출력에서 복원했습니다. scripts/jev-probe.mjs가 이 답변을 읽습니다. | 01의 1-8, 1-9, 04의 4-1 |
| [2026-12-08-jev-encounter-probe.json](2026-12-08-jev-encounter-probe.json) | 처음 질문 넷을 판단 모델(jev-1.14.0)에 61번 물은 점수, 지연, 문턱별 판정. scripts/jev-probe.mjs --out으로 만듦 | 04의 4-1 |
| [2026-12-09-jev-linguistic-probe.json](2026-12-09-jev-linguistic-probe.json) | 답변 86개의 원문, 작성자 표시(심다은 방 30개에 Y 승부처, B 애매, N 아님), 처음 질문 넷(old), 첫 시험의 질문 여섯(ling), 문헌에서 옮긴 질문 아홉(lit)의 점수. scripts/jev-rule-probe.mjs가 이 답변을 읽습니다. | 04의 4-3 |
| [2026-12-09-jev-rule-probe.json](2026-12-09-jev-rule-probe.json) | 지금 익스텐션이 묻는 질문 아홉의 점수와 두 단 규칙의 판단(86개). scripts/jev-rule-probe.mjs --out으로 만듦. local-rule-probe.mjs와 encounter-label-score.mjs가 읽습니다. | 04의 4-5 |
| [2026-12-09-local-rule-probe.json](2026-12-09-local-rule-probe.json) | 키 없는 기본 규칙을 같은 86개에 돌린 결과. scripts/local-rule-probe.mjs --out으로 만듦. 안의 source 필드는 만들 때의 경로(docs/tests/…)를 그대로 두었습니다. | 04의 4-6 |
| [2026-12-11-plot-face-probe.json](2026-12-11-plot-face-probe.json) | 인기 플롯 249개의 인물 그림 주소에 플롯 id 규칙을 돌린 결과(플롯마다 인물 수, 그 플롯의 id를 가진 그림 수, 규칙이 고른 id). scripts/plot-face-probe.mjs --out으로 만듦 | 09의 9-1 |
| [2026-12-11-theme-probe.json](2026-12-11-theme-probe.json) | 같은 249개에 jev의 테마 질문을 물은 확률과 지연, 보낸 이름과 해시태그와 소개의 앞 120자. scripts/theme-probe.mjs --out으로 만듦. local 필드는 처음 낱말 규칙의 것이고, 지금 규칙은 scripts/theme-rule-probe.mjs가 다시 셉니다. | 09의 9-2, 9-3 |
| [2026-12-09-encounter-labeling.html](2026-12-09-encounter-labeling.html) | 사람이 답변 42개에 승부처 표시를 매기는 페이지. 브라우저에서 열어 표시하면 encounter-labels.json을 내려받고, node scripts/encounter-label-score.mjs <그 파일>로 규칙과 견줍니다. 아직 표시 결과는 없습니다. | 04의 4-7 |

## 바깥 자료의 복사본

원래 자리는 /Users/johnhuh619/Documents/Codex/2026-12-09/ 아래입니다. 저장소 안에서 링크가 닿도록 md와 json을 복사했습니다.

| 파일 | 무엇인가 | 쓰인 곳 |
|---|---|---|
| [바깥/zeta-cohort-review/official-plugins.md](바깥/zeta-cohort-review/official-plugins.md) | 제타 공식 플러그인 목록과 채택 현황(공지 285건, 인기 순위 표본 250개, 검색 표본 490개) | 05의 5-1 |
| [바깥/zeta-cohort-review/plot-rank-sample.json](바깥/zeta-cohort-review/plot-rank-sample.json) | 인기 순위 표본 250개 플롯의 plugins 등 공개 항목 | 05의 5-1 |
| [바깥/zeta-cohort-review/plot-search-sample.json](바깥/zeta-cohort-review/plot-search-sample.json) | 검색 표본 490개 플롯의 공개 항목 | 05의 5-1 |
| [바깥/zeta-cohort-review/dc-dice-findings.md](바깥/zeta-cohort-review/dc-dice-findings.md) | 디시 제타 마이너 갤러리와 여성향 미니 갤러리의 글 120개를 분류한 공식 주사위 외면 이유와 인용(링크 포함) | 05의 5-2 |
| [바깥/zeta-cohort-review/quality-bar/index.html](바깥/zeta-cohort-review/quality-bar/index.html) | 와이드 화면의 박자별 기준 장면 후보 페이지(그림은 유튜브 썸네일 주소로만 불러옴) | 08의 8-5 |
| [바깥/zeta-cohort-review/transition-references.md](바깥/zeta-cohort-review/transition-references.md) | 화면 전환 진입 연출 레퍼런스(유튜브, gl-transitions) | 08의 8-5 |
| [바깥/zeta-neon-ideas/brief.md](바깥/zeta-neon-ideas/brief.md) | 네온에게 아이디어를 물은 요청서 | 08의 8-8 |
| [바깥/zeta-neon-ideas/neon-answer.md](바깥/zeta-neon-ideas/neon-answer.md) | 네온의 답(아이디어 둘). 본문의 그림 링크는 원래 자리를 가리킵니다. | 08의 8-8 |

복사하지 않은 것: 고객센터 공지 원문 announcements_full.json(약 450KB, 공지마다의 링크는 official-plugins.md에 있음), 네온에게 준 그림 네 장(sheet-romance.png, sheet-battle.png, sheet-full-themes.png, margin-east.png), 빈 로그 neon-err.log.

## 저장소 안의 다른 근거

원자료 가운데 이 폴더 밖에 있는 것: 지문 시험 1-1 ~ 1-7의 기록은 [docs/작업-기록/기획.md](../../작업-기록/기획.md)의 표에만 있고 답변 원문은 없습니다. 적대적 검토의 요청서, 원문, 그림은 [docs/작업-기록/reviews/2026-12-08-stage-ux/](../../작업-기록/reviews/2026-12-08-stage-ux/)와 prototypes/의 REVIEW.md에 있습니다. 문헌 조사의 보고서는 [docs/작업-기록/research/](../../작업-기록/research/)에 있습니다.
