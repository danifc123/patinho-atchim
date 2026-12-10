import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DailyCount } from "../../domain/daily-count";

export interface DailyCountRepository {
  load(): DailyCount | null;
  save(record: DailyCount): void;
}

/** JSON file repository. A missing, unreadable or malformed file loads as null. */
export function createDailyCountRepository(filePath: string): DailyCountRepository {
  return {
    load() {
      try {
        const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
        return isDailyCount(parsed) ? { day: parsed.day, count: parsed.count } : null;
      } catch {
        return null;
      }
    },

    // Write then rename: a crash mid-write never leaves a half-written file behind.
    save(record) {
      const temporaryPath = `${filePath}.tmp`;
      mkdirSync(path.dirname(filePath), { recursive: true });
      writeFileSync(temporaryPath, JSON.stringify(record), "utf8");
      renameSync(temporaryPath, filePath);
    },
  };
}

function isDailyCount(value: unknown): value is DailyCount {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const { day, count } = value as Record<string, unknown>;
  return typeof day === "string" && typeof count === "number" && Number.isInteger(count) && count >= 0;
}
