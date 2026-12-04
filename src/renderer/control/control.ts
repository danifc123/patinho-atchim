import { requireElement } from "../shared/dom";

requireElement<HTMLButtonElement>("[data-test-alert]").addEventListener("click", () => {
  window.patinhoControl.triggerTestAlert();
});
