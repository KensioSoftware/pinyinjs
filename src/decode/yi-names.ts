/**
 * The 一 that names a date, a floor, a year or a class, and so keeps its tone.
 *
 * Kept apart from {@link import("./sandhi-tones.js").isCounting} because these
 * rules read the 汉字 alone and have no spelling fallback.
 */
import { NUMERAL_CHARACTERS, YI_CHARACTER } from "./sandhi-tones.js";

/**
 * The places, which make the 一 before them a count: 一零一百 counts its
 * hundred and 一千零一亿 its hundred million. A zero beside a 一 is another
 * digit, so 二零一零年 names every digit it reads.
 */
const PLACE_CHARACTERS = new Set([...NUMERAL_CHARACTERS, "亿", "億"]);

/**
 * The digits a 一 can stand beside when a number is read digit by digit.
 *
 * 二零零一年 and 一九八六年 read every digit in its citation tone, so a 一 with
 * one of these on either side is a digit being named rather than a quantity.
 * 一 itself is absent from the side before: the second 一 of 唯一一个 counts the
 * 个, and the first is a word end that keeps its tone anyway.
 */
export const DIGIT_CHARACTERS = new Set([
  "〇",
  "零",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
]);

/**
 * The 汉字 a 一 names a position with rather than counts: 一月 is January, 一号
 * is the first of the month or number one, and 一楼 is the ground floor.
 *
 * Each of these takes a measure word when it is counted — 一个月, 一个号码,
 * 一栋楼 — which is what lets a bare 一 in front of one be read as a name.
 */
export const NAMED_BY_ONE = new Set(["月", "号", "號", "楼", "樓"]);

/**
 * Whether a 一 names a date, a floor, a year or a class rather than counting.
 *
 * Read from the characters alone, since the spellings cannot carry it: `yuè`
 * is 越 and 乐 as often as it is 月.
 *
 * - **A month, a day, a number or a floor**: 一月, 一号, 一号线, 一楼. 大一号 and
 *   小一号 are a size larger or smaller, and count.
 * - **A day of the month after 月**: 十月一日. 一日 on its own counts far more
 *   often than it dates — 一日三餐, 有朝一日, 一日千里 — so it needs the 月.
 * - **A digit in a number read digit by digit**: 二零零一年, 一九八六年, 九一八.
 *   一二百 is still a count, because a place word follows the digit after it.
 * - **A grade or a class**: 一年级, and 三年级一班 where the 级 says the 班 is a
 *   class. 下一班车 counts.
 */
export function isNamingNumber(
  characters: readonly (string | undefined)[],
  at: number,
): boolean {
  const before = characters[at - 1];
  const after = characters[at + 1];
  if (after === undefined) {
    return false;
  }
  // 之一 is *one of*, and the 一 of 三分之一 a numerator. Neither counts what
  // follows. The 一 of 百分之一百 opens the number 一百 and counts its 百.
  if (before === "之") {
    return !(characters[at - 2] === "分" && PLACE_CHARACTERS.has(after));
  }
  if (NAMED_BY_ONE.has(after)) {
    return before !== "大" && before !== "小";
  }
  if (after === "日" || after === "号" || after === "號") {
    return before === "月";
  }
  if (before !== undefined && DIGIT_CHARACTERS.has(before)) {
    return !PLACE_CHARACTERS.has(after);
  }
  // The second 一 of 二零一一年 is a digit too. The second 一 of 唯一一个 counts
  // the 个, so a 一 before it only names where a year or a digit follows.
  if (
    before === YI_CHARACTER &&
    (after === "年" || DIGIT_CHARACTERS.has(after))
  ) {
    return true;
  }
  if (DIGIT_CHARACTERS.has(after) || after === YI_CHARACTER) {
    const next = characters[at + 2];
    return next === undefined || !PLACE_CHARACTERS.has(next);
  }
  if (after === "年") {
    return characters[at + 2] === "级" || characters[at + 2] === "級";
  }
  return (before === "级" || before === "級") && after === "班";
}
