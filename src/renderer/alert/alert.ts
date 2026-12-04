import { ALERT_TITLE, formatSneezeLine } from "../../domain/alert-text";
import type { AlertView } from "../../shared/ipc";
import { requireElement } from "../shared/dom";

const card = requireElement<HTMLElement>("[data-alert]");
const countLine = requireElement<HTMLElement>("[data-alert-count]");
const phraseLine = requireElement<HTMLElement>("[data-alert-phrase]");
requireElement<HTMLElement>("[data-alert-title]").textContent = ALERT_TITLE;

/** Applies a view from the main process; CSS transitions on `data-phase` do the slide in/out. */
function applyView(view: AlertView): void {
  if (view.content !== null) {
    countLine.textContent = formatSneezeLine(view.content.sneezeNumber);
    phraseLine.textContent = view.content.phrase;
  }
  card.dataset.phase = view.phase;
}

window.patinhoAlert.onView(applyView);
