import type { Dictionary } from "../dictionary/dictionary.js";
import type { DecodedWord } from "../decode/word.js";
import { IDIOM_HYPHENS } from "./idioms.js";
import { INTERJECTIONS } from "./interjections.js";
import { LONE_NAME } from "./lone-name.js";
import { TITLED_NAME } from "./titled-name.js";
import { LISTED_NAME } from "./listed-names.js";
import { NUMBER_WORDS } from "./number-grouping.js";
import { COUNTED_NOUNS } from "./counted-nouns.js";
import { FRACTIONS_AND_DECIMALS } from "./number-phrases.js";
import { DOUBLED_SYLLABLE } from "./doubled-syllable.js";
import { AABB_REDUPLICATION } from "./reduplication.js";
import { ABBREVIATION_CHAINS } from "./abbreviation-chains.js";
import { ASPECT_PARTICLES } from "./aspect-particles.js";
import { COMPASS_PAIR } from "./compass.js";
import { COMPOUND_PARTS } from "./compound-parts.js";
import { SAYING_PARTS } from "./saying-parts.js";
import { PREFIXES_JOINED } from "./prefixes.js";
import { VERB_COMPLEMENTS } from "./complements.js";
import { DURATIVE_PHRASES } from "./durative-phrases.js";
import { DEMONSTRATIVE_TAILS, DETERMINERS } from "./determiners.js";
import { COUNTED_MEASURES } from "./measure-words.js";
import { ORDINAL_HYPHEN } from "./ordinals.js";
import { PARTICLE_PHRASES } from "./particle-phrases.js";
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

import { PLACE_GENERICS } from "./place-grouping.js";
import { SUFFIXES } from "./suffixes.js";

export { SUFFIXES } from "./suffixes.js";

export { PLACE_GENERICS } from "./place-grouping.js";
export { INTERJECTIONS } from "./interjections.js";
export { LONE_NAME } from "./lone-name.js";
export { TITLED_NAME } from "./titled-name.js";
export { LISTED_NAME } from "./listed-names.js";
export { NUMBER_WORDS } from "./number-grouping.js";
export { COUNTED_NOUNS } from "./counted-nouns.js";
export { FRACTIONS_AND_DECIMALS } from "./number-phrases.js";
export { COMPASS_PAIR } from "./compass.js";
export { COMPOUND_PARTS } from "./compound-parts.js";
export { SAYING_PARTS } from "./saying-parts.js";
export { PREFIXES_JOINED } from "./prefixes.js";
export { VERB_COMPLEMENTS } from "./complements.js";
export { DURATIVE_PHRASES } from "./durative-phrases.js";
export { DEMONSTRATIVE_TAILS, DETERMINERS } from "./determiners.js";
export { COUNTED_MEASURES } from "./measure-words.js";
export { ORDINAL_HYPHEN } from "./ordinals.js";
export { PARTICLE_PHRASES } from "./particle-phrases.js";
export { PHRASE_TAILS } from "./phrase-tails.js";
export { ABBREVIATION_CHAINS } from "./abbreviation-chains.js";
export { ASPECT_PARTICLES } from "./aspect-particles.js";

/**
 * The rules applied by default, in order.
 *
 * The hyphens come last, because every rule before them moves word boundaries
 * and a hyphen is a statement about where a boundary ended up.
 */
export const GROUPING_RULES: readonly GroupingRule[] = [
  SAYING_PARTS,
  PARTICLE_PHRASES,
  DURATIVE_PHRASES,
  VERB_COMPLEMENTS,
  ASPECT_PARTICLES,
  SUFFIXES,
  DETERMINERS,
  DEMONSTRATIVE_TAILS,
  COUNTED_MEASURES,
  COUNTED_NOUNS,
  NUMBER_WORDS,
  FRACTIONS_AND_DECIMALS,
  PHRASE_TAILS,
  ORDINAL_HYPHEN,
  COMPASS_PAIR,
  PLACE_GENERICS,
  NAME_PARTS,
  COMPOUND_PARTS,
  PREFIXES_JOINED,
  ABBREVIATION_CHAINS,
  SPACED_WORD_LIST,
  TITLED_NAME,
  LONE_NAME,
  LISTED_NAME,
  ADDRESS_PREFIX,
  COUNTED_UNIT,
  AABB_REDUPLICATION,
  DOUBLED_SYLLABLE,
  IDIOM_HYPHENS,
  INTERJECTIONS,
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
