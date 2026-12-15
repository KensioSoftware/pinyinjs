/**
 * Recutting a run's words for 分词连写.
 *
 * Grouping rewrites word boundaries and never the readings behind them, so the
 * syllables — and the confidence beside them — survive it in order, and are
 * simply cut in different places.
 */
import type { Dictionary } from "../dictionary/dictionary.js";
import { isSameSyllable } from "../dictionary/entry.js";
import { applyGrouping, GROUPING_RULES } from "../orthography/grouping.js";
import type { GroupingContext } from "../orthography/rule.js";
import { toCharacters } from "../script/characters.js";
import { assertedPositions } from "./asserted-positions.js";
import type { ResolvedHints } from "./hints.js";
import { namedPositions } from "./names.js";
import type { TextRun } from "./runs.js";
import type { DecodedWord, ScoredWord } from "./word.js";

/**
 * The words a Han run decodes to, with 分词连写 applied.
 *
 * Grouping rewrites word boundaries and never the readings behind them, so the
 * syllables — and the confidence beside them — survive it in order. The
 * context is the words of the runs this one reads on from, which the rules
 * read and leave as they are.
 */
export function wordsOf(
  decoded: readonly ScoredWord[],
  dictionary: Dictionary,
  isGrouped: boolean,
  context?: GroupingContext,
): readonly ScoredWord[] {
  return isGrouped
    ? regroup(
        decoded,
        applyGrouping(
          decoded.map((scored) => scored.word),
          dictionary,
          GROUPING_RULES,
          context,
        ),
      )
    : decoded;
}

/**
 * Redistribute the decode's per-syllable confidence over regrouped words.
 *
 * 分词连写 moves word boundaries — 看 and 了 become 看了 — and the run's
 * syllables are cut in different places. A few rules also replace a reading:
 * 漂漂亮亮 takes the tones of 漂亮. The confidence describes the reading the
 * decode chose, and a replaced syllable reports none.
 */
function regroup(
  decoded: readonly ScoredWord[],
  grouped: readonly DecodedWord[],
): readonly ScoredWord[] {
  const confidence = decoded.flatMap((scored) => [...scored.confidence]);
  const chosen = decoded.flatMap((scored) => [...scored.word.reading]);
  let at = 0;
  return grouped.map((word) => {
    const from = at;
    at += word.reading.length;
    const held = word.reading.map((syllable, within) => {
      const decodedAs = chosen[from + within];
      return decodedAs !== undefined && isSameSyllable(syllable, decodedAs)
        ? confidence[from + within]
        : undefined;
    });
    return { word, confidence: held };
  });
}

/**
 * The positions in a run whose reading a caller asserted.
 */
export function hintedIn(
  within: ResolvedHints | undefined,
  run: TextRun | undefined,
): ReadonlySet<number> {
  return within === undefined || run === undefined
    ? new Set()
    : hintedPositions(within, toCharacters(run.text));
}

/**
 * The positions in a run whose reading a caller asserted or a declared name
 * covers. Grouping rules that write a reading of their own leave these alone.
 */
function hintedPositions(
  hints: ResolvedHints,
  characters: readonly string[],
): ReadonlySet<number> {
  return new Set([
    ...assertedPositions(hints, characters),
    ...namedPositions(hints.names ?? [], characters),
  ]);
}
