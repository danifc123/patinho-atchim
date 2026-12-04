import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS, type AlertPageApi, type AlertView } from "../shared/ipc";

// Exposes only "receive the alert view"; the IPC event object never reaches the page.
const api: AlertPageApi = {
  onView: (callback) => {
    ipcRenderer.on(IPC_CHANNELS.alertView, (_event, view: AlertView) => callback(view));
  },
};

contextBridge.exposeInMainWorld("patinhoAlert", api);
