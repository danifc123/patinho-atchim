import { requireElement } from "../shared/dom";

requireElement<HTMLButtonElement>("[data-simulate-sneeze]").addEventListener("click", () => {
  window.patinhoControl.simulateSneeze();
});

requireElement<HTMLButtonElement>("[data-test-alert]").addEventListener("click", () => {
  window.patinhoControl.triggerTestAlert();
});
