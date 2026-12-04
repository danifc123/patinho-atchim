import {
  HIDDEN_ALERT,
  advanceAlert,
  nextAlertDeadline,
  triggerAlert,
  type AlertState,
} from "../domain/alert-lifecycle";
import { pickPhrase, type RandomSource } from "../domain/phrases";
import type { AlertView } from "../shared/ipc";

/** Clock and timers, injected so the controller runs on a fake clock in tests. Times in milliseconds. */
export interface TimerScheduler {
  now(): number;
  schedule(callback: () => void, delayMs: number): number;
  cancel(handle: number): void;
}

export interface AlertControllerDependencies {
  readonly scheduler: TimerScheduler;
  readonly random: RandomSource;
  readonly render: (view: AlertView) => void;
}

/** Owns the single on-screen alert: picks the phrase, runs the lifecycle timers and renders every phase change. */
export class AlertController {
  private state: AlertState = HIDDEN_ALERT;
  private previousPhrase: string | null = null;
  private timer: number | null = null;

  constructor(private readonly dependencies: AlertControllerDependencies) {}

  /** Shows the alert for the given daily sneeze number (integer >= 1). */
  showSneeze(sneezeNumber: number): void {
    const phrase = pickPhrase(sneezeNumber, this.previousPhrase, this.dependencies.random);
    this.previousPhrase = phrase;
    this.update(triggerAlert(this.state, { sneezeNumber, phrase }, this.dependencies.scheduler.now()));
  }

  /** Test trigger: shows the number the next real sneeze would get and never changes any counter. */
  showTest(todayCount: number): void {
    this.showSneeze(todayCount + 1);
  }

  private readonly onDeadline = (): void => {
    this.timer = null;
    this.update(advanceAlert(this.state, this.dependencies.scheduler.now()));
  };

  private update(next: AlertState): void {
    this.state = next;
    this.dependencies.render({ phase: next.phase, content: next.phase === "hidden" ? null : next.content });
    this.rescheduleTimer();
  }

  private rescheduleTimer(): void {
    const { scheduler } = this.dependencies;
    if (this.timer !== null) {
      scheduler.cancel(this.timer);
      this.timer = null;
    }
    const deadline = nextAlertDeadline(this.state);
    if (deadline !== null) {
      this.timer = scheduler.schedule(this.onDeadline, Math.max(0, deadline - scheduler.now()));
    }
  }
}
