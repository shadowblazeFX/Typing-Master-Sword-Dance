import {EnemyArchetypeId} from './types';

export interface ProcessedSprite {
  canvas: HTMLCanvasElement;
  flashCanvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface EnemySpriteConfig {
  url: string;
  flipX: boolean;
  tint?: string;
  tintAlpha?: number;
  scaleBoost?: number;
}

const HERO_URL = '/src/assets/images/char_hero_ronin_1798454108324.jpg';
const SOLDIER_ASHIGARU_URL = '/src/assets/images/char_soldier_ashigaru_1798454108286.jpg';
const SOLDIER_SPEARMAN_URL = '/src/assets/images/char_soldier_spearman_1798454108510.jpg';
const BOSS_ONI_URL = '/src/assets/images/char_boss_oni_1798454109215.jpg';
const BOSS_KITSUNE_URL = '/src/assets/images/char_boss_kitsune_1798454109252.jpg';
const BOSS_SHOGUN_URL = '/src/assets/images/char_boss_shogun_1798454110759.jpg';

// Verified facing directions from generated artwork:
// hero_ronin -> RIGHT | ashigaru -> LEFT | spearmen -> LEFT | oni -> LEFT
// kitsune -> RIGHT (flipX=true to face hero) | shogun -> RIGHT (flipX=true to face hero)
export const ENEMY_SPRITE_MAP: Record<EnemyArchetypeId, EnemySpriteConfig> = {
  footman: {url: SOLDIER_ASHIGARU_URL, flipX: false},
  shield_bearer: {url: SOLDIER_SPEARMAN_URL, flipX: false, tint: '#f59e0b', tintAlpha: 0.14},
  spearman: {url: SOLDIER_SPEARMAN_URL, flipX: false},
  archer: {url: SOLDIER_ASHIGARU_URL, flipX: false, tint: '#38bdf8', tintAlpha: 0.2},
  assassin: {url: SOLDIER_ASHIGARU_URL, flipX: false, tint: '#a855f7', tintAlpha: 0.24},
  iron_knight: {url: SOLDIER_SPEARMAN_URL, flipX: false, tint: '#ef4444', tintAlpha: 0.18, scaleBoost: 1.08},
  oni_warlord: {url: BOSS_ONI_URL, flipX: false, scaleBoost: 1.05},
  crimson_kitsune: {url: BOSS_KITSUNE_URL, flipX: true, scaleBoost: 1.04},
  iron_colossus: {url: BOSS_ONI_URL, flipX: false, tint: '#78716c', tintAlpha: 0.26, scaleBoost: 1.14},
  shadow_wyrm: {url: BOSS_KITSUNE_URL, flipX: true, tint: '#6366f1', tintAlpha: 0.28, scaleBoost: 1.1},
  storm_leviathan: {url: BOSS_SHOGUN_URL, flipX: true, tint: '#0ea5e9', tintAlpha: 0.28, scaleBoost: 1.1},
  obsidian_shogun: {url: BOSS_SHOGUN_URL, flipX: true, scaleBoost: 1.12},
};

export const HERO_SPRITE_URL = HERO_URL;

const cache = new Map<string, ProcessedSprite>();
const inflight = new Map<string, Promise<ProcessedSprite | null>>();

/**
 * Removes solid chroma-green (#00B140) background using sampled corner color,
 * feathered green-distance alpha, despill edge cleanup, and tight bounding-box trim
 * so feet sit precisely on the stone arena floor.
 */
function processChromaSprite(img: HTMLImageElement): ProcessedSprite {
  const srcW = Math.min(640, img.naturalWidth);
  const srcH = Math.min(640, img.naturalHeight);
  const raw = document.createElement('canvas');
  raw.width = srcW;
  raw.height = srcH;
  const rctx = raw.getContext('2d', {willReadFrequently: true});
  if (!rctx) {
    return {canvas: raw, flashCanvas: raw, width: srcW, height: srcH};
  }
  rctx.drawImage(img, 0, 0, srcW, srcH);

  const imgData = rctx.getImageData(0, 0, srcW, srcH);
  const data = imgData.data;

  // Sample average key color from 4 corners
  const corners = [
    0,
    (srcW - 1) * 4,
    (srcH - 1) * srcW * 4,
    ((srcH - 1) * srcW + (srcW - 1)) * 4,
  ];
  let kr = 0;
  let kg = 0;
  let kb = 0;
  for (const idx of corners) {
    kr += data[idx];
    kg += data[idx + 1];
    kb += data[idx + 2];
  }
  kr /= 4;
  kg /= 4;
  kb /= 4;

  let minX = srcW;
  let minY = srcH;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const i = (y * srcW + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const dr = r - kr;
      const dg = g - kg;
      const db = b - kb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      const greenExcess = g - Math.max(r, b);

      if (dist < 78 || (greenExcess > 52 && g > 115)) {
        data[i + 3] = 0;
      } else if (dist < 126 || greenExcess > 24) {
        const alphaDist = Math.max(0, Math.min(1, (dist - 78) / 48));
        const alphaGreen =
          greenExcess > 24 ? Math.max(0, Math.min(1, (52 - greenExcess) / 28)) : 1;
        const a = Math.min(alphaDist, alphaGreen);
        data[i + 3] = Math.round(data[i + 3] * a);
        // Despill green fringe cleanly
        if (g > Math.max(r, b)) {
          data[i + 1] = Math.round((r + b) * 0.5);
        }
      }

      if (data[i + 3] > 28) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  rctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return {canvas: raw, flashCanvas: raw, width: srcW, height: srcH};
  }

  const trimW = Math.max(1, maxX - minX + 1);
  const trimH = Math.max(1, maxY - minY + 1);
  const trimmed = document.createElement('canvas');
  trimmed.width = trimW;
  trimmed.height = trimH;
  const tctx = trimmed.getContext('2d');
  if (tctx) {
    tctx.drawImage(raw, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
  }

  // Build crisp white hit-flash silhouette copy
  const flash = document.createElement('canvas');
  flash.width = trimW;
  flash.height = trimH;
  const fctx = flash.getContext('2d');
  if (fctx) {
    fctx.drawImage(trimmed, 0, 0);
    fctx.globalCompositeOperation = 'source-in';
    fctx.fillStyle = '#fff7ed';
    fctx.fillRect(0, 0, trimW, trimH);
  }

  return {canvas: trimmed, flashCanvas: flash, width: trimW, height: trimH};
}

export function loadSprite(url: string): Promise<ProcessedSprite | null> {
  const existing = cache.get(url);
  if (existing) return Promise.resolve(existing);

  const pending = inflight.get(url);
  if (pending) return pending;

  const p = new Promise<ProcessedSprite | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const processed = processChromaSprite(img);
        cache.set(url, processed);
        resolve(processed);
      } catch {
        resolve(null);
      } finally {
        inflight.delete(url);
      }
    };
    img.onerror = () => {
      inflight.delete(url);
      resolve(null);
    };
    img.src = url;
  });

  inflight.set(url, p);
  return p;
}

export function getCachedSprite(url: string): ProcessedSprite | undefined {
  return cache.get(url);
}

const tintCache = new Map<string, HTMLCanvasElement>();

export function getTintedSprite(
  sprite: ProcessedSprite,
  url: string,
  color: string
): HTMLCanvasElement {
  const key = `${url}|${color}`;
  const existing = tintCache.get(key);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = sprite.width;
  c.height = sprite.height;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.drawImage(sprite.canvas, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  tintCache.set(key, c);
  return c;
}

export function preloadAllGameSprites(): void {
  const urls = new Set<string>([
    HERO_URL,
    SOLDIER_ASHIGARU_URL,
    SOLDIER_SPEARMAN_URL,
    BOSS_ONI_URL,
    BOSS_KITSUNE_URL,
    BOSS_SHOGUN_URL,
  ]);
  urls.forEach((url) => {
    void loadSprite(url);
  });
}
