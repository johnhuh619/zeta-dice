import { DEFAULT_SKIN, SKINS, skinFiles } from './skins';
import type { SkinFile, TraySkin } from './skins';
import type { ThemeId } from '../core/theme';

/**
 * 테마의 그림을 읽어 판에 넘깁니다. 그림을 다 읽을 때까지는 판이 지금 모습을 두고, 다 읽으면 한꺼번에 바꿉니다.
 * 테마를 빠르게 여러 번 바꾸면 늦게 읽힌 그림이 그 뒤에 고른 테마를 덮지 않게 순번표로 거릅니다.
 */

export interface SkinLoader {
  /** 그 테마를 고릅니다. 마지막으로 고른 테마와 같으면 아무것도 하지 않습니다. 그림 파일의 주소는 assetUrl(파일 이름)로 얻습니다. */
  request(theme: ThemeId, assetUrl: (file: string) => string): void;
  /** 읽는 중인 그림을 모두 버립니다. 판을 지울 때 부릅니다. */
  cancel(): void;
}

/**
 * apply는 다 읽은 그림으로 판의 겉모습을 바꾸는 일입니다. 그림을 다 쓴 뒤 닫는 것도 apply가 맡습니다.
 * closed가 참이면(판을 지웠으면) 읽은 그림을 입히지 않고 닫습니다.
 */
export function createSkinLoader(
  apply: (skin: TraySkin, images: Map<SkinFile, ImageBitmap>) => void,
  closed: () => boolean,
): SkinLoader {
  /** 마지막으로 고른 테마. 그 테마를 읽지 못했으면 null로 돌려 다음에 다시 고르면 다시 읽습니다. */
  let wantedTheme: ThemeId | null = 'default';
  /**
   * 테마를 고른 순서. 늦게 읽힌 그림이 그 뒤에 고른 테마를 덮지 않게, 지금 보이는 것보다 나중에 고른 테마만 입힙니다.
   * 뒤에 고른 테마를 읽지 못해도 앞서 고른 테마는 마저 읽혀 입혀집니다.
   */
  let themeTicket = 0;
  let shownTicket = 0;

  return {
    request(theme, assetUrl) {
      if (theme === wantedTheme) return;
      wantedTheme = theme;
      const next = SKINS[theme] ?? DEFAULT_SKIN;
      const ticket = ++themeTicket;
      const files = skinFiles(next);
      const done = (images: Map<SkinFile, ImageBitmap>) => {
        if (closed() || ticket < shownTicket) {
          images.forEach((image) => image.close());
          return;
        }
        shownTicket = ticket;
        apply(next, images);
      };
      if (files.length === 0) {
        done(new Map());
        return;
      }
      // 그림을 다 읽을 때까지는 지금 모습을 둡니다. 하나라도 읽지 못하면 바꾸지 않고, 다음에 다시 고르면 다시 읽습니다.
      Promise.all(files.map(async (file) => [file, await loadImage(assetUrl(file))] as const))
        .then((entries) => done(new Map(entries)))
        .catch(() => {
          if (ticket === themeTicket) wantedTheme = null;
        });
    },

    cancel() {
      themeTicket += 1;
    },
  };
}

/**
 * 익스텐션 안의 그림 파일을 읽습니다. 익스텐션의 파일이라 바깥으로 나가는 요청은 생기지 않습니다.
 * 바깥 페이지와 출처가 달라서 crossOrigin을 켜 둡니다. 그래야 그림을 그린 캔버스를 판의 재질로 쓸 수 있습니다.
 */
async function loadImage(url: string): Promise<ImageBitmap> {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  return createImageBitmap(image);
}
