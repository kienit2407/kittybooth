---
name: production-ui-ux-craft
description: Production-grade UI/UX engineering standards for Web (PC & Mobile viewports) and cross-platform apps. Eliminates native browser/default smells and enforces 7 UI states, perceived performance, interaction safety, form UX, permission recovery, and PC/Mobile ergonomics. Use whenever building, styling, or auditing user-facing screens, components, forms, overlays, or design tokens.
---

# Production UI/UX Craft

Every screen and interactive component must feel like a polished, production-grade product—never a default browser template or an AI prototype. Follow these rules on every feature; load the bundled reference files only when implementing the matching layer.

## 1. Progressive References (Load on Demand)
- Styling base CSS, tokens, scrollbars, sliders, inputs, or overlays? Read `references/custom-browser-defaults.md`.
- Building data-fetching views, forms, modals, permissions, or async mutations? Read `references/states-and-interactions.md`.

## 2. Core Non-Negotiable Rules

### A. Zero Native / Default Smells
- **Forbidden native UI:** Never use `alert()`, `confirm()`, `prompt()`, unstyled `<select>`, raw `<input type="file">`, native `title` tooltips, or default 404/500 pages.
- **Custom browser chrome & controls:** Always style scrollbars (`scrollbar-gutter: stable`), text selection (`::selection`), focus rings (`:focus-visible`), autofill (`:-webkit-autofill`), range sliders, checkboxes/switches, dropzones, and `<meta name="theme-color">`.
- **Mobile touch hygiene:** Disable default tap flash (`-webkit-tap-highlight-color: transparent`), block accidental text selection on buttons/icons (`user-select: none`), disable iOS image callout on UI controls (`-webkit-touch-callout: none`), and use `touch-action: manipulation`.
- **Fixed Z-Index & Portals:** Never use ad-hoc `z-[9999]`. Use a fixed token scale (`base → sticky → dropdown/popover → modal/drawer → toast`) and render all overlays via a Portal so parent `overflow: hidden` never clips them.

### B. The 7 Required UI States (Every Async View)
Every data-dependent screen must handle all 7 states cleanly:
1. **Empty (2 distinct types):** *First-use* (short explanation + primary CTA) vs. *No-results* (clear-filter action / suggestions).
2. **Loading:** Delay spinners by 150–200ms to avoid flash on fast loads; show real progress for uploads/exports.
3. **Skeleton (Zero CLS):** Match exact final layout dimensions; cross-fade under 250ms; disable shimmer under `prefers-reduced-motion`.
4. **Partial:** Render ready sections immediately (progressive disclosure) instead of blocking the whole screen on the slowest request.
5. **Complete:** Happy path resilient to very short or very long user-generated text (truncation/wrapping).
6. **Error (3-part):** Plain-language explanation + recovery guidance + working **Retry** button. Wrap independent widgets in **Error Boundaries**.
7. **Offline:** Treat offline as a state, not a crash. Show a persistent offline indicator + cached data with staleness timestamp (*"Updated 5m ago"*), and notify smoothly on online recovery.

### C. Perceived Performance & Interaction Safety
- **Optimistic UI + Rollback:** Reflect lightweight mutations immediately (save, toggle, reorder, delete). On API failure, revert smoothly and show an error toast—never swallow errors silently.
- **Caching & Cancellation:** Use Stale-While-Revalidate (SWR), prefetch likely next screens, restore scroll position on Back navigation, use `aspect-ratio` + BlurHash/LQIP for images, auto-retry transient failures with exponential backoff, and cancel stale requests (`AbortController`) to prevent race conditions.
- **Safety:** Respond visually within 100ms (plus Haptic feedback on mobile where supported), debounce search (~300ms), throttle scroll/drag, lock buttons against double-submit, prefer **5s Undo Toasts** over confirmation dialogs for reversible deletes, and protect unsaved dirty forms (plus local draft auto-save for long forms).
- **Toast Hygiene:** Deduplicate toasts by ID, cap visible stack to 2–3, and never auto-dismiss critical or actionable errors.

### D. Form, Hardware & Session Resilience
- **Forms:** Never wipe user input on submit error. Validate via *Reward Early, Punish Late* (show error on blur/submit; clear immediately as the user fixes it). Set exact mobile keyboard types and keep active inputs clear of the virtual keyboard.
- **Permissions:** Request Camera/Photos/Notifications **just-in-time** with a short pre-prompt explaining why. On permanent denial, show clear recovery steps and a direct button to open Settings (or browser site permissions). Handle background/resume interruptions cleanly.
- **Session Expiry (`401`):** Never kick the user out and wipe in-progress work—preserve state/draft and either re-authenticate in-place or redirect with `returnUrl`.

### E. PC vs. Mobile Viewport Ergonomics & Polish
- **PC Viewport:** Support keyboard shortcuts (`Esc`, `Ctrl/Cmd+Z`, arrows), **Focus Trap & Focus Return** on modals, and Hover Intent on submenus.
- **Mobile Viewport:** Keep primary actions in the **bottom 1/3 Thumb Zone**, use `100dvh` + `SafeArea` (`env(safe-area-inset-*)`), support Swipe-to-Dismiss on drawers/sheets, lock background body scroll when overlays open (`overscroll-behavior: contain`), and use `scroll-snap-type` for horizontal carousels.
- **Shared Polish:** Persist active filters/tabs in **URL query params**, use **Concentric Border Radius** (`R_inner = R_outer - padding`), `tabular-nums` for timers/prices/counters, `text-wrap: balance` on headings, locale-aware dates/numbers, zero theme white-flash (FOUC), and minimum `44×44px` / `48×48dp` touch targets.

## 3. Pre-Ship Verification Gate
Before marking any UI task complete, verify:
- [ ] Zero native browser controls (`alert`, `confirm`, raw `<select>`, default scrollbar/tap flash/autofill).
- [ ] All 7 UI states (including Empty First-use vs. No-results, Error 3-part, Offline) and Error Boundaries handled.
- [ ] Skeleton matches final layout height/width (Zero CLS) and respects `prefers-reduced-motion`.
- [ ] Forms preserve input on error, lock double-submit, and protect dirty state.
- [ ] Overlays render via Portal on the fixed Z-Index scale, trap/return focus on PC, and lock body scroll on Mobile.
- [ ] Long text, narrow mobile screens (`100dvh` + Safe Area), and `tabular-nums` verified with zero overflow or layout shift.
