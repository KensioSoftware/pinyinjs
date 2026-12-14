/**
 * The aspect particles 了, 着 and 过, which attach to the verb in front.
 */
import type { DecodedWord } from "../decode/word.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import { joinBackwards } from "./place-grouping.js";
import type { GroupingRule } from "./rule.js";

/**
 * jieba's tags for the aspect particles 了, 着 and 过.
 */
const ASPECT_TAGS = new Set(["ul", "uz", "ug"]);

/**
 * Whether a word is one an aspect particle can attach to.
 *
 * jieba's verb tags all begin `v`; an adjective takes one too, as 好了 does.
 * Anything else in front of a 了 is a sentence-final 了 rather than an aspect
 * marker, and is written on its own: 我还给你了 is `Wǒ huángěi nǐ le`, not
 * `nǐle`.
 */
function isAspectHost(word: DecodedWord): boolean {
  return word.partOfSpeech.startsWith("v") || word.partOfSpeech === "a";
}

/**
 * jieba's tag for 着 and the catch-all tag it gives thousands of characters.
 *
 * 穿 is tagged `zg`, and so are 很 and 块, which no aspect particle follows. A
 * `zg` word takes 着 alone: 穿着 is `chuānzhe`, the way 看着 is `kànzhe`. 着
 * after a 很 or a 块 does not occur, and 了 after one is sentence-final.
 */
const DURATIVE_TAG = "uz";
const CATCH_ALL_TAG = "zg";

/**
 * The durative particle in both scripts.
 */
const DURATIVE_TEXT = new Set(["着", "著"]);

/**
 * Whether a word is the durative particle.
 *
 * jieba tags 着 `uz` and the 繁體 著 `n`, after 著 `zhù` *a written work*. A 著
 * the decode read neutral `zhe` is the particle whatever its tag.
 */
function isDurative(word: DecodedWord): boolean {
  if (word.partOfSpeech === DURATIVE_TAG) {
    return true;
  }
  const [syllable, ...rest] = word.reading;
  return (
    DURATIVE_TEXT.has(word.text) &&
    rest.length === 0 &&
    syllable?.initial === "zh" &&
    syllable.final === "e" &&
    syllable.tone === NEUTRAL_TONE
  );
}

/**
 * Whether a particle attaches to the word in front of it.
 */
function attachesTo(word: DecodedWord, head: DecodedWord): boolean {
  if (isDurative(word)) {
    return (
      isAspectHost(head) ||
      head.partOfSpeech === CATCH_ALL_TAG ||
      EXPERIENCING.has(head.text)
    );
  }
  return (
    ASPECT_TAGS.has(word.partOfSpeech) &&
    (isAspectHost(head) || isVerbalPreposition(word, head))
  );
}

/**
 * 过 in both scripts, which jieba tags as the aspect particle. Before 着 it
 * is the verb: 过着幸福的生活 is `guòzhe xìngfú de shēnghuó`.
 */
const EXPERIENCING: ReadonlySet<string> = new Set(["过", "過"]);

/**
 * jieba's tag for a preposition, and the tag of 了.
 */
const PREPOSITION_TAG = "p";
const PERFECTIVE_TAG = "ul";

/**
 * Whether a 了 follows a two-character word jieba tags a preposition.
 *
 * 通过 and 经过 are tagged `p` and are verbs as well. No 了 follows a
 * preposition, so the word before one is the verb: 讨论并通过了 is `tǎolùn
 * bìng tōngguòle`.
 */
function isVerbalPreposition(word: DecodedWord, head: DecodedWord): boolean {
  return (
    word.partOfSpeech === PERFECTIVE_TAG &&
    head.partOfSpeech === PREPOSITION_TAG &&
    head.reading.length === 2
  );
}

/**
 * Whether a word is a 了 `le` that could end a sentence.
 *
 * GB/T 16159 6.1.4.4 attaches 了 to its verb, and its note writes apart a 了
 * at the end of a sentence, which is the modal particle as well: 我了解了 is
 * `Wǒ liǎojiě le`, and 他看了三本书 keeps `kànle`. Whether the 了 is the last
 * word before a sentence's closing mark is the caller's to say.
 */
function isSentenceFinalLe(word: DecodedWord): boolean {
  const [syllable, ...rest] = word.reading;
  return (
    word.text === "了" &&
    rest.length === 0 &&
    syllable?.initial === "l" &&
    syllable.final === "e" &&
    syllable.tone === NEUTRAL_TONE
  );
}

/**
 * 了, 着 and 过 attach to the verb in front of them, except a 了 that ends a
 * sentence: 他看了三本书 is `Tā kànle sān běn shū`, and 我了解了。 is `Wǒ
 * liǎojiě le.`
 */
export const ASPECT_PARTICLES: GroupingRule = {
  name: "aspect-particles",
  apply: (words, _dictionary, context) => {
    const last = words.at(-1);
    if (
      last === undefined ||
      context?.endsSentence !== true ||
      !isSentenceFinalLe(last)
    ) {
      return joinBackwards(words, attachesTo);
    }
    return [...joinBackwards(words.slice(0, -1), attachesTo), last];
  },
};
