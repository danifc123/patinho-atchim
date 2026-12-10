import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS, type DetectorPageApi } from "../shared/ipc";

const api: DetectorPageApi = {
  report: (report) => ipcRenderer.send(IPC_CHANNELS.detectorReport, report),
};

contextBridge.exposeInMainWorld("patinhoDetector", api);
