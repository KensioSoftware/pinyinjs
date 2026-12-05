/**
 * Which 繁體 spelling an entry takes, and which others reach it.
 *
 * CC-CEDICT decides wherever it has the word, since it pairs the two scripts
 * itself; the derivation only answers where it is silent. Both are settled
 * against the sense matching the reading, because a word read two ways can be
 * written two ways — 万 is 萬 when read wàn and stays 万 when read mò.
 */
import { toCanonicalGlyphs } from "../script/glyphs.js";
import type { CedictEntry } from "../sources/cedict.js";
import type { Syllable } from "../syllable/syllable.js";
import { sensesForReading } from "./reading-agreement.js";
import type { ReadCharacters } from "./reading.js";
import type { WordSources } from "./merge-types.js";

/**
 * What a 繁體 form is settled from besides CC-CEDICT.
 */
type ScriptSources = Pick<WordSources, "traditional" | "givenTraditional">;

/**
 * The 繁體 form of one entry, and what the merge counts about it.
 */
export interface TraditionalForm {
  /** The CC-CEDICT senses matching the reading, most useful first. */
  readonly senses: readonly CedictEntry[];
  readonly hant: string;
  /** Other 繁體 spellings a source writes of the same word. */
  readonly hantVariants: readonly string[];
  /**
   * Whether `hant` was derived from the characters, as against taken from
   * CC-CEDICT or a reference dictionary.
   */
  readonly isDerived: boolean;
}

/**
 * Settle all of it for one word.
 *
 * A 繁體 form a reference dictionary prints replaces both the derivation and
 * CC-CEDICT's form. 岳 is 嶽 where it means a mountain and stays 岳 as a
 * surname and in 岳父. All of them read `yuè`, so only the word can say which
 * form a 成语 takes. CC-CEDICT writes 矢志 as 矢誌 and Taiwan writes 矢志.
 */
export function traditionalFormOf(
  word: string,
  cedictEntries: readonly CedictEntry[],
  reading: readonly Syllable[],
  aligned: readonly ReadCharacters[] | undefined,
  { traditional, givenTraditional }: ScriptSources,
): TraditionalForm {
  let isDerived = false;
  let replaced: string | undefined;
  // Which sense matters: 万 is 萬 when read wàn but stays 万 when read mò, and
  // CC-CEDICT carries both as separate entries. Taking whichever came first
  // in the file would pair the chosen reading with another sense's script.
  const senses = sensesForReading(word, cedictEntries, reading);
  const sense = senses[0];
  let hant: string;
  const given = givenTraditional.get(word);
  if (sense === undefined) {
    // Canonicalised because the derivation settles each word against Unihan's
    // variant lists with no single standard behind it, so 里 derives as 裏
    // where the corpus overwhelmingly writes 裡. Both are the same character
    // with the same reading, and a key written in the form the lookup path
    // normalises *away from* can never be found — see the note below.
    const derived = toCanonicalGlyphs(traditional.convert(aligned ?? []));
    hant = given === undefined ? derived : toCanonicalGlyphs(given);
    isDerived = given === undefined && hant !== word;
    // The spelling the derivation gives stays a key when a given form replaces
    // it, so 豐富多採 still finds 丰富多采.
    if (derived !== word) {
      replaced = derived;
    }
  } else {
    hant = toCanonicalGlyphs(given ?? sense.traditional);
  }

  // Other spellings of the same word, so that a 繁體 reader of either finds
  // it. Only what a source writes out: composing spellings from per-character
  // variants instead would add 229,482 keys to the full tier, almost all of
  // them forms nobody writes — 方麵 for 方面, 公裡 for 公里 — because the
  // reading that picks the right variant for one word does not generalise to
  // every word the character appears in.
  //
  // Canonicalised for the same reason `hant` is, and deduplicated after:
  // 裏面 and 裡面 are one spelling once the glyph forms are folded, and
  // keying both would claim a variant that does not exist.
  //
  // The 简体 headword's own canonical spelling joins them where it differs,
  // and that is not a nicety: the lookup path normalises 繁體 glyph forms
  // before it searches, so a key written in a form it normalises *away from*
  // can never be found. The phrase corpus carries a few hundred headwords
  // spelled with 峯, 藴 or 枱 — 鹫峯寺, 义藴, 写字枱 — and without this they
  // are entries nothing can reach.
  const hantVariants = [
    ...new Set([
      ...senses.map((other) => toCanonicalGlyphs(other.traditional)),
      ...(replaced === undefined ? [] : [replaced]),
      toCanonicalGlyphs(word),
    ]),
  ].filter((form) => form !== hant && form !== word);

  return { senses, hant, hantVariants, isDerived };
}
