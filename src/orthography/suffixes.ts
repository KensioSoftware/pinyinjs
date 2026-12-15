import type { DecodedWord } from "../decode/word.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import { joinBackwards } from "./place-grouping.js";
import type { GroupingRule } from "./rule.js";

/**
 * jieba's tag for a suffix, which is what 们 and 者 are.
 */
const SUFFIX_TAG = "k";

/**
 * A suffix attaches to the word in front of it.
 *
 * 我们 is `wǒmen`, 作者 is `zuòzhě`. Same reasoning as the aspect particles: a
 * suffix that reached the decode as a word of its own was not in the
 * dictionary attached to anything.
 */
export const SUFFIXES: GroupingRule = {
  name: "suffixes",
  apply: (words, dictionary) =>
    joinBackwards(
      words,
      (word, head) =>
        word.partOfSpeech === SUFFIX_TAG ||
        isQualitySuffix(word, head) ||
        isErhuaOf(word, head, dictionary) ||
        isSubstanceSuffix(word, head) ||
        isSpeechOf(word, head),
    ),
};

/**
 * Whether a word is 性 making a quality of the word before it.
 *
 * 科学性 is `kēxuéxìng` (5.5). The word before has to be a noun, verb or
 * adjective of two characters or more, which leaves 性 alone where it is sex
 * or nature after a particle or a lone character.
 */
function isQualitySuffix(word: DecodedWord, head: DecodedWord): boolean {
  return (
    word.text === "性" &&
    !head.isProperNoun &&
    head.reading.length >= 2 &&
    /^[nva]/u.test(head.partOfSpeech)
  );
}

/**
 * The 儿 of 儿化, in both scripts.
 */
const ERHUA = new Set(["儿", "兒"]);
const A_LITTLE = new Set(["点", "點"]);

/**
 * Whether a word is the 儿化 end of a word the dictionary holds without 儿.
 *
 * 脚印儿 is `jiǎoyìnr` (6.1.9). The dictionary holds 脚印 and 印儿 and no
 * 脚印儿, so the decode reads 脚 and 印儿. The two are one word where the
 * characters without the 儿 make a tagged word. 点儿 is left out: it is *a
 * little* after any verb, and 要点儿 is no 要点.
 */
function isErhuaOf(
  word: DecodedWord,
  head: DecodedWord,
  dictionary: Dictionary,
): boolean {
  const characters = toCharacters(word.text);
  const stem = characters.slice(0, -1);
  return (
    stem.length > 0 &&
    ERHUA.has(characters.at(-1) ?? "") &&
    !A_LITTLE.has(stem.join("")) &&
    word.reading.length === stem.length &&
    word.separator === undefined &&
    !head.isProperNoun &&
    (dictionary.lookup(head.text + stem.join(""))?.partOfSpeech ?? "") !== ""
  );
}

/**
 * Whether a word is 素 naming the substance of the noun before it.
 *
 * 鱼腥草素 is `yúxīngcǎosù` (5.3). After a verb 素 is plain food (吃素), so
 * the word before has to be a noun of two characters or more.
 */
function isSubstanceSuffix(word: DecodedWord, head: DecodedWord): boolean {
  return (
    word.text === "素" &&
    !head.isProperNoun &&
    head.reading.length >= 2 &&
    head.partOfSpeech === "n"
  );
}

/**
 * Whether a word is 话 naming the speech of the place before it.
 *
 * 广东话 is `Guǎngdōnghuà` and 上海话 `Shànghǎihuà` (6.3.3): one proper noun.
 */
function isSpeechOf(word: DecodedWord, head: DecodedWord): boolean {
  return (
    (word.text === "话" || word.text === "話") &&
    head.isProperNoun &&
    head.partOfSpeech === "ns" &&
    head.reading.length >= 2
  );
}
