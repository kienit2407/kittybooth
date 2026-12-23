function createAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

function isInterruptedState(ctx: AudioContext): boolean {
  // iOS Safari exposes a non-standard `"interrupted"` AudioContextState after backgrounding
  return (ctx.state as string) === "interrupted";
}

export class CaptureAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private resumeStuckCount = 0;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Call when returning to the foreground tab or on a user gesture to recover
   * iOS Safari AudioContext from `"suspended"` or `"interrupted"` states.
   */
  recover(): void {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === "closed") {
      this.ctx = null;
      this.resumeStuckCount = 0;
      return;
    }
    if (this.ctx.state !== "running") {
      const target = this.ctx;
      void target
        .resume()
        .then(() => {
          if (target.state === "running") {
            this.resumeStuckCount = 0;
          }
        })
        .catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;

    if (this.ctx && this.ctx.state === "closed") {
      this.ctx = null;
      this.resumeStuckCount = 0;
    }

    // If iOS Safari keeps the context stuck in "interrupted" across resumes, recreate cleanly
    if (this.ctx && isInterruptedState(this.ctx) && this.resumeStuckCount >= 1) {
      const stale = this.ctx;
      this.ctx = null;
      this.resumeStuckCount = 0;
      void stale.close().catch(() => {});
    }

    if (!this.ctx) {
      this.ctx = createAudioContext();
    }

    const ctx = this.ctx;
    if (!ctx) return null;

    if (ctx.state !== "running") {
      if (isInterruptedState(ctx)) {
        this.resumeStuckCount += 1;
      }
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === "running") this.resumeStuckCount = 0;
        })
        .catch(() => {});
    } else {
      this.resumeStuckCount = 0;
    }

    return ctx;
  }

  private withRunningContext(playFn: (ctx: AudioContext) => void): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "running") {
      playFn(ctx);
      return;
    }
    void ctx
      .resume()
      .then(() => {
        if (!this.muted && ctx.state === "running") {
          this.resumeStuckCount = 0;
          playFn(ctx);
        }
      })
      .catch(() => {});
  }

  playCountdownBeep(isFinalSecond: boolean): void {
    this.withRunningContext((ctx) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(isFinalSecond ? 1046.5 : 783.99, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);
    });
  }

  playShutterClick(): void {
    this.withRunningContext((ctx) => {
      const now = ctx.currentTime;

      const bufferSize = Math.floor(ctx.sampleRate * 0.065);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        const decay = 1 - i / bufferSize;
        data[i] = (Math.random() * 2 - 1) * decay * decay;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2200, now);
      filter.Q.setValueAtTime(1.1, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.32, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);

      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = "triangle";
      chime.frequency.setValueAtTime(1318.5, now + 0.02);
      chime.frequency.exponentialRampToValueAtTime(880, now + 0.11);

      chimeGain.gain.setValueAtTime(0.0001, now + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now + 0.02);
      chime.stop(now + 0.13);
    });
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.resumeStuckCount = 0;
  }
}
