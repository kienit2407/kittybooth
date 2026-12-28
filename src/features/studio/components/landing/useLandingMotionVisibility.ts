import { useEffect, type RefObject } from "react";

/** Only landing-page infinite decorative CSS loops, never interactive Motion transitions. */
export function useLandingMotionVisibility(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined" || typeof CSSAnimation === "undefined" || typeof KeyframeEffect === "undefined" || !root.getAnimations) return;

    const targets = new Map<Element, Element>();
    const observed = new Map<Element, Set<Element>>();
    const observe = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        for (const target of observed.get(entry.target) ?? []) {
          target.toggleAttribute("data-kb-loop-paused", !entry.isIntersecting);
        }
      }
    });
    const scan = () => {
      for (const [target, anchor] of targets) {
        if (root.contains(target)) continue;
        const group = observed.get(anchor);
        group?.delete(target);
        if (!group?.size) {
          observe.unobserve(anchor);
          observed.delete(anchor);
        }
        targets.delete(target);
      }
      for (const animation of root.getAnimations({ subtree: true })) {
        if (!(animation instanceof CSSAnimation) || !(animation.effect instanceof KeyframeEffect) || animation.effect.getTiming().iterations !== Infinity) continue;
        const target = animation.effect.target;
        if (!target || targets.has(target)) continue;
        // A drifting cloud/petal may start beyond the sky's clipped edge. Observe
        // its stationary container, or it could pause before entering forever.
        const anchor = target.matches(".kb-cloud-glide, .kb-petal-drift")
          ? target.parentElement ?? target
          : target;
        targets.set(target, anchor);
        target.setAttribute("data-kb-loop", "");
        const group = observed.get(anchor);
        if (group) {
          group.add(target);
          target.toggleAttribute("data-kb-loop-paused", [...group].some((el) => el !== target && el.hasAttribute("data-kb-loop-paused")));
        } else {
          observed.set(anchor, new Set([target]));
          observe.observe(anchor);
        }
      }
    };
    let frame = 0;
    const scheduleScan = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        scan();
      });
    };
    const visibility = () => {
      root.toggleAttribute("data-kb-page-hidden", document.hidden);
      if (!document.hidden) scheduleScan();
    };
    const changes = new MutationObserver(scheduleScan);
    changes.observe(root, { childList: true, subtree: true });
    window.addEventListener("resize", scheduleScan);
    document.addEventListener("visibilitychange", visibility);
    visibility();
    scheduleScan();

    return () => {
      cancelAnimationFrame(frame);
      changes.disconnect();
      observe.disconnect();
      window.removeEventListener("resize", scheduleScan);
      document.removeEventListener("visibilitychange", visibility);
      root.removeAttribute("data-kb-page-hidden");
      for (const target of targets.keys()) {
        target.removeAttribute("data-kb-loop");
        target.removeAttribute("data-kb-loop-paused");
      }
    };
  }, [ref]);
}
