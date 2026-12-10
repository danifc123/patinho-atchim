import { readJsonFile, writeJsonFile } from "./json-file";

export type ConsentChoice = "accepted" | "declined";

export interface ConsentRepository {
  load(): ConsentChoice | null;
  save(choice: ConsentChoice): void;
}

/** Microphone consent. Anything but a well-formed file loads as null, never as consent. */
export function createConsentRepository(filePath: string): ConsentRepository {
  return {
    load() {
      const parsed = readJsonFile(filePath) as { choice?: unknown } | null;
      const choice = parsed?.choice;
      return choice === "accepted" || choice === "declined" ? choice : null;
    },
    save: (choice) => writeJsonFile(filePath, { choice }),
  };
}
