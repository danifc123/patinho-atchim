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
import { createTrayIcon, type TrayIcon } from "./tray/tray";
import { buildTrayModel, type TrayAction } from "./tray/tray-menu";
import { createAlertWindow } from "./windows/alert-window";
import { createControlWindow } from "./windows/control-window";
import { createDetectorWindow } from "./windows/detector-window";

// dist/main/main.js → dist/
const DIST_DIR = path.join(__dirname, "..");

// To be calibrated with real sounds.
const DETECTION = { threshold: 0.3, cooldownMs: 2_000 };

// Keeps the tooltip right when the day turns with nothing else happening.
const TRAY_REFRESH_MS = 60_000;

let showPanel = (): void => {};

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
  let tray: TrayIcon | null = null;
  const registerSneeze = (): void => {
    alerts.showSneeze(counter.register());
    tray?.refresh();
  };

  const panel = await createControlWindow(DIST_DIR);
  showPanel = () => panel.show();

  const listening = new ListeningController({
    consent: createConsentRepository(path.join(userData, "consent.json")),
    detector: new SneezeDetector(DETECTION),
    host: detectorWindow,
    now: () => performance.now(),
    onSneeze: registerSneeze,
    onChange: (state) => {
      panel.send(IPC_CHANNELS.listeningState, state);
      tray?.refresh();
    },
    onSaveError: (error) => console.error("Could not save the microphone consent", error),
  });
  const onDetectorFailure = (reason: string): void => {
    console.error("Sneeze detector failed:", reason);
    listening.onDetectorFailed();
  };

  // Only the panel may send these.
  const onControlMessage = (channel: string, action: () => void): void => {
    ipcMain.on(channel, (event) => {
      if (event.sender.id === panel.webContentsId) {
        action();
      }
    });
  };
  onControlMessage(IPC_CHANNELS.acceptConsent, () => listening.accept());
  onControlMessage(IPC_CHANNELS.declineConsent, () => listening.decline());
  onControlMessage(IPC_CHANNELS.simulateSneeze, registerSneeze);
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
      panel.send(IPC_CHANNELS.sneezeScore, report.score);
      listening.onScore(report.score);
    }
  });

  const trayActions: Readonly<Record<TrayAction, () => void>> = {
    "open-panel": () => panel.show(),
    quit: () => app.quit(),
    "test-alert": () => alerts.showTest(counter.todayCount()),
    "toggle-listening": () => listening.toggle(),
  };
  const trayIcon = createTrayIcon({
    iconPath: path.join(DIST_DIR, "icons", "tray.ico"),
    model: () => buildTrayModel(listening.state, counter.todayCount()),
    onAction: (action) => trayActions[action](),
  });
  tray = trayIcon;
  setInterval(() => trayIcon.refresh(), TRAY_REFRESH_MS);
  app.on("will-quit", () => trayIcon.destroy());

  listening.start();
  trayIcon.refresh();
  // Only ask for attention when there is a question to answer.
  if (listening.state === "needs-consent") {
    panel.show();
  }
}

// A second launch only brings up the panel of the instance already running.
if (app.requestSingleInstanceLock()) {
  app.on("second-instance", () => showPanel());
  app
    .whenReady()
    .then(start)
    .catch((error: unknown) => {
      console.error("Patinho Atchim failed to start", error);
      app.exit(1);
    });
} else {
  app.quit();
}
