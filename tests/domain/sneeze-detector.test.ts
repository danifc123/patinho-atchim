import { describe, expect, it } from "vitest";
import { SneezeDetector } from "../../src/domain/sneeze-detector";

const detector = (): SneezeDetector => new SneezeDetector({ threshold: 0.3, cooldownMs: 2_000 });

describe("SneezeDetector", () => {
  it("deveria detectar quando a pontuação atinge o limiar", () => {
    expect(detector().accept(0.3, 0)).toBe(true);
  });

  it("deveria ignorar quando a pontuação fica abaixo do limiar", () => {
    expect(detector().accept(0.29, 0)).toBe(false);
  });

  it("deveria contar uma vez só quando o mesmo espirro aparece em duas janelas seguidas", () => {
    const subject = detector();

    const results = [subject.accept(0.8, 1_000), subject.accept(0.9, 1_500)];

    expect(results).toEqual([true, false]);
  });

  it("deveria contar os dois quando os espirros têm 3 s de intervalo", () => {
    const subject = detector();

    const results = [subject.accept(0.8, 1_000), subject.accept(0.8, 4_000)];

    expect(results).toEqual([true, true]);
  });

  it("deveria medir o intervalo a partir da última contagem, sem que pontuações ignoradas o prorroguem", () => {
    const subject = detector();
    subject.accept(0.8, 0);
    subject.accept(0.8, 1_500);

    expect(subject.accept(0.8, 2_000)).toBe(true);
  });
});
