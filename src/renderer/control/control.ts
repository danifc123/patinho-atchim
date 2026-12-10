import type { ListeningState } from "../../shared/ipc";
import { requireElement } from "../shared/dom";

// How long the "highest score" stays on screen, so there is time to read it after a sound.
const PEAK_MS = 5_000;

const STATUS_TEXT: Readonly<Record<ListeningState, string>> = {
  "needs-consent": "",
  declined: "Microfone desligado",
  starting: "Ligando o microfone...",
  listening: "Escutando",
  paused: "Pausado",
  unavailable: "Sem microfone",
};

const TOGGLE_TEXT: Readonly<Record<ListeningState, string | null>> = {
  "needs-consent": null,
  declined: "Ativar microfone",
  starting: "Pausar",
  listening: "Pausar",
  paused: "Retomar",
  unavailable: "Tentar de novo",
};

const consentSection = requireElement<HTMLElement>("[data-consent]");
const listeningSection = requireElement<HTMLElement>("[data-listening]");
const statusLine = requireElement<HTMLElement>("[data-status]");
const scoreLine = requireElement<HTMLElement>("[data-score]");
const toggleButton = requireElement<HTMLButtonElement>("[data-toggle-listening]");

let state: ListeningState = "needs-consent";
let peak = { score: 0, at: 0 };

function onClick(selector: string, action: () => void): void {
  requireElement<HTMLButtonElement>(selector).addEventListener("click", action);
}

function showConsent(visible: boolean): void {
  consentSection.hidden = !visible;
  listeningSection.hidden = visible;
}

function applyState(next: ListeningState): void {
  state = next;
  showConsent(next === "needs-consent");
  statusLine.textContent = STATUS_TEXT[next];
  const toggleText = TOGGLE_TEXT[next];
  toggleButton.hidden = toggleText === null;
  toggleButton.textContent = toggleText;
  if (next !== "listening") {
    scoreLine.textContent = "";
    peak = { score: 0, at: 0 };
  }
}

function applyScore(score: number): void {
  const now = performance.now();
  if (score >= peak.score || now - peak.at > PEAK_MS) {
    peak = { score, at: now };
  }
  const percent = (value: number): string => `${Math.round(value * 100)}%`;
  scoreLine.textContent = `Espirro: ${percent(score)} (maior: ${percent(peak.score)})`;
}

onClick("[data-accept-consent]", () => window.patinhoControl.acceptConsent());
onClick("[data-decline-consent]", () => {
  window.patinhoControl.declineConsent();
  showConsent(false);
});
onClick("[data-simulate-sneeze]", () => window.patinhoControl.simulateSneeze());
onClick("[data-test-alert]", () => window.patinhoControl.triggerTestAlert());
onClick("[data-toggle-listening]", () => {
  // After a refusal, show the explanation again instead of turning the microphone on directly.
  if (state === "declined") {
    showConsent(true);
  } else {
    window.patinhoControl.toggleListening();
  }
});

window.patinhoControl.onListeningState(applyState);
window.patinhoControl.onSneezeScore(applyScore);
