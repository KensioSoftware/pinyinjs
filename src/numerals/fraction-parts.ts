/**
 * The words a fraction or a decimal written in 汉字 divides into.
 *
 * GB/T 16159-2012 6.1.5 writes 二分之一 as `èr fēn zhī yī` and 三点一四 as
 * `sān diǎn yī sì`.
 */
import { toCharacters } from "../script/characters.js";
import { DIGIT_CHARACTERS, QUANTITY_CHARACTERS } from "./characters.js";
import { countedParts, type NumberPart } from "./number-parts.js";

/**
 * The characters a number is written with, 几 included.
 */
const NUMERALS: ReadonlySet<string> = new Set([
  ...QUANTITY_CHARACTERS,
  "几",
  "幾",
]);

/**
 * The digits read out after 点.
 */
const DIGITS: ReadonlySet<string> = new Set([
  ...toCharacters(DIGIT_CHARACTERS),
  "〇",
]);

const POINTS: ReadonlySet<string> = new Set(["点", "點"]);
const FRACTION = ["分", "之"];
const WHOLE_AND = "又";

/**
 * The characters a fraction or a decimal is written with.
 */
export const PHRASE_CHARACTERS: ReadonlySet<string> = new Set([
  ...NUMERALS,
  ...POINTS,
  ...FRACTION,
  WHOLE_AND,
]);

/**
 * Whether characters are all numerals, and at least one.
 */
export function isNumber(characters: readonly string[]): boolean {
  return (
    characters.length > 0 &&
    characters.every((character) => NUMERALS.has(character))
  );
}

/**
 * The words of a number: a counted number cut by its places, anything else
 * left as one word.
 */
function numberParts(numerals: readonly string[]): readonly NumberPart[] {
  return (
    countedParts(numerals) ?? [{ length: numerals.length, isHyphenated: false }]
  );
}

const SINGLE: NumberPart = { length: 1, isHyphenated: false };

/**
 * The words of a fraction, or undefined where the characters are not one.
 *
 * 四分之三 is four words, and 五又四分之三 has the whole number and 又 in
 * front.
 */
export function fractionParts(
  characters: readonly string[],
): readonly NumberPart[] | undefined {
  const andAt = characters.indexOf(WHOLE_AND);
  const whole = andAt === -1 ? [] : characters.slice(0, andAt);
  const fraction = characters.slice(andAt + 1);
  const at = fraction.findIndex(
    (character, index) =>
      character === FRACTION[0] && fraction[index + 1] === FRACTION[1],
  );
  const denominator = fraction.slice(0, Math.max(at, 0));
  const numerator = fraction.slice(at + 2);
  if (
    at === -1 ||
    !isNumber(denominator) ||
    !isNumber(numerator) ||
    (andAt !== -1 && !isNumber(whole))
  ) {
    return undefined;
  }
  return [
    ...(andAt === -1 ? [] : [...numberParts(whole), SINGLE]),
    ...numberParts(denominator),
    SINGLE,
    SINGLE,
    ...numberParts(numerator),
  ];
}

/**
 * The words of a decimal, or undefined where the characters are not one.
 *
 * Only digits follow the point, so 三点十分 and 两点半 are times and are left
 * alone.
 */
export function decimalParts(
  characters: readonly string[],
): readonly NumberPart[] | undefined {
  const at = characters.findIndex((character) => POINTS.has(character));
  const whole = characters.slice(0, Math.max(at, 0));
  const digits = characters.slice(at + 1);
  if (
    at === -1 ||
    !isNumber(whole) ||
    digits.length === 0 ||
    !digits.every((character) => DIGITS.has(character))
  ) {
    return undefined;
  }
  return [...numberParts(whole), SINGLE, ...digits.map(() => SINGLE)];
}
