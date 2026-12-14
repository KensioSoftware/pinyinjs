/**
 * Words made of a measure word or a rough count and the word after it, which
 * the decode prefers to the number in front.
 *
 * 十几个人 decodes as 十几 and 个人, *individual*, and 一百多个 as 一百 and
 * 多个. After a number each is two words (6.1.5.6): `shíjǐ gè rén`, `yībǎi duō
 * gè`.
 */
import type { DecodedWord } from "../decode/word.js";
import { isNumber } from "../numerals/fraction-parts.js";
import { toCharacters } from "../script/characters.js";
import { type GroupingRule, splitAt } from "./rule.js";

const COUNTED_PAIRS: ReadonlySet<string> = new Set([
  "个人",
  "個人",
  "家人",
  "多个",
  "多個",
  "来个",
  "來個",
]);

/**
 * Whether a word is a number, written only in numerals.
 */
function isNumberWord(word: DecodedWord | undefined): boolean {
  return word !== undefined && isNumber(toCharacters(word.text));
}

/**
 * 十几个人 is `shíjǐ gè rén`: a measure word after a number is a word of its
 * own.
 */
export const COUNTED_NOUNS: GroupingRule = {
  name: "counted-nouns",
  apply: (words) =>
    words.flatMap((word, at) =>
      COUNTED_PAIRS.has(word.text) && isNumberWord(words[at - 1])
        ? (splitAt(word, 1) ?? [word])
        : [word],
    ),
};
