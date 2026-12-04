import { assertValidSneezeNumber } from "./sneeze-number";

/** A range of daily sneeze numbers and the phrases shown for it. `max: null` means "and above". */
export interface PhraseBand {
  readonly min: number;
  readonly max: number | null;
  readonly phrases: readonly string[];
}

/** Returns a number in [0, 1), like Math.random. Injected so tests are deterministic. */
export type RandomSource = () => number;

export const MAX_PHRASE_LENGTH = 60;

/** Approved catalog (spec alert-phrases). Bands cover every integer >= 1 without gaps or overlap. */
export const PHRASE_BANDS: readonly PhraseBand[] = [
  {
    min: 1,
    max: 1,
    phrases: [
      "Saúde! O patinho já abriu o guarda-chuva.",
      "Primeiro do dia! Aquecendo os motores.",
      "Atchim registrado com sucesso. Saúde!",
    ],
  },
  {
    min: 2,
    max: 3,
    phrases: ["De novo?! O patinho tá anotando tudo.", "Saúde em dobro pra você!", "Isso foi um espirro ou um trovão?"],
  },
  {
    min: 4,
    max: 6,
    phrases: [
      "Alguém abre a janela... ou fecha!",
      "O patinho já pediu reforço de lencinho.",
      "A rinite está ganhando de lavada.",
    ],
  },
  {
    min: 7,
    max: 9,
    phrases: [
      "Tá batendo o recorde do mês, hein?",
      "O guarda-chuva do patinho não aguenta mais.",
      "Alerta amarelo de espirros na região!",
    ],
  },
  {
    min: 10,
    max: null,
    phrases: [
      "Nível lendário de atchim desbloqueado!",
      "O patinho declarou estado de calamidade.",
      "Já pensou em patrocínio de lencinho?",
    ],
  },
];

/** Returns the band that contains `sneezeNumber`. Throws if the number is not an integer >= 1 or no band matches. */
export function findBand(sneezeNumber: number, bands: readonly PhraseBand[] = PHRASE_BANDS): PhraseBand {
  assertValidSneezeNumber(sneezeNumber);
  const band = bands.find((candidate) => sneezeNumber >= candidate.min && (candidate.max === null || sneezeNumber <= candidate.max));
  if (band === undefined) {
    throw new Error(`no phrase band covers sneeze number ${sneezeNumber}`);
  }
  return band;
}

/**
 * Picks a random phrase from the band of `sneezeNumber`.
 * When the band has 2+ phrases, never returns `previousPhrase` (no immediate repetition).
 */
export function pickPhrase(
  sneezeNumber: number,
  previousPhrase: string | null,
  random: RandomSource,
  bands: readonly PhraseBand[] = PHRASE_BANDS,
): string {
  const { phrases } = findBand(sneezeNumber, bands);
  const candidates = phrases.length > 1 ? phrases.filter((phrase) => phrase !== previousPhrase) : phrases;
  const phrase = candidates[Math.floor(readRandom(random) * candidates.length)];
  if (phrase === undefined) {
    throw new Error(`phrase band starting at ${findBand(sneezeNumber, bands).min} has no phrases`);
  }
  return phrase;
}

function readRandom(random: RandomSource): number {
  const value = random();
  if (!(value >= 0 && value < 1)) {
    throw new Error(`random must return a number in [0, 1), received ${String(value)}`);
  }
  return value;
}
