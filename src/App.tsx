import { useCallback, useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { CanvasStage } from './components/CanvasStage';
import { CustomizationPanel } from './components/CustomizationPanel';
import { DesignSlotsPanel } from './components/DesignSlotsPanel';
import { ExportModal } from './components/ExportModal';
import { TemplateSidebar } from './components/TemplateSidebar';
import { STARTER_ARTWORK_PACKS } from './data/starterArtworks';
import { MOCKUP_TEMPLATES } from './data/templates';
import { renderMockupScene } from './engine/canvasRenderer';
import {
  computeCanvasDimensions,
  createDefaultSceneSettings,
  createDefaultSurfaceDesign,
  parseSavedPresets,
  swapFrontBackDesigns,
} from './engine/mockupMath';
import type {
  MockupTemplate,
  SavedStudioPreset,
  StarterArtworkPack,
  StudioSceneSettings,
  SurfaceDesign,
  SurfaceRole,
  TemplateCategory,
} from './types/mockup';

const PRESETS_STORAGE_KEY = 'pressform_saved_presets_v1';

type InspectorTab = 'designs' | 'material' | 'scene';
type MobilePane = 'canvas' | 'templates' | 'designs' | 'material' | 'scene';

const INITIAL_PACK = STARTER_ARTWORK_PACKS[0];

function createInitialSurfaces(): Record<SurfaceRole, SurfaceDesign> {
  return {
    front: createDefaultSurfaceDesign(
      INITIAL_PACK.frontUrl,
      `${INITIAL_PACK.name} — Front`,
      INITIAL_PACK.defaultFill,
    ),
    back: createDefaultSurfaceDesign(
      INITIAL_PACK.backUrl,
      `${INITIAL_PACK.name} — Back`,
      '#F5E2AB',
    ),
    side: createDefaultSurfaceDesign(
      INITIAL_PACK.accentUrl,
      `${INITIAL_PACK.name} — Accent`,
      '#66547C',
    ),
    top: createDefaultSurfaceDesign(
      INITIAL_PACK.accentUrl,
      `${INITIAL_PACK.name} — Top`,
      '#66547C',
    ),
    secondary: createDefaultSurfaceDesign(
      INITIAL_PACK.backUrl,
      `${INITIAL_PACK.name} — Mobile`,
      '#F5E2AB',
    ),
  };
}

export default function App() {
  const [selectedTemplate, setSelectedTemplate] = useState<MockupTemplate>(
    MOCKUP_TEMPLATES[0],
  );
  const [activeCategory, setActiveCategory] = useState<TemplateCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('designs');
  const [mobilePane, setMobilePane] = useState<MobilePane>('canvas');
  const [activePackId, setActivePackId] = useState<string | null>(INITIAL_PACK.id);
  const [zoom, setZoom] = useState(1);
  const [exportOpen, setExportOpen] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const [scene, setScene] = useState<StudioSceneSettings>(() => ({
    ...createDefaultSceneSettings(),
    productColor: MOCKUP_TEMPLATES[0].defaultProductColor,
    finish: MOCKUP_TEMPLATES[0].defaultFinish,
    viewMode: MOCKUP_TEMPLATES[0].defaultViewMode,
    aspectRatio: MOCKUP_TEMPLATES[0].recommendedAspect,
  }));

  const [surfaces, setSurfaces] = useState<Record<SurfaceRole, SurfaceDesign>>(
    createInitialSurfaces,
  );
  const [loadedImages, setLoadedImages] = useState<
    Partial<Record<SurfaceRole, HTMLImageElement | null>>
  >({});

  const [savedPresets, setSavedPresets] = useState<SavedStudioPreset[]>(() => {
    try {
      return parseSavedPresets(localStorage.getItem(PRESETS_STORAGE_KEY));
    } catch {
      return [];
    }
  });

  // Track created object URLs so we revoke them safely on replacement/unmount
  const objectUrlsRef = useRef<Partial<Record<SurfaceRole, string>>>({});

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      Object.values(urls).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  // Load HTMLImageElement instances whenever any surface imageUrl changes
  useEffect(() => {
    const roles: SurfaceRole[] = ['front', 'back', 'side', 'top', 'secondary'];
    let cancelled = false;

    roles.forEach((role) => {
      const url = surfaces[role].imageUrl;
      if (!url) {
        setLoadedImages((prev) => (prev[role] ? { ...prev, [role]: null } : prev));
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!cancelled) {
          setLoadedImages((prev) => ({ ...prev, [role]: img }));
        }
      };
      img.onerror = () => {
        if (!cancelled) {
          setLoadedImages((prev) => ({ ...prev, [role]: null }));
        }
      };
      img.src = url;
    });

    return () => {
      cancelled = true;
    };
  }, [
    surfaces.front.imageUrl,
    surfaces.back.imageUrl,
    surfaces.side.imageUrl,
    surfaces.top.imageUrl,
    surfaces.secondary.imageUrl,
  ]);

  // Persist saved presets in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(savedPresets));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPresets]);

  const handleSelectTemplate = useCallback((template: MockupTemplate) => {
    setSelectedTemplate(template);
    setScene((prev) => ({
      ...prev,
      productColor: template.defaultProductColor,
      finish: template.defaultFinish,
      viewMode: template.supportsDualView ? template.defaultViewMode : 'front',
    }));
    setMobilePane('canvas');
  }, []);

  const handleUploadFile = useCallback((role: SurfaceRole, file: File) => {
    if (objectUrlsRef.current[role]) {
      URL.revokeObjectURL(objectUrlsRef.current[role]!);
    }
    const url = URL.createObjectURL(file);
    objectUrlsRef.current[role] = url;
    setActivePackId(null);
    setSurfaces((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        imageUrl: url,
        fileName: file.name,
      },
    }));
  }, []);

  const handleUpdateSurface = useCallback(
    (role: SurfaceRole, patch: Partial<SurfaceDesign>) => {
      setSurfaces((prev) => ({
        ...prev,
        [role]: {
          ...prev[role],
          ...patch,
        },
      }));
    },
    [],
  );

  const handleClearSurface = useCallback((role: SurfaceRole) => {
    if (objectUrlsRef.current[role]) {
      URL.revokeObjectURL(objectUrlsRef.current[role]!);
      delete objectUrlsRef.current[role];
    }
    setActivePackId(null);
    setSurfaces((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        imageUrl: null,
        fileName: null,
      },
    }));
  }, []);

  const handleSwapFrontBack = useCallback(() => {
    setSurfaces((prev) => swapFrontBackDesigns(prev));
  }, []);

  const handleApplyStarterPack = useCallback((pack: StarterArtworkPack) => {
    setActivePackId(pack.id);
    setSurfaces((prev) => ({
      front: {
        ...prev.front,
        imageUrl: pack.frontUrl,
        fileName: `${pack.name} — Front`,
        fillColor: pack.defaultFill,
      },
      back: {
        ...prev.back,
        imageUrl: pack.backUrl,
        fileName: `${pack.name} — Back`,
        fillColor: pack.palette[1],
      },
      side: {
        ...prev.side,
        imageUrl: pack.accentUrl,
        fileName: `${pack.name} — Accent`,
        fillColor: pack.palette[0],
      },
      top: {
        ...prev.top,
        imageUrl: pack.accentUrl,
        fileName: `${pack.name} — Top`,
        fillColor: pack.palette[0],
      },
      secondary: {
        ...prev.secondary,
        imageUrl: pack.backUrl,
        fileName: `${pack.name} — Mobile`,
        fillColor: pack.defaultFill,
      },
    }));
  }, []);

  const handleUpdateScene = useCallback((patch: Partial<StudioSceneSettings>) => {
    setScene((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSavePreset = useCallback(
    (name: string) => {
      const next: SavedStudioPreset = {
        id: `preset-${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
        templateId: selectedTemplate.id,
        scene: { ...scene },
      };
      setSavedPresets((prev) => [next, ...prev]);
    },
    [selectedTemplate.id, scene],
  );

  const handleLoadPreset = useCallback((preset: SavedStudioPreset) => {
    const found = MOCKUP_TEMPLATES.find((t) => t.id === preset.templateId);
    if (found) {
      setSelectedTemplate(found);
    }
    setScene({ ...preset.scene });
  }, []);

  const handleDeletePreset = useCallback((id: string) => {
    setSavedPresets((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCopyStageImage = useCallback(async () => {
    const dims = computeCanvasDimensions(scene.aspectRatio, 2);
    const offscreen = document.createElement('canvas');
    offscreen.width = dims.width;
    offscreen.height = dims.height;
    renderMockupScene({
      canvas: offscreen,
      template: selectedTemplate,
      surfaces,
      loadedImages,
      scene: { ...scene, showGuides: false },
    });

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        offscreen.toBlob(resolve, 'image/png'),
      );
      if (blob && navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      }
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      setExportOpen(true);
    }
  }, [scene, selectedTemplate, surfaces, loadedImages]);

  const handleTopNavClick = (section: 'templates' | InspectorTab) => {
    if (section === 'templates') {
      setMobilePane('templates');
      const searchEl = document.querySelector<HTMLInputElement>(
        'input[aria-label="Search mockup templates"]',
      );
      searchEl?.focus();
      return;
    }
    setInspectorTab(section);
    setMobilePane(section);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#463A5D] text-[#FBF6E9]">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-8 border-b border-[#AA87AF]/25 bg-[#463A5D] px-5">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            setMobilePane('canvas');
          }}
          className="shrink-0 whitespace-nowrap font-display text-lg font-bold tracking-tight text-[#F5E2AB]"
        >
          Pressform
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Studio workspace sections"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          <button
            type="button"
            onClick={() => handleTopNavClick('templates')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
              mobilePane === 'templates'
                ? 'border-[#F5E2AB] text-[#F5E2AB]'
                : 'border-transparent text-[#FBF6E9]/80 hover:text-[#F5E2AB]'
            }`}
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => handleTopNavClick('designs')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
              inspectorTab === 'designs'
                ? 'border-[#F5E2AB] text-[#F5E2AB]'
                : 'border-transparent text-[#FBF6E9]/80 hover:text-[#F5E2AB]'
            }`}
          >
            Designs
          </button>
          <button
            type="button"
            onClick={() => handleTopNavClick('material')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
              inspectorTab === 'material'
                ? 'border-[#F5E2AB] text-[#F5E2AB]'
                : 'border-transparent text-[#FBF6E9]/80 hover:text-[#F5E2AB]'
            }`}
          >
            Material
          </button>
          <button
            type="button"
            onClick={() => handleTopNavClick('scene')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
              inspectorTab === 'scene'
                ? 'border-[#F5E2AB] text-[#F5E2AB]'
                : 'border-transparent text-[#FBF6E9]/80 hover:text-[#F5E2AB]'
            }`}
          >
            Scene
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#F5E2AB] px-4 py-2 text-xs font-bold text-[#463A5D] transition-colors hover:bg-[#f7e9be] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E2AB]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Mockup
          </button>
        </div>
      </header>

      {/* Mobile Compact Pane Switcher (visible below lg) */}
      <div
        role="tablist"
        aria-label="Mobile studio panels"
        className="flex shrink-0 items-center gap-1 border-b border-[#AA87AF]/20 bg-[#3B3050] px-3 py-1.5 lg:hidden"
      >
        {(
          [
            { id: 'canvas', label: 'Preview' },
            { id: 'templates', label: 'Templates' },
            { id: 'designs', label: 'Designs' },
            { id: 'material', label: 'Material' },
            { id: 'scene', label: 'Scene' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mobilePane === tab.id}
            onClick={() => {
              setMobilePane(tab.id);
              if (tab.id === 'designs' || tab.id === 'material' || tab.id === 'scene') {
                setInspectorTab(tab.id);
              }
            }}
            className={`flex-1 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
              mobilePane === tab.id
                ? 'bg-[#F5E2AB] text-[#463A5D]'
                : 'text-[#D7C4DA] hover:text-[#FBF6E9]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main 3-Pane Studio Shell */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar — Templates */}
        <div
          className={`w-full shrink-0 lg:block lg:w-[292px] ${
            mobilePane === 'templates' ? 'block' : 'hidden'
          }`}
        >
          <TemplateSidebar
            selectedTemplateId={selectedTemplate.id}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            onSelectTemplate={handleSelectTemplate}
            onCategoryChange={setActiveCategory}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Center Stage — Interactive Mockup Canvas */}
        <div
          className={`min-w-0 flex-1 lg:flex ${
            mobilePane === 'canvas' ? 'flex' : 'hidden'
          }`}
        >
          <CanvasStage
            template={selectedTemplate}
            surfaces={surfaces}
            loadedImages={loadedImages}
            scene={scene}
            zoom={zoom}
            copiedNotice={copiedNotice}
            onZoomChange={setZoom}
            onUpdateScene={handleUpdateScene}
            onSwapFrontBack={handleSwapFrontBack}
            onCopyImage={handleCopyStageImage}
            onDropFileOnStage={(file) => handleUploadFile('front', file)}
          />
        </div>

        {/* Right Inspector — Designs / Material / Scene */}
        <aside
          aria-label="Design and studio customization inspector"
          className={`w-full shrink-0 flex-col border-l border-[#AA87AF]/25 bg-[#463A5D] lg:flex lg:w-[324px] ${
            mobilePane === 'designs' ||
            mobilePane === 'material' ||
            mobilePane === 'scene'
              ? 'flex'
              : 'hidden'
          }`}
        >
          {/* Inspector Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Inspector sections"
            className="grid shrink-0 grid-cols-3 gap-1 border-b border-[#AA87AF]/20 bg-[#3E3354] p-2"
          >
            {(
              [
                { id: 'designs', label: 'Designs' },
                { id: 'material', label: 'Material' },
                { id: 'scene', label: 'Scene' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={inspectorTab === tab.id}
                onClick={() => setInspectorTab(tab.id)}
                className={`whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-semibold transition-colors ${
                  inspectorTab === tab.id
                    ? 'bg-[#66547C] text-[#F5E2AB]'
                    : 'text-[#D7C4DA] hover:bg-[#53446A] hover:text-[#FBF6E9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="studio-scroll flex-1 overflow-y-auto p-4">
            {inspectorTab === 'designs' ? (
              <DesignSlotsPanel
                template={selectedTemplate}
                surfaces={surfaces}
                activePackId={activePackId}
                onUploadFile={handleUploadFile}
                onUpdateSurface={handleUpdateSurface}
                onClearSurface={handleClearSurface}
                onSwapFrontBack={handleSwapFrontBack}
                onApplyStarterPack={handleApplyStarterPack}
              />
            ) : (
              <CustomizationPanel
                mode={inspectorTab}
                template={selectedTemplate}
                scene={scene}
                savedPresets={savedPresets}
                onUpdateScene={handleUpdateScene}
                onSavePreset={handleSavePreset}
                onLoadPreset={handleLoadPreset}
                onDeletePreset={handleDeletePreset}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Export Modal */}
      <ExportModal
        open={exportOpen}
        template={selectedTemplate}
        surfaces={surfaces}
        loadedImages={loadedImages}
        scene={scene}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
