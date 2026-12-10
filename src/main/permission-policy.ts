export interface MicrophoneRequest {
  readonly permission: string;
  readonly mediaTypes: readonly string[];
  readonly requesterId: number | null;
  readonly detectorId: number | null;
  readonly consented: boolean;
}

/** The only permission ever granted: audio, to the detector window, after consent. */
export function isMicrophoneAllowed(request: MicrophoneRequest): boolean {
  return (
    request.consented &&
    request.permission === "media" &&
    request.detectorId !== null &&
    request.requesterId === request.detectorId &&
    request.mediaTypes.length > 0 &&
    request.mediaTypes.every((type) => type === "audio")
  );
}
