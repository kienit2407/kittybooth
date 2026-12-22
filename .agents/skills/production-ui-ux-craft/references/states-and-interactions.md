# UI States, Interactions & Cross-Viewport Ergonomics Reference

Load this file when building data-fetching screens, async mutations, forms, permissions, or PC/Mobile interactive flows.

## 1. The 7 UI States (Detailed Contract)
Every view backed by async data must explicitly design and verify:
1. **Empty — First-Use:** Friendly explanation of what will appear here + 1 clear primary CTA to create or start.
2. **Empty — No-Results:** Distinct from first-use; show the active query/filter and a 1-click **"Reset filters"** or fallback suggestion.
3. **Loading:** Do not flash a spinner for requests completing under 150–200ms. For multi-second jobs (upload, render, export), show determinate progress or step labels.
4. **Skeleton (Zero CLS):** Mirror the exact bounding box, aspect ratio, and row count of real content. Cross-fade from skeleton to content in `< 250ms`. Turn off shimmer animation under `prefers-reduced-motion`.
5. **Partial:** Stream or mount independent sections as they resolve; never block the entire page for one slow widget.
6. **Error (3 Mandatory Parts):**
   - Plain-language explanation of what failed (never raw stack traces or HTTP codes alone).
   - Clear next step (what the user can do).
   - Working **Retry** button (plus local **Error Boundary** so one broken panel never crashes the whole page).
7. **Offline:**
   - Treat offline as a normal state, not an unhandled exception.
   - Show a non-intrusive, persistent disconnection banner/toast and announce reconnection (*Online Recovery*).
   - Display cached content when available with a staleness indicator (*"Last updated 5 min ago"*).

## 2. Perceived Performance & Data Resilience
- **Optimistic UI + Smooth Rollback:** Apply UI change immediately for high-confidence actions (like, bookmark, reorder, toggle, soft delete). If the request fails, revert smoothly and show a clear error toast.
- **Stale-While-Revalidate (SWR):** Paint cached data instantly, revalidate silently in the background, and update without jarring jumps.
- **Prefetching & Scroll Restoration:** Prefetch data/assets on hover (PC) or near viewport end (Mobile). Preserve scroll position when returning via Back navigation.
- **Progressive Images:** Always lock container `aspect-ratio`, show BlurHash/ThumbHash or low-res placeholder before full decode, and render a graceful fallback on broken URLs.
- **Retry & Cancellation:** Auto-retry transient network/timeout errors with exponential backoff. Cancel superseded requests with `AbortController` on rapid search typing or route changes to eliminate race conditions.

## 3. Interaction Safety, Forms & Toast Hygiene
- **Immediate Feedback (< 100ms):** Every tap/click produces an instant press state (`active:scale-[0.98]`), plus subtle Haptic feedback on mobile devices where supported.
- **Debounce & Throttle:** Debounce search inputs (~300ms); throttle scroll, resize, pan, and zoom handlers.
- **Double-Submit Lock (Idempotency):** Immediately disable submit buttons and show inline loading state on click until the request settles.
- **Undo Toast vs. Confirm Dialog:** For reversible deletes/archives, execute immediately and show a **5-second Undo Toast**. Reserve modal confirmation dialogs strictly for irreversible, high-impact destruction.
- **Dirty State & Auto-Save:** Warn before closing a modal or leaving a route with unsaved form edits; auto-save drafts locally for multi-field forms.
- **Form Error Rules:**
  - **Preserve input:** Never clear form fields when submission fails.
  - **Reward Early, Punish Late:** Validate on `blur` or `submit` (never scream red errors on the first keystroke), then clear errors immediately on `change` as soon as the input becomes valid.
  - **Mobile Keyboard UX:** Set proper `inputMode` / `type` (`email`, `numeric`, `tel`), keep focused inputs visible above the virtual keyboard, support Next/Done focus flow, and dismiss keyboard cleanly on outside tap.
- **Toast Hygiene:** Deduplicate identical toasts by ID, cap visible stack at 2–3 items, and keep critical/actionable error toasts persistent until dismissed or resolved.

## 4. Permissions, Lifecycle & Auth Resilience
- **Just-in-Time Permissions + Pre-prompt:** Request Camera, Photos, Location, or Notifications only when the user invokes the feature—preceded by a short in-app explanation before triggering the OS/browser prompt.
- **Permanent Denial Recovery:** Detect blocked/denied permission states and display clear recovery steps plus a direct action to open App Settings (Mobile) or instructions to re-enable site permissions in the browser address bar (Web).
- **Lifecycle Interruptions:** Pause and cleanly resume active streams (camera, uploads, timers) when the tab/app goes to background or is interrupted by a call/notification.
- **Session Expiry (`401`):** Preserve in-progress form/workspace state on token expiry; open an in-place re-login modal or preserve `returnUrl` so the user returns to their exact spot.

## 5. PC vs. Mobile Viewport Ergonomics
- **PC Viewport:**
  - Bind intuitive keyboard shortcuts (`Esc` to close overlays, `Ctrl/Cmd+Z` undo, arrow keys for gallery navigation).
  - Enforce **Focus Trap** inside open modals/drawers and **Focus Return** to the trigger button on close.
  - Preserve **Hover Intent** so moving diagonally from a parent menu item to a submenu never collapses it prematurely.
- **Mobile Viewport:**
  - Place primary frequent actions inside the **bottom 1/3 Thumb Zone**; keep top areas for display/navigation.
  - Use `100dvh` (never `100vh`) and respect notches/home indicators via `env(safe-area-inset-*)` / `SafeArea`.
  - Support **Swipe-to-Dismiss** (with a visible grab handle) on bottom sheets and lock background body scroll while open.
- **URL as State:** Sync active tabs, filters, search queries, and selected item IDs to URL query params so refresh preserves context and links are shareable.
