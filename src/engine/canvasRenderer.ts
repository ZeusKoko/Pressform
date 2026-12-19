import { FRAME_STYLES } from '../data/templates';
import type {
  LightDirection,
  MaterialFinish,
  MockupTemplate,
  StudioSceneSettings,
  SurfaceDesign,
  SurfaceRole,
} from '../types/mockup';
import {
  bilinearPoint,
  computeDesignPlacement,
  getHexLuminance,
  shadeHexColor,
  solveAffineTriangle,
  type Point2D,
} from './mockupMath';

export interface RenderMockupInput {
  canvas: HTMLCanvasElement;
  template: MockupTemplate;
  surfaces: Record<SurfaceRole, SurfaceDesign>;
  loadedImages: Partial<Record<SurfaceRole, HTMLImageElement | null>>;
  scene: StudioSceneSettings;
  forceTransparentBackground?: boolean;
}

// Cached procedural grain pattern canvas to avoid regenerating noise every frame
let cachedGrainCanvas: HTMLCanvasElement | null = null;
let cachedWeaveCanvas: HTMLCanvasElement | null = null;

function getGrainCanvas(): HTMLCanvasElement {
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(160, 160);
    // Deterministic pseudo-random grain so exports are consistent
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = Math.floor(110 + rand() * 50);
      imgData.data[i] = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v - 4;
      imgData.data[i + 3] = 48;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  cachedGrainCanvas = c;
  return c;
}

function getWeaveCanvas(): HTMLCanvasElement {
  if (cachedWeaveCanvas) return cachedWeaveCanvas;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = 'rgba(30,22,16,0.08)';
    for (let y = 0; y < 16; y += 4) {
      for (let x = 0; x < 16; x += 4) {
        if (((x + y) / 4) % 2 === 0) {
          ctx.fillRect(x, y, 4, 2);
        } else {
          ctx.fillRect(x, y, 2, 4);
        }
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 2; y < 16; y += 4) {
      ctx.fillRect(0, y, 16, 1);
    }
  }
  cachedWeaveCanvas = c;
  return c;
}

function getLightVector(direction: LightDirection): { x: number; y: number } {
  switch (direction) {
    case 'top-right':
      return { x: -1, y: 0.85 };
    case 'overhead':
      return { x: 0.08, y: 1.15 };
    case 'dramatic':
      return { x: 1.55, y: 0.48 };
    case 'top-left':
    default:
      return { x: 0.95, y: 0.85 };
  }
}

function applyShadowStyle(
  ctx: CanvasRenderingContext2D,
  scene: StudioSceneSettings,
  scaleFactor: number,
  distanceMultiplier: number = 1,
) {
  const light = getLightVector(scene.lightDirection);
  const alpha = (scene.shadowIntensity / 100) * 0.42;
  const blur = (10 + (scene.shadowSoftness / 100) * 44) * scaleFactor * distanceMultiplier;
  ctx.shadowColor = `rgba(24, 16, 36, ${alpha.toFixed(3)})`;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = light.x * 20 * scaleFactor * distanceMultiplier;
  ctx.shadowOffsetY = light.y * 24 * scaleFactor * distanceMultiplier;
}

