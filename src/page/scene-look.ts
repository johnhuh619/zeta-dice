import type { StageScene } from '../contract/stage-dto';
import type { ThemeId } from '../core/theme';
import type { TableStage } from '../stage3d/main';
import { castOf, safePortrait } from './say-layer';
import { castFace, setPortrait } from './stage-dom';
import { lookOf, mePortraitFile } from './stage-themes';

/** 익스텐션 안의 테마 그림 주소를 돌려줍니다. 파일 이름만 받습니다(예: bg-east.webp). */
export type AssetUrl = (file: string) => string;

export interface SceneRefs {
  tall: HTMLElement;
  wide: HTMLElement;
  foeCards: HTMLElement[];
  meCard: HTMLElement;
  castFaces: HTMLElement;
}

/**
 * 테마(배경 그림, 판의 재질, 강조색)와 두 인물 그림, 우측의 조연 얼굴을 맞춥니다. 바뀐 것만 고칩니다.
 * 그림은 판을 그리는 동안에만 읽고, 쉬는 동안에는 보이지 않을 뿐 미리 읽어 두어 장면이 바로 떠오르게 합니다.
 */
export class SceneLook {
  /** 지금 판에 입힌 테마와 그림. undefined는 아직 정하지 않음입니다. */
  private theme: ThemeId | undefined;
  private foePortrait: string | null | undefined;
  private mePortrait: string | undefined;
  private castKey = '';

  constructor(
    private readonly doc: Document,
    private readonly root: HTMLElement,
    private readonly refs: SceneRefs,
    private readonly table: TableStage,
    private readonly assetUrl: AssetUrl,
  ) {}

  apply(scene: StageScene): void {
    const look = lookOf(scene.theme);
    const theme = (look === lookOf('default') ? 'default' : scene.theme) as ThemeId;
    if (theme !== this.theme) {
      this.theme = theme;
      this.root.dataset.theme = theme;
      this.root.dataset.bright = String(look.bright);
      this.root.style.setProperty('--accent', look.accent);
      this.root.style.setProperty('--frame', look.frame);
      this.root.style.setProperty('--fail', look.fail);
      this.refs.tall.style.backgroundImage = look.tall ? cssUrl(this.assetUrl(look.tall)) : '';
      this.refs.wide.style.backgroundImage = look.wide ? cssUrl(this.assetUrl(look.wide)) : '';
      this.table.setTheme(theme, this.assetUrl);
    }
    const foe = safePortrait(scene.foe.portrait);
    if (foe !== this.foePortrait) {
      this.foePortrait = foe;
      for (const each of this.refs.foeCards) setPortrait(each, foe);
    }
    // 내 그림: 제타 프로필 그림이 오면 그것을 쓰고, 없거나 읽지 못하면 고른 기본 그림입니다.
    const fallback = this.assetUrl(mePortraitFile(scene.me.portrait));
    const me = safePortrait(scene.me.photo) ?? fallback;
    if (me !== this.mePortrait) {
      this.mePortrait = me;
      setPortrait(this.refs.meCard, me, fallback);
    }
    // 우측에서는 조연의 얼굴을 상대 그림의 왼쪽 아래에 작게 겹쳐 둡니다. 말한 순서대로 왼쪽부터입니다.
    const { others } = castOf(scene.foe);
    const key = JSON.stringify(others.map((member) => [member.name, member.portrait]));
    if (key !== this.castKey) {
      this.castKey = key;
      this.refs.castFaces.replaceChildren(
        ...others.map((member) => {
          const face = castFace(this.doc, member);
          face.title = member.name ?? '';
          return face;
        }),
      );
    }
  }
}

function cssUrl(url: string): string {
  return 'url("' + url.replace(/["\\\n]/g, '') + '")';
}
