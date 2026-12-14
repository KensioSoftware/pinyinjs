import type { DecodedWord } from "../decode/word.js";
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
  apply: (words) =>
    joinBackwards(
      words,
      (word, head) =>
        word.partOfSpeech === SUFFIX_TAG ||
        isQualitySuffix(word, head) ||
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
