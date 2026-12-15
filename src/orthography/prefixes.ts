/**
 * The one-syllable prefixes written solid with the noun after them.
 */
import type { DecodedWord } from "../decode/word.js";
import { QUANTITY_CHARACTERS } from "../numerals/characters.js";
import { toCharacters } from "../script/characters.js";
import { type GroupingRule, join } from "./rule.js";

/**
 * The prefixes, in both scripts: 副 *deputy*, 非 *non-* and 反 *anti-*.
 *
 * GB/T 16159-2012 5.5 lists 副, 总, 非, 反, 超, 老, 阿, 可, 无 and 半. The
 * dictionary holds the common words each makes (副部长, 非金属, 超声波). These
 * three are the ones that are seldom anything else before a noun. 总 is also
 * *always*, 老 *old*, 无 *to lack* and 半 *half*, each a word of its own in
 * front of a noun.
 */
const PREFIXES = new Set(["副", "非", "反"]);

/**
 * The words whose last character puts a measure word after them: 这副眼镜.
 */
const POINTING = new Set(toCharacters("这這那哪每几幾半"));

/**
 * Whether a word counts what follows, making a 副 after it the measure word
 * of 一副手套 and 这副眼镜.
 *
 * A number is numerals throughout. 星期一 ends in one and counts nothing, so
 * 星期一副总工程师来访 keeps its deputy.
 */
function isCounting(before: DecodedWord | undefined): boolean {
  const characters = toCharacters(before?.text ?? "");
  return (
    POINTING.has(characters.at(-1) ?? "") ||
    (characters.length > 0 &&
      characters.every((character) => QUANTITY_CHARACTERS.has(character)))
  );
}

/**
 * What closes the frame 非…不可, *must*: 非证明这点不可 negates nothing.
 */
const MUST = new Set(["不可", "不行", "不成"]);
const FEI = "非";

/**
 * The tag prefix jieba gives a noun.
 */
const NOUN_TAG = "n";

/**
 * The tag prefix jieba gives an adjective.
 */
const ADJECTIVE_TAG = "a";

/**
 * Whether a 非 is the *is not* of a saying, as in 客气非朋友 and
 * 有恩不报非丈夫.
 *
 * The noun closes the run, and the word in front of 非 is a noun or an
 * adjective, the subject of the saying. A verb or a preposition in front
 * takes 非 and its noun as an object (招收非会员), and the prefix is kept.
 */
function isCopula(
  before: DecodedWord | undefined,
  rest: readonly DecodedWord[],
): boolean {
  const tag = before?.partOfSpeech ?? "";
  return (
    rest.length === 0 &&
    (tag.startsWith(NOUN_TAG) || tag.startsWith(ADJECTIVE_TAG))
  );
}

/**
 * Whether a word is a prefix on the noun after it.
 *
 * The noun has to be a common noun of two characters or more. A single
 * character after 非 or 反 is as often a clause (非人所能).
 */
function isPrefixOf(
  word: DecodedWord,
  noun: DecodedWord | undefined,
  before: DecodedWord | undefined,
  rest: readonly DecodedWord[],
): boolean {
  if (
    word.text === FEI &&
    (rest.some((later) => MUST.has(later.text)) || isCopula(before, rest))
  ) {
    return false;
  }
  return (
    PREFIXES.has(word.text) &&
    word.reading.length === 1 &&
    noun !== undefined &&
    noun.separator === undefined &&
    noun.isKnown &&
    !noun.isProperNoun &&
    noun.partOfSpeech.startsWith(NOUN_TAG) &&
    toCharacters(noun.text).length > 1 &&
    !isCounting(before)
  );
}

/**
 * 副总工程师 is `fùzǒnggōngchéngshī` and 非业务人员 `fēiyèwù rényuán`.
 *
 * The prefix joins the word after it and no more, so a compound already
 * divided keeps its other words: 反弹道导弹 is `fǎndàndào dǎodàn`.
 */
export const PREFIXES_JOINED: GroupingRule = {
  name: "prefixes",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    for (let at = 0; at < words.length; at++) {
      const word = words[at];
      /* c8 ignore next 3 -- at is inside words */
      if (word === undefined) {
        continue;
      }
      const noun = words[at + 1];
      if (
        noun !== undefined &&
        isPrefixOf(word, noun, words[at - 1], words.slice(at + 2))
      ) {
        // The noun's flags carry, since the prefix makes a noun of a noun.
        grouped.push({ ...join(word, noun), partOfSpeech: noun.partOfSpeech });
        at += 1;
        continue;
      }
      grouped.push(word);
    }
    return grouped;
  },
};
