# TRPG·인터랙티브 서사·실제 플레이 연구: "언제 굴리는가"의 규칙과 자료

> 이 보고서는 2026-12-09에 서브에이전트(claude-sonnet-5, 웹 검색 사용)가 쓴 것을 그대로 옮겼습니다. 본문에 나오는 /tmp/zdlit 아래의 파일은 조사 중에 내려받은 원문이고 저장소에는 없습니다. 핵심 인용은 [조사 기록](../2026-12-09-인카운터-판단-규칙-문헌.md)의 7절에서 원문과 다시 대조했습니다.

작성일: 2026-12-09. 기존 문서(`docs/작업-기록/research/2026-12-09-인카운터-판단-규칙-문헌.md`)에 이미 있는 내용(Barthes의 핵 기능, Schmid/Hühn의 사건성, Papalampidi 외의 전환점, Gerrig & Bernardo·Ely 외의 긴장감, D&D SRD 5.1의 능력 판정, Dungeon World의 약한 수, 대화 분석 쪽 조건적 적합성·Stivers & Rossano·Raymond·Clayman & Heritage·Koshik·Heritage·Fillenbaum·Pomerantz·Bolden·Schegloff, Stolcke 외의 대화 행위, ISO 24617-2, 한국어 문장 유형)은 되풀이하지 않았다. 이번 조사는 검색 스물세 번, 두 회차에 걸쳐 진행했고(1회차는 도구 한도로 중단), 지시받은 여섯 항목 가운데 항목 2(실제 플레이 연구), 3(선택 분류), 4(긴장·사건 주석)는 주요 문헌을 원문까지 대조했다. 항목 1(TRPG 규칙서)은 전부, 항목 5(대화가 틀어지는 순간)는 핵심 논문 하나를 다뤘다. 항목 6(캐릭터 챗 차례 넘기기)은 정면으로 맞는 논문을 찾지 못했다.

## 1. 찾은 것

