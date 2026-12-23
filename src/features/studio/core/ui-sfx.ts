/**
 * KittyBooth UI SFX — pure Web Audio (no network, no asset files).
 * Lazy AudioContext: created only on first play (always after a user gesture),
 * so headless Chrome / autoplay policy never logs warnings.
 */

export type UiSfxKind = "pop" | "meowSoft" | "printSuccess";

/** Event name -> sound kind (single source of truth for mapping). */
export const UI_SFX_EVENT_MAP = {
  press: "pop",
  tabSwitch: "pop",
  select: "pop",
  panelToggle: "pop",
  enterBooth: "meowSoft",
  printDone: "printSuccess",
} as const satisfies Record<string, UiSfxKind>;

export type UiSfxEvent = keyof typeof UI_SFX_EVENT_MAP;

export function sfxKindForEvent(event: UiSfxEvent): UiSfxKind {
  return UI_SFX_EVENT_MAP[event];
}

export interface SfxTargetInfo {
  tag: string;
  role?: string | null;
  inputType?: string | null;
  sfx?: string | null;
  disabled?: boolean;
}

const CLICKABLE_ROLES = new Set(["tab", "option", "radio", "switch", "menuitem", "checkbox"]);

/** Decide whether a click on this element should pop. Sliders never pop (no spam). */
export function shouldPopForTarget(info: SfxTargetInfo): boolean {
  if (info.disabled || info.sfx === "off") return false;
  if (info.tag === "input" && info.inputType === "range") return false;
  if (info.role === "slider") return false;
  if (info.tag === "button") return true;
  return Boolean(info.role && CLICKABLE_ROLES.has(info.role));
}

export function isSfxAudible(muted: boolean, enabled = true): boolean {
  return enabled && !muted;
}

type AudioCtxFactory = () => AudioContext | null;

function defaultFactory(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

export class UiSfxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastPop = 0;
  private interruptedRetries = 0;

  constructor(private readonly factory: AudioCtxFactory = defaultFactory) {}

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  /** Recover AudioContext after returning from background / iOS Safari interruption. */
  recover(): void {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === "closed") {
      this.ctx = null;
      this.interruptedRetries = 0;
      return;
    }
    if (this.ctx.state !== "running") {
      const target = this.ctx;
      void target
        .resume()
        .then(() => {
          if (target.state === "running") {
            this.interruptedRetries = 0;
          }
        })
        .catch(() => {});
    }
  }

  playEvent(event: UiSfxEvent): void {
    this.play(sfxKindForEvent(event));
  }

  play(kind: UiSfxKind): void {
    if (!isSfxAudible(this.muted)) return;
    try {
      const ctx = this.ensure();
      if (!ctx || ctx.state === "closed") return;

      const trigger = (activeCtx: AudioContext) => {
        if (kind === "pop") {
          const t = Date.now();
          if (t - this.lastPop < 45) return;
          this.lastPop = t;
          this.pop(activeCtx);
        } else if (kind === "meowSoft") {
          this.meow(activeCtx, activeCtx.currentTime, 1, 0.1);
        } else {
          this.printSuccess(activeCtx);
        }
      };

      if (ctx.state === "running") {
        this.interruptedRetries = 0;
        trigger(ctx);
      } else {
        void ctx
          .resume()
          .then(() => {
            if (isSfxAudible(this.muted) && ctx.state === "running") {
              this.interruptedRetries = 0;
              trigger(ctx);
            }
          })
          .catch(() => {});
      }
    } catch {
      /* audio must never break UI */
    }
  }

  dispose(): void {
    if (this.ctx) void this.ctx.close().catch(() => {});
    this.ctx = null;
    this.interruptedRetries = 0;
  }

  private ensure(): AudioContext | null {
    if (this.ctx && this.ctx.state === "closed") {
      this.ctx = null;
      this.interruptedRetries = 0;
    }

    // iOS Safari can leave AudioContext stuck in "interrupted" after switching apps
    const isInterrupted =
      this.ctx !== null && (this.ctx.state as string) === "interrupted";
    if (isInterrupted && this.interruptedRetries >= 1) {
      const stale = this.ctx;
      this.ctx = null;
      this.interruptedRetries = 0;
      void stale?.close().catch(() => {});
    }

    if (!this.ctx) this.ctx = this.factory();

    if (this.ctx && this.ctx.state !== "running") {
      if ((this.ctx.state as string) === "interrupted") {
        this.interruptedRetries += 1;
      }
      const target = this.ctx;
      void target
        .resume()
        .then(() => {
          if (target.state === "running") this.interruptedRetries = 0;
        })
        .catch(() => {});
    }
    return this.ctx;
  }

  private pop(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /** Soft "meo": triangle voice glides up then down through a vowel-ish lowpass. */
  private meow(ctx: AudioContext, start: number, pitch: number, peak: number): void {
    const dur = 0.34;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520 * pitch, start);
    osc.frequency.exponentialRampToValueAtTime(880 * pitch, start + dur * 0.35);
    osc.frequency.exponentialRampToValueAtTime(600 * pitch, start + dur);
    filter.type = "lowpass";
    filter.Q.setValueAtTime(3, start);
    filter.frequency.setValueAtTime(700, start);
    filter.frequency.exponentialRampToValueAtTime(2200, start + dur * 0.35);
    filter.frequency.exponentialRampToValueAtTime(900, start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(peak * 0.7, start + dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private printSuccess(ctx: AudioContext): void {
    const now = ctx.currentTime;
    this.meow(ctx, now, 1.12, 0.11);
    [1568, 2093].forEach((freq, i) => {
      const t = now + 0.3 + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }
}

export const uiSfx = new UiSfxEngine();