function clearShadow(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Render an offscreen surface artwork canvas with user fit/scale/offset/rotation,
 * fallback placement grid if empty, and subtle material finish overlay.
 */
function composeSurfaceCanvas(
  width: number,
  height: number,
  design: SurfaceDesign,
  image: HTMLImageElement | null | undefined,
  placeholderLabel: string,
  finish: MaterialFinish,
  grainIntensity: number,
  transparentBase: boolean = false,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(64, Math.round(width));
  c.height = Math.max(64, Math.round(height));
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  if (!transparentBase) {
    ctx.fillStyle = design.fillColor || '#FAF7F0';
    ctx.fillRect(0, 0, c.width, c.height);
  }

  if (image && image.complete && image.naturalWidth > 0) {
    const placement = computeDesignPlacement(
      image.naturalWidth,
      image.naturalHeight,
      c.width,
      c.height,
      design.fit,
      design.scale,
      design.offsetX,
      design.offsetY,
    );

    ctx.save();
    const cx = placement.x + placement.width / 2;
    const cy = placement.y + placement.height / 2;
    ctx.translate(cx, cy);
    if (design.rotation !== 0) {
      ctx.rotate((design.rotation * Math.PI) / 180);
    }
    ctx.drawImage(
      image,
      -placement.width / 2,
      -placement.height / 2,
      placement.width,
      placement.height,
    );
    ctx.restore();
  } else {
    // Clean studio placeholder guide when a surface slot has no design
    if (!transparentBase) {
      ctx.fillStyle = design.fillColor || '#EFE8DB';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    const isDark = getHexLuminance(design.fillColor || '#EFE8DB') < 0.45;
    const ink = isDark ? 'rgba(245, 226, 171, 0.38)' : 'rgba(70, 58, 93, 0.24)';
    const textInk = isDark ? 'rgba(245, 226, 171, 0.78)' : 'rgba(70, 58, 93, 0.68)';

    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(2, c.width * 0.004);
    ctx.setLineDash([Math.max(8, c.width * 0.02), Math.max(6, c.width * 0.015)]);
    const pad = Math.min(c.width, c.height) * 0.08;
    ctx.strokeRect(pad, pad, c.width - pad * 2, c.height - pad * 2);
    ctx.setLineDash([]);

    // Center crosshair
    ctx.beginPath();
    ctx.moveTo(c.width / 2 - 18, c.height / 2);
    ctx.lineTo(c.width / 2 + 18, c.height / 2);
    ctx.moveTo(c.width / 2, c.height / 2 - 18);
    ctx.lineTo(c.width / 2, c.height / 2 + 18);
    ctx.stroke();

    ctx.fillStyle = textInk;
    const fontSize = Math.max(16, Math.round(Math.min(c.width, c.height) * 0.06));
    ctx.font = `600 ${fontSize}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(placeholderLabel.toUpperCase(), c.width / 2, c.height / 2 + fontSize * 1.45);
    ctx.restore();
  }

  // Apply surface material finish & grain
  if (grainIntensity > 0 || finish === 'cotton' || finish === 'kraft') {
    ctx.save();
    const grainAlpha = Math.min(0.65, (grainIntensity / 100) * 0.42);
    if (finish === 'cotton') {
      const weave = ctx.createPattern(getWeaveCanvas(), 'repeat');
      if (weave) {
        ctx.globalAlpha = Math.min(0.85, 0.35 + grainAlpha);
        ctx.fillStyle = weave;
        ctx.fillRect(0, 0, c.width, c.height);
      }
    }
    if (finish === 'kraft') {
      ctx.fillStyle = 'rgba(155, 114, 68, 0.14)';
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (grainAlpha > 0.02) {
      const grain = ctx.createPattern(getGrainCanvas(), 'repeat');
      if (grain) {
        ctx.globalAlpha = grainAlpha;
        ctx.fillStyle = grain;
        ctx.fillRect(0, 0, c.width, c.height);
      }
    }
    ctx.restore();
  }

  // Specular sheen for satin/glossy finishes
  if (finish === 'glossy' || finish === 'satin') {
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    if (finish === 'glossy') {
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(0.35, 'rgba(255,255,255,0.03)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.16)');
      grad.addColorStop(0.62, 'rgba(255,255,255,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.06)');
    } else {
      grad.addColorStop(0, 'rgba(255,255,255,0.11)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.02)');
      grad.addColorStop(1, 'rgba(0,0,0,0.05)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
  }

  return c;
}

/**
 * Draw a textured canvas warped smoothly onto any 4-corner quad [tl, tr, br, bl].
 * Uses a single exact, seam-free affine transform whenever the quad is a parallelogram
 * (such as isometric 3D box faces, shopping bags, and folded brochures), and falls back
 * to subdivided triangles for arbitrary perspective trapezoids.
 */
function drawTexturedQuad(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  quad: [Point2D, Point2D, Point2D, Point2D],
  subdivisions: number = 8,
  shadingOverlay?: string,
) {
  const sw = source.width;
  const sh = source.height;
  const [tl, tr, br, bl] = quad;

  const isParallelogram =
    Math.abs((tr.x - tl.x) - (br.x - bl.x)) < 1.5 &&
    Math.abs((tr.y - tl.y) - (br.y - bl.y)) < 1.5;

  if (isParallelogram) {
    const matrix = solveAffineTriangle(
      { x: 0, y: 0 },
      { x: sw, y: 0 },
      { x: 0, y: sh },
      tl,
      tr,
      bl,
    );
    if (matrix) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tl.x, tl.y);
      ctx.lineTo(tr.x, tr.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(bl.x, bl.y);
      ctx.closePath();
      ctx.clip();
      ctx.transform(matrix[0], matrix[1], matrix[2], matrix[3], matrix[4], matrix[5]);
      ctx.drawImage(source, 0, 0);
      ctx.restore();
    }
  } else {
    const drawTri = (
      s0: Point2D,
      s1: Point2D,
      s2: Point2D,
      d0: Point2D,
      d1: Point2D,
      d2: Point2D,
    ) => {
      const matrix = solveAffineTriangle(s0, s1, s2, d0, d1, d2);
      if (!matrix) return;

      const cx = (d0.x + d1.x + d2.x) / 3;
      const cy = (d0.y + d1.y + d2.y) / 3;
      const expand = (p: Point2D) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const len = Math.hypot(dx, dy) || 1;
        return { x: p.x + (dx / len) * 0.75, y: p.y + (dy / len) * 0.75 };
      };
      const e0 = expand(d0);
      const e1 = expand(d1);
      const e2 = expand(d2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(e0.x, e0.y);
      ctx.lineTo(e1.x, e1.y);
      ctx.lineTo(e2.x, e2.y);
      ctx.closePath();
      ctx.clip();
      ctx.transform(matrix[0], matrix[1], matrix[2], matrix[3], matrix[4], matrix[5]);
      ctx.drawImage(source, 0, 0);
      ctx.restore();
    };

    for (let row = 0; row < subdivisions; row++) {
      const v0 = row / subdivisions;
      const v1 = (row + 1) / subdivisions;
      for (let col = 0; col < subdivisions; col++) {
        const u0 = col / subdivisions;
        const u1 = (col + 1) / subdivisions;

        const p00 = bilinearPoint(quad, u0, v0);
        const p10 = bilinearPoint(quad, u1, v0);
        const p11 = bilinearPoint(quad, u1, v1);
        const p01 = bilinearPoint(quad, u0, v1);

        const s00 = { x: u0 * sw, y: v0 * sh };
        const s10 = { x: u1 * sw, y: v0 * sh };
        const s11 = { x: u1 * sw, y: v1 * sh };
        const s01 = { x: u0 * sw, y: v1 * sh };

        drawTri(s00, s10, s11, p00, p10, p11);
        drawTri(s00, s11, s01, p00, p11, p01);
      }
    }
  }

  if (shadingOverlay) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fillStyle = shadingOverlay;
    ctx.fill();
    ctx.restore();
  }
}

function drawSoftGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  scene: StudioSceneSettings,
  sf: number,
) {
  const light = getLightVector(scene.lightDirection);
  const alpha = Math.min(0.45, (scene.shadowIntensity / 100) * 0.42);
  const shiftX = light.x * 16 * sf;
  const shiftY = light.y * 8 * sf;

  ctx.save();
  // Soft directional cast shadow
  ctx.save();
  ctx.translate(cx + shiftX, cy + shiftY);
  ctx.scale(1, ry / Math.max(1, rx));
  const castGrad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx * 1.35);
  castGrad.addColorStop(0, `rgba(24, 16, 36, ${(alpha * 0.72).toFixed(3)})`);
  castGrad.addColorStop(0.58, `rgba(24, 16, 36, ${(alpha * 0.28).toFixed(3)})`);
  castGrad.addColorStop(1, 'rgba(24, 16, 36, 0)');
  ctx.fillStyle = castGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tight ambient occlusion contact shadow directly beneath object
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, (ry * 0.65) / Math.max(1, rx));
  const aoGrad = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx * 0.98);
  aoGrad.addColorStop(0, `rgba(20, 14, 32, ${(alpha * 0.85).toFixed(3)})`);
  aoGrad.addColorStop(0.75, `rgba(20, 14, 32, ${(alpha * 0.22).toFixed(3)})`);
  aoGrad.addColorStop(1, 'rgba(20, 14, 32, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.98, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/**
 * Draw artwork wrapped horizontally around a curved cylinder (mug / bottle)
 * with realistic cosine perspective compression and elliptical sag.
 */
function drawCylindricalWrap(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  x: number,
  y: number,
  width: number,
  height: number,
  curveDepth: number,
  strips: number = 48,
) {
  const sw = source.width;
  const sh = source.height;
  for (let i = 0; i < strips; i++) {
    const t0 = i / strips;
    const t1 = (i + 1) / strips;
    const angle0 = (t0 - 0.5) * Math.PI;
    const angle1 = (t1 - 0.5) * Math.PI;

    const dx0 = x + (width / 2) * (1 + Math.sin(angle0));
    const dx1 = x + (width / 2) * (1 + Math.sin(angle1));
    const stripW = Math.max(1, dx1 - dx0 + 0.7);

    const midAngle = (angle0 + angle1) / 2;
    const sag = Math.cos(midAngle) * curveDepth;

    const sx = t0 * sw;
    const sWidth = Math.max(1, (t1 - t0) * sw);

    ctx.drawImage(source, sx, 0, sWidth, sh, dx0, y + sag, stripW, height);
  }
}

/**
 * Draw the studio backdrop (solid, linear gradient, architectural plinth, or transparent).
 */
function drawStudioBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: StudioSceneSettings,
  forceTransparent: boolean,
) {
  ctx.clearRect(0, 0, w, h);
  if (forceTransparent || scene.backgroundMode === 'transparent') {
    return;
  }

  if (scene.backgroundMode === 'solid') {
    ctx.fillStyle = scene.backgroundColor;
    ctx.fillRect(0, 0, w, h);
  } else if (scene.backgroundMode === 'gradient') {
    const rad = ((scene.gradientAngle - 90) * Math.PI) / 180;
    const diag = Math.hypot(w, h) / 2;
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * diag,
      cy - Math.sin(rad) * diag,
      cx + Math.cos(rad) * diag,
      cy + Math.sin(rad) * diag,
    );
    grad.addColorStop(0, scene.backgroundColor);
    grad.addColorStop(1, scene.backgroundColorSecondary);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (scene.backgroundMode === 'plinth') {
    const horizonY = h * 0.64;
    // Upper studio wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    wallGrad.addColorStop(0, shadeHexColor(scene.backgroundColor, 6));
    wallGrad.addColorStop(1, scene.backgroundColor);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, horizonY);

    // Subtle tabletop / floor plinth
    const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    floorGrad.addColorStop(0, shadeHexColor(scene.backgroundColorSecondary, -6));
    floorGrad.addColorStop(0.18, scene.backgroundColorSecondary);
    floorGrad.addColorStop(1, shadeHexColor(scene.backgroundColorSecondary, 8));
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Crisp horizon seam
    ctx.fillStyle = 'rgba(28, 20, 40, 0.08)';
    ctx.fillRect(0, horizonY - 1, w, 2);
  }

  // Soft studio radial vignette to anchor focus on center mockup
  const vignette = ctx.createRadialGradient(
    w * 0.5,
    h * 0.46,
    Math.min(w, h) * 0.18,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.72,
  );
  vignette.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
  vignette.addColorStop(1, 'rgba(22, 16, 32, 0.18)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Draw sunlit gobo shadow overlays (Blinds, Botanical Leaf, Architectural Window).
 */
function drawShadowOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: StudioSceneSettings,
) {
  if (scene.shadowOverlay === 'none' || scene.overlayOpacity <= 0) return;

  const opacity = Math.min(0.65, scene.overlayOpacity / 100);
  ctx.save();
  ctx.filter = `blur(${Math.round(Math.min(w, h) * 0.014)}px)`;

  if (scene.shadowOverlay === 'blinds') {
    ctx.fillStyle = `rgba(26, 18, 40, ${opacity})`;
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.42);
    const slatH = h * 0.065;
    const gap = h * 0.13;
    for (let y = -h * 1.1; y < h * 1.1; y += gap) {
      ctx.fillRect(-w * 1.2, y, w * 2.4, slatH);
    }
  } else if (scene.shadowOverlay === 'botanical') {
    ctx.fillStyle = `rgba(26, 18, 40, ${opacity * 0.92})`;
    // Organic palm / monstera cast fronds from upper-left & lower-right
    const drawFrond = (ox: number, oy: number, angle: number, scale: number) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(w * 0.22, h * 0.06, w * 0.44, h * 0.22);
      ctx.lineWidth = w * 0.012;
      ctx.strokeStyle = `rgba(26, 18, 40, ${opacity})`;
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const t = 0.18 + i * 0.14;
        const bx = w * 0.44 * t;
        const by = h * 0.22 * t * t + h * 0.04 * t;
        ctx.beginPath();
        ctx.ellipse(bx + w * 0.06, by - h * 0.07, w * 0.11, h * 0.028, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bx - w * 0.02, by + h * 0.09, w * 0.1, h * 0.026, 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawFrond(-w * 0.06, -h * 0.04, 0.2, 1.05);
    drawFrond(w * 1.04, h * 0.65, -2.75, 0.85);
  } else if (scene.shadowOverlay === 'architectural') {
    // Dramatic diagonal sunlit arch frame
    ctx.fillStyle = `rgba(24, 16, 38, ${opacity * 0.95})`;
    ctx.beginPath();
    ctx.rect(-40, -40, w + 80, h + 80);
    // Cutout sunlit window polygon
    ctx.moveTo(w * 0.16, h * 0.1);
    ctx.lineTo(w * 0.84, h * 0.1);
    ctx.lineTo(w * 0.72, h * 0.92);
    ctx.lineTo(w * 0.06, h * 0.92);
    ctx.closePath();
    ctx.fill('evenodd');

    // Window mullion bars
    ctx.fillRect(w * 0.44, 0, w * 0.032, h);
    ctx.fillRect(0, h * 0.46, w, h * 0.032);
  }

  ctx.filter = 'none';
  ctx.restore();
}

function drawOptionalGuides(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 226, 171, 0.45)';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 6]);
  // Rule of thirds + safe margin
  ctx.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84);
  ctx.beginPath();
  ctx.moveTo(w / 3, 0);
  ctx.lineTo(w / 3, h);
  ctx.moveTo((w * 2) / 3, 0);
  ctx.lineTo((w * 2) / 3, h);
  ctx.moveTo(0, h / 3);
  ctx.lineTo(w, h / 3);
  ctx.moveTo(0, (h * 2) / 3);
  ctx.lineTo(w, (h * 2) / 3);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a thick-stock card at arbitrary rotation with layered paper edge thickness and shadow.
 */
function drawCardObject(
  ctx: CanvasRenderingContext2D,
  surfaceCanvas: HTMLCanvasElement,
  cx: number,
  cy: number,
  cardW: number,
  cardH: number,
  angleDeg: number,
  cornerRadius: number,
  edgeColor: string,
  scene: StudioSceneSettings,
  sf: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);

  // Directional soft shadow
  applyShadowStyle(ctx, scene, sf, 1);
  drawRoundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, cornerRadius);
  ctx.fillStyle = edgeColor;
  ctx.fill();
  clearShadow(ctx);

  // Subtle paper thickness stack (3px bevel)
  const thickness = Math.max(2, 3.5 * sf);
  drawRoundedRectPath(
    ctx,
    -cardW / 2,
    -cardH / 2 + thickness,
    cardW,
    cardH,
    cornerRadius,
  );
  ctx.fillStyle = shadeHexColor(edgeColor, -14);
  ctx.fill();

  // Clipped top card face
  ctx.save();
  drawRoundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, cornerRadius);
  ctx.clip();
  ctx.drawImage(surfaceCanvas, -cardW / 2, -cardH / 2, cardW, cardH);

  // Crisp subtle paper rim bevel
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = Math.max(1, 1.4 * sf);
  drawRoundedRectPath(ctx, -cardW / 2 + 0.5, -cardH / 2 + 0.5, cardW - 1, cardH - 1, cornerRadius);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/* ======================== TEMPLATE RENDERERS ======================== */

function renderBusinessCardsStack(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const tilt = scene.perspectiveTilt * 0.45;
  const edge = shadeHexColor(scene.productColor, -5);

  if (scene.viewMode === 'dual') {
    const cardW = Math.min(w * 0.48, h * 0.72);
    const cardH = cardW / 1.75;
    // Back card (slightly behind, lower right)
    drawCardObject(
      ctx,
      backC,
      w * 0.58,
      h * 0.61,
      cardW,
      cardH,
      5.5 + tilt,
      6 * sf,
      edge,
      scene,
      sf,
    );
    // Front card (elevated, upper left)
    drawCardObject(
      ctx,
      frontC,
      w * 0.42,
      h * 0.38,
      cardW,
      cardH,
      -4.5 + tilt,
      6 * sf,
      edge,
      scene,
      sf,
    );
  } else {
    const cardW = Math.min(w * 0.62, h * 0.88);
    const cardH = cardW / 1.75;
    const active = scene.viewMode === 'back' ? backC : frontC;
    drawCardObject(ctx, active, w * 0.5, h * 0.5, cardW, cardH, tilt, 8 * sf, edge, scene, sf);
  }
}

function renderBusinessCardsGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const cardW = Math.min(w, h) * 0.46;
  const cardH = cardW / 1.75;
  const gapX = cardW * 1.12;
  const gapY = cardH * 1.18;
  const angle = -22 + scene.perspectiveTilt * 0.6;
  const edge = shadeHexColor(scene.productColor, -5);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((angle * Math.PI) / 180);

  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const staggerX = (row % 2) * (gapX * 0.42);
      const cx = col * gapX + staggerX;
      const cy = row * gapY;
      const isBack =
        scene.viewMode === 'back'
          ? true
          : scene.viewMode === 'front'
            ? false
            : (row + col) % 2 !== 0;

      drawCardObject(
        ctx,
        isBack ? backC : frontC,
        cx,
        cy,
        cardW,
        cardH,
        0,
        5 * sf,
        edge,
        scene,
        sf * 0.72,
      );
    }
  }
  ctx.restore();
}

function renderPostcardDuo(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const edge = shadeHexColor(scene.productColor, -5);
  const tilt = scene.perspectiveTilt * 0.35;

  if (scene.viewMode === 'dual') {
    const cardH = Math.min(h * 0.68, w * 0.48);
    const cardW = cardH * 0.72;
    // Left standing front postcard
    drawCardObject(
      ctx,
      frontC,
      w * 0.35,
      h * 0.48,
      cardW,
      cardH,
      -3 + tilt,
      4 * sf,
      edge,
      scene,
      sf,
    );
    // Right resting back postcard
    drawCardObject(
      ctx,
      backC,
      w * 0.66,
      h * 0.54,
      cardW,
      cardH,
      4.5 + tilt,
      4 * sf,
      edge,
      scene,
      sf,
    );
  } else {
    const cardH = Math.min(h * 0.76, w * 0.56);
    const cardW = cardH * 0.72;
    drawCardObject(
      ctx,
      scene.viewMode === 'back' ? backC : frontC,
      w * 0.5,
      h * 0.5,
      cardW,
      cardH,
      tilt,
      5 * sf,
      edge,
      scene,
      sf,
    );
  }
}

function renderBifoldBrochure(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const bh = Math.min(h * 0.72, w * 0.52);
  const panelW = bh * 0.66;
  const cx = w * 0.5;
  const cy = h * 0.51;
  const skewY = (26 + scene.perspectiveTilt * 0.9) * sf;

  // Soft radial ambient occlusion + directional cast shadow under standing brochure
  drawSoftGroundShadow(ctx, cx, cy + bh * 0.49, panelW * 1.05, bh * 0.085, scene, sf);

  if (scene.viewMode === 'front' || scene.viewMode === 'back') {
    const active = scene.viewMode === 'back' ? backC : frontC;
    drawCardObject(ctx, active, cx, cy, panelW * 1.08, bh * 1.04, scene.perspectiveTilt * 0.3, 3 * sf, scene.productColor, scene, sf);
    return;
  }

  // Left panel (Back / Inside) tilted slightly away
  const leftQuad: [Point2D, Point2D, Point2D, Point2D] = [
    { x: cx - panelW * 0.96, y: cy - bh * 0.47 + skewY * 0.6 },
    { x: cx, y: cy - bh * 0.5 },
    { x: cx, y: cy + bh * 0.5 },
    { x: cx - panelW * 0.96, y: cy + bh * 0.47 - skewY * 0.2 },
  ];

  // Right panel (Front Cover) angled forward toward camera
  const rightQuad: [Point2D, Point2D, Point2D, Point2D] = [
    { x: cx, y: cy - bh * 0.5 },
    { x: cx + panelW * 0.96, y: cy - bh * 0.45 + skewY * 0.55 },
    { x: cx + panelW * 0.96, y: cy + bh * 0.49 - skewY * 0.15 },
    { x: cx, y: cy + bh * 0.5 },
  ];

  // Cast shadow behind panels
  ctx.save();
  applyShadowStyle(ctx, scene, sf, 0.9);
  ctx.fillStyle = scene.productColor;
  ctx.beginPath();
  ctx.moveTo(leftQuad[0].x, leftQuad[0].y);
  ctx.lineTo(leftQuad[1].x, leftQuad[1].y);
  ctx.lineTo(rightQuad[1].x, rightQuad[1].y);
  ctx.lineTo(rightQuad[2].x, rightQuad[2].y);
  ctx.lineTo(leftQuad[2].x, leftQuad[2].y);
  ctx.lineTo(leftQuad[3].x, leftQuad[3].y);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);
  ctx.restore();

  drawTexturedQuad(ctx, backC, leftQuad, 8, 'rgba(18, 12, 30, 0.14)');
  drawTexturedQuad(ctx, frontC, rightQuad, 8, 'rgba(255, 255, 255, 0.03)');

  // Center crease highlight + ambient shadow
  const creaseGrad = ctx.createLinearGradient(cx - 18 * sf, 0, cx + 18 * sf, 0);
  creaseGrad.addColorStop(0, 'rgba(0,0,0,0)');
  creaseGrad.addColorStop(0.45, 'rgba(20,14,32,0.18)');
  creaseGrad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  creaseGrad.addColorStop(0.55, 'rgba(20,14,32,0.08)');
  creaseGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = creaseGrad;
  ctx.fillRect(cx - 18 * sf, cy - bh * 0.5, 36 * sf, bh);
}

function drawSingleToteBag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bagW: number,
  bagH: number,
  artworkCanvas: HTMLCanvasElement,
  label: string | null,
  scene: StudioSceneSettings,
  sf: number,
) {
  const baseColor = scene.productColor;
  const strapColor = shadeHexColor(baseColor, -4);
  const darkFold = shadeHexColor(baseColor, -14);
  const topY = cy - bagH * 0.34;
  const botY = cy + bagH * 0.52;
  const strapSpan = bagW * 0.34;
  const strapApex = topY - bagH * 0.34;

  ctx.save();

  // Back handle arc (darker depth)
  ctx.beginPath();
  ctx.moveTo(cx - strapSpan * 0.85, topY + 8 * sf);
  ctx.bezierCurveTo(
    cx - strapSpan * 0.82,
    strapApex - 8 * sf,
    cx + strapSpan * 0.82,
    strapApex - 8 * sf,
    cx + strapSpan * 0.85,
    topY + 8 * sf,
  );
  ctx.lineWidth = Math.max(10, bagW * 0.068);
  ctx.strokeStyle = darkFold;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Bag body silhouette with subtle organic taper
  const bagPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - bagW * 0.49, topY);
    ctx.lineTo(cx + bagW * 0.49, topY);
    ctx.quadraticCurveTo(cx + bagW * 0.51, (topY + botY) / 2, cx + bagW * 0.46, botY - 12 * sf);
    ctx.quadraticCurveTo(cx + bagW * 0.45, botY, cx + bagW * 0.4, botY);
    ctx.lineTo(cx - bagW * 0.4, botY);
    ctx.quadraticCurveTo(cx - bagW * 0.45, botY, cx - bagW * 0.46, botY - 12 * sf);
    ctx.quadraticCurveTo(cx - bagW * 0.51, (topY + botY) / 2, cx - bagW * 0.49, topY);
    ctx.closePath();
  };

  // Cast shadow
  applyShadowStyle(ctx, scene, sf, 1.05);
  bagPath();
  ctx.fillStyle = baseColor;
  ctx.fill();
  clearShadow(ctx);

  // Fill + clip fabric interior
  ctx.save();
  bagPath();
  ctx.clip();

  // Subtle fabric light falloff across bag
  const bodyGrad = ctx.createLinearGradient(cx - bagW * 0.5, topY, cx + bagW * 0.5, botY);
  bodyGrad.addColorStop(0, shadeHexColor(baseColor, 5));
  bodyGrad.addColorStop(0.55, baseColor);
  bodyGrad.addColorStop(1, shadeHexColor(baseColor, -10));
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(cx - bagW * 0.55, topY, bagW * 1.1, botY - topY);

  // Top stitched hem band
  const hemH = bagH * 0.09;
  ctx.fillStyle = 'rgba(20, 14, 28, 0.045)';
  ctx.fillRect(cx - bagW * 0.55, topY, bagW * 1.1, hemH);
  ctx.strokeStyle = 'rgba(25, 18, 30, 0.16)';
  ctx.lineWidth = Math.max(1, 1.2 * sf);
  ctx.setLineDash([4 * sf, 3 * sf]);
  ctx.beginPath();
  ctx.moveTo(cx - bagW * 0.5, topY + hemH);
  ctx.lineTo(cx + bagW * 0.5, topY + hemH);
  ctx.stroke();
  ctx.setLineDash([]);

  // Artwork print zone blended onto canvas fabric
  const printW = bagW * 0.72;
  const printH = (botY - topY) * 0.66;
  const printX = cx - printW / 2;
  const printY = topY + hemH + (botY - topY - hemH - printH) * 0.44;

  ctx.save();
  // Softly blend print with canvas weave when canvas is light
  if (getHexLuminance(baseColor) > 0.52) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.94;
  }
  ctx.drawImage(artworkCanvas, printX, printY, printW, printH);
  ctx.restore();

  // Organic vertical fabric drape highlights & creases over print
  const creaseGrad = ctx.createLinearGradient(cx - bagW * 0.5, 0, cx + bagW * 0.5, 0);
  creaseGrad.addColorStop(0, 'rgba(20,14,28,0.14)');
  creaseGrad.addColorStop(0.18, 'rgba(255,255,255,0.06)');
  creaseGrad.addColorStop(0.36, 'rgba(20,14,28,0.04)');
  creaseGrad.addColorStop(0.62, 'rgba(255,255,255,0.07)');
  creaseGrad.addColorStop(0.84, 'rgba(20,14,28,0.05)');
  creaseGrad.addColorStop(1, 'rgba(20,14,28,0.16)');
  ctx.fillStyle = creaseGrad;
  ctx.fillRect(cx - bagW * 0.55, topY, bagW * 1.1, botY - topY);

  // Cotton weave pattern over whole bag
  const weave = ctx.createPattern(getWeaveCanvas(), 'repeat');
  if (weave) {
    ctx.globalAlpha = 0.45 + (scene.grainIntensity / 100) * 0.45;
    ctx.fillStyle = weave;
    ctx.fillRect(cx - bagW * 0.55, topY, bagW * 1.1, botY - topY);
  }
  ctx.restore();

  // Front stitched cotton straps
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - strapSpan, topY + hemH * 1.45);
  ctx.lineTo(cx - strapSpan, topY);
  ctx.bezierCurveTo(
    cx - strapSpan,
    strapApex,
    cx + strapSpan,
    strapApex,
    cx + strapSpan,
    topY,
  );
  ctx.lineTo(cx + strapSpan, topY + hemH * 1.45);
  ctx.lineWidth = Math.max(11, bagW * 0.072);
  ctx.strokeStyle = strapColor;
  ctx.lineCap = 'butt';
  ctx.stroke();

  // Strap edge stitching
  ctx.lineWidth = Math.max(1, 1.1 * sf);
  ctx.strokeStyle = 'rgba(28, 20, 32, 0.22)';
  ctx.setLineDash([4 * sf, 3 * sf]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Quiet caption underneath if dual view
  if (label) {
    ctx.fillStyle =
      getHexLuminance(scene.backgroundColor) > 0.48
        ? 'rgba(54, 42, 74, 0.55)'
        : 'rgba(245, 226, 171, 0.65)';
    ctx.font = `500 ${Math.round(12 * sf)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, botY + 28 * sf);
  }

  ctx.restore();
}

function renderCanvasTote(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  if (scene.viewMode === 'dual') {
    const bagH = Math.min(h * 0.58, w * 0.38);
    const bagW = bagH * 0.84;
    drawSingleToteBag(ctx, w * 0.31, h * 0.55, bagW, bagH, frontC, 'Front View', scene, sf);
    drawSingleToteBag(ctx, w * 0.69, h * 0.55, bagW, bagH, backC, 'Back View', scene, sf);
  } else {
    const bagH = Math.min(h * 0.64, w * 0.48);
    const bagW = bagH * 0.84;
    const active = scene.viewMode === 'back' ? backC : frontC;
    drawSingleToteBag(ctx, w * 0.5, h * 0.56, bagW, bagH, active, null, scene, sf);
  }
}

function renderBoutiqueBag(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  sideC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const bagH = Math.min(h * 0.62, w * 0.48);
  const frontW = bagH * 0.82;
  const sideW = bagH * 0.27;
  const cx = w * 0.47;
  const topY = h * 0.32;
  const botY = topY + bagH;
  const skew = (18 + scene.perspectiveTilt * 0.6) * sf;

  const frontQuad: [Point2D, Point2D, Point2D, Point2D] = [
    { x: cx - frontW * 0.52, y: topY },
    { x: cx + frontW * 0.48, y: topY + skew * 0.2 },
    { x: cx + frontW * 0.48, y: botY + skew * 0.25 },
    { x: cx - frontW * 0.52, y: botY },
  ];

  const sideQuad: [Point2D, Point2D, Point2D, Point2D] = [
    { x: frontQuad[1].x, y: frontQuad[1].y },
    { x: frontQuad[1].x + sideW, y: topY - skew * 0.85 },
    { x: frontQuad[2].x + sideW, y: botY - skew * 0.9 },
    { x: frontQuad[2].x, y: frontQuad[2].y },
  ];

  // Ground shadow
  ctx.save();
  applyShadowStyle(ctx, scene, sf, 1.15);
  ctx.fillStyle = shadeHexColor(scene.productColor, -10);
  ctx.beginPath();
  ctx.moveTo(frontQuad[0].x, frontQuad[0].y);
  ctx.lineTo(frontQuad[1].x, frontQuad[1].y);
  ctx.lineTo(sideQuad[1].x, sideQuad[1].y);
  ctx.lineTo(sideQuad[2].x, sideQuad[2].y);
  ctx.lineTo(frontQuad[2].x, frontQuad[2].y);
  ctx.lineTo(frontQuad[3].x, frontQuad[3].y);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);
  ctx.restore();

  // Back rope cord
  const ropeColor = getHexLuminance(scene.productColor) > 0.5 ? '#3C324C' : '#F5E2AB';
  ctx.save();
  ctx.strokeStyle = shadeHexColor(ropeColor, -16);
  ctx.lineWidth = Math.max(4, 5.5 * sf);
  ctx.beginPath();
  ctx.moveTo(cx - frontW * 0.14, topY + 6 * sf);
  ctx.bezierCurveTo(
    cx - frontW * 0.12,
    topY - bagH * 0.28,
    cx + frontW * 0.34,
    topY - bagH * 0.28,
    cx + frontW * 0.32,
    topY + 4 * sf,
  );
  ctx.stroke();
  ctx.restore();

  // Top inside opening shadow
  ctx.fillStyle = shadeHexColor(scene.productColor, -26);
  ctx.beginPath();
  ctx.moveTo(frontQuad[0].x, frontQuad[0].y);
  ctx.lineTo(frontQuad[0].x + sideW * 0.9, topY - skew * 0.95);
  ctx.lineTo(sideQuad[1].x, sideQuad[1].y);
  ctx.lineTo(frontQuad[1].x, frontQuad[1].y);
  ctx.closePath();
  ctx.fill();

  // Side gusset & Front face warped artwork
  drawTexturedQuad(ctx, sideC, sideQuad, 6, 'rgba(20, 14, 30, 0.22)');
  drawTexturedQuad(ctx, frontC, frontQuad, 8, 'rgba(255, 255, 255, 0.02)');

  // Side gusset center crease line
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 14, 30, 0.28)';
  ctx.lineWidth = Math.max(1.2, 1.5 * sf);
  ctx.beginPath();
  ctx.moveTo((sideQuad[0].x + sideQuad[1].x) / 2, (sideQuad[0].y + sideQuad[1].y) / 2);
  ctx.lineTo((sideQuad[3].x + sideQuad[2].x) / 2, (sideQuad[3].y + sideQuad[2].y) / 2);
  ctx.stroke();

  // Crisp vertical corner edge highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(frontQuad[1].x, frontQuad[1].y);
  ctx.lineTo(frontQuad[2].x, frontQuad[2].y);
  ctx.stroke();

  // Eyelets & front twisted cord handle
  const eLeftX = cx - frontW * 0.22;
  const eRightX = cx + frontW * 0.18;
  const eY = topY + bagH * 0.085;
  for (const ex of [eLeftX, eRightX]) {
    ctx.beginPath();
    ctx.arc(ex, eY, 5 * sf, 0, Math.PI * 2);
    ctx.fillStyle = '#2A2236';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5 * sf;
    ctx.stroke();
  }

  ctx.strokeStyle = ropeColor;
  ctx.lineWidth = Math.max(4.5, 6 * sf);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(eLeftX, eY);
  ctx.bezierCurveTo(
    eLeftX - frontW * 0.04,
    topY - bagH * 0.3,
    eRightX + frontW * 0.04,
    topY - bagH * 0.3,
    eRightX,
    eY,
  );
  ctx.stroke();
  ctx.restore();
}

