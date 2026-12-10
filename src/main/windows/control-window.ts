import { BrowserWindow } from "electron";
import path from "node:path";

/** Temporary window with the "Simular espirro" and "Testar alerta" buttons; replaced by the tray menu in stage (c). */
export async function createControlWindow(distDir: string): Promise<BrowserWindow> {
  const window = new BrowserWindow({
    width: 360,
    height: 260,
    resizable: false,
    maximizable: false,
    title: "Patinho Atchim",
    backgroundColor: "#fff4d6",
    webPreferences: {
      preload: path.join(distDir, "preload", "control-preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  await window.loadFile(path.join(distDir, "renderer", "control", "index.html"));
  return window;
}
