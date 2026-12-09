/**
 * The names a caller declares, made proper nouns in a run's decoded words.
 */
import { toCharacters } from "../script/characters.js";
import type { Decode } from "./decoders.js";
import { boundariesOf, type NameHint, namesIn } from "./names.js";
import type { DecodedWord, ScoredWord } from "./word.js";

/**
 * A run's decoded words, with each part of a declared name made one proper
 * noun.
 *
 * `applyNames` has already made the decode cut at the name's boundaries,
 * so each part is one word or several whole words. A given name the dictionary
 * lacks arrives as several (小 and 明), and is joined into the one word GB/T
 * 16159 writes it as: `Xiǎomíng`.
 */
export function markNames(
  words: readonly ScoredWord[],
  text: string,
  names: readonly NameHint[] = [],
): readonly ScoredWord[] {
  const found = namesIn(names, toCharacters(text));
  if (found.length === 0) {
    return words;
  }
  const parts = new Map<number, number>();
  for (const name of found) {
    const cuts = boundariesOf(name);
    cuts.slice(0, -1).forEach((from, index) => {
      parts.set(from, cuts[index + 1] ?? from);
    });
  }

  const marked: ScoredWord[] = [];
  let at = 0;
  let index = 0;
  while (index < words.length) {
    const end = parts.get(at);
    const taken = end === undefined ? [] : wordsUpTo(words, index, at, end);
    if (taken.length === 0) {
      const word = words[index];
      /* c8 ignore next 3 -- the loop only reaches indices inside the array */
      if (word === undefined) {
        break;
      }
      marked.push(word);
      at += toCharacters(word.word.text).length;
      index += 1;
      continue;
    }
    marked.push(joined(taken));
    at = end ?? at;
    index += taken.length;
  }
  return marked;
}

/**
 * The words from an index that together cover exactly up to a position, or
 * none where a word runs past it or one of them went unread.
 *
 * A character the dictionary has no reading for decodes as a word with no
 * syllables, and is written as itself. Joined into a name it would lose that.
 */
function wordsUpTo(
  words: readonly ScoredWord[],
  index: number,
  from: number,
  end: number,
): readonly ScoredWord[] {
  const taken: ScoredWord[] = [];
  let at = from;
  for (const word of words.slice(index)) {
    if (at >= end) {
      break;
    }
    taken.push(word);
    at += toCharacters(word.word.text).length;
  }
  return at === end && taken.every((word) => word.word.reading.length > 0)
    ? taken
    : [];
}

/**
 * The tag on a part of a declared name.
 *
 * It is no jieba tag, so `NAME_PARTS` leaves the part as the caller divided
 * it. With 李白 declared as `{ name: "李白", surname: "" }` it stays `Lǐbái`
 * where the dictionary's boundary would write `Lǐ Bái`.
 */
export const DECLARED_NAME_TAG = "nr:declared";

/**
 * Several words joined into the one proper noun they spell.
 */
function joined(words: readonly ScoredWord[]): ScoredWord {
  const word: DecodedWord = {
    text: words.map((one) => one.word.text).join(""),
    reading: words.flatMap((one) => [...one.word.reading]),
    isProperNoun: true,
    partOfSpeech: DECLARED_NAME_TAG,
    isKnown: true,
  };
  return { word, confidence: words.flatMap((one) => [...one.confidence]) };
}

/**
 * A decoder that makes each part of a declared name one proper noun in the
 * words it returns.
 */
export function withNames(decode: Decode): Decode {
  return (dictionary, run, context, hints, locale) =>
    markNames(
      decode(dictionary, run, context, hints, locale),
      run,
      hints?.names,
    );
}
