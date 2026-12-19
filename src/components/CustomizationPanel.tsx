import React, { useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import {
  FRAME_STYLES,
  LIGHT_DIRECTIONS,
  MATERIAL_FINISHES,
  PRODUCT_COLOR_SWATCHES,
  SHADOW_OVERLAYS,
  STUDIO_BACKGROUND_PRESETS,
} from '../data/templates';
import type {
  BackgroundMode,
  MockupTemplate,
  SavedStudioPreset,
  StudioSceneSettings,
} from '../types/mockup';

interface CustomizationPanelProps {
  mode: 'material' | 'scene';
  template: MockupTemplate;
  scene: StudioSceneSettings;
  savedPresets: SavedStudioPreset[];
  onUpdateScene: (patch: Partial<StudioSceneSettings>) => void;
  onSavePreset: (name: string) => void;
  onLoadPreset: (preset: SavedStudioPreset) => void;
  onDeletePreset: (id: string) => void;
}

const BG_MODES: Array<{ id: BackgroundMode; label: string }> = [
  { id: 'gradient', label: 'Gradient' },
  { id: 'solid', label: 'Solid' },
  { id: 'plinth', label: 'Plinth' },
  { id: 'transparent', label: 'None' },
];

export const CustomizationPanel: React.FC<CustomizationPanelProps> = ({
  mode,
  template,
  scene,
  savedPresets,
  onUpdateScene,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
}) => {
  const [presetName, setPresetName] = useState('');
  const [presetError, setPresetError] = useState('');

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) {
      setPresetError('Enter a name for this studio preset.');
      return;
    }
    setPresetError('');
    onSavePreset(trimmed);
    setPresetName('');
  };

  if (mode === 'material') {
    return (
      <div className="space-y-6">
        {/* Product Material Base Color */}
        <section aria-labelledby="material-color-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3
              id="material-color-heading"
              className="font-display text-sm font-semibold text-[#FBF6E9]"
            >
              Object Color
            </h3>
            <span className="font-mono text-xs uppercase text-[#D7C4DA]">
              {scene.productColor}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {PRODUCT_COLOR_SWATCHES.map((swatch) => {
              const active =
                scene.productColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onUpdateScene({ productColor: swatch.hex })}
                  title={swatch.name}
                  aria-label={`Set object color to ${swatch.name}`}
                  aria-pressed={active}
                  className={`h-8 w-full rounded-md border transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E2AB] ${
                    active
                      ? 'border-[#F5E2AB] ring-2 ring-[#F5E2AB]/60'
                      : 'border-white/20'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#AA87AF]/25 bg-[#53446A] px-3 py-2">
            <label htmlFor="custom-product-color" className="text-xs text-[#D7C4DA]">
              Custom swatch
            </label>
            <input
              id="custom-product-color"
              type="color"
              value={scene.productColor}
              onChange={(e) => onUpdateScene({ productColor: e.target.value })}
              className="h-6 w-10 cursor-pointer rounded border border-[#AA87AF]/40 bg-transparent"
            />
          </div>
        </section>

        {/* Surface Finish */}
        <section
          aria-labelledby="finish-heading"
          className="space-y-3 border-t border-[#AA87AF]/20 pt-5"
        >
          <h3
            id="finish-heading"
            className="font-display text-sm font-semibold text-[#FBF6E9]"
          >
            Surface Finish
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {MATERIAL_FINISHES.map((item) => {
              const active = scene.finish === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateScene({ finish: item.id })}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#F5E2AB] text-[#463A5D]'
                      : 'bg-[#53446A] text-[#FBF6E9]/85 hover:bg-[#66547C]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="grain-slider" className="text-[#D7C4DA]">
                Paper &amp; Fabric Grain
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
                {scene.grainIntensity}%
              </span>
            </div>
            <input
              id="grain-slider"
              type="range"
              min={0}
              max={100}
              value={scene.grainIntensity}
              onChange={(e) => onUpdateScene({ grainIntensity: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        </section>

        {/* Frame Options (Shown for Framed Poster) */}
        {template.supportsFrame && (
          <section
            aria-labelledby="frame-heading"
            className="space-y-3 border-t border-[#AA87AF]/20 pt-5"
          >
            <h3
              id="frame-heading"
              className="font-display text-sm font-semibold text-[#FBF6E9]"
            >
              Gallery Frame
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {FRAME_STYLES.map((frame) => {
                const active = scene.frameStyle === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => onUpdateScene({ frameStyle: frame.id })}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#F5E2AB] bg-[#66547C] text-[#F5E2AB]'
                        : 'border-[#AA87AF]/25 bg-[#53446A] text-[#FBF6E9] hover:bg-[#5F4E78]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-sm border border-white/25"
                      style={{ backgroundColor: frame.outer }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{frame.label}</span>
                  </button>
                );
              })}
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#AA87AF]/25 bg-[#53446A] px-3 py-2.5">
              <span className="text-xs font-medium text-[#FBF6E9]">
                Archival Mat Board
              </span>
              <input
                type="checkbox"
                checked={scene.showMatBoard}
                onChange={(e) => onUpdateScene({ showMatBoard: e.target.checked })}
                className="h-4 w-4 accent-[#F5E2AB]"
              />
            </label>
          </section>
        )}

        {/* Perspective & Angle */}
        <section
          aria-labelledby="angle-heading"
          className="space-y-3 border-t border-[#AA87AF]/20 pt-5"
        >
          <div className="flex items-center justify-between">
            <h3
              id="angle-heading"
              className="font-display text-sm font-semibold text-[#FBF6E9]"
            >
              Angle &amp; Perspective
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
              {scene.perspectiveTilt > 0 ? `+${scene.perspectiveTilt}°` : `${scene.perspectiveTilt}°`}
            </span>
          </div>
          <input
            id="tilt-slider"
            type="range"
            aria-label="Perspective tilt angle"
            min={-16}
            max={16}
            value={scene.perspectiveTilt}
            onChange={(e) => onUpdateScene({ perspectiveTilt: Number(e.target.value) })}
            className="w-full"
          />
          <p className="text-[11px] text-[#D7C4DA]">
            Adjusts tilt and elevation on stationery, boxes, brochures, and framed prints.
          </p>
        </section>
      </div>
    );
  }

  /* ==================== SCENE & LIGHTING MODE ==================== */
  return (
    <div className="space-y-6">
      {/* Studio Backdrop Presets */}
      <section aria-labelledby="backdrop-heading" className="space-y-3">
        <h3
          id="backdrop-heading"
          className="font-display text-sm font-semibold text-[#FBF6E9]"
        >
          Studio Backdrop
        </h3>

        <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#3B3050] p-1">
          {BG_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onUpdateScene({ backgroundMode: m.id })}
              aria-pressed={scene.backgroundMode === m.id}
              className={`whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                scene.backgroundMode === m.id
                  ? 'bg-[#F5E2AB] text-[#463A5D]'
                  : 'text-[#D7C4DA] hover:text-[#FBF6E9]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Curated Studio Moods */}
        <div className="grid grid-cols-2 gap-2">
          {STUDIO_BACKGROUND_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onUpdateScene({
                  backgroundMode: preset.mode,
                  backgroundColor: preset.primary,
                  backgroundColorSecondary: preset.secondary,
                  gradientAngle: preset.angle,
                })
              }
              className="flex items-center gap-2 rounded-md border border-[#AA87AF]/25 bg-[#53446A] px-2.5 py-2 text-left transition-colors hover:border-[#F5E2AB]/60 hover:bg-[#66547C]"
            >
              <span
                className="h-5 w-5 shrink-0 rounded border border-white/20"
                style={{
                  background: `linear-gradient(${preset.angle}deg, ${preset.primary}, ${preset.secondary})`,
                }}
                aria-hidden="true"
              />
              <span className="truncate text-xs font-medium text-[#FBF6E9]">
                {preset.name}
              </span>
            </button>
          ))}
        </div>

        {scene.backgroundMode !== 'transparent' && (
          <div className="space-y-2.5 rounded-lg border border-[#AA87AF]/25 bg-[#53446A] p-3">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="bg-primary" className="text-xs text-[#D7C4DA]">
                {scene.backgroundMode === 'plinth' ? 'Wall Tone' : 'Primary Color'}
              </label>
              <input
                id="bg-primary"
                type="color"
                value={scene.backgroundColor}
                onChange={(e) => onUpdateScene({ backgroundColor: e.target.value })}
                className="h-6 w-10 cursor-pointer rounded border border-[#AA87AF]/40 bg-transparent"
              />
            </div>

            {scene.backgroundMode !== 'solid' && (
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="bg-secondary" className="text-xs text-[#D7C4DA]">
                  {scene.backgroundMode === 'plinth' ? 'Tabletop Tone' : 'Secondary Color'}
                </label>
                <input
                  id="bg-secondary"
                  type="color"
                  value={scene.backgroundColorSecondary}
                  onChange={(e) =>
                    onUpdateScene({ backgroundColorSecondary: e.target.value })
                  }
                  className="h-6 w-10 cursor-pointer rounded border border-[#AA87AF]/40 bg-transparent"
                />
              </div>
            )}

            {scene.backgroundMode === 'gradient' && (
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="grad-angle" className="text-[#D7C4DA]">
                    Gradient Angle
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
                    {scene.gradientAngle}°
                  </span>
                </div>
                <input
                  id="grad-angle"
                  type="range"
                  min={0}
                  max={360}
                  value={scene.gradientAngle}
                  onChange={(e) => onUpdateScene({ gradientAngle: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Lighting & Shadows */}
      <section
        aria-labelledby="lighting-heading"
        className="space-y-3 border-t border-[#AA87AF]/20 pt-5"
      >
        <h3
          id="lighting-heading"
          className="font-display text-sm font-semibold text-[#FBF6E9]"
        >
          Lighting &amp; Shadows
        </h3>

        <div className="grid grid-cols-2 gap-1.5">
          {LIGHT_DIRECTIONS.map((dir) => {
            const active = scene.lightDirection === dir.id;
            return (
              <button
                key={dir.id}
                type="button"
                onClick={() => onUpdateScene({ lightDirection: dir.id })}
                aria-pressed={active}
                className={`whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#F5E2AB] text-[#463A5D]'
                    : 'bg-[#53446A] text-[#FBF6E9]/85 hover:bg-[#66547C]'
                }`}
              >
                {dir.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 pt-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="shadow-intensity" className="text-[#D7C4DA]">
                Shadow Depth
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
                {scene.shadowIntensity}%
              </span>
            </div>
            <input
              id="shadow-intensity"
              type="range"
              min={0}
              max={100}
              value={scene.shadowIntensity}
              onChange={(e) => onUpdateScene({ shadowIntensity: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="shadow-softness" className="text-[#D7C4DA]">
                Shadow Diffusion
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
                {scene.shadowSoftness}%
              </span>
            </div>
            <input
              id="shadow-softness"
              type="range"
              min={0}
              max={100}
              value={scene.shadowSoftness}
              onChange={(e) => onUpdateScene({ shadowSoftness: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>
      </section>

      {/* Sunlit Gobo Shadow Overlays */}
      <section
        aria-labelledby="gobo-heading"
        className="space-y-3 border-t border-[#AA87AF]/20 pt-5"
      >
        <h3
          id="gobo-heading"
          className="font-display text-sm font-semibold text-[#FBF6E9]"
        >
          Sunlit Shadow Overlay
        </h3>

        <div className="grid grid-cols-2 gap-1.5">
          {SHADOW_OVERLAYS.map((ov) => {
            const active = scene.shadowOverlay === ov.id;
            return (
              <button
                key={ov.id}
                type="button"
                onClick={() => onUpdateScene({ shadowOverlay: ov.id })}
                aria-pressed={active}
                className={`whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#F5E2AB] text-[#463A5D]'
                    : 'bg-[#53446A] text-[#FBF6E9]/85 hover:bg-[#66547C]'
                }`}
              >
                {ov.label}
              </button>
            );
          })}
        </div>

        {scene.shadowOverlay !== 'none' && (
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="overlay-opacity" className="text-[#D7C4DA]">
                Overlay Strength
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
                {scene.overlayOpacity}%
              </span>
            </div>
            <input
              id="overlay-opacity"
              type="range"
              min={5}
              max={60}
              value={scene.overlayOpacity}
              onChange={(e) => onUpdateScene({ overlayOpacity: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        )}
      </section>

      {/* Saved Studio Presets */}
      <section
        aria-labelledby="saved-presets-heading"
        className="space-y-3 border-t border-[#AA87AF]/20 pt-5"
      >
        <h3
          id="saved-presets-heading"
          className="font-display text-sm font-semibold text-[#FBF6E9]"
        >
          Saved Studio Presets
        </h3>

        <form onSubmit={handleSavePreset} className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={presetName}
              onChange={(e) => {
                setPresetName(e.target.value);
                if (presetError) setPresetError('');
              }}
              placeholder="e.g. Editorial Warm Plinth"
              aria-label="New studio preset name"
              className="min-w-0 flex-1 rounded-md border border-[#AA87AF]/30 bg-[#3B3050] px-2.5 py-1.5 text-xs text-[#FBF6E9] placeholder-[#D7C4DA]/60 focus:border-[#F5E2AB] focus:outline-none"
            />
            <button
              type="submit"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#F5E2AB] px-3 py-1.5 text-xs font-semibold text-[#463A5D] transition-colors hover:bg-[#f7e9be]"
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Save
            </button>
          </div>
          {presetError && (
            <p role="alert" className="text-xs text-[#F5E2AB]">
              {presetError}
            </p>
          )}
        </form>

        {savedPresets.length === 0 ? (
          <p className="text-xs text-[#D7C4DA]">
            Save your favorite lighting, backdrop, and finish combinations to reuse them across projects.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {savedPresets.map((preset) => (
              <li
                key={preset.id}
                className="flex items-center justify-between gap-2 rounded-md border border-[#AA87AF]/25 bg-[#53446A] px-2.5 py-2"
              >
                <button
                  type="button"
                  onClick={() => onLoadPreset(preset)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate text-xs font-medium text-[#FBF6E9] hover:text-[#F5E2AB]">
                    {preset.name}
                  </div>
                  <div className="truncate text-[11px] text-[#D7C4DA]">
                    {preset.scene.aspectRatio} · {preset.scene.finish}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePreset(preset.id)}
                  aria-label={`Delete preset ${preset.name}`}
                  className="rounded p-1 text-[#D7C4DA] hover:bg-[#463A5D] hover:text-[#F5E2AB]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
