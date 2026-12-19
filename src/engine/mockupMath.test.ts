import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bilinearPoint,
  computeCanvasDimensions,
  computeDesignPlacement,
  createDefaultSurfaceDesign,
  getHexLuminance,
  parseSavedPresets,
  shadeHexColor,
  slugifyFileName,
  solveAffineTriangle,
  swapFrontBackDesigns,
} from './mockupMath';

test('computeCanvasDimensions scales aspect presets accurately', () => {
  assert.deepEqual(computeCanvasDimensions('4:3', 1), { width: 1200, height: 900 });
  assert.deepEqual(computeCanvasDimensions('4:3', 2), { width: 2400, height: 1800 });
  assert.deepEqual(computeCanvasDimensions('16:9', 3), { width: 3840, height: 2160 });
  assert.deepEqual(computeCanvasDimensions('1:1', 1), { width: 1080, height: 1080 });
});

test('computeDesignPlacement handles cover, contain, stretch, scale, and offset', () => {
  // Cover: 200x100 image inside 100x100 target => scales to 200x100 centered at (-50, 0)
  const cover = computeDesignPlacement(200, 100, 100, 100, 'cover', 1, 0, 0);
  assert.equal(cover.width, 200);
  assert.equal(cover.height, 100);
  assert.equal(cover.x, -50);
  assert.equal(cover.y, 0);

  // Contain: 200x100 image inside 100x100 target => scales to 100x50 centered at (0, 25)
  const contain = computeDesignPlacement(200, 100, 100, 100, 'contain', 1, 0, 0);
  assert.equal(contain.width, 100);
  assert.equal(contain.height, 50);
  assert.equal(contain.x, 0);
  assert.equal(contain.y, 25);

  // Offset + Scale
  const shifted = computeDesignPlacement(100, 100, 200, 200, 'stretch', 1.5, 10, -10);
  assert.equal(shifted.width, 300);
  assert.equal(shifted.height, 300);
  assert.equal(shifted.x, -30); // cx = 120, 120 - 150 = -30
  assert.equal(shifted.y, -70); // cy = 80, 80 - 150 = -70
});

test('bilinearPoint interpolates quad corners and center accurately', () => {
  const quad: [
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
  ] = [
    { x: 0, y: 0 },
    { x: 100, y: 20 },
    { x: 120, y: 120 },
    { x: 20, y: 100 },
  ];

  assert.deepEqual(bilinearPoint(quad, 0, 0), { x: 0, y: 0 });
  assert.deepEqual(bilinearPoint(quad, 1, 0), { x: 100, y: 20 });
  assert.deepEqual(bilinearPoint(quad, 1, 1), { x: 120, y: 120 });
  assert.deepEqual(bilinearPoint(quad, 0.5, 0.5), { x: 60, y: 60 });
});

test('solveAffineTriangle maps source triangle vertices exactly to destination vertices', () => {
  const s0 = { x: 0, y: 0 };
  const s1 = { x: 100, y: 0 };
  const s2 = { x: 0, y: 50 };

  const d0 = { x: 20, y: 30 };
  const d1 = { x: 170, y: 55 };
  const d2 = { x: 40, y: 130 };

  const matrix = solveAffineTriangle(s0, s1, s2, d0, d1, d2);
  assert.ok(matrix);
  const [a, b, c, d, e, f] = matrix;

  const transform = (p: { x: number; y: number }) => ({
    x: a * p.x + c * p.y + e,
    y: b * p.x + d * p.y + f,
  });

  const t0 = transform(s0);
  const t1 = transform(s1);
  const t2 = transform(s2);

  assert.ok(Math.abs(t0.x - d0.x) < 1e-6 && Math.abs(t0.y - d0.y) < 1e-6);
  assert.ok(Math.abs(t1.x - d1.x) < 1e-6 && Math.abs(t1.y - d1.y) < 1e-6);
  assert.ok(Math.abs(t2.x - d2.x) < 1e-6 && Math.abs(t2.y - d2.y) < 1e-6);
});

test('swapFrontBackDesigns swaps front and back without mutating originals', () => {
  const initial = {
    front: createDefaultSurfaceDesign('front.png', 'front.png', '#111111'),
    back: createDefaultSurfaceDesign('back.png', 'back.png', '#222222'),
    side: createDefaultSurfaceDesign('side.png', 'side.png', '#333333'),
    top: createDefaultSurfaceDesign(null, null, '#444444'),
    secondary: createDefaultSurfaceDesign(null, null, '#555555'),
  };

  const swapped = swapFrontBackDesigns(initial);
  assert.equal(swapped.front.imageUrl, 'back.png');
  assert.equal(swapped.back.imageUrl, 'front.png');
  assert.equal(swapped.side.imageUrl, 'side.png');
  assert.equal(initial.front.imageUrl, 'front.png');
});

test('shadeHexColor and luminance calculations behave predictably', () => {
  assert.equal(shadeHexColor('#808080', 0), '#808080');
  assert.ok(getHexLuminance('#F5E2AB') > 0.7);
  assert.ok(getHexLuminance('#463A5D') < 0.3);
  assert.ok(getHexLuminance(shadeHexColor('#66547C', 20)) > getHexLuminance('#66547C'));
  assert.ok(getHexLuminance(shadeHexColor('#66547C', -20)) < getHexLuminance('#66547C'));
});

test('parseSavedPresets filters invalid JSON and keeps valid studio presets', () => {
  assert.deepEqual(parseSavedPresets(null), []);
  assert.deepEqual(parseSavedPresets('not-json'), []);
  const valid = JSON.stringify([
    { id: '1', name: 'Warm Cards', createdAt: '2026-12-18', templateId: 'business-cards-stack', scene: { backgroundColor: '#EAE1D5' } },
    { invalid: true },
  ]);
  const parsed = parseSavedPresets(valid);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, 'Warm Cards');
});

test('slugifyFileName produces clean export filenames', () => {
  assert.equal(slugifyFileName('Business Cards — Front & Back!'), 'business-cards-front-back');
  assert.equal(slugifyFileName('   '), 'pressform-mockup');
});
