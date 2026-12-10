import { beforeEach, describe, expect, it, vi } from "vitest";
import { SneezeDetector } from "../../src/domain/sneeze-detector";
import { ListeningController } from "../../src/main/listening-controller";
import type { ConsentChoice, ConsentRepository } from "../../src/main/store/consent-repository";

describe("ListeningController", () => {
  let stored: ConsentChoice | null;
  let now: number;
  const host = { start: vi.fn(), stop: vi.fn() };
  const onSneeze = vi.fn();
  const onChange = vi.fn();
  const onSaveError = vi.fn();
  const repository: ConsentRepository = {
    load: () => stored,
    save: (choice) => {
      stored = choice;
    },
  };

  const create = (consent: ConsentRepository = repository): ListeningController =>
    new ListeningController({
      consent,
      detector: new SneezeDetector({ threshold: 0.3, cooldownMs: 2_000 }),
      host,
      now: () => now,
      onSneeze,
      onChange,
      onSaveError,
    });

  const listening = (): ListeningController => {
    stored = "accepted";
    const controller = create();
    controller.start();
    controller.onDetectorReady();
    return controller;
  };

  beforeEach(() => {
    stored = null;
    now = 0;
    vi.clearAllMocks();
  });

  it("deveria pedir consentimento e não abrir o microfone no primeiro uso", () => {
    const controller = create();

    controller.start();

    expect(controller.state).toBe("needs-consent");
    expect(controller.consented).toBe(false);
    expect(host.start).not.toHaveBeenCalled();
  });

  it("deveria abrir o microfone e lembrar a escolha quando a usuária aceita", () => {
    const controller = create();
    controller.start();

    controller.accept();

    expect(stored).toBe("accepted");
    expect(controller.state).toBe("starting");
    expect(host.start).toHaveBeenCalledOnce();
  });

  it("deveria não abrir o microfone quando a usuária recusa, e permitir aceitar depois", () => {
    const controller = create();
    controller.start();

    controller.decline();

    expect(controller.state).toBe("declined");
    expect(host.start).not.toHaveBeenCalled();
    controller.accept();
    expect(controller.state).toBe("starting");
  });

  it("deveria escutar sem perguntar de novo quando já há consentimento", () => {
    const controller = listening();

    expect(controller.state).toBe("listening");
    expect(onChange).toHaveBeenLastCalledWith("listening");
  });

  it("deveria registrar um espirro quando a pontuação atinge o limiar", () => {
    const controller = listening();

    controller.onScore(0.9);
    controller.onScore(0.9);

    expect(onSneeze).toHaveBeenCalledOnce();
  });

  it("deveria liberar o microfone e não contar quando pausado", () => {
    const controller = listening();

    controller.toggle();
    controller.onScore(0.9);

    expect(controller.state).toBe("paused");
    expect(host.stop).toHaveBeenCalledOnce();
    expect(onSneeze).not.toHaveBeenCalled();
  });

  it("deveria voltar a escutar quando retomado", () => {
    const controller = listening();
    controller.toggle();

    controller.toggle();

    expect(controller.state).toBe("starting");
    expect(host.start).toHaveBeenCalledTimes(2);
  });

  it("deveria mostrar sem microfone e permitir tentar de novo quando o detector falha", () => {
    const controller = listening();

    controller.onDetectorFailed();

    expect(controller.state).toBe("unavailable");
    expect(host.stop).toHaveBeenCalledOnce();
    controller.toggle();
    expect(controller.state).toBe("starting");
  });

  it("deveria ignorar pausar e retomar quando não há consentimento", () => {
    const controller = create();
    controller.start();

    controller.toggle();

    expect(controller.state).toBe("needs-consent");
    expect(host.start).not.toHaveBeenCalled();
  });

  it("deveria escutar nesta sessão e avisar quando não consegue salvar o consentimento", () => {
    const failure = new Error("disco cheio");
    const controller = create({
      load: () => null,
      save: () => {
        throw failure;
      },
    });
    controller.start();

    controller.accept();

    expect(controller.consented).toBe(true);
    expect(host.start).toHaveBeenCalledOnce();
    expect(onSaveError).toHaveBeenCalledWith(failure);
  });
});
