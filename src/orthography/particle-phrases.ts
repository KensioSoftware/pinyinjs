/**
 * Phrases the dictionary holds with 的 or 地 inside them.
 *
 * The full tier carries phrases with no tag, 慢慢地走 and 坦白地 among them,
 * and the decode reads each as one word. GB/T 16159-2012 6.1.9.1 writes the
 * structural particles apart from the words either side: `mànmàn de zǒu`,
 * `tǎnbái de`.
 */
import type { DecodedWord } from "../decode/word.js";
import type { Syllable } from "../syllable/syllable.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import { divideAt, type GroupingRule } from "./rule.js";

/**
 * The particles written apart, which are the same in both scripts.
 *
 * 得 is left out. A verb, 得 and its complement are one word where the three
 * make a potential form: 吃得消 is `chīdexiāo` and 看得起 `kàndeqǐ`.
 */
const PARTICLES: ReadonlySet<string> = new Set(["的", "地"]);

/**
 * The fewest characters before the particle.
 *
 * 有的是, 总的来说 and 似的 open with one character and are words of their
 * own.
 */
const SHORTEST_HEAD = 2;

/**
 * Whether a syllable is the neutral `de` the particles are read with.
 */
function isParticleReading(syllable: Syllable | undefined): boolean {
  return syllable?.tone === NEUTRAL_TONE && syllable.final === "e";
}

/**
 * Where a phrase divides around its particle, or nothing.
 */
function cutsAround(
  word: DecodedWord,
  dictionary: Dictionary,
): readonly number[] {
  const characters = toCharacters(word.text);
  if (
    word.partOfSpeech !== "" ||
    !word.isKnown ||
    word.isProperNoun ||
    word.reading.length !== characters.length
  ) {
    return [];
  }
  const at = characters.findIndex(
    (character, index) =>
      index >= SHORTEST_HEAD &&
      PARTICLES.has(character) &&
      isParticleReading(word.reading[index]),
  );
  const head = characters.slice(0, Math.max(at, 0)).join("");
  const tail = characters.slice(at + 1).join("");
  if (
    at === -1 ||
    dictionary.lookup(head) === undefined ||
    (tail !== "" && dictionary.lookup(tail) === undefined)
  ) {
    return [];
  }
  return tail === "" ? [at] : [at, at + 1];
}

/**
 * 慢慢地走 is `mànmàn de zǒu`.
 *
 * Only an untagged phrase is cut, and only where the part before the particle
 * is a word and the part after it, if there is one, is a word too.
 */
export const PARTICLE_PHRASES: GroupingRule = {
  name: "particle-phrases",
  apply: (words, dictionary) =>
    words.flatMap((word) => {
      const cuts = cutsAround(word, dictionary);
      return cuts.length === 0 ? [word] : divideAt(word, cuts);
    }),
};
