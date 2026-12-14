import type { DecodedWord } from "../decode/word.js";
import type { NumberPart } from "../numerals/number-parts.js";
import { toCharacters } from "../script/characters.js";

/**
 * Write words again as the parts of a number, a fraction or a decimal.
 *
 * The first part keeps the separator of the first word.
 */
export function rewritten(
  covered: readonly DecodedWord[],
  parts: readonly NumberPart[],
): readonly DecodedWord[] {
  const characters = covered.flatMap((word) => toCharacters(word.text));
  const reading = covered.flatMap((word) => [...word.reading]);
  const separator = covered[0]?.separator;
  let at = 0;
  return parts.map((part, index) => {
    const from = at;
    at += part.length;
    const word: DecodedWord = {
      text: characters.slice(from, at).join(""),
      reading: reading.slice(from, at),
      isProperNoun: false,
      partOfSpeech: "m",
      isKnown: covered.every((one) => one.isKnown),
    };
    if (part.isHyphenated) {
      return { ...word, separator: "-" as const };
    }
    return index === 0 && separator !== undefined
      ? { ...word, separator }
      : word;
  });
}
