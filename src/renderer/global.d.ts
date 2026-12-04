import type { AlertPageApi, ControlPageApi } from "../shared/ipc";

// APIs exposed by the preloads through contextBridge. Each page only has its own one at runtime.
declare global {
  interface Window {
    readonly patinhoAlert: AlertPageApi;
    readonly patinhoControl: ControlPageApi;
  }
}

export {};
