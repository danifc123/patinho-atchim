/** Returns the element matching `selector`, failing loudly if the page markup is missing it. */
export function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (element === null) {
    throw new Error(`page is missing required element "${selector}"`);
  }
  return element;
}
