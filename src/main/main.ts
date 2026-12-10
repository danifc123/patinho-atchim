import { Menu, app, ipcMain } from "electron";
import path from "node:path";
import { AlertController } from "./alert-controller";
import { applySecurityPolicies } from "./security";
import { SneezeCounter } from "./sneeze-counter";
import { createDailyCountRepository } from "./store/daily-count-repository";
import { createSystemScheduler } from "./timer-scheduler";
import { createAlertWindow } from "./windows/alert-window";
import { createControlWindow } from "./windows/control-window";
import { IPC_CHANNELS } from "../shared/ipc";

// dist/main/main.js → dist/
const DIST_DIR = path.join(__dirname, "..");

async function start(): Promise<void> {
  Menu.setApplicationMenu(null);
  applySecurityPolicies();

  const alertWindow = await createAlertWindow(DIST_DIR);
  const controller = new AlertController({
    scheduler: createSystemScheduler(),
    random: Math.random,
    render: (view) => alertWindow.render(view),
  });

  const counter = new SneezeCounter({
    repository: createDailyCountRepository(path.join(app.getPath("userData"), "daily-count.json")),
    now: () => new Date(),
    onSaveError: (error) => console.error("Could not save the sneeze count", error),
  });

  const controlWindow = await createControlWindow(DIST_DIR);
  controlWindow.on("closed", () => app.quit());

  // Only the control window may trigger alerts.
  const onControlMessage = (channel: string, action: () => void): void => {
    ipcMain.on(channel, (event) => {
      if (event.sender.id === controlWindow.webContents.id) {
        action();
      }
    });
  };
  onControlMessage(IPC_CHANNELS.simulateSneeze, () => controller.showSneeze(counter.register()));
  onControlMessage(IPC_CHANNELS.testAlert, () => controller.showTest(counter.todayCount()));
}

app
  .whenReady()
  .then(start)
  .catch((error: unknown) => {
    console.error("Patinho Atchim failed to start", error);
    app.exit(1);
  });
