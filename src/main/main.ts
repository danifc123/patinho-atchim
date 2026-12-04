import { Menu, app, ipcMain } from "electron";
import path from "node:path";
import { AlertController } from "./alert-controller";
import { applySecurityPolicies } from "./security";
import { createSystemScheduler } from "./timer-scheduler";
import { createAlertWindow } from "./windows/alert-window";
import { createControlWindow } from "./windows/control-window";
import { IPC_CHANNELS } from "../shared/ipc";

// dist/main/main.js → dist/
const DIST_DIR = path.join(__dirname, "..");

// In-memory placeholder: stage (a) has no real sneezes, so the day count is always 0.
// Replaced by the persisted counter in stage (c).
const TODAY_COUNT = 0;

async function start(): Promise<void> {
  Menu.setApplicationMenu(null);
  applySecurityPolicies();

  const alertWindow = await createAlertWindow(DIST_DIR);
  const controller = new AlertController({
    scheduler: createSystemScheduler(),
    random: Math.random,
    render: (view) => alertWindow.render(view),
  });

  const controlWindow = await createControlWindow(DIST_DIR);
  controlWindow.on("closed", () => app.quit());

  ipcMain.on(IPC_CHANNELS.testAlert, (event) => {
    // Only the control window may trigger alerts.
    if (event.sender.id !== controlWindow.webContents.id) {
      return;
    }
    controller.showTest(TODAY_COUNT);
  });
}

app
  .whenReady()
  .then(start)
  .catch((error: unknown) => {
    console.error("Patinho Atchim failed to start", error);
    app.exit(1);
  });
