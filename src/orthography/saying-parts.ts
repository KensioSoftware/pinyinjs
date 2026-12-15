/**
 * The words inside a set phrase the dictionary holds as one entry.
 *
 * GB/T 16159-2012 6.1.12 writes a four-syllable 成语 as one word and every
 * other 熟语 by its words: 八竿子打不着 is `bā gānzi dǎ bù zháo`. 6.1.7 writes
 * 为人民服务 `wèi rénmín fúwù`. The dictionary holds thousands of these as
 * entries, and the decode returns the entry.
 */
import { decodeRun } from "../decode/decode.js";
import { READING_RULES } from "../decode/reading-rules.js";
import type { EdgeRule } from "../decode/rules.js";
import type { DecodedWord } from "../decode/word.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import { compoundCutsOf } from "./compound-parts.js";
import { divideAt, type GroupingRule } from "./rule.js";

/**
 * The shortest entry read as a phrase. Four characters is a 成语 or a
 * compound, and `compound-parts.ts` and the idiom list have those.
 */
const SHORTEST_PHRASE = 5;

/**
 * The tags of the entries that divide: sayings jieba tags a set phrase or an
 * idiom, and entries no source tags.
 *
 * Nouns are left out. A long noun that `compound-parts.ts` leaves whole is
 * mostly a stem and its suffix (乐观主义者, 骨质疏松症, 杀伤性武器), and the
 * decode finds the suffix as a word of its own.
 */
const PHRASE_TAGS: ReadonlySet<string> = new Set(["", "l", "i"]);

/**
 * Takes the edge covering a whole run off the lattice, so that the decode
 * answers with the words inside it.
 */
const NOT_WHOLE: EdgeRule = {
  name: "not-whole",
  verdictFor: ({ edge, characters }) =>
    edge.from === 0 && edge.to === characters.length ? "forbid" : "keep",
};

const INNER_RULES: readonly EdgeRule[] = [NOT_WHOLE, ...READING_RULES];

/**
 * Whether the words found inside an entry are a phrase.
 *
 * Every part has to be a dictionary word, and words of two characters or more
 * have to be at least as many as the single characters. 布尔什维克 is a
 * transliteration, and the decode finds only characters in it. A single
 * character at the end is more often a suffix than a word (纯素食者), and the
 * decode cuts 日久见人心 as 日久见人 and 心. A part as long as a phrase is
 * another entry for the same saying, as 毛出在羊身上 is inside 羊毛出在羊身上.
 */
function isPhrase(parts: readonly DecodedWord[]): boolean {
  const lengths = parts.map((part) => toCharacters(part.text).length);
  const single = lengths.filter((length) => length === 1).length;
  return (
    parts.length > 1 &&
    parts.every((part) => part.isKnown) &&
    parts.length - single >= single &&
    lengths.at(-1) !== 1 &&
    lengths.every((length) => length < SHORTEST_PHRASE)
  );
}

/**
 * The character offsets a phrase divides at, or none.
 */
function cutsOf(dictionary: Dictionary, text: string): readonly number[] {
  const parts = decodeRun(dictionary, text, INNER_RULES);
  if (!isPhrase(parts)) {
    return [];
  }
  const cuts: number[] = [];
  let at = 0;
  for (const part of parts.slice(0, -1)) {
    at += toCharacters(part.text).length;
    cuts.push(at);
  }
  return cuts;
}

/**
 * 为人民服务 is `wèi rénmín fúwù`: a phrase is written by its words.
 *
 * An entry of five characters or more that `compound-parts.ts` would leave
 * whole is decoded again without the entry itself, and divided where that
 * decode puts its word boundaries. The readings stay the entry's own. A
 * proper noun is left alone.
 *
 * The rule runs before the others, so the parts are grouped like any other
 * words: the 一个 of 一个接一个 is divided again by the measure-word rule.
 */
export const SAYING_PARTS: GroupingRule = {
  name: "saying-parts",
  apply: (words, dictionary) =>
    words.flatMap((word) => {
      const characters = toCharacters(word.text);
      if (
        word.isProperNoun ||
        !word.isKnown ||
        characters.length < SHORTEST_PHRASE ||
        characters.length !== word.reading.length ||
        !PHRASE_TAGS.has(word.partOfSpeech) ||
        compoundCutsOf(dictionary, characters, word.partOfSpeech).length > 0
      ) {
        return [word];
      }
      const cuts = cutsOf(dictionary, word.text);
      return cuts.length === 0 ? [word] : divideAt(word, cuts);
    }),
};
