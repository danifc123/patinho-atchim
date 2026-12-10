import type { DailyCount } from "../../domain/daily-count";
import { readJsonFile, writeJsonFile } from "./json-file";

export interface DailyCountRepository {
  load(): DailyCount | null;
  save(record: DailyCount): void;
}

/** JSON file repository. A missing, unreadable or malformed file loads as null. */
export function createDailyCountRepository(filePath: string): DailyCountRepository {
  return {
    load() {
      const parsed = readJsonFile(filePath);
      return isDailyCount(parsed) ? { day: parsed.day, count: parsed.count } : null;
    },
    save: (record) => writeJsonFile(filePath, record),
  };
}

function isDailyCount(value: unknown): value is DailyCount {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const { day, count } = value as Record<string, unknown>;
  return typeof day === "string" && typeof count === "number" && Number.isInteger(count) && count >= 0;
}
