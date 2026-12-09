import * as THREE from 'three';
import { DIE_RADIUS } from './die-model.js';
import { HOVER_HEIGHT } from './die-pose';
import { FELT_X, FELT_Z } from './roll-path';
import { RAIL_TOP, RAIL_WIDTH } from './table-mesh';
import type { TableView } from './table-contract';

/**
 * 판을 보는 카메라입니다. 캔버스 크기와 보는 자리(여백, 전체 화면)에 맞춰 판 전체와 떠 있는 주사위가 화면에 들어오게 맞추고,
 * 전체 화면이면 캔버스 위의 빈 곳에 맞춰 주사위를 던질 높이를 정합니다.
 * 연출은 카메라 위치를 직접 쓰지 않고 shake와 steady로만 흔듭니다. 맞춘 자리(home)는 이 파일만 압니다.
 */

/** 높이 던질 때 떠 있던 높이보다 더 솟는 가장 큰 높이. 캔버스 위의 빈 곳이 모자라면 그 안에 들도록 낮춥니다. */
const THROW_MAX = 4.6;
/** 판을 내려다보는 각도. 전체 화면은 각도를 낮춰 판이 가로로 넓게 누워 보이게 합니다. */
const VIEW_ELEVATION: Record<TableView, number> = {
  margin: THREE.MathUtils.degToRad(64),
  full: THREE.MathUtils.degToRad(46),
};
const CAMERA_FOV = 22;

export interface CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  /** 높이 던질 때 떠 있던 높이보다 더 솟는 높이. 전체 화면에서 캔버스 위의 빈 곳에 맞춰 정합니다. 0이면 낮게 떨어뜨립니다. */
  readonly throwHeight: number;
  /** 캔버스 크기가 바뀌었습니다. 크기를 기억해 두고 카메라를 다시 맞춥니다. */
  resize(width: number, height: number): void;
  /**
   * 보는 자리와 판 위로 비워 둔 높이(판 높이에 대한 비율)를 바꿉니다. 비워 두는 높이는 전체 화면에서만 씁니다.
   * 바뀌었으면 기억해 둔 캔버스 크기로 다시 맞추고 true를 돌려줍니다.
   */
  setView(view: TableView, headroom: number): boolean;
  /** 맞춘 자리에서 옆으로 dx만큼 비켜 둡니다. 판이 흔들리는 연출에 씁니다. */
  shake(dx: number): void;
  /** 흔들기를 멈추고 맞춘 자리로 돌아옵니다. */
  steady(): void;
}

/** restY는 주사위가 면으로 놓였을 때 중심의 높이입니다. 떠서 솟은 주사위의 윗부분까지 화면에 넣는 데 씁니다. */
export function createCameraRig(restY: number): CameraRig {
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 80);
  const cameraHome = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  let elevation = VIEW_ELEVATION.margin;
  /** 지금 보는 자리와 판 위로 비워 둔 높이(판 높이에 대한 비율) */
  let view: TableView = 'margin';
  let headroom = 0;
  let throwHeight = 0;

  const outerX = FELT_X + RAIL_WIDTH;
  const outerZ = FELT_Z + RAIL_WIDTH;
  const framed = [
    new THREE.Vector3(-outerX, RAIL_TOP, -outerZ),
    new THREE.Vector3(outerX, RAIL_TOP, -outerZ),
    new THREE.Vector3(-outerX, 0, outerZ),
    new THREE.Vector3(outerX, 0, outerZ),
    // 떠서 솟은 주사위의 윗부분
    new THREE.Vector3(-Math.min(2.3, FELT_X - 0.9), restY + HOVER_HEIGHT + 1.5, 0.1),
    new THREE.Vector3(Math.min(2.3, FELT_X - 0.9), restY + HOVER_HEIGHT + 1.5, 0.1),
  ];

  let viewSize = { width: 480, height: 300 };

  /**
   * 판 전체가 캔버스에 들어오게 카메라를 맞춥니다. headroom이 있으면 캔버스의 아래쪽(판 높이만큼)에 판을 맞추고,
   * 그 위의 빈 곳까지 보이게 그리는 범위를 위로 늘립니다. 그리고 높이 던진 주사위가 그 빈 곳 안에 들도록 던질 높이를 정합니다.
   */
  function fitCamera(width: number, canvasHeight: number): void {
    const height = canvasHeight / (1 + headroom);
    camera.clearViewOffset();
    camera.aspect = Math.max(1, width) / Math.max(1, height);
    camera.updateProjectionMatrix();
    const direction = new THREE.Vector3(0, Math.sin(elevation), Math.cos(elevation));
    const halfV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);
    let distance = 22;
    cameraTarget.set(0, 0.2, 0);
    // 거리와 위아래 자리를 번갈아 고쳐 가며 맞춥니다. 몇 번이면 충분히 가까워집니다.
    for (let i = 0; i < 8; i++) {
      camera.position.copy(cameraTarget).addScaledVector(direction, distance);
      camera.lookAt(cameraTarget);
      camera.updateMatrixWorld();
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const point of framed) {
        tmpV.copy(point).project(camera);
        minX = Math.min(minX, tmpV.x);
        maxX = Math.max(maxX, tmpV.x);
        minY = Math.min(minY, tmpV.y);
        maxY = Math.max(maxY, tmpV.y);
      }
      cameraTarget.z -= (((minY + maxY) / 2) * distance * halfV) / Math.sin(elevation);
      distance *= Math.max((maxX - minX) / 2, (maxY - minY) / 2) / 0.97;
    }
    camera.position.copy(cameraTarget).addScaledVector(direction, distance);
    camera.lookAt(cameraTarget);
    cameraHome.copy(camera.position);
    if (headroom > 0) camera.setViewOffset(width, height, 0, -(canvasHeight - height), width, canvasHeight);
    camera.updateMatrixWorld();
    throwHeight = view === 'full' ? fitThrow() : 0;
  }

  /** 캔버스 위 끝에서 조금 떨어진 데까지만 솟도록 던질 높이를 고릅니다. 솟는 자리는 판의 좌우 칸 위, 조금 먼 쪽으로 어림합니다. */
  function fitThrow(): number {
    const hoverY = restY + HOVER_HEIGHT;
    for (let high = THROW_MAX; high > 0.6; high -= 0.1) {
      const apex = (hoverY + restY) / 2 + high + DIE_RADIUS;
      if (tmpV.set(Math.min(2.3, FELT_X - 0.9), apex, -0.4).project(camera).y < 0.9) return high;
    }
    return 0.6;
  }

  return {
    camera,
    get throwHeight() {
      return throwHeight;
    },

    resize(width, height) {
      viewSize = { width, height };
      fitCamera(width, height);
    },

    setView(next, room) {
      if (next === view && room === headroom) return false;
      view = next;
      headroom = next === 'full' ? Math.max(0, room) : 0;
      elevation = VIEW_ELEVATION[next] ?? VIEW_ELEVATION.margin;
      fitCamera(viewSize.width, viewSize.height);
      return true;
    },

    shake(dx) {
      camera.position.copy(cameraHome);
      if (dx !== 0) camera.position.x += dx;
    },

    steady() {
      camera.position.copy(cameraHome);
    },
  };
}
