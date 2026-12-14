/**
 * The words a counted number is written in.
 *
 * GB/T 16159-2012 6.1.5.2 and 6.1.5.3 write the whole numbers from 十一 to
 * 九十九 as one word, and 百, 千, 万 and 亿 joined to a single digit before
 * them. 万 and 亿 after a larger number are words of their own, and so is 零:
 *
 * - 三百五十六 is `sānbǎi wǔshíliù`
 * - 六十三亿七千二百六十八万四千零九十五 is `liùshísān yì qīqiān èrbǎi
 *   liùshíbā wàn sìqiān líng jiǔshíwǔ`
 *
 * 6.1.5.6 joins two neighbouring digits that give a rough number with a
 * hyphen, as in 七八个 `qī-bā gè` and 十七八岁 `shíqī-bā suì`, and the same
 * for two places side by side (亿万 `yì-wàn`, 千百 `qiān-bǎi`).
 */
import { NumberCutter } from "./number-cutter.js";

export { isRoughPair } from "./rough-pair.js";

/**
 * One written word of a number: how many characters, and whether it follows
 * the word before it with a hyphen.
 */
export interface NumberPart {
  readonly length: number;
  readonly isHyphenated: boolean;
}

/**
 * The pairs of places that give a rough number.
 */
const ROUGH_PLACES: ReadonlySet<string> = new Set(["亿万", "億萬", "千百"]);

/**
 * The words a counted number is written in, or undefined where the characters
 * are not one.
 */
export function countedParts(
  numerals: readonly string[],
): readonly NumberPart[] | undefined {
  if (ROUGH_PLACES.has(numerals.join(""))) {
    return [
      { length: 1, isHyphenated: false },
      { length: 1, isHyphenated: true },
    ];
  }
  const cutter = new NumberCutter();
  for (const character of numerals) {
    if (!cutter.take(character)) {
      return undefined;
    }
  }
  return cutter.finish();
}
