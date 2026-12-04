import { describe, expect, it } from "vitest";
import { ALERT_CARD_SIZE, ALERT_MARGIN_PX, computeAlertWindowBounds } from "../../src/main/windows/alert-bounds";

describe("sneeze-alert / Posição do alerta", () => {
  it("Barra de tarefas não cobre o alerta: o cartão fica 24 px acima do fim da área útil e 24 px da borda direita", () => {
    const workAreaAboveBottomTaskbar = { x: 0, y: 0, width: 1920, height: 1032 };

    const bounds = computeAlertWindowBounds(workAreaAboveBottomTaskbar);

    expect(ALERT_MARGIN_PX).toBe(24);
    expect(bounds.y + bounds.height).toBe(1032 - 24);
    expect(bounds.x + bounds.width).toBe(1920);
    expect(bounds.width).toBe(ALERT_CARD_SIZE.width + 24);
    expect(bounds.height).toBe(ALERT_CARD_SIZE.height);
  });

  it("respeita a origem da área útil (barra de tarefas à esquerda ou no topo)", () => {
    const workAreaWithLeftTaskbar = { x: 48, y: 0, width: 1872, height: 1080 };

    const bounds = computeAlertWindowBounds(workAreaWithLeftTaskbar);

    expect(bounds.x + bounds.width).toBe(48 + 1872);
    expect(bounds.y + bounds.height).toBe(1080 - 24);
  });
});
