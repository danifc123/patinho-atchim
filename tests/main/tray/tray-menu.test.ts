import { describe, expect, it } from "vitest";
import { buildTrayModel, type TrayItem } from "../../../src/main/tray/tray-menu";
import type { ListeningState } from "../../../src/shared/ipc";

const labels = (items: readonly TrayItem[]): string[] =>
  items.flatMap((item) => (item.kind === "separator" ? [] : [item.label]));

describe("buildTrayModel", () => {
  it("deveria mostrar contagem, estado e todas as ações quando está escutando", () => {
    const model = buildTrayModel("listening", 3);

    expect(model.tooltip).toBe("Patinho Atchim\n3 espirros hoje\nEscutando");
    expect(labels(model.items)).toEqual([
      "3 espirros hoje",
      "Escutando",
      "Pausar escuta",
      "Testar alerta",
      "Abrir painel",
      "Sair",
    ]);
  });

  it.each([
    [0, "0 espirros hoje"],
    [1, "1 espirro hoje"],
    [2, "2 espirros hoje"],
  ])("deveria escrever a contagem %i como '%s'", (count, expected) => {
    expect(labels(buildTrayModel("listening", count).items)[0]).toBe(expected);
  });

  it.each<[ListeningState, string]>([
    ["starting", "Pausar escuta"],
    ["listening", "Pausar escuta"],
    ["paused", "Retomar escuta"],
    ["unavailable", "Tentar de novo"],
  ])("deveria oferecer a ação certa de escuta no estado %s", (state, expected) => {
    const toggle = buildTrayModel(state, 0).items.find(
      (item) => item.kind === "action" && item.action === "toggle-listening",
    );

    expect(toggle).toMatchObject({ label: expected });
  });

  it.each<ListeningState>(["needs-consent", "declined"])(
    "deveria não permitir ligar o microfone pelo menu no estado %s",
    (state) => {
      const actions = buildTrayModel(state, 0).items.flatMap((item) => (item.kind === "action" ? [item.action] : []));

      expect(actions).toEqual(["test-alert", "open-panel", "quit"]);
    },
  );
});
