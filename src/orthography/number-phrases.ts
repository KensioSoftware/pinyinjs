/**
 * Fractions, decimals and the words a number counts.
 *
 * GB/T 16159-2012 6.1.5.1 writes 二分之一 `èr fēn zhī yī`, 五又四分之三 `wǔ
 * yòu sì fēn zhī sān` and 三点一四一六 `sān diǎn yī sì yī liù`: every part of
 * a fraction is a word, and the digits after 点 are read out one by one.
 */
import type { DecodedWord } from "../decode/word.js";
import {
  decimalParts,
  fractionParts,
  PHRASE_CHARACTERS,
} from "../numerals/fraction-parts.js";
import { toCharacters } from "../script/characters.js";
import { rewritten } from "./number-rewrite.js";
import type { GroupingRule } from "./rule.js";

/**
 * How many words from a position are written only in the characters of a
 * fraction or a decimal, each read one syllable to the character.
 */
function phraseLengthAt(words: readonly DecodedWord[], from: number): number {
  let at = from;
  while (at < words.length) {
    const word = words[at];
    const characters = toCharacters(word?.text ?? "");
    if (
      word === undefined ||
      word.reading.length !== characters.length ||
      !characters.every((character) => PHRASE_CHARACTERS.has(character))
    ) {
      break;
    }
    at += 1;
  }
  return at - from;
}

/**
 * 二分之一 is `èr fēn zhī yī` and 三点一四 `sān diǎn yī sì`.
 *
 * Runs after {@link import("./number-grouping.js").NUMBER_WORDS} and writes
 * the whole phrase again from its characters, so nothing that rule did to the
 * digits after a point is kept.
 */
export const FRACTIONS_AND_DECIMALS: GroupingRule = {
  name: "fractions-and-decimals",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    let at = 0;
    while (at < words.length) {
      const length = phraseLengthAt(words, at);
      const covered = words.slice(at, at + length);
      const characters = covered.flatMap((word) => toCharacters(word.text));
      const parts =
        length === 0
          ? undefined
          : (fractionParts(characters) ?? decimalParts(characters));
      if (parts === undefined) {
        const word = words[at];
        /* c8 ignore next 3 -- at is inside words */
        if (word !== undefined) {
          grouped.push(word);
        }
        at += 1;
        continue;
      }
      grouped.push(...rewritten(covered, parts));
      at += length;
    }
    return grouped;
  },
};
