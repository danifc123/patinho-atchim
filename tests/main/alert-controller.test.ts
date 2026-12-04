import { beforeEach, describe, expect, it } from "vitest";
import { AlertController, type TimerScheduler } from "../../src/main/alert-controller";
import type { AlertView } from "../../src/shared/ipc";

/** Manual clock + timer queue: time only moves when the test calls `advanceBy`. */
class FakeScheduler implements TimerScheduler {
  private currentTime = 0;
  private nextId = 1;
  private readonly timers = new Map<number, { dueAt: number; callback: () => void }>();

  now = (): number => this.currentTime;

  schedule = (callback: () => void, delayMs: number): number => {
    const id = this.nextId++;
    this.timers.set(id, { dueAt: this.currentTime + delayMs, callback });
    return id;
  };

  cancel = (handle: number): void => {
    this.timers.delete(handle);
  };

  get pendingTimers(): number {
    return this.timers.size;
  }

  advanceBy(ms: number): void {
    const target = this.currentTime + ms;
    for (let due = this.earliestDue(); due !== null && due <= target; due = this.earliestDue()) {
      const [id, timer] = [...this.timers].find(([, entry]) => entry.dueAt === due)!;
      this.timers.delete(id);
      this.currentTime = due;
      timer.callback();
    }
    this.currentTime = target;
  }

  private earliestDue(): number | null {
    const dues = [...this.timers.values()].map((timer) => timer.dueAt);
    return dues.length === 0 ? null : Math.min(...dues);
  }
}

describe("AlertController", () => {
  let scheduler: FakeScheduler;
  let views: AlertView[];
  let controller: AlertController;

  const lastView = (): AlertView | undefined => views.at(-1);

  beforeEach(() => {
    scheduler = new FakeScheduler();
    views = [];
    controller = new AlertController({ scheduler, random: () => 0, render: (view) => views.push(view) });
  });

  it("Número do espirro no texto: mostra o número e uma frase da faixa dele", () => {
    controller.showSneeze(3);

    expect(lastView()).toEqual({
      phase: "entering",
      content: { sneezeNumber: 3, phrase: "De novo?! O patinho tá anotando tudo." },
    });
  });

  it("Alerta some sozinho: passa por parado e saída e termina oculto aos 5,8 s", () => {
    controller.showSneeze(1);

    scheduler.advanceBy(5_800);

    expect(views.map((view) => view.phase)).toEqual(["entering", "holding", "leaving", "hidden"]);
    expect(scheduler.pendingTimers).toBe(0);
  });

  it("Alerta ainda visível antes do fim: aos 5,3 s está parado", () => {
    controller.showSneeze(1);

    scheduler.advanceBy(5_300);

    expect(lastView()?.phase).toBe("holding");
  });

  it("Segundo disparo com alerta parado: um único alerta, com o nº 2, parado por 5 s a partir do disparo", () => {
    controller.showSneeze(1);
    scheduler.advanceBy(2_400);

    controller.showSneeze(2);
    scheduler.advanceBy(4_999);

    expect(lastView()).toMatchObject({ phase: "holding", content: { sneezeNumber: 2 } });
    expect(scheduler.pendingTimers).toBe(1);
    scheduler.advanceBy(1);
    expect(lastView()?.phase).toBe("leaving");
  });

  it("Sem repetição seguida: dois alertas na mesma faixa não repetem a frase", () => {
    controller.showSneeze(4);
    const firstPhrase = lastView()?.content?.phrase;

    controller.showSneeze(5);

    expect(lastView()?.content?.phrase).not.toBe(firstPhrase);
  });

  it("Botão de teste mostra o alerta: com 0 espirros no dia, o teste mostra o nº 1", () => {
    controller.showTest(0);

    expect(lastView()).toMatchObject({ phase: "entering", content: { sneezeNumber: 1 } });
  });

  it("Teste não conta espirro: com 2 espirros, três testes seguidos mostram sempre o nº 3", () => {
    const todayCount = 2;

    controller.showTest(todayCount);
    controller.showTest(todayCount);
    controller.showTest(todayCount);

    expect(views.map((view) => view.content?.sneezeNumber)).toEqual([3, 3, 3]);
  });
});
