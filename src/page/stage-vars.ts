import { PAD, cueRoom, fullLayoutFor, type StageLayout } from './stage-layout';

/** 판이 쓰는 CSS 변수. host는 바깥 요소에, root는 .root에 씁니다. cueRoom은 위 필름 띠에 놓을 수 있는 조연 줄의 수입니다. */
export interface StageVars {
  host: Record<string, string>;
  root: Record<string, string>;
  cueRoom: number;
}

/**
 * 여백 배치와 판의 커짐 여부로 판의 CSS 변수를 계산합니다. 쓰기는 MarginStageView가 합니다.
 * 전체 화면의 자리는 창 전체에서 잽니다. 여백의 왼쪽 끝과 폭을 더하면 창의 폭입니다.
 */
export function stageVars(layout: StageLayout, grown: boolean): StageVars {
  const width = grown ? layout.grown : layout.rest;
  const left = grown ? layout.grownLeft : PAD;
  const full = fullLayoutFor({ width: layout.left + layout.width, height: layout.height });
  return {
    host: { '--left': layout.left + 'px' },
    root: {
      '--full': layout.grown + 'px',
      '--w': width + 'px',
      '--k': String(width / layout.grown),
      '--pad-w': layout.rest + 'px',
      '--bx': left + 'px',
      '--gx': layout.grownLeft + 'px',
      '--card': layout.card + 'px',
      '--cap-x': left + width - 4 + 'px',
      '--vw': full.width + 'px',
      '--bar': full.bar + 'px',
      '--pw': full.panel.width + 'px',
      '--ph': full.panel.height + 'px',
      '--ps': full.panel.slant + 'px',
      '--px': full.panel.edge + 'px',
      '--pt': full.panel.inset + 'px',
      '--fm': full.frame + 'px',
      '--word-fs': full.word + 'px',
      '--fx0': full.table.left + 'px',
      '--fy0': full.table.top + 'px',
      '--fw': full.table.width + 'px',
      '--fh': full.table.height + 'px',
      '--tx0': full.tray.left + 'px',
      '--ty0': full.tray.top + 'px',
      '--tw': full.tray.width + 'px',
      '--th': full.tray.height + 'px',
    },
    cueRoom: cueRoom(full.bar),
  };
}
