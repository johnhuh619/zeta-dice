import type { AnswerId } from '../core/dice-table';
import type { DieSide } from '../contract/stage-dto';
import type { ThemeId } from '../core/theme';

/**
 * 입체 판이 바깥 페이지(src/page)에 내놓는 계약입니다. 판을 만드는 createTableStage(table-stage.ts)가 이 모양을 지킵니다.
 * main.ts가 이 타입들을 다시 내보내고, page는 그것만 봅니다. 판의 안쪽을 나눠도 이 파일은 바뀌지 않아야 합니다.
 */

/** 판을 만들 때 고를 수 있는 것 */
export interface TableOptions {
  /**
   * 판이 쓰는 난수(0 이상 1 미만). 굴림의 길, 내려놓을 자리, 누를 때와 새로 올라온 주사위의 회전에 씁니다.
   * 없으면 부를 때마다 Math.random을 씁니다. 같은 씨앗의 난수를 넣으면 같은 굴림을 다시 그릴 수 있습니다.
   */
  random?: () => number;
}

export interface TableCallbacks {
  /** 판이나 벽에 닿을 때마다 불립니다. strength는 0~1입니다. */
  onBounce?(strength: number): void;
  /** 판정에 쓰이는 주사위의 눈이 읽히기 시작하는 순간에 불립니다. */
  onSettle?(): void;
}

/** 판 테두리의 선 색. 운을 걸면 금빛, 액운이 붙으면 붉은빛입니다. off는 선을 꺼 둔 것으로, 보내지 않은 판정이 걸려 있을 때 씁니다. */
export type TableMark = 'none' | 'bet' | 'curse' | 'off';

export interface TableRoll {
  /** 주사위마다 멈출 눈. 판 위의 주사위 수와 같아야 합니다. */
  faces: number[];
  /** 내 쪽에서 판정에 쓰이는 주사위. 나머지는 흐리게 보입니다. */
  chosen: number;
  /** 주사위마다의 주인(faces와 같은 길이). 없으면 모두 나입니다. 상대의 주사위는 판의 왼쪽, 내 주사위는 오른쪽에 놓입니다. */
  sides?: DieSide[];
  /** 상대 쪽에서 쓰이는 주사위. 맞굴림에서는 이 주사위도 밝게 둡니다. */
  foeChosen?: number | null;
  /** 판정의 등급. 대성공과 대실패의 연출은 눈이 아니라 이 값으로 정합니다(emphasis.ts의 fxOf). */
  grade: AnswerId;
  /** 성공 쪽이면 good, 실패 쪽이면 bad. 눈이 읽히는 순간 판이 짧게 반응합니다(성공은 선이 밝아지고, 실패는 천이 어두워집니다). */
  tone?: 'good' | 'bad';
}

/** 판을 보는 자리. margin은 여백의 판, full은 전체 화면의 넓은 판(내려다보는 각도가 낮음)입니다. */
export type TableView = 'margin' | 'full';

export interface TableStage {
  /** 판 위의 주사위와 그 주인(넷까지). 굴러가는 중에 부르면 그 굴림이 끝난 뒤에 바꿉니다. */
  setLineup(sides: DieSide[]): void;
  /**
   * 판의 재질, 조명, 주사위 숫자색을 테마에 맞춥니다. 그림 파일의 주소는 assetUrl(파일 이름)로 얻습니다.
   * 그림을 읽는 동안에는 지금 모습을 두었다가 다 읽으면 한꺼번에 바꾸고, 읽지 못하면 지금 모습 그대로 둡니다.
   */
  setTheme(theme: ThemeId, assetUrl: (file: string) => string): void;
  /**
   * 판을 보는 자리. 캔버스의 크기는 바깥이 정하고 resize()로 알립니다.
   * headroom은 판 위로 비워 둔 높이(판 높이에 대한 비율)입니다. 캔버스가 그만큼 위로 길면 판은 아래쪽에 그대로 맞추고,
   * 주사위를 그 빈 곳까지 높이 던집니다. 전체 화면에서 씁니다.
   */
  setView(view: TableView, headroom?: number): void;
  setMark(mark: TableMark): void;
  /** 한 번 누름. 놓여 있으면 떠올라 돌고, 도는 중이면 다시 빨라집니다. */
  kick(): void;
  /** 놓여 있는 주사위가 제자리에서 한 번 뜁니다. 이제 굴릴 수 있다는 신호입니다. */
  beckon(): void;
  /** 그 눈으로 떨어뜨려 멈춥니다. 다 멎고 대성공과 대실패의 연출까지 끝나면 끝납니다. */
  settle(roll: TableRoll, options?: { reducedMotion?: boolean }): Promise<void>;
  /** 굴러가는 중이면 남은 굴림을 건너뛰고 결과를 보여 줍니다. 대성공과 대실패는 끝까지 봅니다. */
  skip(): boolean;
  /** 연출 없이 그 굴림의 눈을 보여 줍니다. */
  show(roll: TableRoll): void;
  /** 흐리게 한 주사위와 빛나는 면을 되돌립니다. */
  clear(): void;
  /** 돌던 주사위를 지금 보이던 눈으로 내려놓습니다. */
  putDown(): void;
  resize(): void;
  dispose(): void;
}
