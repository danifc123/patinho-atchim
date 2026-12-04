export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Gap between the alert card and the right/bottom edges of the work area, in DIP (spec: 24 px). */
export const ALERT_MARGIN_PX = 24;

/** Card size in DIP: 234×216 duck plus the text panel; the page lays out inside this box. */
export const ALERT_CARD_SIZE = { width: 360, height: 400 } as const;

/**
 * Window bounds for the alert on the given work area (screen minus taskbar).
 * The window reaches the right edge of the work area and the page pads the card by the margin,
 * so the slide-in starts at the screen edge instead of being clipped 24 px before it.
 */
export function computeAlertWindowBounds(workArea: Rect): Rect {
  const width = ALERT_CARD_SIZE.width + ALERT_MARGIN_PX;
  const height = ALERT_CARD_SIZE.height;
  return {
    x: workArea.x + workArea.width - width,
    y: workArea.y + workArea.height - ALERT_MARGIN_PX - height,
    width,
    height,
  };
}
