/**
 * The 间隔号 inside a date written in numerals: 一二·九.
 */
import { DIGIT_CHARACTERS } from "../numerals/characters.js";
import { toCharacters } from "../script/characters.js";
import type { TextRun } from "./runs.js";

/**
 * The marks written between the month and the day.
 */
const DOTS = new Set(["·", "‧", "・"]);

/**
 * The numerals a month or a day is written in.
 */
const DATE_NUMERALS = new Set([...toCharacters(DIGIT_CHARACTERS), "〇", "十"]);

/**
 * Whether a run is the dot between the month and the day of a date.
 *
 * GB/T 16159-2012 6.1.5 writes the numerals of a date with hyphens between
 * them, 五四 `wǔ-sì` and 一二·九 `yī-èr-jiǔ`, so the dot becomes a hyphen.
 * The characters either side of it have to be Han numerals, as they are in
 * 九·一八事变. The dot of a transliterated name (阿沛·阿旺晋美) stays as it
 * is.
 */
function isDateDot(runs: readonly TextRun[], at: number): boolean {
  const before = runs[at - 1];
  const after = runs[at + 1];
  return (
    DOTS.has(runs[at]?.text ?? "") &&
    before?.isHan === true &&
    after?.isHan === true &&
    DATE_NUMERALS.has(toCharacters(before.text).at(-1) ?? "") &&
    DATE_NUMERALS.has(toCharacters(after.text)[0] ?? "")
  );
}

/**
 * The runs with the dot of every date written as a hyphen.
 *
 * The hyphen is part of 分词连写, so `isGrouped` false leaves the dots alone.
 */
export function hyphenateDates(
  runs: readonly TextRun[],
  isGrouped: boolean,
): readonly TextRun[] {
  return isGrouped
    ? runs.map((run, at) => (isDateDot(runs, at) ? { ...run, text: "-" } : run))
    : runs;
}
