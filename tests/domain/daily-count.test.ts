import { describe, expect, it } from "vitest";
import { addSneeze, countOn, dayKey } from "../../src/domain/daily-count";

describe("daily-count", () => {
  it("deveria montar a chave do dia com a data local, com zeros à esquerda", () => {
    const justBeforeMidnight = new Date(2026, 0, 5, 23, 59);

    const key = dayKey(justBeforeMidnight);

    expect(key).toBe("2026-01-05");
  });

  it("deveria contar 0 quando não há registro", () => {
    expect(countOn(null, "2026-12-09")).toBe(0);
  });

  it("deveria contar 0 quando o registro é de outro dia", () => {
    expect(countOn({ day: "2026-12-08", count: 7 }, "2026-12-09")).toBe(0);
  });

  it("deveria começar em 1 quando é o primeiro espirro", () => {
    expect(addSneeze(null, "2026-12-09")).toEqual({ day: "2026-12-09", count: 1 });
  });

  it("deveria somar 1 quando o registro é do mesmo dia", () => {
    expect(addSneeze({ day: "2026-12-09", count: 2 }, "2026-12-09")).toEqual({ day: "2026-12-09", count: 3 });
  });

  it("deveria recomeçar em 1 quando o dia virou", () => {
    expect(addSneeze({ day: "2026-12-08", count: 7 }, "2026-12-09")).toEqual({ day: "2026-12-09", count: 1 });
  });
});
