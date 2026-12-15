import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import type { Locale } from "../script/script.js";
import type { Syllable } from "../syllable/syllable.js";
import { neutraliseBu } from "./neutral-bu.js";
import { neutraliseLocalisers } from "./neutral-localisers.js";
import type { ConvertOptions } from "./pieces.js";
import type { DecodedWord } from "./word.js";

/**
 * A run's readings with the tone taken off each 不 and 方位词 the options
 * name, except at a position in `hinted`.
 */
export function tonelessReadings(
  dictionary: Dictionary,
  words: readonly DecodedWord[],
  read: readonly (readonly Syllable[])[],
  locale: Locale,
  options: Pick<ConvertOptions, "tonelessBu" | "tonelessLocalisers">,
  hinted: ReadonlySet<number>,
): readonly (readonly Syllable[])[] {
  const { tonelessBu = "words", tonelessLocalisers = true } = options;
  return keepHinted(
    words,
    read,
    neutraliseLocalisers(
      words,
      neutraliseBu(dictionary, words, read, locale, tonelessBu),
      locale,
      tonelessLocalisers,
    ),
    hinted,
  );
}

/**
 * A run's readings with the syllables a caller asserted put back.
 *
 * The toneless passes read the words around a 不 or a 里 and know nothing of
 * hints. `rewritten` is what they made of `read`, one reading per word, and
 * `hinted` holds the asserted positions, counted in characters from the start
 * of the run. A syllable at one of them is taken from `read`. A word whose
 * reading does not line up with its characters has no positions to match and
 * is left as rewritten.
 */
function keepHinted(
  words: readonly DecodedWord[],
  read: readonly (readonly Syllable[])[],
  rewritten: readonly (readonly Syllable[])[],
  hinted: ReadonlySet<number>,
): readonly (readonly Syllable[])[] {
  if (hinted.size === 0) {
    return rewritten;
  }
  let at = 0;
  return rewritten.map((reading, index) => {
    const start = at;
    const length = toCharacters(words[index]?.text ?? "").length;
    at += length;
    const original = read[index] ?? reading;
    return length === reading.length && length === original.length
      ? reading.map((syllable, within) =>
          hinted.has(start + within)
            ? (original[within] ?? syllable)
            : syllable,
        )
      : reading;
  });
}
