/**
 * What a number written in 汉字 is made of, for {@link
 * import("./number-grouping.js").NUMBER_WORDS} to recut.
 */
import type { DecodedWord } from "../decode/word.js";
import {
  DIGIT_CHARACTERS,
  QUANTITY_CHARACTERS,
  UNIT_VALUES,
} from "../numerals/characters.js";
import { toCharacters } from "../script/characters.js";

/**
 * The 汉字 a number is written with here: the quantities, and 几 asking for one.
 */
const NUMBER_CHARACTERS = new Set([...QUANTITY_CHARACTERS, "几", "幾"]);

/**
 * The places, whose presence makes a number counted rather than read out.
 */
const PLACE_CHARACTERS = new Set([...UNIT_VALUES.keys(), "萬", "億"]);

/**
 * The words a number is written apart from: 三号, 二十五日, 三周, 一千年.
 */
const APART_UNITS = new Set(["号", "號", "日", "周", "週", "年"]);

/**
 * The units that stay apart even when the decode wrote them into a single
 * word with their number. 千年 on its own is a millennium and keeps its word.
 */
export const ALWAYS_APART = new Set(["号", "號", "日", "周", "週"]);

/**
 * Words ending in a unit that mean something else. 四周 is all around, as in
 * 看了看四周, far more often than it is four weeks.
 */
export const KEPT_WHOLE = new Set(["四周", "四週"]);

/**
 * Words written in number characters that are not numbers. 万一 is "in case",
 * so 万一三月下雨 keeps 万一 apart from the month.
 */
const LEXICAL_WORDS = new Set(["万一", "萬一"]);

/**
 * The word a month is: 十二月 is `shí'èryuè`.
 */
export const MONTH = "月";

/**
 * The characters a year read digit by digit holds where it has no 年 after it.
 */
const ZEROS = new Set(["零", "〇"]);

/**
 * The digits in order of value, with 〇 written for zero as well as 零. 两 is
 * absent, since 一两年 and 两三年 are rough counts rather than years.
 */
const DIGITS = [...toCharacters(DIGIT_CHARACTERS), "〇"];

/**
 * The 汉字 a number's 几 is written with, which never names a month: 几月 asks
 * which month, and is written `jǐ yuè`.
 */
const ASKING = new Set(["几", "幾"]);

/**
 * A word made of number characters, with at most one unit after them.
 */
export interface NumberWord {
  readonly word: DecodedWord;
  readonly characters: readonly string[];
  readonly unit: string | undefined;
}

/**
 * Read a word as a number and its unit, where it is one.
 *
 * Only a word with one syllable per character can be recut, so 儿化 is left
 * alone.
 */
export function asNumber(word: DecodedWord): NumberWord | undefined {
  const characters = toCharacters(word.text);
  if (
    word.reading.length !== characters.length ||
    LEXICAL_WORDS.has(word.text)
  ) {
    return undefined;
  }
  const last = characters.at(-1) ?? "";
  const unit = last === MONTH || APART_UNITS.has(last) ? last : undefined;
  const numerals = unit === undefined ? characters : characters.slice(0, -1);
  if (
    numerals.length === 0 ||
    !numerals.every((character) => NUMBER_CHARACTERS.has(character))
  ) {
    return undefined;
  }
  return { word, characters, unit };
}

/**
 * Whether a word is a unit standing on its own, as 年 does after 一九八六.
 */
export function isUnitWord(word: DecodedWord): boolean {
  return (
    word.separator === undefined &&
    word.reading.length === 1 &&
    (word.text === MONTH || APART_UNITS.has(word.text))
  );
}

/**
 * Where a number's characters divide into words, as the length of each.
 *
 * A counted number is one word. A number with no place in it is a string of
 * digits when it is a year (二零二六年) or holds a zero, and each digit is then
 * a word of its own. Anything else with no place is left as the decode had it,
 * since 三四 and 一两 are approximations rather than digits. A lone character
 * is one word either way.
 */
function numberCut(
  numerals: readonly string[],
  unit: string | undefined,
): readonly number[] | undefined {
  if (
    numerals.length === 1 ||
    numerals.some((character) => PLACE_CHARACTERS.has(character))
  ) {
    return [numerals.length];
  }
  if (!numerals.every((character) => DIGITS.includes(character))) {
    return undefined;
  }
  const isYear = unit === "年" && !isApproximate(numerals);
  if (isYear || numerals.some((character) => ZEROS.has(character))) {
    return numerals.map(() => 1);
  }
  return undefined;
}

/**
 * Whether two digits give a rough number rather than spell one out.
 *
 * 三四年 is three or four years and 七八年 seven or eight, each a pair of
 * neighbours. 九八年 is the year 98.
 */
function isApproximate(numerals: readonly string[]): boolean {
  const [first = "", second = "", ...rest] = numerals;
  return (
    rest.length === 0 && DIGITS.indexOf(second) === DIGITS.indexOf(first) + 1
  );
}

/**
 * The words a number and its unit are written as, by length, and which of them
 * is the unit. Undefined where the number is left as the decode cut it.
 *
 * 月 joins a counted number to make a month. 几月 asks which month and stays
 * two words, and so does a month after a string of digits.
 */
export function wordLengths(
  characters: readonly string[],
  unit: string | undefined,
):
  | { readonly lengths: readonly number[]; readonly unitAt: number }
  | undefined {
  const numerals = unit === undefined ? characters : characters.slice(0, -1);
  const cut = numberCut(numerals, unit);
  if (cut === undefined) {
    return undefined;
  }
  if (
    unit === MONTH &&
    cut.length === 1 &&
    !numerals.some((character) => ASKING.has(character))
  ) {
    return { lengths: [characters.length], unitAt: -1 };
  }
  return unit === undefined
    ? { lengths: cut, unitAt: -1 }
    : { lengths: [...cut, 1], unitAt: cut.length };
}
