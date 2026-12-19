export type TemplateCategory =
  | 'all'
  | 'print'
  | 'bags'
  | 'packaging'
  | 'posters'
  | 'editorial';

export type SurfaceRole = 'front' | 'back' | 'side' | 'top' | 'secondary';

export interface SurfaceSlot {
  id: SurfaceRole;
  label: string;
  hint: string;
  aspectRatio: number; // width / height
}

export type ViewMode = 'dual' | 'front' | 'back';

export type MaterialFinish = 'matte' | 'satin' | 'glossy' | 'cotton' | 'kraft';

export type FrameStyle = 'walnut' | 'oak' | 'obsidian' | 'brass' | 'gallery-white';

export type AspectRatioPreset = '16:9' | '4:3' | '1:1' | '4:5' | '3:2';

export type BackgroundMode = 'solid' | 'gradient' | 'plinth' | 'transparent';

export type LightDirection = 'top-left' | 'top-right' | 'overhead' | 'dramatic';

export type ShadowOverlay = 'none' | 'blinds' | 'botanical' | 'architectural';

export type FitMode = 'cover' | 'contain' | 'stretch';

export interface SurfaceDesign {
  imageUrl: string | null;
  fileName: string | null;
  fit: FitMode;
  scale: number; // 0.5 to 2.0
  offsetX: number; // -50 to 50 (% of slot width)
  offsetY: number; // -50 to 50 (% of slot height)
  rotation: number; // -180 to 180 degrees
  fillColor: string;
}

export interface MockupTemplate {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, 'all'>;
  categoryLabel: string;
  description: string;
  surfaces: SurfaceSlot[];
  supportsDualView: boolean;
  supportsFrame?: boolean;
  defaultProductColor: string;
  defaultFinish: MaterialFinish;
  defaultViewMode: ViewMode;
  recommendedAspect: AspectRatioPreset;
}

export interface StudioSceneSettings {
  aspectRatio: AspectRatioPreset;
  viewMode: ViewMode;
  productColor: string;
  finish: MaterialFinish;
  grainIntensity: number; // 0 to 100
  frameStyle: FrameStyle;
  showMatBoard: boolean;
  perspectiveTilt: number; // -20 to 20
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  backgroundColorSecondary: string;
  gradientAngle: number; // 0 to 360
  lightDirection: LightDirection;
  shadowIntensity: number; // 0 to 100
  shadowSoftness: number; // 0 to 100
  shadowOverlay: ShadowOverlay;
  overlayOpacity: number; // 0 to 60
  showGuides: boolean;
}

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'webp';
  scale: 1 | 2 | 3;
  quality: number; // 0.7 to 1.0
  transparentBackground: boolean;
  fileName: string;
}

export interface SavedStudioPreset {
  id: string;
  name: string;
  createdAt: string;
  templateId: string;
  scene: StudioSceneSettings;
}

export interface StarterArtworkPack {
  id: string;
  name: string;
  subtitle: string;
  palette: [string, string, string];
  frontUrl: string;
  backUrl: string;
  accentUrl: string;
  defaultFill: string;
}
