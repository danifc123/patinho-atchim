import type { AlertContent, AlertState } from "../domain/alert-lifecycle";

/** IPC channel names shared by the main process and the preloads. */
export const IPC_CHANNELS = {
  alertView: "alert:view",
  simulateSneeze: "control:simulate-sneeze",
  testAlert: "control:test-alert",
} as const;

/** What the alert window must display. `content` is null only when hidden. */
export interface AlertView {
  readonly phase: AlertState["phase"];
  readonly content: AlertContent | null;
}

/** API the alert preload exposes as `window.patinhoAlert`. */
export interface AlertPageApi {
  onView(callback: (view: AlertView) => void): void;
}

/** API the control preload exposes as `window.patinhoControl`. */
export interface ControlPageApi {
  simulateSneeze(): void;
  triggerTestAlert(): void;
}