function drawSingleTee(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  shirtH: number,
  artworkCanvas: HTMLCanvasElement,
  isBack: boolean,
  label: string | null,
  scene: StudioSceneSettings,
  sf: number,
) {
  const bodyW = shirtH * 0.64;
  const sleeveOut = shirtH * 0.49;
  const topY = cy - shirtH * 0.48;
  const botY = cy + shirtH * 0.48;
  const baseColor = scene.productColor;

  const teePath = () => {
    ctx.beginPath();
    // Neckline start (left collar)
    ctx.moveTo(cx - bodyW * 0.24, topY + shirtH * 0.02);
    // Collar curve (deeper on front, higher on back)
    ctx.quadraticCurveTo(
      cx,
      topY + shirtH * (isBack ? 0.075 : 0.135),
      cx + bodyW * 0.24,
      topY + shirtH * 0.02,
    );
    // Right shoulder
    ctx.lineTo(cx + bodyW * 0.52, topY + shirtH * 0.08);
    // Right sleeve outer
    ctx.lineTo(cx + sleeveOut, topY + shirtH * 0.31);
    ctx.lineTo(cx + bodyW * 0.59, topY + shirtH * 0.42);
    // Right underarm to torso
    ctx.lineTo(cx + bodyW * 0.49, topY + shirtH * 0.34);
    ctx.lineTo(cx + bodyW * 0.47, botY);
    // Bottom hem
    ctx.quadraticCurveTo(cx, botY + shirtH * 0.02, cx - bodyW * 0.47, botY);
    // Left torso to underarm
    ctx.lineTo(cx - bodyW * 0.49, topY + shirtH * 0.34);
    ctx.lineTo(cx - bodyW * 0.59, topY + shirtH * 0.42);
    ctx.lineTo(cx - sleeveOut, topY + shirtH * 0.31);
    ctx.lineTo(cx - bodyW * 0.52, topY + shirtH * 0.08);
    ctx.closePath();
  };

  ctx.save();
  applyShadowStyle(ctx, scene, sf, 0.9);
  teePath();
  ctx.fillStyle = baseColor;
  ctx.fill();
  clearShadow(ctx);

  // Inner back collar lip on front view
  if (!isBack) {
    ctx.beginPath();
    ctx.moveTo(cx - bodyW * 0.24, topY + shirtH * 0.02);
    ctx.quadraticCurveTo(cx, topY + shirtH * 0.06, cx + bodyW * 0.24, topY + shirtH * 0.02);
    ctx.quadraticCurveTo(cx, topY + shirtH * 0.135, cx - bodyW * 0.24, topY + shirtH * 0.02);
    ctx.fillStyle = shadeHexColor(baseColor, -18);
    ctx.fill();
  }

  ctx.save();
  teePath();
  ctx.clip();

  // Cotton shading gradient
  const grad = ctx.createLinearGradient(cx - sleeveOut, topY, cx + sleeveOut, botY);
  grad.addColorStop(0, shadeHexColor(baseColor, 6));
  grad.addColorStop(0.5, baseColor);
  grad.addColorStop(1, shadeHexColor(baseColor, -10));
  ctx.fillStyle = grad;
  ctx.fillRect(cx - sleeveOut, topY, sleeveOut * 2, shirtH * 1.1);

  // Chest / Back graphic print
  const printW = bodyW * 0.62;
  const printH = shirtH * 0.5;
  const printX = cx - printW / 2;
  const printY = topY + shirtH * (isBack ? 0.2 : 0.22);

  ctx.save();
  if (getHexLuminance(baseColor) > 0.55) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.92;
  } else {
    ctx.globalAlpha = 0.95;
  }
  ctx.drawImage(artworkCanvas, printX, printY, printW, printH);
  ctx.restore();

  // Subtle fabric fold shadows
  const foldGrad = ctx.createLinearGradient(cx - bodyW * 0.5, 0, cx + bodyW * 0.5, 0);
  foldGrad.addColorStop(0, 'rgba(0,0,0,0.16)');
  foldGrad.addColorStop(0.22, 'rgba(255,255,255,0.05)');
  foldGrad.addColorStop(0.5, 'rgba(0,0,0,0.02)');
  foldGrad.addColorStop(0.8, 'rgba(255,255,255,0.04)');
  foldGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = foldGrad;
  ctx.fillRect(cx - sleeveOut, topY, sleeveOut * 2, shirtH * 1.1);

  // Ribbed collar ring
  ctx.beginPath();
  ctx.moveTo(cx - bodyW * 0.25, topY + shirtH * 0.02);
  ctx.quadraticCurveTo(
    cx,
    topY + shirtH * (isBack ? 0.085 : 0.145),
    cx + bodyW * 0.25,
    topY + shirtH * 0.02,
  );
  ctx.lineWidth = Math.max(5, 8 * sf);
  ctx.strokeStyle = shadeHexColor(baseColor, -9);
  ctx.stroke();

  // Knit texture
  const weave = ctx.createPattern(getWeaveCanvas(), 'repeat');
  if (weave) {
    ctx.globalAlpha = 0.35 + (scene.grainIntensity / 100) * 0.4;
    ctx.fillStyle = weave;
    ctx.fillRect(cx - sleeveOut, topY, sleeveOut * 2, shirtH * 1.1);
  }
  ctx.restore();

  if (label) {
    ctx.fillStyle =
      getHexLuminance(scene.backgroundColor) > 0.48
        ? 'rgba(54, 42, 74, 0.55)'
        : 'rgba(245, 226, 171, 0.65)';
    ctx.font = `500 ${Math.round(12 * sf)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, botY + 28 * sf);
  }

  ctx.restore();
}

function renderHeavyweightTee(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  if (scene.viewMode === 'dual') {
    const shirtH = Math.min(h * 0.72, w * 0.44);
    drawSingleTee(ctx, w * 0.28, h * 0.49, shirtH, frontC, false, 'Front', scene, sf);
    drawSingleTee(ctx, w * 0.72, h * 0.49, shirtH, backC, true, 'Back', scene, sf);
  } else {
    const shirtH = Math.min(h * 0.8, w * 0.62);
    const isBack = scene.viewMode === 'back';
    drawSingleTee(ctx, w * 0.5, h * 0.5, shirtH, isBack ? backC : frontC, isBack, null, scene, sf);
  }
}

function renderProductBox3D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  sideC: HTMLCanvasElement,
  topC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const unit = Math.min(w, h) * 0.38;
  const cx = w * 0.48;
  const cy = h * 0.53;
  const tiltY = (scene.perspectiveTilt * 0.6) * sf;

  // Isometric 3D retail box vertices
  const frontW = unit * 0.96;
  const frontH = unit * 1.24;
  const sideDx = unit * 0.54;
  const sideDy = -unit * 0.28 + tiltY;
  const frontSkewY = unit * 0.14 - tiltY * 0.4;

  // Center-right front vertical edge
  const vTopFrontRight = { x: cx + frontW * 0.34, y: cy - frontH * 0.4 + frontSkewY };
  const vBotFrontRight = { x: cx + frontW * 0.34, y: cy + frontH * 0.58 + frontSkewY };

  // Front-left vertical edge
  const vTopFrontLeft = { x: vTopFrontRight.x - frontW, y: cy - frontH * 0.48 };
  const vBotFrontLeft = { x: vBotFrontRight.x - frontW, y: cy + frontH * 0.5 };

  // Back-right vertical edge
  const vTopBackRight = { x: vTopFrontRight.x + sideDx, y: vTopFrontRight.y + sideDy };
  const vBotBackRight = { x: vBotFrontRight.x + sideDx, y: vBotFrontRight.y + sideDy };

  // Back-left top corner
  const vTopBackLeft = { x: vTopFrontLeft.x + sideDx, y: vTopFrontLeft.y + sideDy };

  // Ground cast shadow polygon
  ctx.save();
  applyShadowStyle(ctx, scene, sf, 1.2);
  ctx.fillStyle = shadeHexColor(scene.productColor, -12);
  ctx.beginPath();
  ctx.moveTo(vTopFrontLeft.x, vTopFrontLeft.y);
  ctx.lineTo(vTopBackLeft.x, vTopBackLeft.y);
  ctx.lineTo(vTopBackRight.x, vTopBackRight.y);
  ctx.lineTo(vBotBackRight.x, vBotBackRight.y);
  ctx.lineTo(vBotFrontRight.x, vBotFrontRight.y);
  ctx.lineTo(vBotFrontLeft.x, vBotFrontLeft.y);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);
  ctx.restore();

  // Map artwork onto all 3 faces
  drawTexturedQuad(
    ctx,
    topC,
    [vTopBackLeft, vTopBackRight, vTopFrontRight, vTopFrontLeft],
    8,
    'rgba(255, 255, 255, 0.12)',
  );
  drawTexturedQuad(
    ctx,
    frontC,
    [vTopFrontLeft, vTopFrontRight, vBotFrontRight, vBotFrontLeft],
    8,
    'rgba(0, 0, 0, 0.02)',
  );
  drawTexturedQuad(
    ctx,
    sideC,
    [vTopFrontRight, vTopBackRight, vBotBackRight, vBotFrontRight],
    8,
    'rgba(22, 14, 34, 0.24)',
  );

  // Crisp folded cardboard edge specular highlights
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = Math.max(1.2, 1.8 * sf);
  ctx.beginPath();
  ctx.moveTo(vTopFrontLeft.x, vTopFrontLeft.y);
  ctx.lineTo(vTopFrontRight.x, vTopFrontRight.y);
  ctx.lineTo(vTopBackRight.x, vTopBackRight.y);
  ctx.moveTo(vTopFrontRight.x, vTopFrontRight.y);
  ctx.lineTo(vBotFrontRight.x, vBotFrontRight.y);
  ctx.stroke();
  ctx.restore();
}

function drawSinglePouch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pouchW: number,
  pouchH: number,
  artworkCanvas: HTMLCanvasElement,
  label: string | null,
  scene: StudioSceneSettings,
  sf: number,
) {
  const baseColor = scene.productColor;
  const topY = cy - pouchH * 0.5;
  const botY = cy + pouchH * 0.5;

  const pouchPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - pouchW * 0.45, topY);
    ctx.lineTo(cx + pouchW * 0.45, topY);
    ctx.quadraticCurveTo(cx + pouchW * 0.49, cy, cx + pouchW * 0.5, botY - pouchH * 0.08);
    ctx.quadraticCurveTo(cx + pouchW * 0.48, botY, cx + pouchW * 0.38, botY);
    ctx.quadraticCurveTo(cx, botY + pouchH * 0.03, cx - pouchW * 0.38, botY);
    ctx.quadraticCurveTo(cx - pouchW * 0.48, botY, cx - pouchW * 0.5, botY - pouchH * 0.08);
    ctx.quadraticCurveTo(cx - pouchW * 0.49, cy, cx - pouchW * 0.45, topY);
    ctx.closePath();
  };

  ctx.save();
  applyShadowStyle(ctx, scene, sf, 1.1);
  pouchPath();
  ctx.fillStyle = baseColor;
  ctx.fill();
  clearShadow(ctx);

  ctx.save();
  pouchPath();
  ctx.clip();

  // Base pouch metallic/matte gradient
  const grad = ctx.createLinearGradient(cx - pouchW * 0.5, 0, cx + pouchW * 0.5, 0);
  grad.addColorStop(0, shadeHexColor(baseColor, -18));
  grad.addColorStop(0.14, shadeHexColor(baseColor, 6));
  grad.addColorStop(0.5, baseColor);
  grad.addColorStop(0.86, shadeHexColor(baseColor, 4));
  grad.addColorStop(1, shadeHexColor(baseColor, -20));
  ctx.fillStyle = grad;
  ctx.fillRect(cx - pouchW * 0.55, topY, pouchW * 1.1, pouchH * 1.1);

  // Label artwork area
  const labelW = pouchW * 0.78;
  const labelH = pouchH * 0.66;
  const labelX = cx - labelW / 2;
  const labelY = topY + pouchH * 0.19;
  drawRoundedRectPath(ctx, labelX, labelY, labelW, labelH, 6 * sf);
  ctx.save();
  ctx.clip();
  ctx.drawImage(artworkCanvas, labelX, labelY, labelW, labelH);
  ctx.restore();

  // Top zip-seal & tear groove
  const zipY = topY + pouchH * 0.1;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(1.5, 2 * sf);
  ctx.beginPath();
  ctx.moveTo(cx - pouchW * 0.46, zipY);
  ctx.lineTo(cx + pouchW * 0.46, zipY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(cx - pouchW * 0.46, zipY + 3 * sf);
  ctx.lineTo(cx + pouchW * 0.46, zipY + 3 * sf);
  ctx.stroke();

  // Cylindrical highlight sheen over entire pouch & label
  const sheen = ctx.createLinearGradient(cx - pouchW * 0.5, 0, cx + pouchW * 0.5, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.28)');
  sheen.addColorStop(0.16, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.75, 'rgba(0,0,0,0.06)');
  sheen.addColorStop(0.92, 'rgba(255,255,255,0.1)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - pouchW * 0.55, topY, pouchW * 1.1, pouchH * 1.1);

  ctx.restore();

  if (label) {
    ctx.fillStyle =
      getHexLuminance(scene.backgroundColor) > 0.48
        ? 'rgba(54, 42, 74, 0.55)'
        : 'rgba(245, 226, 171, 0.65)';
    ctx.font = `500 ${Math.round(12 * sf)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, botY + 30 * sf);
  }
  ctx.restore();
}

