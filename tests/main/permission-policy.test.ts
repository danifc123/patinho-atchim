import { describe, expect, it } from "vitest";
import { isMicrophoneAllowed, type MicrophoneRequest } from "../../src/main/permission-policy";

const allowed: MicrophoneRequest = {
  permission: "media",
  mediaTypes: ["audio"],
  requesterId: 7,
  detectorId: 7,
  consented: true,
};

describe("isMicrophoneAllowed", () => {
  it("deveria liberar só áudio para a janela do detector com consentimento", () => {
    expect(isMicrophoneAllowed(allowed)).toBe(true);
  });

  it.each<[string, Partial<MicrophoneRequest>]>([
    ["não há consentimento", { consented: false }],
    ["quem pede é outra janela", { requesterId: 3 }],
    ["quem pede é desconhecido", { requesterId: null }],
    ["não existe janela do detector", { detectorId: null, requesterId: null }],
    ["o pedido inclui câmera", { mediaTypes: ["audio", "video"] }],
    ["o pedido não diz o tipo de mídia", { mediaTypes: [] }],
    ["a permissão é outra", { permission: "geolocation" }],
  ])("deveria negar quando %s", (_case, override) => {
    expect(isMicrophoneAllowed({ ...allowed, ...override })).toBe(false);
  });
});
