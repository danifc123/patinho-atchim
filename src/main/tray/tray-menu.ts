import { LISTENING_LABELS, type ListeningState } from "../../shared/ipc";

export type TrayAction = "open-panel" | "quit" | "test-alert" | "toggle-listening";

export type TrayItem =
  | { readonly kind: "action"; readonly action: TrayAction; readonly label: string }
  | { readonly kind: "info"; readonly label: string }
  | { readonly kind: "separator" };

export interface TrayModel {
  readonly items: readonly TrayItem[];
  readonly tooltip: string;
}

// No entry before consent: the microphone can only be turned on from the panel, next to the explanation.
const TOGGLE_LABELS: Readonly<Partial<Record<ListeningState, string>>> = {
  listening: "Pausar escuta",
  paused: "Retomar escuta",
  starting: "Pausar escuta",
  unavailable: "Tentar de novo",
};

/** Returns the tray menu and tooltip for the current listening state and today's count. */
export function buildTrayModel(state: ListeningState, todayCount: number): TrayModel {
  const countLabel = `${todayCount} ${todayCount === 1 ? "espirro" : "espirros"} hoje`;
  const statusLabel = LISTENING_LABELS[state];
  const toggleLabel = TOGGLE_LABELS[state];
  const toggle: TrayItem[] = toggleLabel ? [{ kind: "action", action: "toggle-listening", label: toggleLabel }] : [];

  return {
    tooltip: `Patinho Atchim\n${countLabel}\n${statusLabel}`,
    items: [
      { kind: "info", label: countLabel },
      { kind: "info", label: statusLabel },
      { kind: "separator" },
      ...toggle,
      { kind: "action", action: "test-alert", label: "Testar alerta" },
      { kind: "action", action: "open-panel", label: "Abrir painel" },
      { kind: "separator" },
      { kind: "action", action: "quit", label: "Sair" },
    ],
  };
}