function renderCoffeePouch(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  if (scene.viewMode === 'dual') {
    const pouchH = Math.min(h * 0.68, w * 0.44);
    const pouchW = pouchH * 0.66;
    drawSinglePouch(ctx, w * 0.33, h * 0.5, pouchW, pouchH, frontC, 'Front', scene, sf);
    drawSinglePouch(ctx, w * 0.67, h * 0.5, pouchW, pouchH, backC, 'Back', scene, sf);
  } else {
    const pouchH = Math.min(h * 0.74, w * 0.52);
    const pouchW = pouchH * 0.66;
    const active = scene.viewMode === 'back' ? backC : frontC;
    drawSinglePouch(ctx, w * 0.5, h * 0.5, pouchW, pouchH, active, null, scene, sf);
  }
}

function renderCeramicMug(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const mugH = Math.min(h * 0.58, w * 0.44);
  const mugW = mugH * 0.86;
  const cx = w * 0.47;
  const cy = h * 0.52;
  const topY = cy - mugH * 0.5;
  const botY = cy + mugH * 0.5;
  const rimH = mugH * 0.085;
  const baseColor = scene.productColor;

  // Soft radial contact + directional cast shadow under mug
  drawSoftGroundShadow(ctx, cx + mugW * 0.03, botY + rimH * 0.35, mugW * 0.58, rimH * 1.25, scene, sf);

  // Ceramic handle on the right
  ctx.save();
  applyShadowStyle(ctx, scene, sf, 0.7);
  ctx.beginPath();
  ctx.moveTo(cx + mugW * 0.44, topY + mugH * 0.18);
  ctx.bezierCurveTo(
    cx + mugW * 0.84,
    topY + mugH * 0.14,
    cx + mugW * 0.86,
    botY - mugH * 0.16,
    cx + mugW * 0.44,
    botY - mugH * 0.2,
  );
  ctx.lineWidth = Math.max(18, mugW * 0.115);
  ctx.strokeStyle = shadeHexColor(baseColor, -6);
  ctx.lineCap = 'round';
  ctx.stroke();
  clearShadow(ctx);

  // Inner handle specular highlight
  ctx.lineWidth = Math.max(4, mugW * 0.032);
  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.stroke();
  ctx.restore();

  // Main cylindrical mug body path
  const mugBodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - mugW / 2, topY);
    ctx.ellipse(cx, topY, mugW / 2, rimH, 0, Math.PI, 0, true);
    ctx.lineTo(cx + mugW / 2, botY - rimH * 0.3);
    ctx.ellipse(cx, botY - rimH * 0.3, mugW / 2, rimH * 0.95, 0, 0, Math.PI, false);
    ctx.closePath();
  };

  ctx.save();
  mugBodyPath();
  ctx.fillStyle = baseColor;
  ctx.fill();
  ctx.clip();

  // Ceramic body shading
  const bodyGrad = ctx.createLinearGradient(cx - mugW / 2, 0, cx + mugW / 2, 0);
  bodyGrad.addColorStop(0, shadeHexColor(baseColor, -22));
  bodyGrad.addColorStop(0.22, shadeHexColor(baseColor, 8));
  bodyGrad.addColorStop(0.55, baseColor);
  bodyGrad.addColorStop(0.85, shadeHexColor(baseColor, -12));
  bodyGrad.addColorStop(1, shadeHexColor(baseColor, -26));
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(cx - mugW / 2 - 4, topY - rimH, mugW + 8, mugH + rimH * 2);

  // Cylindrical wrapped artwork
  const wrapTop = topY + rimH * 1.45;
  const wrapH = mugH * 0.72;
  drawCylindricalWrap(ctx, frontC, cx - mugW / 2, wrapTop, mugW, wrapH, rimH * 0.65, 52);

  // Cylindrical Fresnel lighting & glaze specular streak over wrapped artwork
  const glaze = ctx.createLinearGradient(cx - mugW / 2, 0, cx + mugW / 2, 0);
  glaze.addColorStop(0, 'rgba(18, 12, 30, 0.36)');
  glaze.addColorStop(0.14, 'rgba(255, 255, 255, 0.06)');
  glaze.addColorStop(0.26, 'rgba(255, 255, 255, 0.36)');
  glaze.addColorStop(0.36, 'rgba(255, 255, 255, 0.04)');
  glaze.addColorStop(0.74, 'rgba(18, 12, 30, 0.08)');
  glaze.addColorStop(0.92, 'rgba(18, 12, 30, 0.28)');
  glaze.addColorStop(1, 'rgba(18, 12, 30, 0.42)');
  ctx.fillStyle = glaze;
  ctx.fillRect(cx - mugW / 2 - 4, topY - rimH, mugW + 8, mugH + rimH * 2);

  ctx.restore();

  // Top ceramic lip & interior hollow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, topY, mugW / 2, rimH, 0, 0, Math.PI * 2);
  ctx.fillStyle = shadeHexColor(baseColor, 6);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, topY + rimH * 0.08, mugW * 0.44, rimH * 0.7, 0, 0, Math.PI * 2);
  const innerGrad = ctx.createLinearGradient(cx - mugW * 0.4, topY, cx + mugW * 0.4, topY);
  innerGrad.addColorStop(0, shadeHexColor(baseColor, -34));
  innerGrad.addColorStop(0.55, shadeHexColor(baseColor, -18));
  innerGrad.addColorStop(1, shadeHexColor(baseColor, -8));
  ctx.fillStyle = innerGrad;
  ctx.fill();
  ctx.restore();
}

