/**
 * Counts the two-character test of {@link
 * import("./measure-words.js").COUNTED_MEASURES} misses: a number of two
 * characters or more with its measure word, and a measure word behind the
 * last digit of a number.
 */
import type { DecodedWord } from "../decode/word.js";
import { UNIT_VALUES } from "../numerals/characters.js";
import { isNumber } from "../numerals/fraction-parts.js";
import { toCharacters } from "../script/characters.js";
import { MEASURE_WORDS } from "./measure-list.js";

/**
 * The places of a number, in both scripts. A number that holds one is a
 * count. A number without one may be a date or a string of digits.
 */
const PLACES = new Set([...UNIT_VALUES.keys(), "萬", "億"]);

/**
 * Words that end in a measure word after a number and are kept whole. 十万位
 * is the hundred-thousands place and 九千岁 a title.
 */
const LEXICAL_NUMBERS = new Set([
  "十万位",
  "十萬位",
  "百万位",
  "百萬位",
  "九千岁",
  "九千歲",
]);

/**
 * Whether a word is a number of two characters or more and a measure word.
 *
 * The dictionary holds 十二个 and 十二层 as words. The number has to hold a
 * place. 三八节 and 五一节 are dates and keep their words, and a proper noun
 * such as 二十一条 keeps its word too.
 */
export function isLongCount(word: DecodedWord): boolean {
  const characters = toCharacters(word.text);
  const numerals = characters.slice(0, -1);
  return (
    numerals.length > 1 &&
    !word.isProperNoun &&
    MEASURE_WORDS.has(characters.at(-1) ?? "") &&
    isNumber(numerals) &&
    numerals.some((character) => PLACES.has(character)) &&
    !LEXICAL_NUMBERS.has(word.text)
  );
}

/**
 * The digits that carry a number on after a place, as the 二 of 十二 does.
 */
const DIGITS = new Set(toCharacters("一二三四五六七八九"));

/**
 * What a number counts besides the listed measure words, where the number
 * ends in a place.
 *
 * 级 is added, and so are the measure words {@link MEASURE_WORDS} leaves out
 * for the words they make with a digit. 二级 is *second-class* and 一口
 * *flatly*. After 十 each is a digit and a measure word.
 */
const MEASURES_AFTER_PLACE: ReadonlySet<string> = new Set([
  ...MEASURE_WORDS,
  ...toCharacters("级級口道行面分手方"),
]);

/**
 * Whether a word is the last digit of the number in front and a measure word.
 *
 * 十二级台风 decodes as 十, 二级 and 台风, and 十三级 as 十 and 三级. A number
 * that ends in a place reads on into the digit after it. The digit belongs to
 * the number and the measure word stands apart (`shí'èr jí táifēng`).
 */
export function isCountTail(
  word: DecodedWord,
  previous: DecodedWord | undefined,
): boolean {
  const [digit, measure, ...rest] = toCharacters(word.text);
  return (
    rest.length === 0 &&
    DIGITS.has(digit ?? "") &&
    MEASURES_AFTER_PLACE.has(measure ?? "") &&
    word.separator === undefined &&
    previous !== undefined &&
    isNumber(toCharacters(previous.text)) &&
    PLACES.has(toCharacters(previous.text).at(-1) ?? "")
  );
}
