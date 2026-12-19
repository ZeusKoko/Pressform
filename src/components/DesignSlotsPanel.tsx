import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { STARTER_ARTWORK_PACKS } from '../data/starterArtworks';
import type {
  FitMode,
  MockupTemplate,
  StarterArtworkPack,
  SurfaceDesign,
  SurfaceRole,
} from '../types/mockup';

interface DesignSlotsPanelProps {
  template: MockupTemplate;
  surfaces: Record<SurfaceRole, SurfaceDesign>;
  activePackId: string | null;
  onUploadFile: (role: SurfaceRole, file: File) => void;
  onUpdateSurface: (role: SurfaceRole, patch: Partial<SurfaceDesign>) => void;
  onClearSurface: (role: SurfaceRole) => void;
  onSwapFrontBack: () => void;
  onApplyStarterPack: (pack: StarterArtworkPack) => void;
}

const FIT_OPTIONS: Array<{ id: FitMode; label: string }> = [
  { id: 'cover', label: 'Fill' },
  { id: 'contain', label: 'Fit' },
  { id: 'stretch', label: 'Stretch' },
];

export const DesignSlotsPanel: React.FC<DesignSlotsPanelProps> = ({
  template,
  surfaces,
  activePackId,
  onUploadFile,
  onUpdateSurface,
  onClearSurface,
  onSwapFrontBack,
  onApplyStarterPack,
}) => {
  const [draggingRole, setDraggingRole] = useState<SurfaceRole | null>(null);
  const [expandedRole, setExpandedRole] = useState<SurfaceRole>(
    template.surfaces[0]?.id ?? 'front',
  );
  const fileInputRefs = useRef<Partial<Record<SurfaceRole, HTMLInputElement | null>>>({});

  const hasFrontAndBack =
    template.surfaces.some((s) => s.id === 'front') &&
    template.surfaces.some((s) => s.id === 'back');

  const handleDrop = (e: React.DragEvent, role: SurfaceRole) => {
    e.preventDefault();
    setDraggingRole(null);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUploadFile(role, file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Surface Uploads Section */}
      <section aria-labelledby="surfaces-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3
              id="surfaces-heading"
              className="font-display text-sm font-semibold text-[#FBF6E9]"
            >
              Design Surfaces
            </h3>
            <p className="mt-0.5 text-xs text-[#D7C4DA]">
              Drop PNG, JPG, SVG, or WebP files onto any surface.
            </p>
          </div>
          {hasFrontAndBack && (
            <button
              type="button"
              onClick={onSwapFrontBack}
              title="Swap front and back designs"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#AA87AF]/35 bg-[#55466C] px-2.5 py-1.5 text-xs font-medium text-[#F5E2AB] transition-colors hover:border-[#F5E2AB]/70 hover:bg-[#66547C]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              Swap
            </button>
          )}
        </div>

        <div className="space-y-3">
          {template.surfaces.map((slot) => {
            const design = surfaces[slot.id];
            const isExpanded = expandedRole === slot.id;
            const isDragging = draggingRole === slot.id;

            return (
              <div
                key={slot.id}
                className="rounded-lg border border-[#AA87AF]/25 bg-[#53446A] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedRole(slot.id)}
                    aria-expanded={isExpanded}
                    className="flex min-w-0 flex-1 items-baseline gap-2 text-left"
                  >
                    <span className="truncate text-xs font-semibold text-[#FBF6E9]">
                      {slot.label}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#D7C4DA]">
                      {slot.hint}
                    </span>
                  </button>

                  {design.imageUrl && (
                    <button
                      type="button"
                      onClick={() => onClearSurface(slot.id)}
                      aria-label={`Clear ${slot.label}`}
                      className="rounded p-1 text-[#D7C4DA] transition-colors hover:bg-[#463A5D] hover:text-[#F5E2AB]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Upload Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingRole(slot.id);
                  }}
                  onDragLeave={() => setDraggingRole(null)}
                  onDrop={(e) => handleDrop(e, slot.id)}
                  className={`mt-2.5 flex items-center gap-3 rounded-md border border-dashed p-2.5 transition-colors ${
                    isDragging
                      ? 'border-[#F5E2AB] bg-[#66547C]'
                      : 'border-[#AA87AF]/40 bg-[#423658]'
                  }`}
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-[#AA87AF]/30 bg-[#322845]">
                    {design.imageUrl ? (
                      <img
                        src={design.imageUrl}
                        alt={`${slot.label} artwork preview`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#AA87AF]">
                        <Upload className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#FBF6E9]">
                      {design.fileName || 'No artwork imported'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#D7C4DA]">
                      {design.imageUrl ? 'Drop new file to replace' : 'Drag & drop or choose image'}
                    </p>
                  </div>

                  <input
                    ref={(el) => {
                      fileInputRefs.current[slot.id] = el;
                    }}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    aria-label={`Upload image for ${slot.label}`}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        onUploadFile(slot.id, file);
                        e.target.value = '';
                      }
                    }}
                    className="sr-only"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRefs.current[slot.id]?.click()}
                    className="shrink-0 whitespace-nowrap rounded-md bg-[#66547C] px-2.5 py-1.5 text-xs font-medium text-[#FBF6E9] transition-colors hover:bg-[#776490]"
                  >
                    {design.imageUrl ? 'Replace' : 'Import'}
                  </button>
                </div>

                {/* Transform Controls */}
                {isExpanded && (
                  <div className="mt-3 space-y-3 border-t border-[#AA87AF]/20 pt-3">
                    {/* Fit Mode */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#D7C4DA]">Placement</span>
                      <div className="flex rounded-md bg-[#3B3050] p-0.5">
                        {FIT_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateSurface(slot.id, { fit: opt.id })}
                            className={`whitespace-nowrap rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              design.fit === opt.id
                                ? 'bg-[#F5E2AB] text-[#463A5D]'
                                : 'text-[#D7C4DA] hover:text-[#FBF6E9]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Scale */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor={`scale-${slot.id}`} className="text-[#D7C4DA]">
                          Scale
                        </label>
                        <span className="font-mono text-[11px] tabular-nums text-[#F5E2AB]">
                          {Math.round(design.scale * 100)}%
                        </span>
                      </div>
                      <input
                        id={`scale-${slot.id}`}
                        type="range"
                        min={50}
                        max={200}
                        value={Math.round(design.scale * 100)}
                        onChange={(e) =>
                          onUpdateSurface(slot.id, { scale: Number(e.target.value) / 100 })
                        }
                        className="w-full"
                      />
                    </div>

                    {/* Offset X & Y */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={`offsetx-${slot.id}`} className="text-[#D7C4DA]">
                            Offset X
                          </label>
                          <span className="font-mono text-[11px] tabular-nums text-[#FBF6E9]">
                            {design.offsetX}%
                          </span>
                        </div>
                        <input
                          id={`offsetx-${slot.id}`}
                          type="range"
                          min={-50}
                          max={50}
                          value={design.offsetX}
                          onChange={(e) =>
                            onUpdateSurface(slot.id, { offsetX: Number(e.target.value) })
                          }
                          className="w-full"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={`offsety-${slot.id}`} className="text-[#D7C4DA]">
                            Offset Y
                          </label>
                          <span className="font-mono text-[11px] tabular-nums text-[#FBF6E9]">
                            {design.offsetY}%
                          </span>
                        </div>
                        <input
                          id={`offsety-${slot.id}`}
                          type="range"
                          min={-50}
                          max={50}
                          value={design.offsetY}
                          onChange={(e) =>
                            onUpdateSurface(slot.id, { offsetY: Number(e.target.value) })
                          }
                          className="w-full"
                        />
                      </div>
                    </div>

                    {/* Rotation + Background Fill */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={`rot-${slot.id}`} className="text-[#D7C4DA]">
                            Rotation
                          </label>
                          <span className="font-mono text-[11px] tabular-nums text-[#FBF6E9]">
                            {design.rotation}°
                          </span>
                        </div>
                        <input
                          id={`rot-${slot.id}`}
                          type="range"
                          min={-180}
                          max={180}
                          value={design.rotation}
                          onChange={(e) =>
                            onUpdateSurface(slot.id, { rotation: Number(e.target.value) })
                          }
                          className="w-full"
                        />
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <label htmlFor={`fill-${slot.id}`} className="text-[11px] text-[#D7C4DA]">
                          Base Fill
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            id={`fill-${slot.id}`}
                            type="color"
                            value={design.fillColor}
                            onChange={(e) =>
                              onUpdateSurface(slot.id, { fillColor: e.target.value })
                            }
                            className="h-6 w-7 cursor-pointer rounded border border-[#AA87AF]/40 bg-transparent"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSurface(slot.id, {
                                scale: 1,
                                offsetX: 0,
                                offsetY: 0,
                                rotation: 0,
                                fit: 'cover',
                              })
                            }
                            title={`Reset ${slot.label} transform`}
                            aria-label={`Reset ${slot.label} transform`}
                            className="rounded p-1 text-[#D7C4DA] hover:bg-[#463A5D] hover:text-[#F5E2AB]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Starter Brand Packs */}
      <section aria-labelledby="starter-packs-heading" className="space-y-3 border-t border-[#AA87AF]/20 pt-5">
        <div>
          <h3
            id="starter-packs-heading"
            className="font-display text-sm font-semibold text-[#FBF6E9]"
          >
            Sample Brand Packs
          </h3>
          <p className="mt-0.5 text-xs text-[#D7C4DA]">
            Test templates instantly with curated front &amp; back artwork sets.
          </p>
        </div>

        <div className="space-y-2">
          {STARTER_ARTWORK_PACKS.map((pack) => {
            const isActive = activePackId === pack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => onApplyStarterPack(pack)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'border-[#F5E2AB] bg-[#66547C]'
                    : 'border-[#AA87AF]/25 bg-[#53446A] hover:border-[#AA87AF]/60 hover:bg-[#5E4D75]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#FBF6E9]">
                    {pack.name}
                  </div>
                  <div className="truncate text-[11px] text-[#D7C4DA]">
                    {pack.subtitle}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
                  {pack.palette.map((color) => (
                    <span
                      key={color}
                      className="h-3.5 w-3.5 rounded-sm border border-white/20"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
