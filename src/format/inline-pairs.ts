/**
 * Taking the quote marks and brackets that have lost their partner out of a
 * reading.
 */
import { toCharacters } from "../script/characters.js";
import { CLOSERS, PAIRS } from "./inline-marks.js";

const OPENER_OF = new Map(
  [...PAIRS].map(([opener, closer]) => [closer, opener]),
);

const WORD = /[\p{L}\p{N}]/u;

/**
 * The reading without the marks whose partner is not in it.
 *
 * A quotation of two sentences gets a reading after each, so the opening quote
 * falls in the first reading and the closing quote in the second. Neither is
 * worth keeping alone: `“我去。你呢？”` reads `Wǒ qù.` and `Nǐ ne?`. A pair
 * that is whole inside one reading stays.
 *
 * The reading is taken with the marks in it and they are cut out afterwards,
 * so `他说：“我去。` keeps the capital the quote gave it. A mark between two
 * words leaves a space.
 */
export function withoutLoneMarks(reading: string): string {
  const characters = toCharacters(reading);
  const lone = loneMarks(characters);
  if (lone.size === 0) {
    return reading;
  }
  const kept = characters.map((character, at) => {
    if (!lone.has(at)) {
      return character;
    }
    const isBetweenWords =
      WORD.test(characters[at - 1] ?? "") &&
      WORD.test(characters[at + 1] ?? "");
    return isBetweenWords ? " " : "";
  });
  return kept.join("").replaceAll(/ {2,}/gu, " ").trim();
}

/**
 * The positions of the marks with no partner, matching each closing mark to the
 * nearest opening mark of its kind still open.
 */
function loneMarks(characters: readonly string[]): ReadonlySet<number> {
  const open = new Map<string, number[]>();
  const lone = new Set<number>();
  characters.forEach((character, at) => {
    if (PAIRS.has(character)) {
      open.set(character, [...(open.get(character) ?? []), at]);
    } else if (CLOSERS.has(character)) {
      const openers = open.get(OPENER_OF.get(character) ?? "") ?? [];
      if (openers.pop() === undefined) {
        lone.add(at);
      }
    }
  });
  for (const at of [...open.values()].flat()) {
    lone.add(at);
  }
  return lone;
}
