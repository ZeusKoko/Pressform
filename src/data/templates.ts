import type {
  BackgroundMode,
  FrameStyle,
  LightDirection,
  MaterialFinish,
  MockupTemplate,
  ShadowOverlay,
  TemplateCategory,
} from '../types/mockup';

export const TEMPLATE_CATEGORIES: Array<{
  id: TemplateCategory;
  label: string;
}> = [
  { id: 'all', label: 'All' },
  { id: 'print', label: 'Print' },
  { id: 'bags', label: 'Bags & Apparel' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'posters', label: 'Posters' },
  { id: 'editorial', label: 'Editorial & Tech' },
];

export const MOCKUP_TEMPLATES: MockupTemplate[] = [
  {
    id: 'business-cards-stack',
    name: 'Business Cards Duo',
    category: 'print',
    categoryLabel: 'Print',
    description: 'Floating front & back stationery cards with thick cotton edges and soft studio shadows.',
    surfaces: [
      { id: 'front', label: 'Front Side', hint: '3.5 × 2 in (1.75:1)', aspectRatio: 1.75 },
      { id: 'back', label: 'Back Side', hint: '3.5 × 2 in (1.75:1)', aspectRatio: 1.75 },
    ],
    supportsDualView: true,
    defaultProductColor: '#F6F1E7',
    defaultFinish: 'cotton',
    defaultViewMode: 'dual',
    recommendedAspect: '4:3',
  },
  {
    id: 'business-cards-grid',
    name: 'Isometric Card Grid',
    category: 'print',
    categoryLabel: 'Print',
    description: 'Editorial angled pattern alternating front and back business card designs across the frame.',
    surfaces: [
      { id: 'front', label: 'Front Side', hint: '3.5 × 2 in (1.75:1)', aspectRatio: 1.75 },
      { id: 'back', label: 'Back Side', hint: '3.5 × 2 in (1.75:1)', aspectRatio: 1.75 },
    ],
    supportsDualView: true,
    defaultProductColor: '#FAF7F0',
    defaultFinish: 'matte',
    defaultViewMode: 'dual',
    recommendedAspect: '16:9',
  },
  {
    id: 'postcard-duo',
    name: 'Postcard & Invite Pair',
    category: 'print',
    categoryLabel: 'Print',
    description: 'Standing front card paired with a flat back card on a clean tabletop surface.',
    surfaces: [
      { id: 'front', label: 'Front Cover', hint: '5 × 7 in (0.71:1)', aspectRatio: 0.72 },
      { id: 'back', label: 'Back Message', hint: '5 × 7 in (0.71:1)', aspectRatio: 0.72 },
    ],
    supportsDualView: true,
    defaultProductColor: '#F7F2E9',
    defaultFinish: 'cotton',
    defaultViewMode: 'dual',
    recommendedAspect: '4:3',
  },
  {
    id: 'bifold-brochure',
    name: 'Standing Bi-Fold Brochure',
    category: 'print',
    categoryLabel: 'Print',
    description: 'Half-open vertical brochure displaying both front cover and inside/back flap with center crease shading.',
    surfaces: [
      { id: 'front', label: 'Front Panel', hint: 'Portrait (0.70:1)', aspectRatio: 0.7 },
      { id: 'back', label: 'Back / Inner Panel', hint: 'Portrait (0.70:1)', aspectRatio: 0.7 },
    ],
    supportsDualView: true,
    defaultProductColor: '#FAF8F3',
    defaultFinish: 'satin',
    defaultViewMode: 'dual',
    recommendedAspect: '4:3',
  },
  {
    id: 'canvas-tote',
    name: 'Canvas Tote Bag',
    category: 'bags',
    categoryLabel: 'Bags & Apparel',
    description: 'Heavyweight woven cotton tote bag with front & back print views, stitched straps, and fabric texture.',
    surfaces: [
      { id: 'front', label: 'Front Print', hint: 'Square / Vertical (0.85:1)', aspectRatio: 0.85 },
      { id: 'back', label: 'Back Print', hint: 'Square / Vertical (0.85:1)', aspectRatio: 0.85 },
    ],
    supportsDualView: true,
    defaultProductColor: '#EFE7D8',
    defaultFinish: 'cotton',
    defaultViewMode: 'dual',
    recommendedAspect: '4:3',
  },
  {
    id: 'boutique-bag',
    name: 'Luxury Shopping Bag',
    category: 'bags',
    categoryLabel: 'Bags & Apparel',
    description: 'Boutique paper carrier bag with twisted rope handles, side gusset panel, and custom paper stock.',
    surfaces: [
      { id: 'front', label: 'Front Face', hint: '0.82:1 vertical', aspectRatio: 0.82 },
      { id: 'side', label: 'Side Gusset', hint: '0.35:1 slim strip', aspectRatio: 0.36 },
    ],
    supportsDualView: false,
    defaultProductColor: '#F2E7D5',
    defaultFinish: 'matte',
    defaultViewMode: 'front',
    recommendedAspect: '4:3',
  },
  {
    id: 'heavyweight-tee',
    name: 'Heavyweight Studio Tee',
    category: 'bags',
    categoryLabel: 'Bags & Apparel',
    description: 'Clean studio flat-lay t-shirt mockup showcasing chest front and full back artwork simultaneously.',
    surfaces: [
      { id: 'front', label: 'Front Graphic', hint: '0.82:1 chest print', aspectRatio: 0.82 },
      { id: 'back', label: 'Back Graphic', hint: '0.82:1 back print', aspectRatio: 0.82 },
    ],
    supportsDualView: true,
    defaultProductColor: '#2B2635',
    defaultFinish: 'cotton',
    defaultViewMode: 'dual',
    recommendedAspect: '16:9',
  },
  {
    id: 'product-box-3d',
    name: '3D Product Box',
    category: 'packaging',
    categoryLabel: 'Packaging',
    description: 'Isometric retail carton with independent front, side panel, and top lid artwork mapping.',
    surfaces: [
      { id: 'front', label: 'Front Panel', hint: '0.78:1 box face', aspectRatio: 0.78 },
      { id: 'side', label: 'Side Panel', hint: '0.46:1 depth face', aspectRatio: 0.46 },
      { id: 'top', label: 'Top Lid', hint: '1.65:1 lid face', aspectRatio: 1.65 },
    ],
    supportsDualView: false,
    defaultProductColor: '#EFE4D0',
    defaultFinish: 'matte',
    defaultViewMode: 'front',
    recommendedAspect: '4:3',
  },
  {
    id: 'coffee-pouch',
    name: 'Stand-Up Craft Pouch',
    category: 'packaging',
    categoryLabel: 'Packaging',
    description: 'Gusseted coffee & snack pouch with top tear seal, soft foil sheen, and front/back display.',
    surfaces: [
      { id: 'front', label: 'Front Label', hint: '0.68:1 pouch face', aspectRatio: 0.68 },
      { id: 'back', label: 'Back Label', hint: '0.68:1 nutrition/story', aspectRatio: 0.68 },
    ],
    supportsDualView: true,
    defaultProductColor: '#2D2738',
    defaultFinish: 'satin',
    defaultViewMode: 'dual',
    recommendedAspect: '4:3',
  },
  {
    id: 'ceramic-mug',
    name: 'Ceramic Studio Mug',
    category: 'packaging',
    categoryLabel: 'Packaging',
    description: 'Curved cylindrical ceramic mug with true foreshortened wrap mapping and glazed rim highlights.',
    surfaces: [
      { id: 'front', label: 'Mug Wrap Artwork', hint: '2.1:1 panoramic wrap', aspectRatio: 1.8 },
    ],
    supportsDualView: false,
    defaultProductColor: '#F5EFE4',
    defaultFinish: 'glossy',
    defaultViewMode: 'front',
    recommendedAspect: '4:3',
  },
  {
    id: 'cosmetic-bottle',
    name: 'Apothecary Dropper Bottle',
    category: 'packaging',
    categoryLabel: 'Packaging',
    description: 'Curved glass cosmetic bottle with cylindrical label wrap, glass tint, and studio reflections.',
    surfaces: [
      { id: 'front', label: 'Wrap Label', hint: '1.1:1 label wrap', aspectRatio: 1.1 },
    ],
    supportsDualView: false,
    defaultProductColor: '#3D2E28',
    defaultFinish: 'glossy',
    defaultViewMode: 'front',
    recommendedAspect: '4:3',
  },
  {
    id: 'framed-poster',
    name: 'Gallery Framed Poster',
    category: 'posters',
    categoryLabel: 'Posters',
    description: 'Museum wall frame with customizable wood or brass moulding, optional archival mat, and glass sheen.',
    surfaces: [
      { id: 'front', label: 'Poster Artwork', hint: 'A2 / 18×24 in (0.72:1)', aspectRatio: 0.72 },
    ],
    supportsDualView: false,
    supportsFrame: true,
    defaultProductColor: '#F8F5EE',
    defaultFinish: 'matte',
    defaultViewMode: 'front',
    recommendedAspect: '4:3',
  },
  {
    id: 'street-posters',
    name: 'Street Poster Duo',
    category: 'posters',
    categoryLabel: 'Posters',
    description: 'Side-by-side wheatpaste architectural wall posters showcasing two complementary campaign prints.',
    surfaces: [
      { id: 'front', label: 'Left Poster', hint: 'Portrait (0.70:1)', aspectRatio: 0.7 },
      { id: 'back', label: 'Right Poster', hint: 'Portrait (0.70:1)', aspectRatio: 0.7 },
    ],
    supportsDualView: true,
    defaultProductColor: '#F4EFE6',
    defaultFinish: 'matte',
    defaultViewMode: 'dual',
    recommendedAspect: '16:9',
  },
  {
    id: 'hardcover-book',
    name: 'Hardcover Book & Spine',
    category: 'editorial',
    categoryLabel: 'Editorial & Tech',
    description: 'Standing clothbound hardcover book displaying front cover, back cover, or front & spine side-by-side.',
    surfaces: [
      { id: 'front', label: 'Front Cover', hint: '0.72:1 book cover', aspectRatio: 0.72 },
      { id: 'back', label: 'Back Cover', hint: '0.72:1 back cover', aspectRatio: 0.72 },
      { id: 'side', label: 'Book Spine', hint: '0.16:1 vertical spine', aspectRatio: 0.16 },
    ],
    supportsDualView: true,
    defaultProductColor: '#463A5D',
    defaultFinish: 'cotton',
    defaultViewMode: 'dual',
    recommendedAspect: '4:3',
  },
  {
    id: 'device-pair',
    name: 'Laptop & Mobile Showcase',
    category: 'editorial',
    categoryLabel: 'Editorial & Tech',
    description: 'Minimalist studio device pair presenting responsive desktop and mobile UI designs together.',
    surfaces: [
      { id: 'front', label: 'Laptop Screen', hint: '16:10 widescreen', aspectRatio: 1.6 },
      { id: 'secondary', label: 'Phone Screen', hint: '9:19.5 mobile', aspectRatio: 0.48 },
    ],
    supportsDualView: false,
    defaultProductColor: '#2B2538',
    defaultFinish: 'satin',
    defaultViewMode: 'front',
    recommendedAspect: '16:9',
  },
];

