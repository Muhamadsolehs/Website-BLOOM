<div align="center">

<br />

# bloom.

### *The Art of Flowers — Botanical Atelier & Cinematic Floral Experience*

*Six floral universes. Eighty-nine individual petals. Scroll-driven botanical cinema crafted for both widescreen editorial viewing and 9:16 vertical storytelling.*

<br />

![Next.js](https://img.shields.io/badge/Next.js-16.5-171916?style=flat-square&logo=nextdotjs&logoColor=F7F4EE)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3E5241?style=flat-square&logo=typescript&logoColor=F7F4EE)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-52634B?style=flat-square&logo=tailwindcss&logoColor=F7F4EE)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger_%2B_Draggable-B69156?style=flat-square)
![Lenis](https://img.shields.io/badge/Lenis-Smooth_Scroll-590D22?style=flat-square)

</div>

---

## Editorial Overview

**BLOOM** is an interactive, non-e-commerce botanical showcase built around high-resolution 5500K studio flower cutouts—hand-tied bouquets, isolated single stems, and **89 segmented real petals** extracted from transparent studio sheets. Every scroll chapter and gesture is choreographed with **GSAP** and **Lenis** to move like a living floral film.

---

## The Six Floral Universes

| # | Universe | Botanical Species | Theme Palette | Studio Assets |
| :-: | :--- | :--- | :--- | :--- |
| **01** | **Eternal Roses** | *Rosa × hybrida 'Velvet Crimson'* | `#590D22` Deep Crimson | 1 bouquet · 1 stem · 12 petals |
| **02** | **Peony Dreams** | *Paeonia lactiflora 'Sarah Bernhardt'* | `#B76E79` Dusty Rosewood | 1 bouquet · 1 stem · 16 petals |
| **03** | **Golden Sunshine** | *Helianthus annuus 'Solstice Gold'* | `#C98B19` Ochre Amber | 1 bouquet · 1 stem · 13 petals |
| **04** | **Lavender Whisper** | *Lavandula angustifolia 'Provence Noir'* | `#493267` Twilight Plum | 1 bouquet · 1 stem · 16 petals |
| **05** | **Ivory Elegance** | *Lilium orientalis 'Casablanca Pure'* | `#52634B` Conservatory Moss | 1 bouquet · 1 stem · 16 petals |
| **06** | **Tulip Symphony** | *Tulipa gesneriana 'Coral Sunset'* | `#D85C55` Coral Terracotta | 1 bouquet · 1 stem · 16 petals |

<p align="center">
  <img src="public/assets/bouquets/roses.webp" alt="Eternal Roses" width="120" />
  <img src="public/assets/bouquets/peonies.webp" alt="Peony Dreams" width="120" />
  <img src="public/assets/bouquets/sunflowers.webp" alt="Golden Sunshine" width="120" />
  <img src="public/assets/bouquets/lavender.webp" alt="Lavender Whisper" width="120" />
  <img src="public/assets/bouquets/lilies.webp" alt="Ivory Elegance" width="120" />
  <img src="public/assets/bouquets/tulips.webp" alt="Tulip Symphony" width="120" />
</p>

---

## Experience Architecture

1. **Opening Curtain & 6 Floral Universes Hero** (`HeroSection.tsx`)
   - Brief *The Art of Flowers → `bloom.`* opening veil on load.
   - Giant centerpiece bouquet (`66svh`–`76svh`) framed over oversized backdrop display typography and full-viewport color shifts per universe.
   - **Signature Petal Storm** (~1.4s locked transition via GSAP + `Draggable`): supports horizontal drag/swipe, arrows, dots, and `ArrowLeft` / `ArrowRight` keyboard navigation with 3-layer parallax petal sweeps.
2. **Pinned Horizontal Collection** (`CollectionSection.tsx`)
   - Vertical scroll smoothly scrubs through 6 full-screen editorial chapters under the pinned headline *"Six flowers. Infinite feelings."*
3. **Scroll-Driven Stem Anatomy** (`AnatomySection.tsx`)
   - Single-stem vertical rise paired with real extracted petals orbiting outward on scroll, annotated by corolla, foliage, and stem architecture.
4. **Cinematic Gift Atelier** (`BespokeSection.tsx`)
   - Tap any single stem to send it flying in a curved parabolic arc into the centerpiece with a radial burst of that flower's real petals.
   - Choose from **Ivory / Gold**, **Blush / Burgundy**, or **Green / Cream** wrapping palettes and trigger **"Wrap My Bouquet"**—a choreographed GSAP timeline that lifts the bouquet, folds layered paper sheets, ties a satin bow, and reveals a letterpress tag reading *"Wrapped with love."*
5. **Petal Waterfall, Grand Final Campaign & Growing Footer** (`PetalWaterfallSection.tsx`, `GrandFinaleSection.tsx`, `Footer.tsx`)
   - Multi-speed tumbling petal cascade unveiling *"Let life bloom."*
   - Ensemble stage uniting all 6 bouquets with floating petals.
   - Immersive `bloom.` footer where all 6 single-stem flowers grow upward from the bottom edge on scroll above *"Good things grow with love."*

---

## Tech Stack & Typography

- **Framework:** Next.js `16.5.0` (App Router, React `19.3`, TypeScript `5`)
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss";` & `@theme` tokens in `src/app/globals.css`)
- **Motion:** GSAP (`ScrollTrigger`, `Draggable`, `gsap.context()` cleanup) & Lenis smooth scroll
- **Self-Hosted Typography:** `@fontsource/cormorant-garamond`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`
- **Asset Pipeline:** Python (`Pillow`, `opencv-python`, `numpy`) in `scripts/process_assets.py`

---

## Project Structure

```text
├── raw-assets/                 # Source transparent PNG cutouts (bouquets, flowers, petal sheets)
├── public/assets/              # Optimized WebP assets (quality 88, lossless alpha)
│   ├── bouquets/<slug>.webp
│   ├── flowers/<slug>.webp
│   └── petals/<slug>/petal-XX.webp
├── scripts/
│   └── process_assets.py       # Alpha halo cleanup, 16px auto-trim, petal segmentation & manifest gen
└── src/
    ├── app/                    # Next.js App Router layout, global theme & entry page
    ├── components/             # Client-side GSAP/Lenis cinematic sections & minimalist navbar
    └── data/
        ├── assets-manifest.ts  # Auto-generated WebP path & dimension manifest
        └── flowers.ts          # Botanical metadata & universe color palettes
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Re-process raw assets into WebP + regenerate manifest
python scripts/process_assets.py

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (recommended to test both desktop widescreen and `9:16` mobile viewport in DevTools).

```bash
# Typecheck, lint & production build
npx tsc --noEmit
npm run lint
npm run build
```

---

<div align="center">

*Good things grow with love.*

</div>
