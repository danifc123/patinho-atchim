import { BrowserWindow } from "electron";
import path from "node:path";
import type { DetectorHost } from "../listening-controller";

export interface DetectorWindow extends DetectorHost {
  readonly webContentsId: number | null;
}

/** Hidden window that holds the microphone. Destroying it on `stop` guarantees the device is released. */
export function createDetectorWindow(distDir: string, onFailure: (reason: string) => void): DetectorWindow {
  let window: BrowserWindow | null = null;

  return {
    get webContentsId() {
      return window?.webContents.id ?? null;
    },

    start() {
      const created = new BrowserWindow({
        show: false,
        webPreferences: {
          preload: path.join(distDir, "preload", "detector-preload.js"),
          contextIsolation: true,
          sandbox: true,
          nodeIntegration: false,
          backgroundThrottling: false,
          autoplayPolicy: "no-user-gesture-required",
        },
      });
      window = created;
      created.webContents.on("render-process-gone", (_event, details) => onFailure(details.reason));
      created.loadFile(path.join(distDir, "renderer", "detector", "index.html")).catch((error: unknown) => {
        // A pause during loading destroys the window; that rejection is expected.
        if (!created.isDestroyed()) {
          onFailure(String(error));
        }
      });
    },

    stop() {
      window?.destroy();
      window = null;
    },
  };
}
