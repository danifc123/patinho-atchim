/** Sneezes counted on one local day (`day` as "YYYY-MM-DD"). */
export interface DailyCount {
  readonly day: string;
  readonly count: number;
}

/** Returns the "YYYY-MM-DD" key of `date` in local time, so the day turns at the user's midnight. */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Returns how many sneezes `record` holds for `today`; a record from another day counts as zero. */
export function countOn(record: DailyCount | null, today: string): number {
  return record?.day === today ? record.count : 0;
}

/** Returns the record after one more sneeze on `today`. */
export function addSneeze(record: DailyCount | null, today: string): DailyCount {
  return { day: today, count: countOn(record, today) + 1 };
}
