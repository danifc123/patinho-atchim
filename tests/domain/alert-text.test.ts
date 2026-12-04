import { describe, expect, it } from "vitest";
import { ALERT_TITLE, formatSneezeLine } from "../../src/domain/alert-text";

describe("sneeze-alert / Conteúdo do alerta", () => {
  it('Número do espirro no texto: o 3º espirro mostra "ATCHIM!" e "Espirro nº 3 de hoje"', () => {
    expect(ALERT_TITLE).toBe("ATCHIM!");
    expect(formatSneezeLine(3)).toBe("Espirro nº 3 de hoje");
  });

  it("números de vários dígitos aparecem sem separador de milhar", () => {
    expect(formatSneezeLine(1234)).toBe("Espirro nº 1234 de hoje");
  });

  it("rejeita número que não é inteiro maior ou igual a 1", () => {
    expect(() => formatSneezeLine(0)).toThrow("sneezeNumber must be an integer >= 1, received 0");
  });
});
