import type { JiebaEntry } from "../sources/jieba.js";
import { UNCOUNTED_NAME } from "./frequency-table.js";

/**
 * A spoken word the sources read wrongly or leave uncounted.
 */
export interface ColloquialWord {
  /**
   * The reading, as the phrase corpus writes one: a syllable per character,
   * tone-marked, and unmarked for 轻声.
   */
  readonly reading: readonly string[];
  /** jieba's part-of-speech tag for the word. */
  readonly partOfSpeech: string;
}

/**
 * Colloquial words entered by hand, by 简体 spelling.
 *
 * The phrase corpus reads a word like these from its characters' full tones,
 * and jieba does not count it. A word with no count costs 19.62 to decode,
 * which two common characters can undercut. 局 and 气 cost 19.24 between them,
 * so 真局气 came out as three words.
 *
 * - 局气 is Beijing slang for fair and generous in one's dealings. Its 气 is
 *   轻声 in Beijing speech, and the phrase corpus reads it `qì`.
 *
 * The merge carries each word to its 繁體 key, so only the 简体 is listed.
 *
 * **Keep this small.** A word joins the list when a text that needs it is
 * found, as a name joins
 * {@link import("./given-names.js").GIVEN_NAMES}.
 */
export const COLLOQUIAL_WORDS: ReadonlyMap<string, ColloquialWord> = new Map([
  ["局气", { reading: ["jú", "qi"], partOfSpeech: "a" }],
]);

/**
 * The phrase corpus with the listed words' readings in place of its own.
 */
export function withColloquialReadings(
  phrase: ReadonlyMap<string, readonly string[]>,
  words: ReadonlyMap<string, ColloquialWord>,
): ReadonlyMap<string, readonly string[]> {
  const entered = new Map(phrase);
  for (const [word, { reading }] of words) {
    entered.set(word, reading);
  }
  return entered;
}

/**
 * jieba's entries with the listed words counted and tagged.
 *
 * Each is counted at {@link UNCOUNTED_NAME}, jieba's own default for a word it
 * lists and cannot count. A larger count jieba already has is kept.
 */
export function withColloquialCounts(
  jieba: ReadonlyMap<string, JiebaEntry>,
  words: ReadonlyMap<string, ColloquialWord>,
): ReadonlyMap<string, JiebaEntry> {
  const entered = new Map(jieba);
  for (const [word, { partOfSpeech }] of words) {
    entered.set(word, {
      frequency: Math.max(jieba.get(word)?.frequency ?? 0, UNCOUNTED_NAME),
      partOfSpeech,
    });
  }
  return entered;
}
