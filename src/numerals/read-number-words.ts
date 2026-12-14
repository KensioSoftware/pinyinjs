import { toCharacters } from "../script/characters.js";
import { countedParts, type NumberPart } from "./number-parts.js";

/**
 * The lengths of the words a read number is written in, or undefined where
 * it is written as one word.
 *
 * For the numerals module, which reads 356 as 三百五十六 and 12.5% as
 * 百分之十二点五 and has no decode to cut them. A percentage is 百, 分 and 之
 * and then its number, and a decimal is its whole number, 点 and one word a
 * digit.
 */
export function readNumberWords(hanzi: string): readonly number[] | undefined {
  const lengths: number[] = [];
  let rest = toCharacters(hanzi);
  if (rest[0] === "负" || rest[0] === "負") {
    lengths.push(1);
    rest = rest.slice(1);
  }
  if (rest.slice(0, 3).join("") === "百分之") {
    lengths.push(1, 1, 1);
    rest = rest.slice(3);
  }
  const point = rest.indexOf("点");
  const whole = point === -1 ? rest : rest.slice(0, point);
  const counted = whole.length === 1 ? [SINGLE] : countedParts(whole);
  if (counted === undefined || counted.some((part) => part.isHyphenated)) {
    return undefined;
  }
  lengths.push(...counted.map((part) => part.length));
  if (point !== -1) {
    lengths.push(...rest.slice(point).map(() => 1));
  }
  return lengths.length > 1 ? lengths : undefined;
}

const SINGLE: NumberPart = { length: 1, isHyphenated: false };
