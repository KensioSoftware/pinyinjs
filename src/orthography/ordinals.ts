/**
 * The 第 of an ordinal.
 *
 * GB/T 16159 6.1.5.3 joins 第 to the numeral after it with a hyphen, 第一天
 * `dì-yī tiān`. The decode reads many of these as dictionary words, 第一 among
 * them.
 */
import type { DecodedWord } from "../decode/word.js";
import { toCharacters } from "../script/characters.js";
import {
  countedOrdinalAt,
  isOrdinalNumber,
  ORDINAL,
  ORDINAL_NUMBERS,
} from "./counted-ordinal.js";
import { MEASURE_WORDS } from "./measure-words.js";
import type { GroupingRule } from "./rule.js";
import { splitAt } from "./rule.js";

/**
 * Write a 第 word as 第, its number with a hyphen, and a measure word after.
 *
 * 第一 becomes 第 and -一, and 第一次 becomes 第, -一 and 次. A word with
 * anything else after the number is left whole: 第三方 is *a third party* and
 * 第一线 *the front line*. So is one the decode cut through the middle of its
 * number: 第一百五十六 comes as 第一 and 百五十六, and the 一 of 第一 was read
 * as an ordinal's `yī`, which a hyphen would turn into the `yì` of 一百.
 */
function ordinalParts(
  word: DecodedWord,
  next: DecodedWord | undefined,
): readonly DecodedWord[] {
  const characters = toCharacters(word.text);
  const following = toCharacters(next?.text ?? "")[0] ?? "";
  const last = characters.at(-1) ?? "";
  const hasMeasure = characters.length > 2 && MEASURE_WORDS.has(last);
  // A measure word closes the number, so a number after it is another one.
  if (
    characters[0] !== ORDINAL ||
    (!hasMeasure && ORDINAL_NUMBERS.has(following))
  ) {
    return [word];
  }
  const number = characters.slice(1, hasMeasure ? -1 : undefined);
  const split = isOrdinalNumber(number) ? splitAt(word, 1) : undefined;
  if (split === undefined) {
    return [word];
  }
  const [prefix, rest] = split;
  const counted = hasMeasure ? splitAt(rest, number.length) : [rest];
  /* c8 ignore next 3 -- splitAt only refuses a word the first split took */
  if (counted === undefined) {
    return [word];
  }
  const [hyphenated, ...after] = counted;
  return [prefix, { ...hyphenated, separator: "-" }, ...after];
}

/**
 * 第一 is `dì-yī`: 第 takes a hyphen before the number it orders.
 *
 * GB/T 16159 6.1.3. The number may come as part of the 第 word (第一, 第一次)
 * or as a word of its own after a bare 第 (第 二十三), and either way is joined
 * to it with the hyphen.
 */
export const ORDINAL_HYPHEN: GroupingRule = {
  name: "ordinal-hyphen",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    let at = 0;
    while (at < words.length) {
      const word = words[at];
      /* c8 ignore next 3 -- at is inside words */
      if (word === undefined) {
        break;
      }
      const counted = countedOrdinalAt(words, at);
      if (counted !== undefined) {
        grouped.push(...counted.words);
        at += counted.consumed;
        continue;
      }
      const before = words[at - 1];
      const isAfterOrdinal =
        before?.text === ORDINAL &&
        word.separator === undefined &&
        isOrdinalNumber(toCharacters(word.text));
      grouped.push(
        ...(isAfterOrdinal
          ? [{ ...word, separator: "-" as const }]
          : ordinalParts(word, words[at + 1])),
      );
      at += 1;
    }
    return grouped;
  },
};
