"use client";

import * as Slider from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

type SliderTone = "strawberry" | "butter" | "peach" | "sky";

interface KittySliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  tone?: SliderTone;
  disabled?: boolean;
  className?: string;
}

const rangeColors: Record<SliderTone, string> = {
  strawberry: "bg-[var(--kb-strawberry)]",
  butter: "bg-[var(--kb-butter)]",
  peach: "bg-[var(--kb-peach)]",
  sky: "bg-[var(--kb-sky)]",
};

const thumbColors: Record<SliderTone, string> = {
  strawberry:
    "bg-[var(--kb-strawberry)] shadow-[0_2px_0_var(--kb-strawberry-deep),0_4px_10px_rgba(53,40,36,0.22)]",
  butter:
    "bg-[var(--kb-butter)] shadow-[0_2px_0_var(--kb-butter-deep),0_4px_10px_rgba(53,40,36,0.22)]",
  peach:
    "bg-[var(--kb-peach)] shadow-[0_2px_0_var(--kb-peach-deep),0_4px_10px_rgba(53,40,36,0.22)]",
  sky: "bg-[var(--kb-sky)] shadow-[0_2px_0_var(--kb-sky-deep),0_4px_10px_rgba(53,40,36,0.22)]",
};

export function KittySlider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
  tone = "strawberry",
  disabled = false,
  className,
}: KittySliderProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-extrabold text-[var(--kb-ink-deep)]">
          {label}
        </span>
        <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper-grid)] px-2 py-0.5 text-xs font-extrabold text-[var(--kb-ink)]">
          {value}
          {unit}
        </span>
      </div>

      <Slider.Root
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={[value]}
        disabled={disabled}
        onValueChange={(vals) => {
          if (typeof vals[0] === "number") onValueChange(vals[0]);
        }}
        className="relative flex h-7 w-full touch-none select-none items-center"
      >
        <Slider.Track className="relative h-2.5 grow overflow-hidden rounded-[var(--kb-radius-pill)] bg-[var(--kb-paper-grid)]">
          <Slider.Range
            className={cn("absolute h-full rounded-[var(--kb-radius-pill)]", rangeColors[tone])}
          />
        </Slider.Track>
        <Slider.Thumb
          className={cn(
            "block h-6 w-6 cursor-pointer rounded-[var(--kb-radius-pill)] border-[3px] border-[var(--kb-surface-card)] transition-transform duration-[var(--kb-dur-fast)] ease-[var(--kb-ease-spring)] hover:scale-105 active:scale-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kb-focus-ring)]",
            thumbColors[tone],
          )}
        />
      </Slider.Root>
    </div>
  );
}
