import type { DiceSound, DiceStage, StageCallbacks } from '../stage3d/main';

/**
 * 입체 주사위 묶음(dist/stage.js)을 필요할 때 불러옵니다.
 * three.js가 들어 있어 크기가 크므로, 제타의 모든 페이지에서 읽지 않고 방에 들어와 판을 그릴 때 한 번만 읽습니다.
 * 익스텐션 안의 파일이라 네트워크로 나가지 않습니다(manifest.json의 web_accessible_resources).
 */
export interface StageLib {
  createDiceStage(
    container: HTMLElement,
    options?: { theme?: 'obsidian' | 'velvet' | 'aether'; callbacks?: StageCallbacks },
  ): DiceStage;
  createDiceSound(): DiceSound;
}

let loading: Promise<StageLib | null> | undefined;

/** 불러오지 못하면 null을 돌려줍니다. 그러면 판 없이 패널 안에서 굴립니다. */
export function loadStageLib(): Promise<StageLib | null> {
  loading ??= (async () => {
    try {
      return (await import(chrome.runtime.getURL('stage.js'))) as StageLib;
    } catch {
      return null;
    }
  })();
  return loading;
}