export const PRODUCT_COLOR_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Cotton Cream', hex: '#F6F1E7' },
  { name: 'Buttercream', hex: '#F5E2AB' },
  { name: 'Raw Kraft', hex: '#C9A882' },
  { name: 'Dusty Mauve', hex: '#AA87AF' },
  { name: 'Twilight Plum', hex: '#66547C' },
  { name: 'Deep Aubergine', hex: '#463A5D' },
  { name: 'Sage Mist', hex: '#889986' },
  { name: 'Terracotta', hex: '#B86A50' },
  { name: 'Charcoal Ink', hex: '#23202B' },
  { name: 'Gallery White', hex: '#FFFFFF' },
];

export const STUDIO_BACKGROUND_PRESETS: Array<{
  id: string;
  name: string;
  mode: BackgroundMode;
  primary: string;
  secondary: string;
  angle: number;
}> = [
  {
    id: 'warm-parchment',
    name: 'Warm Studio',
    mode: 'gradient',
    primary: '#EFE6D8',
    secondary: '#DFD2E3',
    angle: 135,
  },
  {
    id: 'champagne-plinth',
    name: 'Cream Plinth',
    mode: 'plinth',
    primary: '#F3E5C0',
    secondary: '#DFCFA6',
    angle: 180,
  },
  {
    id: 'mauve-mist',
    name: 'Mauve Dusk',
    mode: 'gradient',
    primary: '#C9B1CE',
    secondary: '#9E82A6',
    angle: 145,
  },
  {
    id: 'midnight-plum',
    name: 'Velvet Plum',
    mode: 'gradient',
    primary: '#574870',
    secondary: '#372C4B',
    angle: 150,
  },
  {
    id: 'stone-gallery',
    name: 'Gallery Stone',
    mode: 'plinth',
    primary: '#E6E2DC',
    secondary: '#CBC5BC',
    angle: 180,
  },
  {
    id: 'obsidian-stage',
    name: 'Noir Studio',
    mode: 'gradient',
    primary: '#2E2A36',
    secondary: '#1B1822',
    angle: 140,
  },
];

