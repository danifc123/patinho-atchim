import { describe, expect, it } from "vitest";
import {
  ALERT_TIMINGS_MS,
  HIDDEN_ALERT,
  advanceAlert,
  nextAlertDeadline,
  triggerAlert,
  type AlertContent,
  type AlertState,
} from "../../src/domain/alert-lifecycle";

const firstSneeze: AlertContent = { sneezeNumber: 1, phrase: "Frase 1" };
const secondSneeze: AlertContent = { sneezeNumber: 2, phrase: "Frase 2" };

const triggeredAtZero = (): AlertState => triggerAlert(HIDDEN_ALERT, firstSneeze, 0);

describe("sneeze-alert / Animação e duração", () => {
  it("usa os tempos aprovados: entrada 400 ms, parado 5 s, saída 400 ms", () => {
    expect(ALERT_TIMINGS_MS).toEqual({ entering: 400, holding: 5_000, leaving: 400 });
  });

  it("um disparo com o alerta oculto começa a entrada com o conteúdo do espirro", () => {
    const state = triggeredAtZero();

    expect(state).toEqual({ phase: "entering", content: firstSneeze, phaseStartedAt: 0 });
  });

  it("ao fim da entrada (400 ms) o alerta fica parado", () => {
    const state = advanceAlert(triggeredAtZero(), 400);

    expect(state).toMatchObject({ phase: "holding", phaseStartedAt: 400 });
  });

  it("Alerta ainda visível antes do fim: aos 5,3 s continua parado", () => {
    const state = advanceAlert(triggeredAtZero(), 5_300);

    expect(state.phase).toBe("holding");
  });

  it("depois de 5 s parado (5,4 s do disparo) começa a saída", () => {
    const state = advanceAlert(triggeredAtZero(), 5_400);

    expect(state).toMatchObject({ phase: "leaving", phaseStartedAt: 5_400 });
  });

  it("Alerta some sozinho: aos 5,8 s do disparo está oculto", () => {
    const state = advanceAlert(triggeredAtZero(), 5_800);

    expect(state).toEqual(HIDDEN_ALERT);
  });

  it("avançar com o alerta oculto não muda nada", () => {
    expect(advanceAlert(HIDDEN_ALERT, 99_999)).toEqual(HIDDEN_ALERT);
  });
});

describe("sneeze-alert / Novo alerta durante um alerta visível", () => {
  it("Segundo disparo com alerta parado: troca o conteúdo e reinicia os 5 s sem repetir a entrada", () => {
    const holdingForTwoSeconds = advanceAlert(triggeredAtZero(), 2_400);

    const state = triggerAlert(holdingForTwoSeconds, secondSneeze, 2_400);

    expect(state).toEqual({ phase: "holding", content: secondSneeze, phaseStartedAt: 2_400 });
    expect(advanceAlert(state, 7_399).phase).toBe("holding");
    expect(advanceAlert(state, 7_400).phase).toBe("leaving");
  });

  it("segundo disparo durante a entrada: troca o conteúdo e a entrada continua de onde estava", () => {
    const entering = triggeredAtZero();

    const state = triggerAlert(entering, secondSneeze, 200);

    expect(state).toEqual({ phase: "entering", content: secondSneeze, phaseStartedAt: 0 });
  });

  it("Segundo disparo durante a saída: o alerta volta a entrar com o novo conteúdo", () => {
    const leaving = advanceAlert(triggeredAtZero(), 5_500);

    const state = triggerAlert(leaving, secondSneeze, 5_500);

    expect(state).toEqual({ phase: "entering", content: secondSneeze, phaseStartedAt: 5_500 });
    expect(advanceAlert(state, 5_900).phase).toBe("holding");
  });
});

describe("sneeze-alert / próximo prazo do timer", () => {
  it("informa quando a fase atual termina", () => {
    expect(nextAlertDeadline(triggeredAtZero())).toBe(400);
    expect(nextAlertDeadline(advanceAlert(triggeredAtZero(), 400))).toBe(5_400);
    expect(nextAlertDeadline(advanceAlert(triggeredAtZero(), 5_400))).toBe(5_800);
  });

  it("alerta oculto não tem prazo", () => {
    expect(nextAlertDeadline(HIDDEN_ALERT)).toBeNull();
  });
});
