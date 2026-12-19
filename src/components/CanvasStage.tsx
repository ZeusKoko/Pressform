import React, { useEffect, useRef } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Grid2x2,
  Maximize2,
  Minus,
  Plus,
} from 'lucide-react';
import { renderMockupScene } from '../engine/canvasRenderer';
import { computeCanvasDimensions } from '../engine/mockupMath';
import type {
  AspectRatioPreset,
  MockupTemplate,
  StudioSceneSettings,
  SurfaceDesign,
  SurfaceRole,
  ViewMode,
} from '../types/mockup';

interface CanvasStageProps {
  template: MockupTemplate;
  surfaces: Record<SurfaceRole, SurfaceDesign>;
  loadedImages: Partial<Record<SurfaceRole, HTMLImageElement | null>>;
  scene: StudioSceneSettings;
  zoom: number;
  copiedNotice: boolean;
  onZoomChange: (zoom: number) => void;
  onUpdateScene: (patch: Partial<StudioSceneSettings>) => void;
  onSwapFrontBack: () => void;
  onCopyImage: () => void;
  onDropFileOnStage: (file: File) => void;
}

const ASPECT_OPTIONS: AspectRatioPreset[] = ['16:9', '4:3', '3:2', '1:1', '4:5'];

const VIEW_MODES: Array<{ id: ViewMode; label: string }> = [
  { id: 'dual', label: 'Front & Back' },
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
];

export const CanvasStage: React.FC<CanvasStageProps> = ({
  template,
  surfaces,
  loadedImages,
  scene,
  zoom,
  copiedNotice,
  onZoomChange,
  onUpdateScene,
  onSwapFrontBack,
  onCopyImage,
  onDropFileOnStage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dims = computeCanvasDimensions(scene.aspectRatio, 1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== dims.width || canvas.height !== dims.height) {
      canvas.width = dims.width;
      canvas.height = dims.height;
    }
    renderMockupScene({
      canvas,
      template,
      surfaces,
      loadedImages,
      scene,
    });
  }, [dims.width, dims.height, template, surfaces, loadedImages, scene]);

  const hasFrontAndBack =
    template.surfaces.some((s) => s.id === 'front') &&
    template.surfaces.some((s) => s.id === 'back');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onDropFileOnStage(file);
    }
  };

  return (
    <main
      aria-label="Live mockup studio canvas"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex h-full min-w-0 flex-1 flex-col bg-[#322845]"
    >
      {/* Contextual Top Stage Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#AA87AF]/20 bg-[#3B3050] px-4 py-2.5">
        {/* Template title & quiet metadata */}
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate font-display text-sm font-semibold text-[#FBF6E9]">
            {template.name}
          </h1>
          <span className="hidden text-xs text-[#D7C4DA] sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden font-mono text-xs tabular-nums text-[#D7C4DA] sm:inline">
            {dims.width} × {dims.height}
          </span>
        </div>

        {/* Center view mode toggle for dual-surface mockups */}
        <div className="flex flex-wrap items-center gap-2">
          {template.supportsDualView && (
            <div
              role="group"
              aria-label="Mockup view layout"
              className="flex rounded-md bg-[#2E2440] p-0.5"
            >
              {VIEW_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onUpdateScene({ viewMode: m.id })}
                  aria-pressed={scene.viewMode === m.id}
                  className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    scene.viewMode === m.id
                      ? 'bg-[#F5E2AB] text-[#463A5D]'
                      : 'text-[#D7C4DA] hover:text-[#FBF6E9]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {hasFrontAndBack && (
            <button
              type="button"
              onClick={onSwapFrontBack}
              title="Swap front and back artwork"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#AA87AF]/30 bg-[#4D3F64] px-2.5 py-1 text-xs font-medium text-[#FBF6E9] transition-colors hover:border-[#F5E2AB]/60 hover:text-[#F5E2AB]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Swap Sides</span>
            </button>
          )}
        </div>

        {/* Aspect Ratio Selector */}
        <div
          role="group"
          aria-label="Canvas aspect ratio"
          className="flex items-center gap-1"
        >
          {ASPECT_OPTIONS.map((ratio) => (
            <button
              key={ratio}
              type="button"
              onClick={() => onUpdateScene({ aspectRatio: ratio })}
              aria-pressed={scene.aspectRatio === ratio}
              className={`whitespace-nowrap rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                scene.aspectRatio === ratio
                  ? 'bg-[#66547C] text-[#F5E2AB]'
                  : 'text-[#D7C4DA] hover:bg-[#4D3F64] hover:text-[#FBF6E9]'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Centered Recessed Canvas Viewport */}
      <div className="studio-scroll relative flex flex-1 items-center justify-center overflow-auto p-6 sm:p-10">
        <div
          className="relative flex items-center justify-center transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <div
            className={`overflow-hidden rounded-lg border border-[#AA87AF]/25 shadow-2xl shadow-[#181224]/55 ${
              scene.backgroundMode === 'transparent' ? 'transparency-grid' : ''
            }`}
          >
            <canvas
              ref={canvasRef}
              data-testid="mockup-canvas"
              data-template-id={template.id}
              data-view-mode={scene.viewMode}
              data-aspect-ratio={scene.aspectRatio}
              aria-label={`${template.name} mockup preview canvas`}
              className="block max-h-[calc(100vh-220px)] max-w-full object-contain"
              style={{
                width: 'auto',
                height: 'auto',
                maxWidth: 'min(100%, 820px)',
                maxHeight: 'min(calc(100vh - 220px), 620px)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Compact Utility Strip */}
      <div className="flex items-center justify-between gap-4 border-t border-[#AA87AF]/20 bg-[#3B3050] px-4 py-2">
        <p className="hidden truncate text-xs text-[#D7C4DA] md:block">
          {template.description}
        </p>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateScene({ showGuides: !scene.showGuides })}
            aria-pressed={scene.showGuides}
            title="Toggle composition guides"
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              scene.showGuides
                ? 'bg-[#66547C] text-[#F5E2AB]'
                : 'text-[#D7C4DA] hover:bg-[#4D3F64] hover:text-[#FBF6E9]'
            }`}
          >
            <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
            Guides
          </button>

          <button
            type="button"
            onClick={onCopyImage}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#AA87AF]/30 bg-[#4D3F64] px-2.5 py-1 text-xs font-medium text-[#FBF6E9] transition-colors hover:border-[#F5E2AB]/60 hover:text-[#F5E2AB]"
          >
            {copiedNotice ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#F5E2AB]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy PNG
              </>
            )}
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center rounded-md border border-[#AA87AF]/25 bg-[#2E2440]">
            <button
              type="button"
              onClick={() => onZoomChange(Math.max(0.5, Number((zoom - 0.1).toFixed(2))))}
              aria-label="Zoom out"
              className="px-2 py-1 text-[#D7C4DA] hover:text-[#F5E2AB]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[46px] text-center font-mono text-[11px] tabular-nums text-[#FBF6E9]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onZoomChange(Math.min(1.6, Number((zoom + 0.1).toFixed(2))))}
              aria-label="Zoom in"
              className="px-2 py-1 text-[#D7C4DA] hover:text-[#F5E2AB]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onZoomChange(1)}
              aria-label="Reset zoom to 100%"
              title="Reset zoom"
              className="border-l border-[#AA87AF]/20 px-2 py-1 text-[#D7C4DA] hover:text-[#F5E2AB]"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
