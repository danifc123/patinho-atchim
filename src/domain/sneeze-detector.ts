export interface SneezeDetectorOptions {
  /** Minimum "Sneeze" score, 0 to 1. */
  readonly threshold: number;
  /** Time after a counted sneeze during which new scores are ignored. */
  readonly cooldownMs: number;
}

/** Turns a stream of per-window scores into one event per sneeze. */
export class SneezeDetector {
  private lastDetectionAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly options: SneezeDetectorOptions) {}

  /** Returns true when `score`, heard at `now` (ms), is a new sneeze. */
  accept(score: number, now: number): boolean {
    if (score < this.options.threshold || now - this.lastDetectionAt < this.options.cooldownMs) {
      return false;
    }
    this.lastDetectionAt = now;
    return true;
  }
}
