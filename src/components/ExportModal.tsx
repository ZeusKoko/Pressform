import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { renderMockupScene } from '../engine/canvasRenderer';
import { computeCanvasDimensions, slugifyFileName } from '../engine/mockupMath';
import type {
  ExportOptions,
  MockupTemplate,
  StudioSceneSettings,
  SurfaceDesign,
  SurfaceRole,
} from '../types/mockup';

interface ExportModalProps {
  open: boolean;
  template: MockupTemplate;
  surfaces: Record<SurfaceRole, SurfaceDesign>;
  loadedImages: Partial<Record<SurfaceRole, HTMLImageElement | null>>;
  scene: StudioSceneSettings;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  template,
  surfaces,
  loadedImages,
  scene,
  onClose,
}) => {
  const [options, setOptions] = useState<ExportOptions>({
    format: 'png',
    scale: 2,
    quality: 0.94,
    transparentBackground: scene.backgroundMode === 'transparent',
    fileName: slugifyFileName(template.name),
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setOptions((prev) => ({
        ...prev,
        fileName: slugifyFileName(template.name),
        transparentBackground: scene.backgroundMode === 'transparent',
      }));
      setStatusMessage(null);
    }
  }, [open, template.name, scene.backgroundMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const targetDims = computeCanvasDimensions(scene.aspectRatio, options.scale);

  const renderExportCanvas = (): HTMLCanvasElement => {
    const offscreen = document.createElement('canvas');
    offscreen.width = targetDims.width;
    offscreen.height = targetDims.height;
    renderMockupScene({
      canvas: offscreen,
      template,
      surfaces,
      loadedImages,
      scene: { ...scene, showGuides: false },
      forceTransparentBackground:
        options.format === 'png' && options.transparentBackground,
    });
    return offscreen;
  };

  const handleDownload = () => {
    const exportCanvas = renderExportCanvas();
    const mime =
      options.format === 'jpeg'
        ? 'image/jpeg'
        : options.format === 'webp'
          ? 'image/webp'
          : 'image/png';
    const dataUrl = exportCanvas.toDataURL(mime, options.quality);
    const link = document.createElement('a');
    link.download = `${slugifyFileName(options.fileName)}.${options.format}`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setStatusMessage(`Downloaded ${link.download} (${targetDims.width} × ${targetDims.height} px)`);
  };

  const handleCopy = async () => {
    try {
      const exportCanvas = renderExportCanvas();
      const blob = await new Promise<Blob | null>((resolve) =>
        exportCanvas.toBlob(resolve, 'image/png'),
      );
      if (blob && navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setStatusMessage('Copied high-resolution PNG to clipboard.');
      } else {
        setStatusMessage('Clipboard image copy is unavailable in this browser; use Download.');
      }
    } catch {
      setStatusMessage('Clipboard copy blocked; use Download File instead.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1328]/75 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-[#AA87AF]/35 bg-[#463A5D] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-semibold text-[#FBF6E9]"
            >
              Export Mockup
            </h2>
            <p className="mt-0.5 text-xs text-[#D7C4DA]">
              {template.name} ·{' '}
              <span className="font-mono tabular-nums text-[#F5E2AB]">
                {targetDims.width} × {targetDims.height} px
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-md p-1.5 text-[#D7C4DA] transition-colors hover:bg-[#55466C] hover:text-[#FBF6E9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* File Name */}
          <div className="space-y-1.5">
            <label htmlFor="export-filename" className="block text-xs font-medium text-[#D7C4DA]">
              File Name
            </label>
            <input
              id="export-filename"
              type="text"
              value={options.fileName}
              onChange={(e) => setOptions((prev) => ({ ...prev, fileName: e.target.value }))}
              className="w-full rounded-lg border border-[#AA87AF]/30 bg-[#362B4A] px-3 py-2 text-sm text-[#FBF6E9] focus:border-[#F5E2AB] focus:outline-none"
            />
          </div>

          {/* File Format */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#D7C4DA]">Format</span>
            <div className="grid grid-cols-3 gap-2">
              {(['png', 'jpeg', 'webp'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, format: fmt }))}
                  aria-pressed={options.format === fmt}
                  className={`whitespace-nowrap rounded-lg py-2 font-mono text-xs font-semibold uppercase transition-colors ${
                    options.format === fmt
                      ? 'bg-[#F5E2AB] text-[#463A5D]'
                      : 'bg-[#55466C] text-[#FBF6E9] hover:bg-[#66547C]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Resolution Scale */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#D7C4DA]">Resolution</span>
            <div className="grid grid-cols-3 gap-2">
              {([
                { scale: 1, label: '1x Web' },
                { scale: 2, label: '2x Retina' },
                { scale: 3, label: '3x Print' },
              ] as const).map((item) => (
                <button
                  key={item.scale}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, scale: item.scale }))}
                  aria-pressed={options.scale === item.scale}
                  className={`whitespace-nowrap rounded-lg py-2 text-xs font-semibold transition-colors ${
                    options.scale === item.scale
                      ? 'bg-[#F5E2AB] text-[#463A5D]'
                      : 'bg-[#55466C] text-[#FBF6E9] hover:bg-[#66547C]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Transparent Background option for PNG */}
          {options.format === 'png' && (
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#AA87AF]/25 bg-[#53446A] px-3 py-2.5">
              <span className="text-xs font-medium text-[#FBF6E9]">
                Transparent background
              </span>
              <input
                type="checkbox"
                checked={options.transparentBackground}
                onChange={(e) =>
                  setOptions((prev) => ({
                    ...prev,
                    transparentBackground: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#F5E2AB]"
              />
            </label>
          )}

          {statusMessage && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-[#F5E2AB]/40 bg-[#362B4A] px-3 py-2 text-xs text-[#F5E2AB]"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#AA87AF]/35 bg-[#55466C] px-4 py-2 text-xs font-semibold text-[#FBF6E9] transition-colors hover:bg-[#66547C]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy PNG
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#F5E2AB] px-4 py-2 text-xs font-bold text-[#463A5D] transition-colors hover:bg-[#f7e9be]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download File
          </button>
        </div>
      </div>
    </div>
  );
};
