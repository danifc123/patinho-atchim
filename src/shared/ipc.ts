import type { AlertContent, AlertState } from "../domain/alert-lifecycle";

/** IPC channel names shared by the main process and the preloads. */
export const IPC_CHANNELS = {
  acceptConsent: "control:accept-consent",
  alertView: "alert:view",
  declineConsent: "control:decline-consent",
  detectorReport: "detector:report",
  listeningState: "control:listening-state",
  simulateSneeze: "control:simulate-sneeze",
  sneezeScore: "control:sneeze-score",
  toggleListening: "control:toggle-listening",
} as const;

/** What the alert window must display. `content` is null only when hidden. */
export interface AlertView {
  readonly phase: AlertState["phase"];
  readonly content: AlertContent | null;
}

export type ListeningState = "needs-consent" | "declined" | "starting" | "listening" | "paused" | "unavailable";

/** How each state is named to the user, in the panel and in the tray. */
export const LISTENING_LABELS: Readonly<Record<ListeningState, string>> = {
  declined: "Microfone desligado",
  listening: "Escutando",
  "needs-consent": "Microfone desligado",
  paused: "Pausado",
  starting: "Ligando o microfone...",
  unavailable: "Sem microfone",
};

/** Everything that leaves the detector window: never audio, only status and a score. */
export type DetectorReport =
  | { readonly type: "ready" }
  | { readonly type: "failed"; readonly reason: string }
  | { readonly type: "score"; readonly score: number };

/** API the alert preload exposes as `window.patinhoAlert`. */
export interface AlertPageApi {
  onView(callback: (view: AlertView) => void): void;
}

/** API the control preload exposes as `window.patinhoControl`. */
export interface ControlPageApi {
  acceptConsent(): void;
  declineConsent(): void;
  onListeningState(callback: (state: ListeningState) => void): void;
  onSneezeScore(callback: (score: number) => void): void;
  simulateSneeze(): void;
  toggleListening(): void;
}

/** API the detector preload exposes as `window.patinhoDetector`. */
export interface DetectorPageApi {
  report(report: DetectorReport): void;
}
