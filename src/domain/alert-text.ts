import { assertValidSneezeNumber } from "./sneeze-number";

export const ALERT_TITLE = "ATCHIM!";

/** Second line of the alert, e.g. "Espirro nº 3 de hoje". */
export function formatSneezeLine(sneezeNumber: number): string {
  assertValidSneezeNumber(sneezeNumber);
  return `Espirro nº ${sneezeNumber} de hoje`;
}
