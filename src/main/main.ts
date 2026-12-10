import { Menu, app, ipcMain } from "electron";
import path from "node:path";
import { SneezeDetector } from "../domain/sneeze-detector";
import { IPC_CHANNELS, type DetectorReport } from "../shared/ipc";
import { AlertController } from "./alert-controller";
import { ListeningController } from "./listening-controller";
import { applySecurityPolicies } from "./security";
import { SneezeCounter } from "./sneeze-counter";
import { createConsentRepository } from "./store/consent-repository";
import { createDailyCountRepository } from "./store/daily-count-repository";
import { createSystemScheduler } from "./timer-scheduler";
import { createAlertWindow } from "./windows/alert-window";
import { createControlWindow } from "./windows/control-window";
import { createDetectorWindow } from "./windows/detector-window";

// dist/main/main.js → dist/
const DIST_DIR = path.join(__dirname, "..");

// To be calibrated with real sounds.
const DETECTION = { threshold: 0.3, cooldownMs: 2_000 };

async function start(): Promise<void> {
  Menu.setApplicationMenu(null);
  const userData = app.getPath("userData");

  const detectorWindow = createDetectorWindow(DIST_DIR, (reason) => onDetectorFailure(reason));
  applySecurityPolicies({
    detectorId: () => detectorWindow.webContentsId,
    consented: () => listening.consented,
  });

  const alertWindow = await createAlertWindow(DIST_DIR);
  const alerts = new AlertController({
    scheduler: createSystemScheduler(),
    random: Math.random,
    render: (view) => alertWindow.render(view),
  });
  const counter = new SneezeCounter({
    repository: createDailyCountRepository(path.join(userData, "daily-count.json")),
    now: () => new Date(),
    onSaveError: (error) => console.error("Could not save the sneeze count", error),
  });
  const registerSneeze = (): void => alerts.showSneeze(counter.register());

  const controlWindow = await createControlWindow(DIST_DIR);
  controlWindow.on("closed", () => app.quit());
  const sendToControl = (channel: string, payload: unknown): void => {
    if (!controlWindow.isDestroyed()) {
      controlWindow.webContents.send(channel, payload);
    }
  };

  const listening = new ListeningController({
    consent: createConsentRepository(path.join(userData, "consent.json")),
    detector: new SneezeDetector(DETECTION),
    host: detectorWindow,
    now: () => performance.now(),
    onSneeze: registerSneeze,
    onChange: (state) => sendToControl(IPC_CHANNELS.listeningState, state),
    onSaveError: (error) => console.error("Could not save the microphone consent", error),
  });
  const onDetectorFailure = (reason: string): void => {
    console.error("Sneeze detector failed:", reason);
    listening.onDetectorFailed();
  };

  // Only the control window may send these.
  const onControlMessage = (channel: string, action: () => void): void => {
    ipcMain.on(channel, (event) => {
      if (event.sender.id === controlWindow.webContents.id) {
        action();
      }
    });
  };
  onControlMessage(IPC_CHANNELS.acceptConsent, () => listening.accept());
  onControlMessage(IPC_CHANNELS.declineConsent, () => listening.decline());
  onControlMessage(IPC_CHANNELS.simulateSneeze, registerSneeze);
  onControlMessage(IPC_CHANNELS.testAlert, () => alerts.showTest(counter.todayCount()));
  onControlMessage(IPC_CHANNELS.toggleListening, () => listening.toggle());

  ipcMain.on(IPC_CHANNELS.detectorReport, (event, report: DetectorReport) => {
    if (event.sender.id !== detectorWindow.webContentsId) {
      return;
    }
    if (report.type === "ready") {
      listening.onDetectorReady();
    } else if (report.type === "failed") {
      onDetectorFailure(report.reason);
    } else if (report.type === "score" && Number.isFinite(report.score)) {
      sendToControl(IPC_CHANNELS.sneezeScore, report.score);
      listening.onScore(report.score);
    }
  });

  listening.start();
}

app
  .whenReady()
  .then(start)
  .catch((error: unknown) => {
    console.error("Patinho Atchim failed to start", error);
    app.exit(1);
  });