function renderCosmeticBottle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const totalH = Math.min(h * 0.76, w * 0.56);
  const bodyW = totalH * 0.42;
  const bodyH = totalH * 0.58;
  const cx = w * 0.5;
  const botY = h * 0.5 + totalH * 0.46;
  const bodyTopY = botY - bodyH;
  const glassColor = scene.productColor;

  // Soft radial contact + directional cast shadow under glass bottle
  drawSoftGroundShadow(ctx, cx, botY + 6 * sf, bodyW * 0.64, bodyW * 0.16, scene, sf);

  // Dropper pipette bulb
  const bulbW = bodyW * 0.24;
  const bulbH = totalH * 0.2;
  const capTopY = bodyTopY - totalH * 0.24;
  drawRoundedRectPath(ctx, cx - bulbW / 2, capTopY - bulbH * 0.72, bulbW, bulbH, bulbW / 2);
  ctx.fillStyle = '#1E1B24';
  ctx.fill();

  // Ribbed collar cap
  const collarW = bodyW * 0.44;
  const collarH = totalH * 0.12;
  drawRoundedRectPath(ctx, cx - collarW / 2, capTopY, collarW, collarH, 5 * sf);
  const capGrad = ctx.createLinearGradient(cx - collarW / 2, 0, cx + collarW / 2, 0);
  capGrad.addColorStop(0, '#1A1720');
  capGrad.addColorStop(0.3, '#4B4458');
  capGrad.addColorStop(0.65, '#25202E');
  capGrad.addColorStop(1, '#121018');
  ctx.fillStyle = capGrad;
  ctx.fill();

  // Glass bottle shoulder & cylinder body
  const bottlePath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - collarW * 0.42, capTopY + collarH);
    ctx.lineTo(cx + collarW * 0.42, capTopY + collarH);
    ctx.bezierCurveTo(
      cx + bodyW * 0.46,
      capTopY + collarH + totalH * 0.04,
      cx + bodyW * 0.5,
      bodyTopY + bodyH * 0.04,
      cx + bodyW * 0.5,
      bodyTopY + bodyH * 0.12,
    );
    ctx.lineTo(cx + bodyW * 0.5, botY - 12 * sf);
    ctx.quadraticCurveTo(cx + bodyW * 0.5, botY, cx + bodyW * 0.36, botY);
    ctx.lineTo(cx - bodyW * 0.36, botY);
    ctx.quadraticCurveTo(cx - bodyW * 0.5, botY, cx - bodyW * 0.5, botY - 12 * sf);
    ctx.lineTo(cx - bodyW * 0.5, bodyTopY + bodyH * 0.12);
    ctx.bezierCurveTo(
      cx - bodyW * 0.5,
      bodyTopY + bodyH * 0.04,
      cx - bodyW * 0.46,
      capTopY + collarH + totalH * 0.04,
      cx - collarW * 0.42,
      capTopY + collarH,
    );
    ctx.closePath();
  };

  ctx.save();
  bottlePath();
  const glassGrad = ctx.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0);
  glassGrad.addColorStop(0, shadeHexColor(glassColor, -26));
  glassGrad.addColorStop(0.22, shadeHexColor(glassColor, 18));
  glassGrad.addColorStop(0.52, glassColor);
  glassGrad.addColorStop(0.84, shadeHexColor(glassColor, 10));
  glassGrad.addColorStop(1, shadeHexColor(glassColor, -30));
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.clip();

  // Wrapped cosmetic label
  const labelTop = bodyTopY + bodyH * 0.16;
  const labelH = bodyH * 0.68;
  drawCylindricalWrap(ctx, frontC, cx - bodyW * 0.49, labelTop, bodyW * 0.98, labelH, 4 * sf, 42);

  // Glass vertical reflection streaks
  const streak = ctx.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0);
  streak.addColorStop(0, 'rgba(0,0,0,0.34)');
  streak.addColorStop(0.14, 'rgba(255,255,255,0.42)');
  streak.addColorStop(0.24, 'rgba(255,255,255,0.06)');
  streak.addColorStop(0.8, 'rgba(0,0,0,0.12)');
  streak.addColorStop(0.9, 'rgba(255,255,255,0.22)');
  streak.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = streak;
  ctx.fillRect(cx - bodyW / 2, capTopY, bodyW, totalH);

  // Thick glass base refraction
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(cx - bodyW / 2, botY - bodyH * 0.08, bodyW, bodyH * 0.08);
  ctx.restore();
}

