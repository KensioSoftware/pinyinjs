/**
 * Abbreviated place names side by side before a route or a region.
 *
 * GB/T 16159-2012 5.6 writes 沪宁杭地区 `Hù-Níng-Háng Dìqū`, 浙赣线 `Zhè-Gàn
 * Xiàn` and 京藏高速公路 `Jīng-Zàng Gāosù Gōnglù`. The dictionary holds the
 * commonest of these whole (京广铁路, 青藏高原), and {@link
 * import("./word-grouping.js").NAME_PARTS} writes those. The rest decode a
 * character or two at a time with no capital, and 藏 as `cáng`, to hide.
 */
import type { DecodedWord } from "../decode/word.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import { characterCount, toCharacters } from "../script/characters.js";
import { readSyllable, type Syllable } from "../syllable/syllable.js";
import {
  NAME_READINGS,
  PLACE_ABBREVIATIONS,
  ROUTE_GENERICS,
} from "./abbreviation-table.js";
import type { GroupingRule } from "./rule.js";

/**
 * The longest chain, in characters: 陕甘宁, and 京津冀鲁 for good measure.
 */
const LONGEST_CHAIN = 4;

/**
 * How many words from a position make a chain of abbreviated names before a
 * route generic, or 0.
 */
function chainLengthAt(words: readonly DecodedWord[], from: number): number {
  let characters = 0;
  let at = from;
  while (at < words.length) {
    const word = words[at];
    const added = toCharacters(word?.text ?? "");
    if (
      word === undefined ||
      word.reading.length !== added.length ||
      (at > from && word.separator !== undefined) ||
      !added.every((character) => PLACE_ABBREVIATIONS.has(character))
    ) {
      break;
    }
    characters += added.length;
    at += 1;
  }
  const isChain =
    characters >= 2 &&
    characters <= LONGEST_CHAIN &&
    ROUTE_GENERICS.has(words[at]?.text ?? "");
  return isChain ? at - from : 0;
}

/**
 * The syllable an abbreviated name is read with. A reading the caller
 * asserted is kept.
 */
function nameReading(
  character: string,
  decoded: Syllable | undefined,
  isHinted: boolean,
): readonly Syllable[] {
  const listed = isHinted ? undefined : NAME_READINGS.get(character);
  const syllable = listed === undefined ? decoded : readSyllable(listed);
  return syllable === undefined ? [] : [syllable];
}

/**
 * The names of a chain, one word each with a hyphen between them.
 */
function chainOf(
  covered: readonly DecodedWord[],
  isHinted: (position: number) => boolean,
): readonly DecodedWord[] {
  const characters = covered.flatMap((word) => toCharacters(word.text));
  const reading = covered.flatMap((word) => [...word.reading]);
  const separator = covered[0]?.separator;
  return characters.map((character, at) => {
    const name: DecodedWord = {
      text: character,
      reading: nameReading(character, reading[at], isHinted(at)),
      isProperNoun: true,
      partOfSpeech: "ns",
      isKnown: true,
    };
    if (at > 0) {
      return { ...name, separator: "-" as const };
    }
    return separator === undefined ? name : { ...name, separator };
  });
}

/**
 * 京藏高速公路 is `Jīng-Zàng Gāosù Gōnglù`.
 *
 * Two to four abbreviated names in a row, then a route or a region. Each name
 * takes a capital and a hyphen, and so does each word of the generic: it is
 * part of the name of the road.
 *
 * A name whose reading the caller asserted keeps that reading and still takes
 * its capital and hyphen, as a hinted word of
 * {@link import("./listed-names.js").LISTED_NAME} does.
 */
export const ABBREVIATION_CHAINS: GroupingRule = {
  name: "abbreviation-chains",
  apply: (words, _dictionary: Dictionary, context) => {
    const hinted = context?.hinted ?? new Set<number>();
    const grouped: DecodedWord[] = [];
    let at = 0;
    let offset = 0;
    while (at < words.length) {
      const length = chainLengthAt(words, at);
      if (length === 0) {
        const word = words[at];
        /* c8 ignore next 3 -- at is inside words */
        if (word !== undefined) {
          grouped.push(word);
          offset += characterCount(word.text);
        }
        at += 1;
        continue;
      }
      const start = offset;
      const chain = chainOf(words.slice(at, at + length), (position) =>
        hinted.has(start + position),
      );
      grouped.push(...chain);
      offset += chain.length;
      at += length;
      while (ROUTE_GENERICS.has(words[at]?.text ?? "")) {
        const generic = words[at];
        /* c8 ignore next 3 -- the loop condition found the word */
        if (generic === undefined) {
          break;
        }
        grouped.push({ ...generic, isProperNoun: true });
        offset += characterCount(generic.text);
        at += 1;
      }
    }
    return grouped;
  },
};
