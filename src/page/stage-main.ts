import type { StageState } from '../contract/stage-dto';
import { ZETA } from '../zeta/selectors';
import { EncounterFx } from './encounter-fx';
import { ChromeFramePort, type FramePort } from './frame-port';
import { StageController } from './stage-controller';
import { layoutFor, type StageLayout } from './stage-layout';
import { loadStageLib } from './stage-loader';
import { isFreshEncounter } from './stage-timing';
import { MarginStageView } from './stage-view';

/**
 * 바깥 페이지의 오른쪽 여백에 주사위 판을 올리고, 채팅 프레임과 통로(FramePort)로 이야기합니다.
 *
 * 판은 프레임이 방의 상태를 알려 왔고 여백이 충분히 넓을 때만 만듭니다.
 * 만들 수 없으면(창이 좁음, WebGL 없음, 묶음을 못 읽음) 프레임에 준비되지 않았다고 답하고,
 * 프레임은 예전처럼 패널 안에서 숫자를 굴립니다. 판이 없어도 기능은 모두 동작합니다.
 *
 * 굴릴 때는 설정에 따라 창 전체(전체 화면)로 띄우거나 여백에서 굴립니다. 언제 띄우고 닫을지는 StageController가 정합니다.
 *
 * 인카운터의 등장 연출은 판과 따로 움직입니다. 판이 없는 좁은 창에서도 화면을 한 번 지나갑니다.
 */

const SOUND_KEY = 'stage-sound';
/** 판으로 한 번이라도 굴렸는지. 굴리기 전까지 "눌러서 굴리기"를 보여 줍니다. */
const ROLLED_KEY = 'stage-rolled';
/** 팝업의 "여백의 주사위 판" 스위치. 끄면 판을 걷고, 프레임이 패널 안에서 굴립니다. */
const STAGE_KEY = 'stage-enabled';

/** 테마 그림(dist/themes/)의 주소. 익스텐션 안의 파일이라 바깥으로 나가는 요청이 없습니다(manifest.json의 web_accessible_resources). */
const themeUrl = (file: string) => chrome.runtime.getURL('themes/' + file);

export interface StageHandle {
  /** 창 크기나 채팅 칸의 자리가 바뀌었는지 확인합니다. */
  refresh(): void;
  /** 방을 떠났습니다. 새 방의 프레임이 상태를 알려 올 때까지 판을 숨깁니다. */
  leave(): void;
}

