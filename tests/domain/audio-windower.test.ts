import { describe, expect, it } from "vitest";
import { AudioWindower } from "../../src/domain/audio-windower";

const samples = (...values: number[]): Float32Array => Float32Array.from(values);
const asArrays = (windows: Float32Array[]): number[][] => windows.map((window) => Array.from(window));

describe("AudioWindower", () => {
  it("deveria não devolver janela enquanto não há amostras suficientes", () => {
    expect(new AudioWindower(4, 2).push(samples(1, 2, 3))).toEqual([]);
  });

  it("deveria devolver janelas sobrepostas, avançando o salto, juntando pedaços de entrada", () => {
    const windower = new AudioWindower(4, 2);
    windower.push(samples(1, 2, 3));

    const windows = windower.push(samples(4, 5, 6));

    expect(asArrays(windows)).toEqual([
      [1, 2, 3, 4],
      [3, 4, 5, 6],
    ]);
  });

  it("deveria devolver cópias que não mudam quando chegam novas amostras", () => {
    const windower = new AudioWindower(2, 2);
    const [first] = windower.push(samples(1, 2));

    windower.push(samples(3, 4));

    expect(Array.from(first!)).toEqual([1, 2]);
  });
});
