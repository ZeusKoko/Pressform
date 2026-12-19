# Pressform

**Pressform** is a browser-based design mockup studio built for presenting print, packaging, apparel, poster, and digital artwork. Import your front, back, side, or top designs, drop them into 15 customizable studio templates, dial in lighting and surface textures, and export crisp high-resolution files straight from your browser.

---

## Color Palette & Aesthetic

Pressform's workspace draws from a calm studio palette of warm cream and layered twilight plum:

| Name | Hex | Role |
| :--- | :--- | :--- |
| **Buttercream** | `#F5E2AB` | Primary actions, active states, focus highlights |
| **Dusty Mauve** | `#AA87AF` | Borders, sliders, subtle secondary accents |
| **Twilight Plum** | `#66547C` | Selected cards, segmented controls, elevated panels |
| **Deep Aubergine** | `#463A5D` | Workspace shell and recessed canvas framing |

Typography pairs **Bricolage Grotesque** for display titles, **DM Sans** for studio controls, and **JetBrains Mono** for tabular dimensions and numeric readouts.

---

## Template Library

Pressform ships with **15 templates** across five categories, with live search and category filtering:

- **Print**
  - *Business Cards Duo* — Floating front & back stationery cards with thick cotton edges
  - *Isometric Card Grid* — Angled repeating layout alternating front and back designs
  - *Postcard & Invite Pair* — Standing and resting dual-sided card composition
  - *Standing Bi-Fold Brochure* — Half-open vertical fold with center crease shading
- **Bags & Apparel**
  - *Canvas Tote Bag* — Woven cotton tote with front & back print views and stitched straps
  - *Luxury Shopping Bag* — Paper carrier with twisted cord handles and side gusset panel
  - *Heavyweight Studio Tee* — Flat-lay t-shirt showcasing front chest and full back graphics
- **Packaging**
  - *3D Product Box* — Isometric retail carton with independent front, side, and top mapping
  - *Stand-Up Craft Pouch* — Gusseted coffee/snack pouch with tear seal and front/back views
  - *Ceramic Studio Mug* — Cylindrical wrap with foreshortened mapping and glazed rim highlights
  - *Apothecary Dropper Bottle* — Tinted glass bottle with curved wrap label and reflections
- **Posters**
  - *Gallery Framed Poster* — Museum frame with wood/brass moulding and optional mat board
  - *Street Poster Duo* — Side-by-side wheatpaste posters with subtle paper ripple shading
- **Editorial & Tech**
  - *Hardcover Book & Spine* — Clothbound front cover, back cover, and vertical spine
  - *Laptop & Mobile Showcase* — Paired widescreen desktop and mobile UI presentation

---

## Features

- **Multi-Surface Import** — Drag and drop `PNG`, `JPG`, `SVG`, or `WebP` files onto individual front, back, side, top, or secondary slots, or drop directly onto the preview stage.
- **Per-Surface Transforms** — Switch between Fill, Fit, and Stretch placement modes, adjust scale (`50%–200%`), X/Y offset, rotation (`-180°` to `180°`), base fill color, and swap front/back artwork in one click.
- **Sample Brand Packs** — Five built-in vector identity packs (*Atelier Solis*, *Kuro Coffee*, *Verve Exhibition*, *Lumen Apothecary*, and *Nocturne Studio*) for instant testing across templates.
- **Material Customization** — Pick from curated object color swatches or a custom color picker, apply surface finishes (*Matte*, *Cotton*, *Satin*, *Glossy*, *Kraft*), dial in paper/fabric grain, switch gallery frame styles, toggle archival mat boards, and adjust perspective tilt.
- **Studio Lighting & Backdrops** — Choose *Gradient*, *Solid*, *Plinth*, or *Transparent* backgrounds, pick lighting direction (*Top Left*, *Top Right*, *Overhead*, *Side Key*), tune shadow depth and diffusion, and layer sunlit gobo shadow overlays (*Window Blinds*, *Botanical Leaf*, *Arch Window*).
- **Saved Studio Presets** — Save and reload favorite backdrop, finish, and lighting setups directly in `localStorage`.
- **Flexible Export** — Export in `PNG`, `JPEG`, or `WebP` at `1x` (Web), `2x` (Retina), or `3x` (Print) resolution across `16:9`, `4:3`, `3:2`, `1:1`, and `4:5` aspect ratios, with optional transparent PNG backgrounds and one-click clipboard copy.
- **Responsive Studio Layout** — Full three-pane desktop workspace with a compact tabbed pane switcher for smaller screens.

---

## Tech Stack

- **UI & Build** — React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Rendering** — Client-side HTML5 2D Canvas engine with seamless affine quad mapping, subdivided perspective warping, cylindrical wrap projection, and procedural grain/weave textures
- **Persistence** — Browser `localStorage` for saved studio presets
- **Testing** — Node.js built-in test runner (`node:test` + `tsx`) for geometry and math utilities

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev

# Run unit tests for the geometry and placement engine
npx tsx --test src/engine/mockupMath.test.ts

# Type-check and build for production
npm run lint
npm run build
```

---

## Project Structure

```text
├── index.html                        # Entry HTML & font imports
├── src/
│   ├── App.tsx                       # Three-pane studio shell & state orchestration
│   ├── index.css                     # Tailwind v4 theme tokens & custom controls
│   ├── types/
│   │   └── mockup.ts                 # Shared TypeScript interfaces
│   ├── data/
│   │   ├── templates.ts              # 15 mockup templates & studio presets
│   │   └── starterArtworks.ts        # 5 built-in SVG sample brand packs
│   ├── engine/
│   │   ├── mockupMath.ts             # Pure placement, quad/affine math & color utils
│   │   ├── mockupMath.test.ts        # Unit tests for mockupMath
│   │   └── canvasRenderer.ts         # 2D Canvas studio & template renderer
│   └── components/
│       ├── TemplateSidebar.tsx       # Searchable, filterable template catalog
│       ├── TemplateThumbnail.tsx     # Inline SVG miniature previews
│       ├── CanvasStage.tsx           # Live preview stage, aspect ratio, guides & zoom
│       ├── DesignSlotsPanel.tsx      # Multi-surface uploads, transforms & brand packs
│       ├── CustomizationPanel.tsx    # Material, frame, backdrop, lighting & presets
│       └── ExportModal.tsx           # Resolution, format & transparent PNG exporter
└── vite.config.ts
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist` and `server.js`) |

---

## License

Apache-2.0
