import { Menu, Tray } from "electron";
import type { TrayAction, TrayModel } from "./tray-menu";

export interface TrayIcon {
  destroy(): void;
  /** Updates the tooltip; the menu is always rebuilt when opened. */
  refresh(): void;
}

export interface TrayIconOptions {
  readonly iconPath: string;
  readonly model: () => TrayModel;
  readonly onAction: (action: TrayAction) => void;
}

/** Thin Electron adapter: left click opens the panel, right click opens a freshly built menu. */
export function createTrayIcon({ iconPath, model, onAction }: TrayIconOptions): TrayIcon {
  const tray = new Tray(iconPath);
  const refresh = (): void => tray.setToolTip(model().tooltip);

  tray.on("click", () => onAction("open-panel"));
  tray.on("right-click", () => {
    refresh();
    tray.popUpContextMenu(
      Menu.buildFromTemplate(
        model().items.map((item) => {
          if (item.kind === "separator") {
            return { type: "separator" as const };
          }
          if (item.kind === "info") {
            return { label: item.label, enabled: false };
          }
          return { label: item.label, click: () => onAction(item.action) };
        }),
      ),
    );
  });
  refresh();

  return { destroy: () => tray.destroy(), refresh };
}