function renderFramedPoster(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const frameSpec = FRAME_STYLES.find((f) => f.id === scene.frameStyle) ?? FRAME_STYLES[0];
  const outerH = Math.min(h * 0.78, w * 0.58);
  const outerW = outerH * 0.75;
  const x = (w - outerW) / 2;
  const y = (h - outerH) / 2;
  const moulding = Math.max(12, outerW * 0.05);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((scene.perspectiveTilt * 0.2 * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);

  // Wall cast shadow
  applyShadowStyle(ctx, scene, sf, 1.35);
  ctx.fillStyle = frameSpec.outer;
  ctx.fillRect(x, y, outerW, outerH);
  clearShadow(ctx);

  // Outer frame with subtle gradient bevel
  const frameGrad = ctx.createLinearGradient(x, y, x + outerW, y + outerH);
  frameGrad.addColorStop(0, frameSpec.inner);
  frameGrad.addColorStop(0.5, frameSpec.outer);
  frameGrad.addColorStop(1, shadeHexColor(frameSpec.outer, -16));
  ctx.fillStyle = frameGrad;
  ctx.fillRect(x, y, outerW, outerH);

  // Mitered corner lines
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = Math.max(1, 1.2 * sf);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + moulding, y + moulding);
  ctx.moveTo(x + outerW, y);
  ctx.lineTo(x + outerW - moulding, y + moulding);
  ctx.moveTo(x, y + outerH);
  ctx.lineTo(x + moulding, y + outerH - moulding);
  ctx.moveTo(x + outerW, y + outerH);
  ctx.lineTo(x + outerW - moulding, y + outerH - moulding);
  ctx.stroke();

  // Inner rabbet & optional archival mat board
  const innerX = x + moulding;
  const innerY = y + moulding;
  const innerW = outerW - moulding * 2;
  const innerH = outerH - moulding * 2;

  ctx.fillStyle = scene.productColor;
  ctx.fillRect(innerX, innerY, innerW, innerH);

  const matPad = scene.showMatBoard ? innerW * 0.1 : 0;
  const artX = innerX + matPad;
  const artY = innerY + matPad;
  const artW = innerW - matPad * 2;
  const artH = innerH - matPad * 2;

  // Inner mat bevel shadow
  if (scene.showMatBoard) {
    ctx.strokeStyle = 'rgba(20, 14, 30, 0.22)';
    ctx.lineWidth = Math.max(2, 2.5 * sf);
    ctx.strokeRect(artX - 1, artY - 1, artW + 2, artH + 2);
  }

  ctx.drawImage(frontC, artX, artY, artW, artH);

  // Subtle museum glass diagonal reflection
  const glassGrad = ctx.createLinearGradient(innerX, innerY, innerX + innerW, innerY + innerH);
  glassGrad.addColorStop(0, 'rgba(255,255,255,0.14)');
  glassGrad.addColorStop(0.28, 'rgba(255,255,255,0.02)');
  glassGrad.addColorStop(0.45, 'rgba(255,255,255,0.09)');
  glassGrad.addColorStop(0.55, 'rgba(255,255,255,0)');
  glassGrad.addColorStop(1, 'rgba(0,0,0,0.06)');
  ctx.fillStyle = glassGrad;
  ctx.fillRect(innerX, innerY, innerW, innerH);

  // Inner frame lip shadow
  ctx.strokeStyle = 'rgba(15, 10, 24, 0.32)';
  ctx.lineWidth = Math.max(2, 3 * sf);
  ctx.strokeRect(innerX, innerY, innerW, innerH);

  ctx.restore();
}

