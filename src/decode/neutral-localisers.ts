/**
 * Where a 方位词 loses its tone.
 *
 * GB/T 16159-2012 prints 里 after a noun without a tone (河里 `hé li`, 商店里
 * `shāngdiàn li`) and the 面 of a two-syllable 方位词 the same way (上面
 * `shàngmian`, 外面 `wàimian`, 里面 `lǐmian`). The dictionary reads 里 `lǐ`
 * wherever it stands alone, and its sources disagree about 面 from word to
 * word: 后面 is `hòumian` and 上面 `shàngmiàn`.
 *
 * The standard is not consistent either. It prints 前面 `qiánmiàn` once, and
 * 心里, one word, `xīnlǐ`. This pass follows the majority of its examples,
 * and leaves a word such as 心里 or 家里 to the dictionary.
 *
 * 國語 keeps the tone, so the pass is for 普通话 only.
 */
import { toCharacters } from "../script/characters.js";
import type { Locale } from "../script/script.js";
import type { Syllable } from "../syllable/syllable.js";
import { withToneless } from "./bu-complements.js";
import type { DecodedWord } from "./word.js";

/**
 * 里 standing as a word of its own, in each form it is written in.
 */
const INSIDE = new Set(["里", "裡", "裏"]);

/**
 * The tag prefix jieba gives a noun, a place name among them.
 */
const NOUN_TAG = "n";

/**
 * The first halves of the 方位词 that end in 面.
 *
 * 对面, 表面 and 方面 are nouns with a 面 that keeps its tone, and are not
 * listed.
 */
const SIDES = new Set(toCharacters("上下前后後里裡裏外"));
const FACE = "面";

/**
 * Whether a word is 里 after a noun.
 *
 * 三里路 counts in 里 and 往里走 walks inwards. Only a noun in front makes it
 * the *in* of 河里. A 里 written with a hyphen in front belongs to a word
 * another rule divided, and keeps its tone.
 */
function isInsideNoun(
  word: DecodedWord,
  before: DecodedWord | undefined,
): boolean {
  return (
    INSIDE.has(word.text) &&
    before?.partOfSpeech.startsWith(NOUN_TAG) === true &&
    word.separator === undefined
  );
}

/**
 * Whether a word is a 方位词 of two characters ending in 面.
 */
function isSide(word: DecodedWord): boolean {
  const [side = "", face, ...rest] = toCharacters(word.text);
  return rest.length === 0 && SIDES.has(side) && face === FACE;
}

/**
 * The readings of a run's words with the tone taken off 里 after a noun and
 * off the 面 of a 方位词.
 *
 * `readings` holds one reading per word, which may be a locale's, and a word
 * whose reading does not line up with its characters is left alone.
 */
export function neutraliseLocalisers(
  words: readonly DecodedWord[],
  readings: readonly (readonly Syllable[])[],
  locale: Locale,
  isToneless = true,
): readonly (readonly Syllable[])[] {
  if (locale !== "zh-CN" || !isToneless) {
    return readings;
  }
  return readings.map((reading, index) => {
    const word = words[index];
    /* c8 ignore next 3 -- readings is built by mapping over these same words */
    if (word === undefined) {
      return reading;
    }
    if (toCharacters(word.text).length !== reading.length) {
      return reading;
    }
    if (isInsideNoun(word, words[index - 1])) {
      return withToneless(reading, 0);
    }
    return isSide(word) ? withToneless(reading, 1) : reading;
  });
}