export function startStage(doc: Document = document, frame: FramePort = new ChromeFramePort()): StageHandle {
  const win = doc.defaultView as Window;
  let state: StageState | null = null;
  let view: MarginStageView | null = null;
  let controller: StageController | null = null;
  let placed = '';
  let soundOn = true;
  let coachOn = false;
  /** 설정을 읽기 전에는 판을 만들지 않습니다. 꺼 둔 판이 잠깐 떴다 사라지지 않게 합니다. */
  let settingsLoaded = false;
  let stageOn = true;
  /** 한 번 실패하면(WebGL 없음 등) 이 페이지에서는 다시 시도하지 않습니다. */
  let failed = false;
  let building = false;
  const fx = new EncounterFx(doc);
  /** 등장 연출을 이미 보여 준 인카운터의 id. 같은 인카운터로 두 번 틀지 않습니다. */
  let playedEncounter: string | null = null;

  const hello = (ready: boolean) => frame.hello(ready);

  /** 방금 뜬 인카운터면 등장 연출을 한 번 틀고, 인카운터가 사라졌으면 남은 연출을 거둡니다. */
  function followEncounter(): void {
    const encounter = state?.encounter ?? null;
    if (!encounter) return fx.stop();
    if (encounter.id === playedEncounter) return;
    playedEncounter = encounter.id;
    // 연출은 강한 인카운터 가운데 연출 제한을 통과한 것만 씁니다(core/encounter.ts). 새로고침 뒤에 되살린 것은 조용히 판에만 보여 줍니다.
    if (encounter.fx && isFreshEncounter(encounter, Date.now())) fx.play(encounter.kind);
  }

  function measure(): StageLayout | null {
    if (!settingsLoaded || !stageOn) return null;
    const rect = doc.querySelector(ZETA.chatFrame)?.getBoundingClientRect();
    const chatRight = rect && rect.width > 0 ? rect.right : null;
    return layoutFor({ width: win.innerWidth, height: win.innerHeight }, chatRight);
  }

  function drop(): void {
    if (!view) return;
    controller?.setState(null);
    view.remove();
    view = null;
    controller = null;
    placed = '';
    hello(false);
  }

  async function build(): Promise<void> {
    if (building) return;
    building = true;
    const lib = await loadStageLib();
    building = false;
    // 묶음을 읽는 사이에 방을 떠났거나 창이 좁아졌을 수 있습니다.
    const now = measure();
    if (!lib) failed = true;
    if (!lib || !state || !now || view) return;
    try {
      view = new MarginStageView(doc, lib, now, {
        press: () => controller?.press(),
        toggleBet: () => frame.toggleBet(),
        toggleSound: () => {
          soundOn = !soundOn;
          view?.setSound(soundOn);
          void chrome.storage.local.set({ [SOUND_KEY]: soundOn }).catch(() => {});
        },
        rolled: () => {
          if (!coachOn) return;
          coachOn = false;
          view?.setCoach(false);
          void chrome.storage.local.set({ [ROLLED_KEY]: true }).catch(() => {});
        },
        dismissEncounter: () => frame.dismissEncounter(),
        dismiss: () => controller?.dismiss(),
        fullChanged: (on) => frame.fullChanged(on),
      }, themeUrl);
    } catch {
      failed = true;
      return;
    }
    view.setSound(soundOn);
    view.setCoach(coachOn);
    placed = JSON.stringify(now);
    controller = new StageController(view, frame);
    controller.setState(state);
    // 프레임이 상태를 다시 보내면서 판이 준비됐다는 답을 받아 갑니다.
    hello(true);
  }

  function refresh(): void {
    const layout = measure();
    if (!layout) return drop();
    if (failed) return;
    if (!view) {
      if (state) void build();
      return;
    }
    const key = JSON.stringify(layout);
    if (key !== placed) {
      placed = key;
      view.place(layout);
    }
  }

  /** 판의 설정을 읽고, 팝업에서 판을 켜고 끄는 것을 따라갑니다. */
  function watchSettings(): void {
    try {
      void chrome.storage.local
        .get([SOUND_KEY, ROLLED_KEY, STAGE_KEY])
        .then((items) => {
          soundOn = items[SOUND_KEY] !== false;
          coachOn = items[ROLLED_KEY] !== true;
          stageOn = items[STAGE_KEY] !== false;
          view?.setSound(soundOn);
          view?.setCoach(coachOn);
        })
        .catch(() => {})
        .finally(() => {
          settingsLoaded = true;
          refresh();
        });
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local' || !(STAGE_KEY in changes)) return;
        stageOn = changes[STAGE_KEY]?.newValue !== false;
        refresh();
      });
    } catch {
      failed = true;
    }
  }

  const listening = frame.listen({
    state(next) {
      state = next;
      refresh();
      controller?.setState(state);
      followEncounter();
      return { ready: controller !== null };
    },
    rolled(roll) {
      view?.unlockSound();
      if (!controller?.playFromPanel(roll)) return { accepted: false };
      // 판이 맡았으면 연출이 얼마나 걸릴지 함께 알립니다. 프레임은 그만큼은 지문을 붙이지 않고 기다립니다.
      return { accepted: true, holdMs: controller.holdMs() };
    },
    fxSkip() {
      fx.stop();
    },
    fullKey() {
      controller?.dismiss();
    },
  });
  // 프레임과 이을 수 없으면(익스텐션이 다시 로드되어 chrome API가 끊김) 이 페이지에서는 판을 만들지 않습니다.
  if (listening) watchSettings();
  else failed = true;
  win.addEventListener('resize', refresh);

  return {
    refresh,
    leave() {
      state = null;
      controller?.setState(null);
      fx.stop();
    },
  };
}
