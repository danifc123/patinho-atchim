import { BrowserWindow, screen } from "electron";
import path from "node:path";
import { IPC_CHANNELS, type AlertView } from "../../shared/ipc";
import { computeAlertWindowBounds } from "./alert-bounds";

export interface AlertWindow {
  render(view: AlertView): void;
  readonly webContentsId: number;
}

/**
 * Creates the single, reused alert window: transparent, frameless, never focusable,
 * click-through and above the taskbar. Resolves once the page has loaded.
 */
export async function createAlertWindow(distDir: string): Promise<AlertWindow> {
  const window = new BrowserWindow({
    ...computeAlertWindowBounds(screen.getPrimaryDisplay().workArea),
    show: false,
    transparent: true,
    backgroundColor: "#00000000",
    frame: false,
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    focusable: false,
    skipTaskbar: true,
    // Windows: tool window (WS_EX_TOOLWINDOW), which Windows keeps out of the taskbar and Alt+Tab.
    type: "toolbar",
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(distDir, "preload", "alert-preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });
  window.setAlwaysOnTop(true, "screen-saver");
  window.setIgnoreMouseEvents(true);
  await window.loadFile(path.join(distDir, "renderer", "alert", "index.html"));

  return {
    webContentsId: window.webContents.id,
    render: (view) => renderView(window, view),
  };
}

function renderView(window: BrowserWindow, view: AlertView): void {
  if (view.phase !== "hidden" && !window.isVisible()) {
    // Re-read the work area each time: resolution or taskbar may have changed since the last alert.
    window.setBounds(computeAlertWindowBounds(screen.getPrimaryDisplay().workArea));
    window.showInactive();
    window.setAlwaysOnTop(true, "screen-saver");
  }
  window.webContents.send(IPC_CHANNELS.alertView, view);
  if (view.phase === "hidden") {
    window.hide();
  }
}
