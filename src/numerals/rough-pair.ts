import { toCharacters } from "../script/characters.js";
import { DIGIT_CHARACTERS } from "./characters.js";

/**
 * The digits from one to nine in order, which is what makes two of them
 * neighbours.
 */
export const ORDERED_DIGITS = toCharacters(DIGIT_CHARACTERS).slice(1);

/**
 * Whether two digits give a rough number: 三四, 七八, 两三, and 三五.
 *
 * 一两 is left out. It is also a 两 of silver or of tea.
 */
export function isRoughPair(first: string, second: string): boolean {
  if (first === "三" && second === "五") {
    return true;
  }
  if ((first === "两" || first === "兩") && second === "三") {
    return true;
  }
  const at = ORDERED_DIGITS.indexOf(first);
  return at !== -1 && ORDERED_DIGITS.indexOf(second) === at + 1;
}