function renderStreetPosters(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const posterH = Math.min(h * 0.72, w * 0.45);
  const posterW = posterH * 0.7;
  const gap = posterW * 0.14;

  const drawWheatpastePoster = (px: number, py: number, src: HTMLCanvasElement) => {
    ctx.save();
    applyShadowStyle(ctx, scene, sf, 0.65);
    ctx.fillStyle = scene.productColor;
    ctx.fillRect(px, py, posterW, posterH);
    clearShadow(ctx);

    ctx.drawImage(src, px, py, posterW, posterH);

    // Subtle vertical wheatpaste paper ripple & fold highlight
    const ripple = ctx.createLinearGradient(px, py, px + posterW, py);
    ripple.addColorStop(0, 'rgba(0,0,0,0.06)');
    ripple.addColorStop(0.22, 'rgba(255,255,255,0.08)');
    ripple.addColorStop(0.45, 'rgba(0,0,0,0.05)');
    ripple.addColorStop(0.7, 'rgba(255,255,255,0.07)');
    ripple.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = ripple;
    ctx.fillRect(px, py, posterW, posterH);

    // Subtle paste crease horizontal line
    ctx.fillStyle = 'rgba(255,255,255,0.11)';
    ctx.fillRect(px, py + posterH * 0.5, posterW, 2 * sf);
    ctx.restore();
  };

  if (scene.viewMode === 'dual') {
    const totalW = posterW * 2 + gap;
    const startX = (w - totalW) / 2;
    const startY = (h - posterH) / 2;
    drawWheatpastePoster(startX, startY, frontC);
    drawWheatpastePoster(startX + posterW + gap, startY, backC);
  } else {
    const singleH = Math.min(h * 0.78, w * 0.54);
    const singleW = singleH * 0.7;
    const active = scene.viewMode === 'back' ? backC : frontC;
    ctx.save();
    applyShadowStyle(ctx, scene, sf, 0.75);
    ctx.fillStyle = scene.productColor;
    ctx.fillRect((w - singleW) / 2, (h - singleH) / 2, singleW, singleH);
    clearShadow(ctx);
    ctx.drawImage(active, (w - singleW) / 2, (h - singleH) / 2, singleW, singleH);
    ctx.restore();
  }
}

function renderHardcoverBook(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frontC: HTMLCanvasElement,
  backC: HTMLCanvasElement,
  sideC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const drawBookWithSpine = (
    cx: number,
    cy: number,
    bookH: number,
    coverCanvas: HTMLCanvasElement,
    showSpine: boolean,
  ) => {
    const coverW = bookH * 0.7;
    const spineW = bookH * 0.12;
    const startX = cx - (coverW + (showSpine ? spineW : 0)) / 2;
    const topY = cy - bookH / 2;

    ctx.save();
    applyShadowStyle(ctx, scene, sf, 1.15);
    drawRoundedRectPath(
      ctx,
      startX,
      topY,
      coverW + (showSpine ? spineW : 0),
      bookH,
      4 * sf,
    );
    ctx.fillStyle = scene.productColor;
    ctx.fill();
    clearShadow(ctx);

    if (showSpine) {
      // Spine face
      ctx.save();
      drawRoundedRectPath(ctx, startX, topY, spineW + 4, bookH, 4 * sf);
      ctx.clip();
      ctx.drawImage(sideC, startX, topY, spineW, bookH);
      const spineShade = ctx.createLinearGradient(startX, 0, startX + spineW, 0);
      spineShade.addColorStop(0, 'rgba(0,0,0,0.28)');
      spineShade.addColorStop(0.3, 'rgba(255,255,255,0.14)');
      spineShade.addColorStop(0.85, 'rgba(0,0,0,0.12)');
      spineShade.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = spineShade;
      ctx.fillRect(startX, topY, spineW, bookH);
      ctx.restore();
    }

    const coverX = startX + (showSpine ? spineW : 0);
    // Page block peek on right edge
    ctx.fillStyle = '#F2ECE0';
    ctx.fillRect(coverX + coverW - 3 * sf, topY + 5 * sf, 6 * sf, bookH - 10 * sf);

    // Front/Back cover
    ctx.save();
    drawRoundedRectPath(ctx, coverX, topY, coverW, bookH, 3 * sf);
    ctx.clip();
    ctx.drawImage(coverCanvas, coverX, topY, coverW, bookH);

    // Clothbound hinge groove near spine
    const grooveX = coverX + coverW * 0.055;
    const grooveGrad = ctx.createLinearGradient(grooveX - 8 * sf, 0, grooveX + 10 * sf, 0);
    grooveGrad.addColorStop(0, 'rgba(0,0,0,0)');
    grooveGrad.addColorStop(0.42, 'rgba(15,10,24,0.32)');
    grooveGrad.addColorStop(0.58, 'rgba(255,255,255,0.22)');
    grooveGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grooveGrad;
    ctx.fillRect(grooveX - 8 * sf, topY, 18 * sf, bookH);
    ctx.restore();

    ctx.restore();
  };

  if (scene.viewMode === 'dual') {
    const bookH = Math.min(h * 0.64, w * 0.42);
    drawBookWithSpine(w * 0.31, h * 0.5, bookH, frontC, true);
    drawBookWithSpine(w * 0.7, h * 0.5, bookH, backC, false);
  } else {
    const bookH = Math.min(h * 0.74, w * 0.54);
    const active = scene.viewMode === 'back' ? backC : frontC;
    drawBookWithSpine(w * 0.5, h * 0.5, bookH, active, true);
  }
}

