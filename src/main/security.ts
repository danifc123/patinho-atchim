import { app, session } from "electron";

/** Remote URL patterns cancelled for every request: the app works fully offline and sends nothing out. */
const REMOTE_URL_PATTERNS = ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*", "ftp://*/*"];

/**
 * App-wide hardening (Electron security checklist): no navigation, no new windows,
 * no permissions (microphone is granted explicitly in stage b), no network requests.
 */
export function applySecurityPolicies(): void {
  app.on("web-contents-created", (_event, contents) => {
    contents.on("will-navigate", (navigationEvent) => navigationEvent.preventDefault());
    contents.setWindowOpenHandler(() => ({ action: "deny" }));
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.webRequest.onBeforeRequest({ urls: REMOTE_URL_PATTERNS }, (_details, callback) =>
    callback({ cancel: true }),
  );
}
