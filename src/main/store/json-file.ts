import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

/** Returns the parsed content, or null when the file is missing, unreadable or not JSON. */
export function readJsonFile(filePath: string): unknown {
  try {
    return JSON.parse(readFileSync(filePath, "utf8")) as unknown;
  } catch {
    return null;
  }
}

/** Write then rename: a crash mid-write never leaves a half-written file behind. */
export function writeJsonFile(filePath: string, value: unknown): void {
  const temporaryPath = `${filePath}.tmp`;
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(temporaryPath, JSON.stringify(value), "utf8");
  renameSync(temporaryPath, filePath);
}
