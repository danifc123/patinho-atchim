import { addSneeze, countOn, dayKey, type DailyCount } from "../domain/daily-count";
import type { DailyCountRepository } from "./store/daily-count-repository";

export interface SneezeCounterDependencies {
  readonly repository: DailyCountRepository;
  readonly now: () => Date;
  readonly onSaveError: (error: unknown) => void;
}

/** Owns today's sneeze count: memory is the source of truth while the app runs, disk survives restarts. */
export class SneezeCounter {
  private record: DailyCount | null;

  constructor(private readonly dependencies: SneezeCounterDependencies) {
    this.record = dependencies.repository.load();
  }

  /** Counts one sneeze and returns its number of the day. A failed save is reported, not thrown. */
  register(): number {
    const next = addSneeze(this.record, this.today());
    this.record = next;
    try {
      this.dependencies.repository.save(next);
    } catch (error) {
      this.dependencies.onSaveError(error);
    }
    return next.count;
  }

  /** Returns how many sneezes were counted today. */
  todayCount(): number {
    return countOn(this.record, this.today());
  }

  private today(): string {
    return dayKey(this.dependencies.now());
  }
}
