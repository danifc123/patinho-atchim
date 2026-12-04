/** Throws unless `sneezeNumber` is a valid daily sneeze number: an integer >= 1. */
export function assertValidSneezeNumber(sneezeNumber: number): void {
  if (!Number.isInteger(sneezeNumber) || sneezeNumber < 1) {
    throw new Error(`sneezeNumber must be an integer >= 1, received ${String(sneezeNumber)}`);
  }
}
