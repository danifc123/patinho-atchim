import type { SneezeDetector } from "../domain/sneeze-detector";
import type { ListeningState } from "../shared/ipc";
import type { ConsentChoice, ConsentRepository } from "./store/consent-repository";

/** Whatever captures the microphone. Stopping it must release the device. */
export interface DetectorHost {
  start(): void;
  stop(): void;
}

export interface ListeningControllerDependencies {
  readonly consent: ConsentRepository;
  readonly detector: SneezeDetector;
  readonly host: DetectorHost;
  readonly now: () => number;
  readonly onSneeze: () => void;
  readonly onChange: (state: ListeningState) => void;
  readonly onSaveError: (error: unknown) => void;
}

/** Owns consent and the listening state; the microphone is only ever opened from here. */
export class ListeningController {
  private choice: ConsentChoice | null = null;
  private current: ListeningState = "needs-consent";

  constructor(private readonly dependencies: ListeningControllerDependencies) {}

  get consented(): boolean {
    return this.choice === "accepted";
  }

  get state(): ListeningState {
    return this.current;
  }

  accept(): void {
    if (this.consented) {
      return;
    }
    this.remember("accepted");
    this.listen();
  }

  decline(): void {
    if (this.consented) {
      return;
    }
    this.remember("declined");
    this.change("declined");
  }

  onDetectorFailed(): void {
    if (this.current === "starting" || this.current === "listening") {
      this.dependencies.host.stop();
      this.change("unavailable");
    }
  }

  onDetectorReady(): void {
    if (this.current === "starting") {
      this.change("listening");
    }
  }

  onScore(score: number): void {
    if (this.current === "listening" && this.dependencies.detector.accept(score, this.dependencies.now())) {
      this.dependencies.onSneeze();
    }
  }

  /** Reads the saved choice and listens right away when it was already accepted. */
  start(): void {
    this.choice = this.dependencies.consent.load();
    if (this.consented) {
      this.listen();
    } else {
      this.change(this.choice === "declined" ? "declined" : "needs-consent");
    }
  }

  /** Pause when listening; resume or retry when paused or unavailable. */
  toggle(): void {
    if (!this.consented) {
      return;
    }
    if (this.current === "paused" || this.current === "unavailable") {
      this.listen();
    } else {
      this.dependencies.host.stop();
      this.change("paused");
    }
  }

  private change(state: ListeningState): void {
    this.current = state;
    this.dependencies.onChange(state);
  }

  private listen(): void {
    this.change("starting");
    this.dependencies.host.start();
  }

  private remember(choice: ConsentChoice): void {
    this.choice = choice;
    try {
      this.dependencies.consent.save(choice);
    } catch (error) {
      this.dependencies.onSaveError(error);
    }
  }
}
