---
name: "RasaHijau Catering"
description: "Fresh emerald-and-white editorial catering landing system inspired by modern coffee-house product showcases, pairing crisp white canvases with deep emerald feature cards and warm stone menu cards."
---

## Overview

RasaHijau Catering is a modern Indonesian catering service for corporate events, family gatherings, and curated meal boxes. The design system pairs an airy, high-contrast white canvas with a signature deep emerald green focal card, soft mint geometric accents, and warm stone secondary menu cards. The aesthetic is clean, appetizing, and structured so visitors can browse packages, customize portions, and add catering sets to their basket effortlessly across laptop, tablet, and mobile viewports.

## Colors

The palette centers on signature emerald green (`#00704A`) for primary brand moments, featured product cards, and hero headlines, balanced by pure white surfaces (`#FFFFFF`), a soft mint backdrop circle (`#E6F4EE`), and warm stone menu cards (`#F2F0EC`).

- **Primary (`#00704A`):** Used for the featured active catering card, hero headline, primary links, and active indicators. Paired with crisp white (`#FFFFFF`) for high-contrast legibility.
- **Secondary / Mint Accent (`#E6F4EE`):** Used for the signature circular hero backdrop, subtle bottom footer strip, and soft container highlights.
- **Warm Stone (`#F2F0EC`):** Used for inactive menu cards in the horizontal showcase so food photography stands out naturally.

```yaml
colors:
  mint-backdrop: "#E6F4EE"
  warm-stone: "#F2F0EC"
  gold-star: "#C99A2E"
  emerald-pattern: "#005E3E"
  light:
    primary: "#00704A"
    on-primary: "#FFFFFF"
    primary-container: "#005537"
    on-primary-container: "#FFFFFF"
    secondary: "#456553"
    on-secondary: "#FFFFFF"
    secondary-container: "#E6F4EE"
    on-secondary-container: "#183828"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    surface: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F0EC"
    surface-container: "#E6F4EE"
    surface-container-high: "#E5E9E4"
    on-surface: "#181D19"
    on-surface-variant: "#49544C"
    outline: "#6F7A72"
    outline-variant: "#D4DCD6"
  dark:
    primary: "#7FD8AA"
    on-primary: "#003823"
    primary-container: "#00704A"
    on-primary-container: "#FFFFFF"
    secondary: "#ABCFB9"
    on-secondary: "#163627"
    secondary-container: "#2D4D3C"
    on-secondary-container: "#E6F4EE"
    error: "#FFB4AB"
    on-error: "#690005"
    surface: "#101411"
    surface-container-lowest: "#0B0F0C"
    surface-container-low: "#181D19"
    surface-container: "#1C211D"
    surface-container-high: "#262B28"
    on-surface: "#DFE4DE"
    on-surface-variant: "#BEC9C0"
    outline: "#88938B"
    outline-variant: "#3F4942"
```

## Typography

**Wix Madefor Display** delivers bold, geometric impact for the hero headline and featured card titles, while **Instrument Sans** provides crisp legibility for navigation links, dropdown selectors, and nutritional/package specification rows. **Source Code Pro** is reserved for tabular order codes and counters.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 54px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 1.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 1.4px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The landing page uses a **12-column responsive grid** on desktop (`max-w-[1280px]` centered) with generous whitespace, transitioning to a **2-column / 8-column layout on tablet** (`768px`) and a **single-column vertical flow on mobile** (`390px`). A strict `4px` / `8px` spacing scale keeps navigation, hero copy, and the overlapping 4-card product showcase aligned.

- **Desktop (`1280px`):** Full-width top navigation bar, asymmetric hero with rewards badge on the left and soft mint circle + headline on the right, and a 4-column card showcase where the 2nd card is the taller featured emerald card with dish photography breaking above the top edge.
- **Tablet (`768px`):** Compact top navigation, hero copy aligned cleanly above the showcase, and a responsive 2-column or scrollable showcase keeping the featured emerald card prominent.
- **Mobile (`390px`):** Hamburger navigation + basket counter, stacked hero headline and CTA over the mint accent circle, followed by the featured emerald card and swipeable/stacked secondary menu cards.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal contrast and overlapping geometry** rather than heavy drop shadows. Dish photography floats cleanly above card tops, while the featured emerald card rises slightly above the warm stone cards with a soft, diffused emerald-tinted ambient shadow (`0 24px 48px -12px rgba(0, 112, 74, 0.25)`). Secondary cards remain flat on warm stone (`#F2F0EC`) with no borders.

## Shapes

Cards use generous, friendly rounded corners (`20px`–`24px`) while action buttons and search inputs use pill silhouettes (`9999px`) or crisp bottom hairlines.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and tactile: hover states on menu cards and buttons respond in `150ms`, and carousel switching between catering packages eases smoothly without layout shift. Honour `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is written in clear, warm **Bahasa Indonesia** tailored to event hosts and office planners.

- **Tone:** Fresh, appetizing, reliable, and concise.
- **Capitalisation:** Sentence case for headlines and descriptions; tracked uppercase (`tracking-widest`) for top navigation links, rewards links, and primary pill buttons (`TAMBAH KE KERANJANG`).
- **Action Labels:** Verb-first and specific (`PESAN SEKARANG`, `TAMBAH KE KERANJANG`, `INFO LENGKAP`).
- **Numbers:** Tabular numerals for portion counts, prices, and nutritional/package details (`25 Porsi`, `620 kkal`, `Rp 45.000`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Select** → `@components/select.html` — `select-native`, `select-custom`
