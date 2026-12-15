/**
 * 为 as the complement of a verb, read `wéi`.
 */
import type { DecodedWord } from "../decode/word.js";
import { toCharacters } from "../script/characters.js";
import type { Tone } from "../tone/tone.js";

/**
 * The verbs 为 follows as a complement, read `wéi`: 选为 *elect as*, 化为
 * *turn into*.
 */
export const BECOMING_VERBS: ReadonlySet<string> = new Set(
  toCharacters(
    "选選化评評定改升译譯封转轉誉譽贬貶列视視称稱变變分立判命尊拜推聘降并併合划劃折写寫读讀",
  ),
);

export const BECOMING: ReadonlySet<string> = new Set(toCharacters("为為"));

/**
 * The complement as it is read: 为 after a verb is `wéi`. A reading the
 * caller asserted is kept.
 */
export function asComplement(
  word: DecodedWord,
  isHinted: boolean,
): DecodedWord {
  return BECOMING.has(word.text) && !isHinted
    ? {
        ...word,
        reading: word.reading.map((syllable) => ({
          ...syllable,
          tone: RISING_TONE,
        })),
      }
    : word;
}

const RISING_TONE: Tone = 2;

/**
 * Whether a 为 completes a longer verb, and stays a word of its own.
 *
 * 改写为 is `gǎixiě wéi`: the verb has two syllables, so the two are written
 * apart (6.1.2.4), and the 为 is the same complement 写为 has. The verb has to
 * be tagged one and end in a character from the list of verbs that take 为.
 */
export function completesLongVerb(
  word: DecodedWord,
  verb: DecodedWord,
): boolean {
  const characters = toCharacters(verb.text);
  return (
    BECOMING.has(word.text) &&
    word.reading.length === 1 &&
    characters.length > 1 &&
    verb.partOfSpeech === "v" &&
    BECOMING_VERBS.has(characters.at(-1) ?? "")
  );
}
