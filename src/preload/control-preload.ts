import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS, type ControlPageApi, type ListeningState } from "../shared/ipc";

// Triggers carry no payload, so the page cannot choose the sneeze number.
const api: ControlPageApi = {
  acceptConsent: () => ipcRenderer.send(IPC_CHANNELS.acceptConsent),
  declineConsent: () => ipcRenderer.send(IPC_CHANNELS.declineConsent),
  onListeningState: (callback) => {
    ipcRenderer.on(IPC_CHANNELS.listeningState, (_event, state: ListeningState) => callback(state));
  },
  onSneezeScore: (callback) => {
    ipcRenderer.on(IPC_CHANNELS.sneezeScore, (_event, score: number) => callback(score));
  },
  simulateSneeze: () => ipcRenderer.send(IPC_CHANNELS.simulateSneeze),
  toggleListening: () => ipcRenderer.send(IPC_CHANNELS.toggleListening),
  triggerTestAlert: () => ipcRenderer.send(IPC_CHANNELS.testAlert),
};

contextBridge.exposeInMainWorld("patinhoControl", api);
