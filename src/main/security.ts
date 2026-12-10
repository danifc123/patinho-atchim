import { app, session } from "electron";
import { isMicrophoneAllowed } from "./permission-policy";

/** Remote URL patterns cancelled for every request: the app works fully offline and sends nothing out. */
const REMOTE_URL_PATTERNS = ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*", "ftp://*/*"];

export interface MicrophoneGate {
  detectorId(): number | null;
  consented(): boolean;
}

/**
 * App-wide hardening (Electron security checklist): no navigation, no new windows,
 * no permission but the detector's microphone, no network requests.
 */
export function applySecurityPolicies(microphone: MicrophoneGate): void {
  app.on("web-contents-created", (_event, contents) => {
    contents.on("will-navigate", (navigationEvent) => navigationEvent.preventDefault());
    contents.setWindowOpenHandler(() => ({ action: "deny" }));
  });

  const allows = (permission: string, mediaTypes: readonly string[], requesterId: number | null): boolean =>
    isMicrophoneAllowed({
      permission,
      mediaTypes,
      requesterId,
      detectorId: microphone.detectorId(),
      consented: microphone.consented(),
    });

  session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    const mediaTypes = "mediaTypes" in details ? (details.mediaTypes ?? []) : [];
    callback(allows(permission, mediaTypes, contents.id));
  });
  session.defaultSession.setPermissionCheckHandler((contents, permission, _origin, details) =>
    allows(permission, details.mediaType ? [details.mediaType] : [], contents?.id ?? null),
  );
  session.defaultSession.webRequest.onBeforeRequest({ urls: REMOTE_URL_PATTERNS }, (_details, callback) =>
    callback({ cancel: true }),
  );
}
