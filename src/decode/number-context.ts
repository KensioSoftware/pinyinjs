/**
 * What a number in a non-Han run reads from the Han either side of it.
 */
import type { NumeralSegment, NumeralSurroundings } from "../numerals/text.js";
import type { RunContext } from "./numbers.js";

/**
 * The 汉字 either side of one segment of a run, which only the run's first and
 * last segments have: a number in the middle of 1、2、3 stands between commas.
 */
export function surroundingsOf(
  context: RunContext,
  index: number,
  count: number,
): NumeralSurroundings {
  const { before, after } = context;
  const isFirst = index === 0;
  const isLast = index === count - 1;
  return {
    ...(isFirst && before?.syllable !== undefined && before.character !== ""
      ? {
          preceding: { character: before.character, syllable: before.syllable },
        }
      : {}),
    ...(isLast && after.character !== ""
      ? { followingCharacter: after.character }
      : {}),
  };
}

/**
 * The words a number before them makes a month of.
 */
const MONTH_WORDS = new Set(["月", "月份"]);

/**
 * Whether a run ends in a counted number that the 月 after it makes a month.
 *
 * 12月 is `shí'èryuè`, one word, the way 十二月 is. A number read digit by digit
 * is digits rather than a word, and keeps its space, and so does a number before
 * a longer word that starts with 月, such as 月底.
 */
export function isMonthNumber(
  last: NumeralSegment | undefined,
  context: RunContext,
): boolean {
  return (
    MONTH_WORDS.has(context.after.word ?? "") &&
    last?.reading !== undefined &&
    last.style !== "digits"
  );
}
