import { describe, expect, it, vi } from "vitest";
import type { DailyCount } from "../../src/domain/daily-count";
import { SneezeCounter } from "../../src/main/sneeze-counter";
import type { DailyCountRepository } from "../../src/main/store/daily-count-repository";

function memoryRepository(initial: DailyCount | null = null): DailyCountRepository {
  let stored = initial;
  return {
    load: () => stored,
    save: (record) => {
      stored = record;
    },
  };
}

const today = (): Date => new Date(2026, 11, 9, 10, 0);

describe("SneezeCounter", () => {
  it("deveria devolver 1, 2 e 3 quando três espirros são registrados", () => {
    const counter = new SneezeCounter({ repository: memoryRepository(), now: today, onSaveError: vi.fn() });

    const numbers = [counter.register(), counter.register(), counter.register()];

    expect(numbers).toEqual([1, 2, 3]);
    expect(counter.todayCount()).toBe(3);
  });

  it("deveria continuar a contagem quando o app é reaberto no mesmo dia", () => {
    const repository = memoryRepository({ day: "2026-12-09", count: 4 });
    const counter = new SneezeCounter({ repository, now: today, onSaveError: vi.fn() });

    expect(counter.register()).toBe(5);
  });

  it("deveria zerar quando o dia vira com o app aberto", () => {
    let current = new Date(2026, 11, 9, 23, 59);
    const counter = new SneezeCounter({ repository: memoryRepository(), now: () => current, onSaveError: vi.fn() });
    counter.register();

    current = new Date(2026, 11, 10, 0, 1);

    expect(counter.todayCount()).toBe(0);
    expect(counter.register()).toBe(1);
  });

  it("deveria manter a contagem em memória e avisar quando a gravação falha", () => {
    const failure = new Error("disco cheio");
    const onSaveError = vi.fn();
    const repository: DailyCountRepository = {
      load: () => null,
      save: () => {
        throw failure;
      },
    };
    const counter = new SneezeCounter({ repository, now: today, onSaveError });

    const numbers = [counter.register(), counter.register()];

    expect(numbers).toEqual([1, 2]);
    expect(onSaveError).toHaveBeenCalledWith(failure);
  });
});
