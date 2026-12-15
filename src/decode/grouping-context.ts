/**
 * What a Han run's grouping rules are told about the runs around it.
 */
import {
  startsByClauseEnding,
  startsBySentenceEnding,
} from "../orthography/capitals.js";
import type { GroupingContext } from "../orthography/rule.js";
import { toCharacters } from "../script/characters.js";
import { glossContext } from "./glosses.js";
import type { ResolvedHints } from "./hints.js";
import { hintedIn, wordsOf } from "./run-words.js";
import type { TextRun } from "./runs.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import type { DecodedWord, ScoredWord } from "./word.js";

/**
 * What the grouping rules are told about the runs around a Han run.
 *
 * The words across a bracketed gloss (see `glosses.ts`), the positions a
 * caller asserted, and whether a sentence ends straight after the run.
 */
function groupingContext(
  runs: readonly TextRun[],
  words: readonly (readonly DecodedWord[])[],
  within: ResolvedHints | undefined,
  at: number,
): GroupingContext {
  return {
    ...glossContext(runs, words, at),
    hinted: hintedIn(within, runs[at]),
    endsSentence: endsSentenceAfter(runs, at),
    endsClause:
      endsSentenceAfter(runs, at) ||
      startsByClauseEnding(runs[at + 1]?.text ?? ""),
    markBefore: toCharacters((runs[at - 1]?.text ?? "").trimEnd()).at(-1) ?? "",
    markAfter: toCharacters((runs[at + 1]?.text ?? "").trimStart())[0] ?? "",
  };
}

/**
 * Whether the run after a Han run ends a sentence where it starts.
 *
 * An ellipsis ends one only as the last run of the text.
 */
function endsSentenceAfter(runs: readonly TextRun[], at: number): boolean {
  return startsBySentenceEnding(
    runs[at + 1]?.text ?? "",
    at + 2 >= runs.length,
  );
}

/**
 * Apply 分词连写 to every decoded run.
 *
 * Grouped once every run is decoded, because a run either side of a bracketed
 * gloss reads on from the other: the 氏 after 门贾(假) makes its 贾 a surname.
 */
export function groupRuns(
  scored: readonly (readonly ScoredWord[])[],
  runs: readonly TextRun[],
  withinRuns: readonly (ResolvedHints | undefined)[],
  dictionary: Dictionary,
  isGrouped: boolean,
): readonly (readonly ScoredWord[])[] {
  const ungrouped = scored.map((words) => words.map((one) => one.word));
  return scored.map((words, at) =>
    wordsOf(
      words,
      dictionary,
      isGrouped,
      groupingContext(runs, ungrouped, withinRuns[at], at),
    ),
  );
}
