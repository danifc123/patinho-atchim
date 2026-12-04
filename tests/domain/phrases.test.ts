import { describe, expect, it } from "vitest";
import {
  MAX_PHRASE_LENGTH,
  PHRASE_BANDS,
  findBand,
  pickPhrase,
  type PhraseBand,
  type RandomSource,
} from "../../src/domain/phrases";

const firstOption: RandomSource = () => 0;
const lastOption: RandomSource = () => 0.999_999;

const bandPhrases = (sneezeNumber: number): readonly string[] => findBand(sneezeNumber).phrases;

describe("alert-phrases / Faixas de contagem", () => {
  it("Número no início de uma faixa: o espirro nº 4 usa a faixa 4 a 6", () => {
    const phrase = pickPhrase(4, null, firstOption);

    expect(bandPhrases(5)).toContain(phrase);
    expect(findBand(4)).toMatchObject({ min: 4, max: 6 });
  });

  it("Número no fim de uma faixa: o espirro nº 9 usa a faixa 7 a 9", () => {
    expect(findBand(9)).toMatchObject({ min: 7, max: 9 });
  });

  it("Número acima da maior faixa: o espirro nº 250 usa a faixa 10 ou mais", () => {
    const phrase = pickPhrase(250, null, lastOption);

    expect(findBand(250)).toMatchObject({ min: 10, max: null });
    expect(bandPhrases(10)).toContain(phrase);
  });

  it("as faixas cobrem todos os inteiros a partir de 1, sem sobreposição nem lacuna", () => {
    const limits = PHRASE_BANDS.map((band) => [band.min, band.max]);

    expect(limits).toEqual([
      [1, 1],
      [2, 3],
      [4, 6],
      [7, 9],
      [10, null],
    ]);
  });

  it.each([0, -3, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "Número inválido: %s é rejeitado com erro que mostra o valor recebido e o esperado",
    (invalidNumber) => {
      expect(() => pickPhrase(invalidNumber, null, firstOption)).toThrow(
        `sneezeNumber must be an integer >= 1, received ${String(invalidNumber)}`,
      );
    },
  );
});

describe("alert-phrases / Texto das frases", () => {
  it("Frases da faixa 1", () => {
    expect(bandPhrases(1)).toEqual([
      "Saúde! O patinho já abriu o guarda-chuva.",
      "Primeiro do dia! Aquecendo os motores.",
      "Atchim registrado com sucesso. Saúde!",
    ]);
  });

  it("Frases da faixa 2 a 3", () => {
    expect(bandPhrases(2)).toEqual([
      "De novo?! O patinho tá anotando tudo.",
      "Saúde em dobro pra você!",
      "Isso foi um espirro ou um trovão?",
    ]);
  });

  it("Frases da faixa 4 a 6", () => {
    expect(bandPhrases(4)).toEqual([
      "Alguém abre a janela... ou fecha!",
      "O patinho já pediu reforço de lencinho.",
      "A rinite está ganhando de lavada.",
    ]);
  });

  it("Frases da faixa 7 a 9", () => {
    expect(bandPhrases(7)).toEqual([
      "Tá batendo o recorde do mês, hein?",
      "O guarda-chuva do patinho não aguenta mais.",
      "Alerta amarelo de espirros na região!",
    ]);
  });

  it("Frases da faixa 10 ou mais", () => {
    expect(bandPhrases(10)).toEqual([
      "Nível lendário de atchim desbloqueado!",
      "O patinho declarou estado de calamidade.",
      "Já pensou em patrocínio de lencinho?",
    ]);
  });

  it("Limite de caracteres: nenhuma frase passa de 60 caracteres", () => {
    const tooLong = PHRASE_BANDS.flatMap((band) => band.phrases).filter(
      (phrase) => phrase.length > MAX_PHRASE_LENGTH,
    );

    expect(MAX_PHRASE_LENGTH).toBe(60);
    expect(tooLong).toEqual([]);
  });
});

describe("alert-phrases / Escolha aleatória sem repetição imediata", () => {
  it("usa o valor aleatório para escolher dentro da faixa", () => {
    expect(pickPhrase(1, null, firstOption)).toBe("Saúde! O patinho já abriu o guarda-chuva.");
    expect(pickPhrase(1, null, lastOption)).toBe("Atchim registrado com sucesso. Saúde!");
  });

  it("Sem repetição seguida: a frase anterior não é escolhida de novo", () => {
    const previous = "Saúde! O patinho já abriu o guarda-chuva.";

    const phrase = pickPhrase(1, previous, firstOption);

    expect(phrase).not.toBe(previous);
    expect(bandPhrases(1)).toContain(phrase);
  });

  it("frase anterior de outra faixa não restringe a escolha", () => {
    const previousFromBandOne = "Saúde! O patinho já abriu o guarda-chuva.";

    expect(pickPhrase(2, previousFromBandOne, firstOption)).toBe("De novo?! O patinho tá anotando tudo.");
  });

  it("Faixa com uma frase só: a mesma frase é repetida", () => {
    const singlePhraseBands: readonly PhraseBand[] = [{ min: 1, max: null, phrases: ["Única frase."] }];

    const first = pickPhrase(1, null, firstOption, singlePhraseBands);
    const second = pickPhrase(2, first, firstOption, singlePhraseBands);

    expect(first).toBe("Única frase.");
    expect(second).toBe("Única frase.");
  });

  it("rejeita gerador aleatório fora do intervalo [0, 1)", () => {
    expect(() => pickPhrase(1, null, () => 1)).toThrow("random must return a number in [0, 1), received 1");
  });
});
