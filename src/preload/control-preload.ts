import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS, type ControlPageApi } from "../shared/ipc";

// Exposes only the two triggers; no payload is sent, so the page cannot choose the sneeze number.
const api: ControlPageApi = {
  simulateSneeze: () => ipcRenderer.send(IPC_CHANNELS.simulateSneeze),
  triggerTestAlert: () => ipcRenderer.send(IPC_CHANNELS.testAlert),
};

contextBridge.exposeInMainWorld("patinhoControl", api);
