import type { ButtonHTMLAttributes, PointerEvent, FocusEvent } from "react";

// Tailwind v4 translate/scale are individual properties. Rapid pressure,
// spring release; only a visual marker, never capture/cancel a gesture.
export const KITTY_PRESS_TRANSITION =
  "transition-[transform,translate,scale,box-shadow,background-color,border-color,filter] duration-[190ms] ease-[var(--kb-ease-spring)] [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:duration-75 [&:enabled:is([data-kb-pressed=true],:focus-visible:active)]:ease-out motion-reduce:transition-none";

function clearPress(event: PointerEvent<HTMLButtonElement> | FocusEvent<HTMLButtonElement>) {
  event.currentTarget.removeAttribute("data-kb-pressed");
}

// Touch browsers can delay native :active until release. Mark pressure on
// pointerdown (also mouse/pen), keeping onClick and keyboard activation native.
export const KITTY_PRESS_POINTERS = {
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
    if (event.isPrimary && event.button === 0 && !event.defaultPrevented && !event.currentTarget.disabled) {
      event.currentTarget.setAttribute("data-kb-pressed", "true");
    }
  },
  onPointerUp: clearPress,
  onPointerCancel: clearPress,
  onPointerLeave: clearPress,
  onLostPointerCapture: clearPress,
  onBlur: clearPress,
} satisfies Pick<ButtonHTMLAttributes<HTMLButtonElement>, "onPointerDown" | "onPointerUp" | "onPointerCancel" | "onPointerLeave" | "onLostPointerCapture" | "onBlur">;
