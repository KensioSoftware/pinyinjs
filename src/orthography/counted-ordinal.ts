import type { DecodedWord } from "../decode/word.js";
import { countedParts } from "../numerals/number-parts.js";
import { toCharacters } from "../script/characters.js";
import { rewritten } from "./number-rewrite.js";

/**
 * The prefix of an ordinal, in both scripts.
 */
export const ORDINAL = "第";

/**
 * The characters the number after 第 is written with.
 */
export const ORDINAL_NUMBERS = new Set(
  toCharacters("零〇一二三四五六七八九十百千万萬亿億两兩"),
);

/**
 * Whether characters are all number characters.
 */
export function isOrdinalNumber(characters: readonly string[]): boolean {
  return (
    characters.length > 0 &&
    characters.every((character) => ORDINAL_NUMBERS.has(character))
  );
}

/**
 * An ordinal the decode cut through its number, written again.
 *
 * 第三百五十六 decodes as 第三, 百五 and 十六. The words from the 第 word to
 * the end of the number are cut again by the number's places: `dì-sānbǎi
 * wǔshíliù`. Undefined where the 第 word is not followed by more of its
 * number, which {@link ordinalParts} handles.
 */
export function countedOrdinalAt(
  words: readonly DecodedWord[],
  at: number,
):
  | { readonly words: readonly DecodedWord[]; readonly consumed: number }
  | undefined {
  const first = words[at];
  const [prefix, ...opening] = toCharacters(first?.text ?? "");
  if (first === undefined || prefix !== ORDINAL) {
    return undefined;
  }
  let end = at + 1;
  while (end < words.length) {
    const next = words[end];
    if (
      next === undefined ||
      next.separator !== undefined ||
      !isOrdinalNumber(toCharacters(next.text))
    ) {
      break;
    }
    end += 1;
  }
  const covered = words.slice(at, end);
  const characters = covered.flatMap((word) => toCharacters(word.text));
  const reading = covered.flatMap((word) => [...word.reading]);
  const numerals = characters.slice(1);
  const parts =
    covered.length > 1 &&
    (opening.length === 0 || isOrdinalNumber(opening)) &&
    reading.length === characters.length
      ? countedParts(numerals)
      : undefined;
  if (parts === undefined) {
    return undefined;
  }
  const [opener, ...rest] = parts;
  /* c8 ignore next 3 -- a counted number has at least one part */
  if (opener === undefined) {
    return undefined;
  }
  return {
    words: rewritten(covered, [
      { length: 1, isHyphenated: false },
      { ...opener, isHyphenated: true },
      ...rest,
    ]),
    consumed: covered.length,
  };
}
