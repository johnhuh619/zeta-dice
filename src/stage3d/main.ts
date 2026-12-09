import { createDiceSound } from './sound';
import { createTableStage } from './table-stage';

/**
 * 입체 주사위 묶음(dist/stage.js)의 시작점입니다.
 * three.js가 들어 있어 크기가 크므로 따로 묶고, 바깥 페이지 스크립트가 방에 들어왔을 때만 불러옵니다
 * (src/page/stage-loader.ts).
 */
export { createTableStage, createDiceSound };
export type { TableCallbacks, TableMark, TableOptions, TableRoll, TableStage } from './table-contract';
export type { DiceSound } from './sound';
