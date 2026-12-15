/**
 * Set phrases the dictionary holds whole and the standard writes as words.
 *
 * jieba tags 干什么 and 没什么 `l`, a set phrase rather than a word, and the
 * full tier carries phrases with no tag at all, 等一会儿 and 等一下 among
 * them. The decode reads them as one word each, which keeps their readings
 * right, and GB/T 16159 writes the pronoun 什么 and the verbal measures 一下
 * and 一会儿 apart from the verb in front: `gàn shénme`, `děng yíhuìr`.
 */
import type { DecodedWord } from "../decode/word.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import type { GroupingRule } from "./rule.js";

/**
 * The tails written apart, in both scripts.
 */
const TAILS: readonly string[] = [
  "什么",
  "什麼",
  "一会儿",
  "一會兒",
  "一会",
  "一會",
  "一下",
];

/**
 * jieba's tag for a set phrase. A phrase with no tag is one too.
 */
const PHRASE_TAGS = new Set(["l", ""]);

/**
 * The 儿 of 儿化, which shares a syllable with the character before it.
 */
const ERHUA = new Set(["儿", "兒"]);

/**
 * Cut a word's reading after its first characters, where 儿化 allows it.
 *
 * A 儿 later in the word has no syllable of its own, so the head's syllables
 * are still one per character as long as no 儿 falls inside the head or
 * straight after it.
 */
function cutAfter(
  word: DecodedWord,
  characters: readonly string[],
  at: number,
): readonly DecodedWord[] | undefined {
  if (characters.slice(0, at + 1).some((character) => ERHUA.has(character))) {
    return undefined;
  }
  const part = (text: string, from: number, to?: number): DecodedWord => ({
    text,
    reading: word.reading.slice(from, to),
    isProperNoun: word.isProperNoun,
    partOfSpeech: word.partOfSpeech,
    isKnown: word.isKnown,
  });
  const head = part(characters.slice(0, at).join(""), 0, at);
  return [
    word.separator === undefined
      ? head
      : { ...head, separator: word.separator },
    part(characters.slice(at).join(""), at),
  ];
}

/**
 * 点儿 after an adjective, *a little more so*, in both scripts.
 */
const A_LITTLE = new Set(["点儿", "點兒"]);

/**
 * Where a word is an adjective and 点儿, the offset of the 点儿.
 *
 * 快点儿 is `kuài diǎnr` (6.1.3 writes 些, 一些, 点儿 and 一点儿 apart from
 * the adjective). jieba holds 快点儿 and 早点儿 as adverbs. The head has to be
 * one character tagged an adjective, which leaves 有点儿 and 差点儿 whole.
 */
function littleMoreAt(
  word: DecodedWord,
  characters: readonly string[],
  dictionary: Dictionary,
): number | undefined {
  const [head = "", ...tail] = characters;
  return word.partOfSpeech === "d" &&
    A_LITTLE.has(tail.join("")) &&
    dictionary.lookup(head)?.partOfSpeech === "a"
    ? 1
    : undefined;
}

/**
 * The parts a set phrase is written in, or the phrase whole.
 */
function phraseParts(
  word: DecodedWord,
  dictionary: Dictionary,
): readonly DecodedWord[] {
  const little = littleMoreAt(word, toCharacters(word.text), dictionary);
  if (little !== undefined) {
    return cutAfter(word, toCharacters(word.text), little) ?? [word];
  }
  if (!PHRASE_TAGS.has(word.partOfSpeech) || !word.isKnown) {
    return [word];
  }
  const tail = TAILS.find(
    (ending) => word.text.endsWith(ending) && word.text !== ending,
  );
  if (tail === undefined) {
    return [word];
  }
  const characters = toCharacters(word.text);
  const at = characters.length - toCharacters(tail).length;
  if (dictionary.lookup(characters.slice(0, at).join("")) === undefined) {
    return [word];
  }
  return cutAfter(word, characters, at) ?? [word];
}

/**
 * 干什么 is `gàn shénme`, 等一会儿 `děng yíhuìr`.
 *
 * Only phrases: 为什么 is tagged a pronoun and stays `wèishénme`, 一会儿 a
 * numeral and 不一会儿 one too. The part in front has to be a word the
 * dictionary holds, so a phrase is never cut through the middle of one.
 */
export const PHRASE_TAILS: GroupingRule = {
  name: "phrase-tails",
  apply: (words, dictionary) =>
    words.flatMap((word) => phraseParts(word, dictionary)),
};