| 구분 | 내용(무엇을 어떻게 구분하는가) | 출처 | 확인한 방법 |
|---|---|---|---|
| 한 번 판정하면 유지(Let it Ride) | "Let one test stand for the scenario/situation... The successes from that test count for the rest of the scenario. But, when conditions change, or players change their course of action, let/make them test anew." 상황이 바뀌기 전까지 재굴림 금지. | Burning Wheel Gold Corebook, p.45("Let it Ride") | 본문 읽음(PDF 직접 대조) |
| 굴림 전에 판돈을 먼저 합의 | Dogs in the Vineyard의 conflict 절차 1단계: "Agree what is STAKE (the why/goal, not just the what)." 판돈을 정하지 않고는 conflict(굴림)로 들어가지 않는다는 구조. "Say yes or roll the dice"라는 원칙 문구 자체는 이번에 받은 치트시트(Sly Gryphon판)에는 없었고 2차 인용으로만 확인됨. | Dogs in the Vineyard(치트시트는 본문 읽음, 원칙 문구는 cellio.org·indie-rpgs.com의 2차 인용으로 확인) | 혼합(치트시트는 본문 읽음, 원칙 문구는 2차 인용으로 확인) |
| "실패해도 의미 있을 때만" 판정(D&D 5e DMG) | "Only call for a roll if there is a meaningful consequence for failure. ... Is a task so easy and so free of conflict and stress that there should be no chance of failure? Is a task so inappropriate or impossible... that it can't work? If the answer to both of these questions is no, some kind of roll is appropriate." | Dungeon Master's Guide(2014), p.237, "Using Ability Scores" | 본문 읽음(스캔본 직접 대조) |
| 조사 능력엔 아예 판정이 없음(GUMSHOE) | 핵심 단서는 적절한 조사 능력만 있으면 판정 없이 자동으로 얻는다: "For each scene, the GM designates a core clue... GMs will avoid making core clues available only with the use of obscure investigative abilities." 포인트를 쓰는 "spend"는 핵심 단서 획득이 아니라 부가 혜택을 사는 선택일 뿐: "Additional information gained provides flavor, but is never required to solve the case or move on to a new scene." | GUMSHOE SRD(Pelgrane Press, CC판), pp.32–33 | 본문 읽음 |
| 포지션(위험 수위)과 액션 롤(Blades in the Dark) | GM은 플레이어가 행동을 묘사한 뒤 포지션(controlled/risky/desperate)을 정해 위험 수위를 매기고, 효과(effect)와 함께 결과의 수위를 짠다. | Blades in the Dark 공식 자료(Action Roll/Position & Effect) | 검색 요약으로만(검색 결과 스스로 "paraphrase"라 밝힘, 원문 대조 못 함) |
| "둘 다 흥미로울 때" 굴림(Fate Core) | "Roll the dice when succeeding or failing at the action could each contribute something interesting to the game." | Fate Core, "When to Roll Dice", fate-srd.com | 검색 요약으로만 |
| 무브의 자동 발동(Apocalypse World) | 트리거가 되는 행동을 캐릭터가 실제로 하면 그것이 곧 그 무브이고 자동으로 발동한다("to do it, do it"). 플레이어가 먼저 선언하고 굴리는 방식이 아님. | Apocalypse World rulebook | 검색 요약으로만 |
| DM의 "안내" 발화를 사람이 이진 라벨링 | DM의 발화를 보고 "이 턴이 플레이어를 특정 행동(및 그에 따른 ability check)으로 이끄는 안내를 담고 있는가"를 사람이 직접 예/아니오로 라벨링: "Does this DM turn contain guidance or not?" 약 2,500개 라벨로 모델(IDM)을 훈련해 나머지 데이터에 전파. Player Model은 DM 발화만 보고 다음 ability check 종류(23종 중 하나)를 71% 정확도로 예측. | Zhou, P. 외(2022/2023), "I Cast Detect Thoughts"(G4C 과제), arXiv:2212.10060, ACL 2023 | 본문 읽음 |
| 실제 플레이의 굴림은 "이미 결정된 것"의 기록일 뿐 | Callison-Burch 외(2022)와 FIREBALL(Zhu 외 2023) 둘 다, 주사위 굴림을 텍스트에서 예측하는 과제가 아니라 플레이어가 명시적 명령(roll 태그, !check arcana, !roll 1d20)으로 이미 굴리기로 정한 것을 사후에 구조화한 데이터다. "D&D Beyond provides a mechanism in its forum to roll dice using a 'roll' tag"; "check skill_name — The name of a skill the target rolled for a check." | Callison-Burch 외(2022) EMNLP; Zhu 외(2023) FIREBALL, ACL | 본문 읽음(둘 다) |
| 선택 유형(choice idiom) | **Dilemma**: "a choice that forces a decision between two highly-valued (or highly-reviled) outcomes... can provoke anxiety and suspense." **False choice**: "a choice where all of the different options lead to the same outcome... minor variations... disproportionately small." **Blind choice**: "framing does not give enough information for the player to form distinct expectations about the outcomes associated with different options... the player may feel lost, disoriented, or just frustrated." 셋은 서로 배타적이지 않고 결합 가능(다이렘마이면서 동시에 false choice일 수 있음). | Mawhorter 외(2014), "Towards a Theory of Choice Poetics", FDG 2014, §4.2 | 본문 읽음 |
| "stakes"는 독립 기술 용어가 아님 | Mawhorter 외(2018) 후속 논문에서 "stakes"는 본문 전체에 단 한 번만("similar choices with higher stakes") 일상어로 등장하며, 독립적으로 정의되지 않는다. 지시문이 기대한 "stakes의 정의"는 과장된 요약이었다. | Mawhorter 외(2018), "Choice Poetics by Example", Arts 7(3), 47 | 본문 읽음 |
| 긴장감의 상대 평가와 일치도 | 문장마다 "직전 대비 극적 긴장의 변화"를 5단계로 상대 평가. "suspense was framed as dramatic tension, as pilot annotations showed that the term suspense was too closely associated with murder mystery... Annotators were asked to take the character's perspective." 일치도(Krippendorff's α)는 개발 0.52, 테스트 0.57 — "Given the inherently subjective nature of the task, this is substantial agreement." | Wilmot & Keller(2020), ACL(지시문은 EMNLP라 했으나 실제로는 ACL) | 본문 읽음 |
| 사건의 중요도를 "지우면 무너지는가"로 계산화 | Barthes의 핵 기능 정의를 그대로 가져와 조작화: "an event is highly salient if removing it greatly reduces the story's coherence." 비지도 방식, GPT-2 기반 일관성 모델로 측정, 서사 특화 미세조정이 성능을 크게 높임. | Otake 외(2020), COLING, arXiv:2011.01785 | 본문 읽음 |
| 긴장=탈출 계획의 지각된 성공 가능성 | "suspense is correlated with the audience's ability to generate a plan for the protagonist to avoid an impending negative outcome... we define the quality of an escape plan as its perceived likelihood of success." Gerrig & Bernardo(1994, 기존 문서에 이미 있음)를 계산 모델로 재정식화한 것으로, 새로운 정의가 아님. | O'Neill & Riedl(2014), Dramatis, AAAI | 본문 읽음 |
| 대화가 틀어지기 전의 언어 표지 | "comments which contain direct questions, or exhibit sentence-initial you... tend to start awry-turning conversations significantly more often than ones that stay on track (both p<0.001)." 반대로 소극적 공손(hedging, "I don't think...")은 안 틀어지는 쪽과 연관. 공격자가 먼저 시작한 대화에서는 비공격자(응답자) 쪽도 2인칭 시작을 써서 "되받아치는" 동학을 보임(p<0.001). | Zhang, J. 외(2018), Conversations Gone Awry, ACL | 본문 읽음(단, 정확한 효과크기 수치는 그래프 이미지에 있어 텍스트로 확인 못 함) |
| 서사 시퀀서의 단위(beat/jdb) | "A Façade beat is comprised of anywhere from 10 to 100 joint dialog behaviors (jdbs)... A jdb, Façade's atomic unit of dramatic action (and closest to the classic definition of a dramatic beat)..." 즉 전통 극작 의미의 beat에 가까운 건 jdb 쪽이고, beat는 그보다 큰 단위. 드라마 매니저가 beat를 고름. | Mateas & Stern(2005), AIIDE | 본문 읽음(단, "긴장의 진행"을 재는 구체 메커니즘은 이 논문에서 찾지 못함) |

## 2. 판단 질문으로 옮길 수 있는 자질

### (1) "이 서술이 특정 행동(판정)을 유도하는가" — guidance 자질

- (a) 예/아니오 질문: "이 답변이 유저(또는 그 캐릭터)에게 지금 뭔가를 시도해 보라고 구체적으로 부추기거나 길을 터 주고 있는가?"
- (b) 겉으로 드러나는 표지: 상황을 "~해 보는 건 어때", "~할 수도 있을 것 같은데" 식으로 가능성을 열어 보이는 서술, 새로운 선택지(문, 물건, 상대의 반응 여지)를 구체적으로 묘사하며 끝맺는 문장. 예문: "그의 눈이 네 쪽 주머니를 스쳤다.", "창문이 살짝 열려 있었다.", "그가 손을 내밀었다 — 잡을지 말지는 네 몫이었다."
- (c) 근거 출처: Zhou 외(2022), G4C 과제의 "guidance" 이진 라벨(DM의 발화가 플레이어의 다음 행동을 유도하는가)을 캐릭터 챗의 한 턴 단위로 옮긴 것. 이 논문은 "AI가 유저를 유도하는 글을 쓰는가"를 다루므로, 방향은 같되 대상(캐릭터 AI의 답변)이 다름.
- (d) 잘못 걸릴 만한 경우: 모든 서술적 디테일을 "유도"로 오인할 위험이 큼(원 논문도 DM 발화의 평균 10문장 중 어느 것이 안내인지 가리는 게 어려워 IDM-Extract 정확도가 70%에 그쳤고, 무작위 기준선이 10%였다는 점에서 이 과제 자체가 쉽지 않음을 보여 줌). 또 이 자질은 "유저가 뭔가 하길 원하는가"만 묻고 "판돈이 있는가"는 안 묻기 때문에, 판돈 질문과 반드시 함께 써야 한다(이미 기존 문서의 "요구" 축과 비슷하지만, 요구보다 약한 수준의 "열어 보임"까지 포함한다는 점이 다름).

### (2) "실패해도 이야기가 그냥 멈추지 않는가" — 의미 있는 결과 자질

- (a) 예/아니오 질문: "지금 유저가 아무 행동도 안 하거나 실패해도, 그 실패가 이야기에 뭔가 새로운 걸 만들어 내는가(그냥 장면이 끝나거나 지루해지는 게 아니라)?"
- (b) 겉으로 드러나는 표지: 되돌릴 수 없는 결과를 암시하는 조건절("~하지 않으면 늦어", "이게 마지막 기회야"), 반대로 실패해도 무해해 보이는 일상적 서술("그냥 차를 마셨다"). 예문(걸리는 쪽): "지금 대답 안 하면 이 얘긴 다신 안 나올 거야.", "그 문은 한 번 닫히면 다시 안 열려."
- (c) 근거 출처: D&D 5e DMG의 "Only call for a roll if there is a meaningful consequence for failure"와 Fate Core의 "둘 다 흥미로울 때만 굴린다"를 결합. GUMSHOE의 반대 사례(조사 능력엔 애초에 판정이 없고 핵심 정보는 항상 줌)도 "실패가 의미 없으면 판정 자체가 불필요하다"는 같은 원리의 다른 적용으로 참고할 만함.
- (d) 잘못 걸릴 만한 경우: "의미 있는 결과"는 그 자체로 해석적 판단이고, 장르(추격, 전투 등)에서는 모든 실패가 극적으로 포장되어 있어 거의 항상 "예"가 나올 수 있다(기존 문서가 이미 지적한, 추격 22개가 전부 "위기"로 잡힌 문제와 같은 함정).

### (3) "말투가 직접적·강압적인가(2인칭 시작, 직접 질문)" — 압박 자질(기존 축 보강)

- (a) 예/아니오 질문: "이 답변의 핵심 문장이 '너'로 시작하거나, 해명을 요구하는 직접 질문의 형태를 띠는가?"
- (b) 겉으로 드러나는 표지: 문장 첫머리의 "너"(2인칭 시작), "왜 ~안 해", "뭐 하는 거야" 같은 직접 질문. 반대로 안전측 표지는 완곡어("~인 것 같아", "혹시 ~라면"). 예문(압박 쪽): "너 지금 나 피하는 거지?", "왜 말을 안 해?" / 예문(완곡 쪽): "조금 서운했던 것 같기도 하고…"
- (c) 근거 출처: Zhang 외(2018)의 "comments which contain direct questions, or exhibit sentence-initial you... tend to start awry-turning conversations significantly more often... (both p<0.001)" — 대화가 틀어지는 것과 판정을 부를 긴박함은 다른 현상이지만, 같은 표면 언어 자질(2인칭 시작, 직접 질문)이 "지금 대답이 중요해지는 순간"이라는 공통점을 가리킨다는 점에서 기존 문서의 "압박 자질"(Stivers & Rossano, Raymond, Clayman & Heritage 등)에 교차검증 근거를 더한다.
- (d) 잘못 걸릴 만한 경우: Zhang 외(2018)는 위키백과 분쟁이라는 적대적 맥락에서 나온 결과라, 캐릭터 챗의 친밀하거나 장난스러운 2인칭 직설(예: "너 진짜 웃기다")에는 그대로 적용하면 안 됨. 반대로 소극적 공손(hedging)을 "안전"으로만 보면, 캐릭터가 완곡하게 돌려 말하며 실은 강하게 압박하는 경우(반어법, 삐짐)를 놓칠 수 있다.

### (4) "선택지가 실은 하나로 수렴하는가" — 가짜 선택 자질(굴리지 않을 신호)

- (a) 예/아니오 질문: "지금 서술이 유저에게 둘 이상의 선택지가 있는 것처럼 보이지만, 실제로는 어느 쪽을 골라도 다음 전개가 거의 같아 보이는가?"
- (b) 겉으로 드러나는 표지: 양자택일을 던지지만 바로 뒤에서 결과를 이미 결정지어 버리는 서술. 예문: "가든 안 가든, 그는 이미 떠난 뒤였다."
- (c) 근거 출처: Mawhorter 외(2014)의 "False choice" 정의. "굴릴 자리인가"를 판단할 때, 선택지가 가짜라면 판정 자체가 무의미하다는 역신호로 쓸 수 있다.
- (d) 잘못 걸릴 만한 경우: 캐릭터 챗에서는 "선택지"가 명시적으로 두 개 제시되는 경우가 드물고, 대개 서술 속에 암묵적으로만 있어서 이 자질을 판별하기가 TRPG나 인터랙티브 픽션보다 훨씬 어렵다. 판별이 애매하면 "아니오"(=판별 불가)로 두고 다른 축에 맡기는 편이 안전.

### (5) "지금 이 문장이 전체 장면에서 정말 중요한 사건인가" — 사건 중요도 자질(바르트식)

- (a) 예/아니오 질문: "이 문장을 통째로 지워도 지금까지 이야기의 앞뒤가 그대로 맞는가, 아니면 이야기가 끊기는가?"
- (b) 겉으로 드러나는 표지: 삭제 테스트 자체가 표지이므로 한국어 어미·부사로 직접 포착하긴 어렵지만, 대략 "처음으로", "갑자기", "그 순간" 같은 전환 부사, 이전에 없던 정보(새 인물의 등장, 숨겨졌던 사실의 공개)가 단서가 된다. 예문: "그제야 그는 그녀가 거짓말을 하고 있었다는 걸 알았다."
- (c) 근거 출처: Otake 외(2020)의 조작적 정의("removing it greatly reduces the story's coherence")와 기존 문서의 Barthes 핵 기능 개념을 "지우기 테스트"라는 구체적 절차로 변환.
- (d) 잘못 걸릴 만한 경우: 이 질문은 한 문장만 보고는 답하기 어렵고 전체 맥락(앞뒤 턴)을 함께 봐야 정확하다는 한계가 원 논문에도 있음(그래서 비지도 모델이 GPT-2급 언어모델로 전체 이야기 일관성을 비교하는 방식을 썼음). 판단 모델이 답변 한 개만 보고 이 질문에 답하면 신뢰도가 낮을 수 있다.

## 3. 찾지 못한 것과 확신이 낮은 것

- **지시문이 기대한 "굴림을 부르는 턴을 예측하는 과제"는 존재하지 않았다.** Callison-Burch 외(2022), FIREBALL(2023) 둘 다 "이미 굴려진 것"을 사후 기록한 데이터셋이지, 텍스트만 보고 "지금 굴려야 하는가"를 예측하는 과제/주석/성능 수치를 제공하지 않는다. 가장 가까운 것은 Zhou 외(2022)의 "guidance" 이진 라벨(DM 발화가 플레이어를 특정 행동으로 이끄는가)이었지만, 이는 "AI 쪽의 유도 의도"를 보는 것이지 "판정을 부를 긴박함"을 직접 재는 것은 아니다.
- CALYPSO(Zhu 외 2023)는 "스킬 체크"와 무관한 DM 보조 도구 논문이었다. "Skill Check"(Góngora 외 2023)이라는 제목의 논문도 실제로는 비유적 이름일 뿐, 본문에 "dice"가 한 번도 등장하지 않으며 판정을 부르는 순간과는 무관했다. 둘 다 지시문의 추정이 빗나간 경우다.
- Blades in the Dark, Fate Core, Apocalypse World, GUMSHOE의 "스킬 체크" 관련 세부(GUMSHOE의 전투/General Ability 판정 규칙 포함)는 여전히 **검색 요약으로만** 단계다. 원문 PDF 주소는 몇 개 확보했으나(fate-srd.com, bladesinthedark.com 등은 이번에 직접 받지 못함) 시간 예산상 대조하지 못했다.
- Burning Wheel의 "Let it Ride"는 본문을 확인했지만, Dogs in the Vineyard의 "Say yes or roll the dice" 원칙 문구 자체는 1차 자료(빈센트 베이커의 룰북 원문)로 확인하지 못했다. 이번에 받은 Sly Gryphon 치트시트는 conflict 발생 이후 절차만 다뤄서, "언제 conflict로 들어가는가"를 가르는 원칙 문장은 못 찾았다.
- GUMSHOE "automatically get the clue"라는 정확한 어구는 본문 pp.32–33에서는 발견하지 못했다(의미상 같은 내용은 확인했으나 문구 자체는 검색 요약의 과장일 수 있음).
- **Mateas & Stern의 드라마 매니저가 "긴장의 진행"을 구체적으로 어떻게 계산하는지는 이번에 대조한 2005년 논문에서 찾지 못했다.** 다른 논문(Weyhrauch 1997 박사논문, Mateas & Stern 2003 ABL 논문 등)에 있을 가능성이 있으나 미확인.
- **클리프행어 탐지를 정면으로 다룬 기존 NLP 연구는 찾지 못했다.** 후보들(Find the Cliffhanger, Narrative Information Theory, Spoiler Alert, A Theoretical Framework for Evaluating Narrative Surprise)을 검색 요약 수준에서만 확보했고 원문 대조는 전혀 못 했다. 지시문이 전제한 "클리프행어 탐지 연구"가 실제로 하나의 확립된 하위분야로 존재하는지도 확신이 낮다.
- **Zhang 외(2018)의 정확한 효과 크기(로그-오즈비 수치)는 그림(Figure 2A)에만 있어 텍스트 추출로 확인하지 못했다.** 유의성(p<0.001)만 확인됨. Chang & Danescu-Niculescu-Mizil(2019)는 이번 회차에서 전혀 검색하지 못했다.
- **캐릭터 챗·AI 롤플레이에서 "유저에게 차례를 넘기는 방식"을 정면으로 다룬 논문은 찾지 못했다.** "What Drives Long-term User Engagement?"(롤플레이 참여 분석)가 가장 근접한 후보였지만 원문 PDF 확보에 실패했다(추측한 URL이 403 오류를 반환함 — 주소를 다시 검색해 재시도해야 함). "Effective Social Chatbot Strategies for Increasing User Initiative"(SIGDIAL 2021)는 "매번 질문으로 끝내는 게 능사가 아니다"라는, 지금 익스텐션의 설계 가정에 대한 반례가 될 수 있는 내용이지만 검색 요약으로만 확인됐다.
- Mawhorter 2014/2018 논문에서 "Obvious Choice"라는 이름의 독립된 선택 유형은 본문에서 찾지 못했다(지시문의 가정과 달리 그런 용어 자체가 없을 가능성). Mateas & Stern의 drama manager와 beat 개념의 조사는 이 논문 한 편에 그쳤고, Mateas & Stern 특유의 다른 핵심 논문들(예: beat 선택의 수학적 모델을 다룬 논문)은 조사하지 못했다.
- Szilas & Richle(2013), "Towards a Computational Model of Dramatic Tension"은 서지만 확인했고 원문은 전혀 보지 못했다 — 지시문이 말한 진짜 "dramatic tension"의 계산 모델에 더 가까울 가능성이 있는 논문이라 다음 회차에서 우선 순위를 둘 만하다.



## 4. 참고(서지)

- Apocalypse World (Vincent Baker), rulebook. "to do it, do it" 대목.
- Blades in the Dark, 공식 자료(bladesinthedark.com), Action Roll/Position & Effect.
- Burning Wheel Gold Corebook, "Let it Ride", p.45.
- Callison-Burch, C., Tomar, G. S., Martin, L. J., Ippolito, D., Bailis, S., & Reitter, D. (2022). Dungeons and Dragons as a Dialog Challenge for Artificial Intelligence. EMNLP 2022, 9379–9393. arXiv:2210.07109.
- Dogs in the Vineyard (Vincent Baker). Conflict Process cheat sheet(Sly Gryphon판, CC BY 4.0, 2023).
- Dungeon Master's Guide (2014). Wizards of the Coast. p.237, "Using Ability Scores".
- Fate Core System, "When to Roll Dice", fate-srd.com.
- Góngora, S., Chiruzzo, L., Méndez, G., & Gervás, P. (2023). Skill Check: Some Considerations on the Evaluation of Gamemastering Models for Role-playing Games. arXiv:2309.13702.
- GUMSHOE SRD (Pelgrane Press, CC판), pp.32–33.
- Mateas, M., & Stern, A. (2005). Structuring Content in the Façade Interactive Drama Architecture. AIIDE 2005.
- Mawhorter, P., Mateas, M., Wardrip-Fruin, N., & Jhala, A. (2014). Towards a Theory of Choice Poetics. FDG 2014.
- Mawhorter, P., Zegura, C., Gray, A., Jhala, A., Mateas, M., & Wardrip-Fruin, N. (2018). Choice Poetics by Example. Arts 7(3), 47. doi:10.3390/arts7030047.
- Otake, T., Yokoi, S., Inoue, N., Takahashi, R., Kuribayashi, T., & Inui, K. (2020). Modeling Event Salience in Narratives via Barthes' Cardinal Functions. COLING 2020, 1784–1794. doi:10.18653/v1/2020.coling-main.160. arXiv:2011.01785.
- O'Neill, B., & Riedl, M. (2014). Dramatis: A Computational Model of Suspense. AAAI 2014, 28(1), 944–950. doi:10.1609/aaai.v28i1.8836.
- Wilmot, D., & Keller, F. (2020). Modelling Suspense in Short Stories as Uncertainty Reduction over Neural Representation. ACL 2020.
- Zhang, J., Chang, J. P., Danescu-Niculescu-Mizil, C., Dixon, L., Hua, Y., Taraborelli, D., & Thain, N. (2018). Conversations Gone Awry: Detecting Early Signs of Conversational Failure. ACL 2018. aclanthology.org/P18-1125.
- Zhou, P., Zhu, A., Hu, J., Pujara, J., Ren, X., Callison-Burch, C., Choi, Y., & Ammanabrolu, P. (2022/2023). I Cast Detect Thoughts: Learning to Converse and Guide with Intents and Theory-of-Mind in Dungeons and Dragons. ACL 2023. arXiv:2212.10060.
- Zhu, A., Aggarwal, K., Feng, A., Martin, L. J., & Callison-Burch, C. (2023). FIREBALL: A Dataset of Dungeons and Dragons Actual-Play with Structured Game State Information. ACL 2023, 4171–4193. doi:10.18653/v1/2023.acl-long.229.
- Zhu, A., Martin, L., Head, A., & Callison-Burch, C. (2023). CALYPSO: LLMs as Dungeon Masters' Assistants. AIIDE 2023. arXiv:2308.07540.

## 5. 받아 둔 자료

/tmp/zdlit에 받은 원문(PDF/텍스트)과 배치별 메모는 `/tmp/zdlit/agent-game.md.notes`에 남겼다: bw-corebook.pdf, ditv-conflict.pdf, dmg237.html, cb2022.pdf/.txt, fireball.pdf/.txt, zhou2022.pdf/.txt, calypso.pdf/.txt, choicepoetics2014.pdf/.txt, choicepoetics2018.pdf/.txt, wilmot2020.pdf/.txt, zhang2018.pdf/.txt, otake2020.pdf/.txt, dramatis2014.pdf/.txt, mateas2005.pdf/.txt, gumshoe-srd.pdf/.txt, skillcheck2023.pdf/.txt.

