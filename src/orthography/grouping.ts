import type { Dictionary } from "../dictionary/dictionary.js";
import type { DecodedWord } from "../decode/word.js";
import { IDIOM_HYPHENS } from "./idioms.js";
import { LONE_NAME } from "./lone-name.js";
import { TITLED_NAME } from "./titled-name.js";
import { LISTED_NAME } from "./listed-names.js";
import { NUMBER_WORDS } from "./number-grouping.js";
import { AABB_REDUPLICATION, ABAB_REDUPLICATION } from "./reduplication.js";
import { ASPECT_PARTICLES } from "./aspect-particles.js";
import { COMPASS_PAIR } from "./compass.js";
import { COUNTED_MEASURES, ORDINAL_HYPHEN } from "./measure-words.js";
import { PHRASE_TAILS } from "./phrase-tails.js";
import type { GroupingContext, GroupingRule } from "./rule.js";
import {
  ADDRESS_PREFIX,
  COUNTED_UNIT,
  NAME_PARTS,
  SPACED_WORD_LIST,
} from "./word-grouping.js";

export {
  ADDRESS_PREFIX,
  COUNTED_UNIT,
  NAME_PARTS,
  SPACED_WORD_LIST,
} from "./word-grouping.js";

/**
 * jieba's tag for a suffix, which is what 们 and 者 are.
 */
const SUFFIX_TAG = "k";

import { joinBackwards, PLACE_GENERICS } from "./place-grouping.js";

export { PLACE_GENERICS } from "./place-grouping.js";
export { LONE_NAME } from "./lone-name.js";
export { TITLED_NAME } from "./titled-name.js";
export { LISTED_NAME } from "./listed-names.js";
export { NUMBER_WORDS } from "./number-grouping.js";
export { COMPASS_PAIR } from "./compass.js";
export { COUNTED_MEASURES, ORDINAL_HYPHEN } from "./measure-words.js";
export { PHRASE_TAILS } from "./phrase-tails.js";
export { ASPECT_PARTICLES } from "./aspect-particles.js";

/**
 * A suffix attaches to the word in front of it.
 *
 * 我们 is `wǒmen`, 作者 is `zuòzhě`. Same reasoning as the aspect particles: a
 * suffix that reached the decode as a word of its own was not in the
 * dictionary attached to anything.
 */
export const SUFFIXES: GroupingRule = {
  name: "suffixes",
  apply: (words) =>
    joinBackwards(words, (word) => word.partOfSpeech === SUFFIX_TAG),
};
/**
 * The rules applied by default, in order.
 *
 * The hyphens come last, because every rule before them moves word boundaries
 * and a hyphen is a statement about where a boundary ended up.
 */
export const GROUPING_RULES: readonly GroupingRule[] = [
  ASPECT_PARTICLES,
  SUFFIXES,
  NUMBER_WORDS,
  PHRASE_TAILS,
  COUNTED_MEASURES,
  ORDINAL_HYPHEN,
  COMPASS_PAIR,
  PLACE_GENERICS,
  NAME_PARTS,
  SPACED_WORD_LIST,
  TITLED_NAME,
  LONE_NAME,
  LISTED_NAME,
  ADDRESS_PREFIX,
  COUNTED_UNIT,
  AABB_REDUPLICATION,
  ABAB_REDUPLICATION,
  IDIOM_HYPHENS,
];

/**
 * Run the 分词连写 rules over a decoded run.
 */
export function applyGrouping(
  words: readonly DecodedWord[],
  dictionary: Dictionary,
  rules: readonly GroupingRule[] = GROUPING_RULES,
  context?: GroupingContext,
): readonly DecodedWord[] {
  let grouped = words;
  for (const rule of rules) {
    grouped = rule.apply(grouped, dictionary, context);
  }
  return grouped;
}
