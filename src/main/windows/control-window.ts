import { BrowserWindow, app } from "electron";
import path from "node:path";

export interface ControlWindow {
  /** Brings the panel to the front, restoring it if hidden or minimized. */
  show(): void;
  send(channel: string, payload: unknown): void;
  readonly webContentsId: number;
}

/** The panel: consent, listening controls and live score. Closing only hides it, until the app quits. */
export async function createControlWindow(distDir: string): Promise<ControlWindow> {
  const window = new BrowserWindow({
    width: 360,
    height: 420,
    show: false,
    resizable: false,
    maximizable: false,
    title: "Patinho Atchim",
    icon: path.join(distDir, "icons", "tray.ico"),
    backgroundColor: "#fff4d6",
    webPreferences: {
      preload: path.join(distDir, "preload", "control-preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });

  let quitting = false;
  app.on("before-quit", () => {
    quitting = true;
  });
  window.on("close", (event) => {
    if (!quitting) {
      event.preventDefault();
      window.hide();
    }
  });
  await window.loadFile(path.join(distDir, "renderer", "control", "index.html"));

  return {
    webContentsId: window.webContents.id,
    show() {
      if (window.isMinimized()) {
        window.restore();
      }
      window.show();
      window.focus();
    },
    send(channel, payload) {
      if (!window.isDestroyed()) {
        window.webContents.send(channel, payload);
      }
    },
  };
}
