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
import {
  countedParts,
  isRoughPair,
  type NumberPart,
} from "../numerals/number-parts.js";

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
const DIGITS = new Set([...toCharacters(DIGIT_CHARACTERS), "〇"]);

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
 * Where a number's characters divide into words.
 *
 * A number with a place in it is cut by {@link countedParts}. A number with no
 * place in it is a string of digits when it is a year (二零二六年) or holds a
 * zero, and each digit is then a word of its own. Two neighbouring digits are
 * a rough number and take a hyphen (三四 `sān-sì`). Anything else with no
 * place is left as the decode had it. A lone character is one word either
 * way.
 */
function numberCut(
  numerals: readonly string[],
  unit: string | undefined,
): readonly NumberPart[] | undefined {
  if (numerals.length === 1) {
    return [WHOLE];
  }
  if (numerals.some((character) => PLACE_CHARACTERS.has(character))) {
    return countedParts(numerals);
  }
  const [first = "", second = "", ...rest] = numerals;
  if (rest.length === 0 && isRoughPair(first, second)) {
    return [WHOLE, { length: 1, isHyphenated: true }];
  }
  if (!numerals.every((character) => DIGITS.has(character))) {
    return undefined;
  }
  if (unit === "年" || numerals.some((character) => ZEROS.has(character))) {
    return numerals.map(() => WHOLE);
  }
  return undefined;
}

/**
 * A one-character word with no hyphen before it.
 */
const WHOLE: NumberPart = { length: 1, isHyphenated: false };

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
  | { readonly parts: readonly NumberPart[]; readonly unitAt: number }
  | undefined {
  const numerals = unit === undefined ? characters : characters.slice(0, -1);
  const cut = numberCut(numerals, unit);
  if (cut === undefined) {
    return undefined;
  }
  const last = cut.at(-1);
  if (
    unit === MONTH &&
    last !== undefined &&
    cut.length === 1 &&
    !numerals.some((character) => ASKING.has(character))
  ) {
    return { parts: [{ ...last, length: last.length + 1 }], unitAt: -1 };
  }
  return unit === undefined
    ? { parts: cut, unitAt: -1 }
    : { parts: [...cut, WHOLE], unitAt: cut.length };
}