export const MATERIAL_FINISHES: Array<{ id: MaterialFinish; label: string }> = [
  { id: 'matte', label: 'Matte' },
  { id: 'cotton', label: 'Cotton' },
  { id: 'satin', label: 'Satin' },
  { id: 'glossy', label: 'Glossy' },
  { id: 'kraft', label: 'Kraft' },
];

export const FRAME_STYLES: Array<{
  id: FrameStyle;
  label: string;
  outer: string;
  inner: string;
}> = [
  { id: 'walnut', label: 'Walnut', outer: '#4A3122', inner: '#684733' },
  { id: 'oak', label: 'Natural Oak', outer: '#B88D5E', inner: '#CFA87B' },
  { id: 'obsidian', label: 'Matte Black', outer: '#1E1C22', inner: '#333039' },
  { id: 'brass', label: 'Champagne Brass', outer: '#C6A664', inner: '#DFC589' },
  { id: 'gallery-white', label: 'Gallery White', outer: '#F2EFE9', inner: '#FFFFFF' },
];

export const LIGHT_DIRECTIONS: Array<{ id: LightDirection; label: string }> = [
  { id: 'top-left', label: 'Top Left' },
  { id: 'top-right', label: 'Top Right' },
  { id: 'overhead', label: 'Overhead' },
  { id: 'dramatic', label: 'Side Key' },
];

export const SHADOW_OVERLAYS: Array<{ id: ShadowOverlay; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'blinds', label: 'Window Blinds' },
  { id: 'botanical', label: 'Botanical Leaf' },
  { id: 'architectural', label: 'Arch Window' },
];
