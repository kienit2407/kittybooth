# Custom Browser Defaults & Visual Polish Reference

Load this file when setting up `globals.css`, design tokens, base styles, form controls, scroll containers, or overlays.

## 1. Fixed Z-Index Token Scale & Portals
Never write ad-hoc values like `z-[9999]`. Define a strict CSS token ladder and render all overlays (`Dialog`, `Drawer`, `Dropdown`, `Popover`, `Tooltip`, `Toast`) through a Portal mounted at `document.body`:

```css
:root {
  --z-base: 0;
  --z-sticky: 20;
  --z-header: 30;
  --z-dropdown: 40;
  --z-overlay: 50;
  --z-modal: 60;
  --z-popover: 70;
  --z-toast: 80;
}
```

## 2. Scrollbars, Overscroll & Scroll Ergonomics
- **Stable layout on modal open:** Apply `scrollbar-gutter: stable;` on scrollable roots so locking body scroll never shifts page content horizontally.
- **Custom thin scrollbar:** Style `scrollbar-width: thin` + `::-webkit-scrollbar` (4–6px width, transparent track, subtle rounded thumb using surface/border tokens).
- **Prevent scroll chaining:** Apply `overscroll-behavior: contain;` inside modals, drawers, and sidebars so reaching the end of an inner list never scrolls the background page (critical on iOS Safari).
- **Scroll Shadows (Edge Fades):** Add subtle top/bottom or left/right gradient masks on scrollable lists/carousels to signal more content off-screen.
- **Scroll Snap:** Use `scroll-snap-type: x mandatory` + `scroll-snap-align: center` on horizontal card/frame carousels for crisp mobile swiping.

## 3. Touch, Selection, Cursor & Focus Hygiene
```css
/* Remove mobile gray/blue tap flash & accidental long-press menus on UI controls */
button, a, [role="button"], [role="tab"] {
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  touch-action: manipulation;
  user-select: none;
}

/* Brand-colored text selection & input caret */
::selection {
  background-color: var(--color-accent-soft);
  color: var(--color-accent-foreground);
}
input, textarea {
  caret-color: var(--color-accent);
}

/* Accessible keyboard-only focus ring (never remove focus entirely) */
:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

/* Override harsh browser autofill background */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus {
  -webkit-box-shadow: 0 0 0 1000px var(--color-surface-input) inset;
  -webkit-text-fill-color: var(--color-text-primary);
  transition: background-color 9999s ease-in-out 0s;
}
```
- **Contextual PC cursors:** Use `cursor-grab` / `active:cursor-grabbing` on draggable canvases/cards, `cursor-zoom-in` on inspectable previews, and `cursor-not-allowed` on disabled actions.

## 4. Custom Controls (Zero Native Widgets)
- **Range Sliders (`<input type="range">`):** Reset `appearance: none`, style custom track, active progress fill, and a thumb that scales subtly (`scale(1.12)`) while dragging.
- **Checkboxes, Radios & Switches:** Token-styled custom components with crisp enter/toggle micro-animations.
- **File Upload Dropzone:** Replace native `<input type="file">` with an interactive dropzone showing active `drag-over` highlight, file type/size hint, and instant local thumbnail preview.
- **Date / Time / Color Pickers:** Use library-backed custom popovers styled with project tokens—never raw browser pickers.
- **Tooltips:** Custom animated popover with 250–300ms hover delay (prevents flicker when crossing over) and automatic viewport collision flipping.
- **Context Menus:** Custom right-click (PC) / long-press (Mobile) menu when item-level quick actions are needed.

## 5. Browser Chrome, Typography & Visual Craft
- **No Theme White Flash (FOUC):** Set `color-scheme: light dark` appropriately and inject a tiny blocking theme script before hydration when supporting theme switching.
- **Mobile Browser Bar Sync:** Set `<meta name="theme-color" content="...">` matching the app background/header for an edge-to-edge native feel.
- **Custom System Pages & Sharing:** Always design custom `404`, `500`, and `Offline` fallback pages, plus Favicon, Apple Touch Icon, and OpenGraph (OG) preview metadata.
- **Concentric Border Radius:** Always compute nested corner radii so curves stay parallel: `R_inner = max(0, R_outer - padding)`.
- **Typography & Numbers:**
  - Use `font-variant-numeric: tabular-nums` on timers, countdowns, prices, and counters to prevent horizontal jitter.
  - Use `text-wrap: balance` on headings (prevents orphan single words) and `text-wrap: pretty` on body copy.
  - Format dates, times, numbers, and currencies using locale-aware APIs (`Intl.DateTimeFormat`, `Intl.NumberFormat`).
- **Reduced Motion:** Wrap decorative animations and shimmers in `@media (prefers-reduced-motion: reduce)` so sensitive users get instant, calm transitions.