function renderDevicePair(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  laptopScreenC: HTMLCanvasElement,
  phoneScreenC: HTMLCanvasElement,
  scene: StudioSceneSettings,
  sf: number,
) {
  const chassis = scene.productColor;
  const lapW = Math.min(w * 0.64, h * 0.9);
  const lapH = lapW / 1.56;
  const lapX = w * 0.44 - lapW / 2;
  const lapY = h * 0.46 - lapH / 2;
  const bezel = Math.max(10, lapW * 0.026);

  // Laptop lid + screen
  ctx.save();
  applyShadowStyle(ctx, scene, sf, 1.1);
  drawRoundedRectPath(ctx, lapX, lapY, lapW, lapH, 14 * sf);
  ctx.fillStyle = chassis;
  ctx.fill();
  clearShadow(ctx);

  // Inner black glass bezel
  drawRoundedRectPath(ctx, lapX + 3 * sf, lapY + 3 * sf, lapW - 6 * sf, lapH - 6 * sf, 12 * sf);
  ctx.fillStyle = '#14121A';
  ctx.fill();

  // Laptop screen artwork
  const scX = lapX + bezel;
  const scY = lapY + bezel;
  const scW = lapW - bezel * 2;
  const scH = lapH - bezel * 2.1;
  ctx.save();
  drawRoundedRectPath(ctx, scX, scY, scW, scH, 4 * sf);
  ctx.clip();
  ctx.drawImage(laptopScreenC, scX, scY, scW, scH);

  // Subtle screen glass reflection
  const glare = ctx.createLinearGradient(scX, scY, scX + scW, scY + scH);
  glare.addColorStop(0, 'rgba(255,255,255,0.09)');
  glare.addColorStop(0.42, 'rgba(255,255,255,0)');
  glare.addColorStop(1, 'rgba(0,0,0,0.06)');
  ctx.fillStyle = glare;
  ctx.fillRect(scX, scY, scW, scH);
  ctx.restore();

  // Camera dot
  ctx.beginPath();
  ctx.arc(lapX + lapW / 2, lapY + bezel * 0.56, 2.5 * sf, 0, Math.PI * 2);
  ctx.fillStyle = '#3B3647';
  ctx.fill();

  // Aluminum base deck
  const baseW = lapW * 1.14;
  const baseH = Math.max(14, lapH * 0.055);
  const baseX = lapX - (baseW - lapW) / 2;
  const baseY = lapY + lapH - 2 * sf;

  applyShadowStyle(ctx, scene, sf, 0.8);
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(baseX + baseW, baseY);
  ctx.lineTo(baseX + baseW - 10 * sf, baseY + baseH);
  ctx.lineTo(baseX + 10 * sf, baseY + baseH);
  ctx.closePath();
  const baseGrad = ctx.createLinearGradient(baseX, baseY, baseX + baseW, baseY);
  baseGrad.addColorStop(0, shadeHexColor(chassis, -12));
  baseGrad.addColorStop(0.5, shadeHexColor(chassis, 10));
  baseGrad.addColorStop(1, shadeHexColor(chassis, -14));
  ctx.fillStyle = baseGrad;
  ctx.fill();
  clearShadow(ctx);

  // Thumb notch
  drawRoundedRectPath(ctx, baseX + baseW / 2 - 34 * sf, baseY, 68 * sf, baseH * 0.42, 4 * sf);
  ctx.fillStyle = shadeHexColor(chassis, -22);
  ctx.fill();
  ctx.restore();

  // Overlapping smartphone on lower right
  const phoneH = lapH * 0.78;
  const phoneW = phoneH * 0.49;
  const phoneX = lapX + lapW * 0.82;
  const phoneY = lapY + lapH * 0.34;
  const pBezel = Math.max(6, phoneW * 0.055);

  ctx.save();
  applyShadowStyle(ctx, scene, sf, 1.0);
  drawRoundedRectPath(ctx, phoneX, phoneY, phoneW, phoneH, 24 * sf);
  ctx.fillStyle = shadeHexColor(chassis, 4);
  ctx.fill();
  clearShadow(ctx);

  drawRoundedRectPath(
    ctx,
    phoneX + 3 * sf,
    phoneY + 3 * sf,
    phoneW - 6 * sf,
    phoneH - 6 * sf,
    21 * sf,
  );
  ctx.fillStyle = '#121017';
  ctx.fill();

  ctx.save();
  drawRoundedRectPath(
    ctx,
    phoneX + pBezel,
    phoneY + pBezel,
    phoneW - pBezel * 2,
    phoneH - pBezel * 2,
    17 * sf,
  );
  ctx.clip();
  ctx.drawImage(
    phoneScreenC,
    phoneX + pBezel,
    phoneY + pBezel,
    phoneW - pBezel * 2,
    phoneH - pBezel * 2,
  );
  ctx.restore();

  // Dynamic pill speaker
  drawRoundedRectPath(
    ctx,
    phoneX + phoneW / 2 - phoneW * 0.14,
    phoneY + pBezel + 7 * sf,
    phoneW * 0.28,
    7 * sf,
    4 * sf,
  );
  ctx.fillStyle = '#121017';
  ctx.fill();
  ctx.restore();
}

/* ======================== MAIN ENTRY POINT ======================== */

export function renderMockupScene({
  canvas,
  template,
  surfaces,
  loadedImages,
  scene,
  forceTransparentBackground = false,
}: RenderMockupInput): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const sf = Math.min(w, h) / 900;

  // 1. Draw background
  drawStudioBackground(ctx, w, h, scene, forceTransparentBackground);

  // 2. Compose offscreen surface textures at crisp resolution
  const baseRes = Math.round(760 * Math.max(1, sf));
  const getSurfaceCanvas = (role: SurfaceRole, transparentBase = false) => {
    const slot = template.surfaces.find((s) => s.id === role);
    const ratio = slot?.aspectRatio ?? 1;
    const sw = ratio >= 1 ? baseRes : Math.round(baseRes * ratio);
    const sh = ratio >= 1 ? Math.round(baseRes / ratio) : baseRes;
    return composeSurfaceCanvas(
      sw,
      sh,
      surfaces[role],
      loadedImages[role],
      slot?.label ?? role,
      scene.finish,
      scene.grainIntensity,
      transparentBase,
    );
  };

  const frontC = getSurfaceCanvas('front');
  const backC = getSurfaceCanvas('back');
  const sideC = getSurfaceCanvas('side');
  const topC = getSurfaceCanvas('top');
  const secondaryC = getSurfaceCanvas('secondary');

  // 3. Render selected template
  switch (template.id) {
    case 'business-cards-stack':
      renderBusinessCardsStack(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'business-cards-grid':
      renderBusinessCardsGrid(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'postcard-duo':
      renderPostcardDuo(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'bifold-brochure':
      renderBifoldBrochure(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'canvas-tote':
      renderCanvasTote(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'boutique-bag':
      renderBoutiqueBag(ctx, w, h, frontC, sideC, scene, sf);
      break;
    case 'heavyweight-tee':
      renderHeavyweightTee(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'product-box-3d':
      renderProductBox3D(ctx, w, h, frontC, sideC, topC, scene, sf);
      break;
    case 'coffee-pouch':
      renderCoffeePouch(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'ceramic-mug':
      renderCeramicMug(ctx, w, h, frontC, scene, sf);
      break;
    case 'cosmetic-bottle':
      renderCosmeticBottle(ctx, w, h, frontC, scene, sf);
      break;
    case 'framed-poster':
      renderFramedPoster(ctx, w, h, frontC, scene, sf);
      break;
    case 'street-posters':
      renderStreetPosters(ctx, w, h, frontC, backC, scene, sf);
      break;
    case 'hardcover-book':
      renderHardcoverBook(ctx, w, h, frontC, backC, sideC, scene, sf);
      break;
    case 'device-pair':
      renderDevicePair(ctx, w, h, frontC, secondaryC, scene, sf);
      break;
    default:
      renderBusinessCardsStack(ctx, w, h, frontC, backC, scene, sf);
      break;
  }

  // 4. Sunlit shadow overlay
  drawShadowOverlay(ctx, w, h, scene);

  // 5. Optional safe/rule-of-thirds composition guides (never included in final transparent/export unless active)
  if (scene.showGuides && !forceTransparentBackground) {
    drawOptionalGuides(ctx, w, h);
  }
}
