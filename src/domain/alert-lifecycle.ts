/** What the alert shows for one sneeze. */
export interface AlertContent {
  readonly sneezeNumber: number;
  readonly phrase: string;
}

export type VisiblePhase = "entering" | "holding" | "leaving";

/**
 * Alert state machine: hidden → entering → holding → leaving → hidden.
 * Times are milliseconds on any monotonic clock chosen by the caller.
 */
export type AlertState =
  | { readonly phase: "hidden" }
  | { readonly phase: VisiblePhase; readonly content: AlertContent; readonly phaseStartedAt: number };

/** Phase durations in milliseconds (spec sneeze-alert, "Animação e duração"). */
export const ALERT_TIMINGS_MS: Readonly<Record<VisiblePhase, number>> = {
  entering: 400,
  holding: 5_000,
  leaving: 400,
};

export const HIDDEN_ALERT: AlertState = { phase: "hidden" };

/**
 * Shows `content`. There is never more than one alert: a trigger while visible replaces the content.
 * - hidden or leaving → starts (again) entering
 * - entering → keeps entering from where it was
 * - holding → restarts the 5 s hold, without a new entrance
 */
export function triggerAlert(state: AlertState, content: AlertContent, now: number): AlertState {
  switch (state.phase) {
    case "hidden":
    case "leaving":
      return { phase: "entering", content, phaseStartedAt: now };
    case "entering":
      return { ...state, content };
    case "holding":
      return { phase: "holding", content, phaseStartedAt: now };
  }
}

/** Moves the state forward to `now`, crossing as many phase boundaries as have elapsed. */
export function advanceAlert(state: AlertState, now: number): AlertState {
  let current = state;
  let deadline = nextAlertDeadline(current);
  while (current.phase !== "hidden" && deadline !== null && now >= deadline) {
    current = followingPhase(current, deadline);
    deadline = nextAlertDeadline(current);
  }
  return current;
}

/** Time at which the current phase ends, or null when hidden (no timer needed). */
export function nextAlertDeadline(state: AlertState): number | null {
  if (state.phase === "hidden") {
    return null;
  }
  return state.phaseStartedAt + ALERT_TIMINGS_MS[state.phase];
}

function followingPhase(state: Exclude<AlertState, { phase: "hidden" }>, startedAt: number): AlertState {
  switch (state.phase) {
    case "entering":
      return { phase: "holding", content: state.content, phaseStartedAt: startedAt };
    case "holding":
      return { phase: "leaving", content: state.content, phaseStartedAt: startedAt };
    case "leaving":
      return HIDDEN_ALERT;
  }
}
