import type {
  AspectRatioPreset,
  FitMode,
  SavedStudioPreset,
  StudioSceneSettings,
  SurfaceDesign,
  SurfaceRole,
} from '../types/mockup';

export interface Point2D {
  x: number;
  y: number;
}

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasSize {
  width: number;
  height: number;
}

export const ASPECT_RATIO_DIMENSIONS: Record<AspectRatioPreset, CanvasSize> = {
  '16:9': { width: 1280, height: 720 },
  '4:3': { width: 1200, height: 900 },
  '1:1': { width: 1080, height: 1080 },
  '4:5': { width: 960, height: 1200 },
  '3:2': { width: 1260, height: 840 },
};

/**
 * Compute pixel dimensions for a given aspect ratio preset and export multiplier.
 */
export function computeCanvasDimensions(
  aspectRatio: AspectRatioPreset,
  scale: number = 1,
): CanvasSize {
  const base = ASPECT_RATIO_DIMENSIONS[aspectRatio] ?? ASPECT_RATIO_DIMENSIONS['4:3'];
  const clampedScale = Math.max(0.5, Math.min(4, scale));
  return {
    width: Math.round(base.width * clampedScale),
    height: Math.round(base.height * clampedScale),
  };
}

/**
 * Compute where an image of (srcW, srcH) should be drawn inside a target box (targetW, targetH)
 * given a FitMode, user zoom scale, and normalized offsets (-50..50).
 */
export function computeDesignPlacement(
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  fit: FitMode,
  scale: number,
  offsetXPercent: number,
  offsetYPercent: number,
): Rect2D {
  const safeSrcW = Math.max(1, srcW);
  const safeSrcH = Math.max(1, srcH);
  const safeTargetW = Math.max(1, targetW);
  const safeTargetH = Math.max(1, targetH);

  let baseW = safeTargetW;
  let baseH = safeTargetH;

  if (fit === 'cover') {
    const ratio = Math.max(safeTargetW / safeSrcW, safeTargetH / safeSrcH);
    baseW = safeSrcW * ratio;
    baseH = safeSrcH * ratio;
  } else if (fit === 'contain') {
    const ratio = Math.min(safeTargetW / safeSrcW, safeTargetH / safeSrcH);
    baseW = safeSrcW * ratio;
    baseH = safeSrcH * ratio;
  }

  const finalW = baseW * Math.max(0.1, scale);
  const finalH = baseH * Math.max(0.1, scale);
  const cx = safeTargetW / 2 + (offsetXPercent / 100) * safeTargetW;
  const cy = safeTargetH / 2 + (offsetYPercent / 100) * safeTargetH;

  return {
    x: cx - finalW / 2,
    y: cy - finalH / 2,
    width: finalW,
    height: finalH,
  };
}

/**
 * Bilinear interpolation across a 4-corner quad [topLeft, topRight, bottomRight, bottomLeft].
 */
export function bilinearPoint(
  quad: [Point2D, Point2D, Point2D, Point2D],
  u: number,
  v: number,
): Point2D {
  const [tl, tr, br, bl] = quad;
  const topX = tl.x + (tr.x - tl.x) * u;
  const topY = tl.y + (tr.y - tl.y) * u;
  const botX = bl.x + (br.x - bl.x) * u;
  const botY = bl.y + (br.y - bl.y) * u;

  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v,
  };
}

/**
 * Solve the 2D affine matrix [a, b, c, d, e, f] mapping source triangle (s0, s1, s2)
 * to destination triangle (d0, d1, d2) for CanvasRenderingContext2D.transform().
 */
export function solveAffineTriangle(
  s0: Point2D,
  s1: Point2D,
  s2: Point2D,
  d0: Point2D,
  d1: Point2D,
  d2: Point2D,
): [number, number, number, number, number, number] | null {
  const denom =
    s0.x * (s1.y - s2.y) -
    s0.y * (s1.x - s2.x) +
    (s1.x * s2.y - s2.x * s1.y);

  if (Math.abs(denom) < 1e-6) {
    return null;
  }

  const a =
    (d0.x * (s1.y - s2.y) - d1.x * (s0.y - s2.y) + d2.x * (s0.y - s1.y)) / denom;
  const c =
    (d0.x * (s2.x - s1.x) - d1.x * (s2.x - s0.x) + d2.x * (s1.x - s0.x)) / denom;
  const e =
    (d0.x * (s1.x * s2.y - s2.x * s1.y) -
      d1.x * (s0.x * s2.y - s2.x * s0.y) +
      d2.x * (s0.x * s1.y - s1.x * s0.y)) /
    denom;

  const b =
    (d0.y * (s1.y - s2.y) - d1.y * (s0.y - s2.y) + d2.y * (s0.y - s1.y)) / denom;
  const d =
    (d0.y * (s2.x - s1.x) - d1.y * (s2.x - s0.x) + d2.y * (s1.x - s0.x)) / denom;
  const f =
    (d0.y * (s1.x * s2.y - s2.x * s1.y) -
      d1.y * (s0.x * s2.y - s2.x * s0.y) +
      d2.y * (s0.x * s1.y - s1.x * s0.y)) /
    denom;

  return [a, b, c, d, e, f];
}

/**
 * Swap front and back surfaces immutably.
 */
export function swapFrontBackDesigns(
  surfaces: Record<SurfaceRole, SurfaceDesign>,
): Record<SurfaceRole, SurfaceDesign> {
  return {
    ...surfaces,
    front: { ...surfaces.back },
    back: { ...surfaces.front },
  };
}

/**
 * Shade a hex color lighter (amount > 0) or darker (amount < 0) by percentage (-100 to 100).
 */
export function shadeHexColor(hex: string, amount: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return '#888888';
  }

  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const adjust = (channel: number) => {
    const next = Math.round(channel + (amount / 100) * 255);
    return Math.max(0, Math.min(255, next));
  };

  const nr = adjust(r);
  const ng = adjust(g);
  const nb = adjust(b);

  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
}

/**
 * Compute relative luminance of a hex color (0 dark .. 1 light).
 */
export function getHexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Sanitize and validate saved studio presets loaded from localStorage.
 */
export function parseSavedPresets(raw: string | null): SavedStudioPreset[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedStudioPreset =>
        Boolean(
          item &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.templateId === 'string' &&
            item.scene &&
            typeof item.scene.backgroundColor === 'string',
        ),
    );
  } catch {
    return [];
  }
}

export function createDefaultSurfaceDesign(
  imageUrl: string | null = null,
  fileName: string | null = null,
  fillColor: string = '#FAF7F0',
): SurfaceDesign {
  return {
    imageUrl,
    fileName,
    fit: 'cover',
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    fillColor,
  };
}

export function createDefaultSceneSettings(): StudioSceneSettings {
  return {
    aspectRatio: '4:3',
    viewMode: 'dual',
    productColor: '#F6F1E7',
    finish: 'matte',
    grainIntensity: 24,
    frameStyle: 'walnut',
    showMatBoard: true,
    perspectiveTilt: 0,
    backgroundMode: 'gradient',
    backgroundColor: '#EAE1D5',
    backgroundColorSecondary: '#D8CCDE',
    gradientAngle: 135,
    lightDirection: 'top-left',
    shadowIntensity: 55,
    shadowSoftness: 55,
    shadowOverlay: 'none',
    overlayOpacity: 24,
    showGuides: false,
  };
}

export function slugifyFileName(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'pressform-mockup';
}
