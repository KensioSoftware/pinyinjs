/**
 * A number and the measure word it counts with, and the 第 of an ordinal.
 *
 * GB/T 16159 6.1.3 writes a numeral apart from its measure word, 一顿饭 `yí
 * dùn fàn`, and joins 第 to the numeral after it with a hyphen, 第一天 `dì-yī
 * tiān`. The decode reads many of these as dictionary words, 一顿 and 第一
 * among them, and the dictionary's tags cannot pick them out: 顿 is tagged as a
 * measure word, 只 as an adverb and 条 as a noun.
 */
import type { DecodedWord } from "../decode/word.js";
import { QUANTITY_CHARACTERS } from "../numerals/characters.js";
import { toCharacters } from "../script/characters.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import type { GroupingRule } from "./rule.js";
import { splitAt } from "./rule.js";

/**
 * The numerals a counted word starts with.
 *
 * 二 is left out, since a count of two takes 两: 二次 is *secondary* and 二代
 * *the second generation*. 半 is left out too, since 半天 and 半年 are words
 * of their own.
 */
const COUNTING_NUMERALS = new Set(toCharacters("一三四五六七八九十两兩几幾"));

/**
 * The measure words written apart from the numeral before them, in both
 * scripts.
 *
 * A list, because the class is closed and the tags do not mark it. Measure
 * words that make another word with 一 are left out: 一口 is also *flatly*,
 * 一道 *together*, 一行 *a party*, 一面 *at the same time*, 一分 is in 十分
 * *very*, and 一手 and 一方 are nouns. 年, 号, 日 and 周 are the number rule's
 * (see `number-grouping.ts`).
 */
export const MEASURE_WORDS = new Set(
  toCharacters(
    "个個只隻条條本张張顿頓次件位天杯碗份句步封支枝段场場遍部片套块塊间間根班双雙门門" +
      "群眼刻篇副头頭声聲代堆股对對排番层層匹束种種列阵陣盏盞卷团團滴叠疊宗局席幕台臺" +
      "尊桩樁则則记記拳脚腳招尺寸岁歲回趟名届屆轮輪章节節课課页頁集辆輛首把棵座所",
  ),
);

/**
 * Numeral and measure pairs written as one word because they are one.
 *
 * 一些 and 一点 are *some* and *a little*, 一下 a verbal measure the standard
 * writes solid. 一点 is also one o'clock, which this leaves alone. 四声 is
 * the four tones.
 */
const LEXICAL_COUNTS = new Set([
  "一些",
  "一點",
  "一点",
  "一下",
  "一切",
  "四声",
  "四聲",
]);

/**
 * Whether a word is a numeral and a measure word, and nothing else.
 */
function isCount(word: DecodedWord): boolean {
  const [numeral, measure, ...rest] = toCharacters(word.text);
  return (
    rest.length === 0 &&
    COUNTING_NUMERALS.has(numeral ?? "") &&
    MEASURE_WORDS.has(measure ?? "") &&
    !LEXICAL_COUNTS.has(word.text)
  );
}

/**
 * 多, which makes a number a rough one: 一百多个 is *a hundred or so*.
 */
const ROUGHLY = "多";

/**
 * What a rough number counts besides the listed measure words. 多年 alone is
 * *many years*, a word, and after a number it is 多 and 年.
 */
const ROUGH_MEASURES = new Set([...MEASURE_WORDS, "年"]);

const GE = new Set(["个", "個"]);
const PERSON = new Set(["个人", "個人"]);

/**
 * Whether a word is a number written in 汉字, such as 一百 or 二十.
 */
function isNumber(word: DecodedWord | undefined): boolean {
  return (
    word !== undefined &&
    toCharacters(word.text).every((character) =>
      QUANTITY_CHARACTERS.has(character),
    )
  );
}

/**
 * Whether a word is 多 and a measure word after a number.
 *
 * 一百多个 is `yībǎi duō gè` (6.1.5.6). The dictionary holds 多个, 多岁,
 * 多年 and 多次 as words, which they are where no number stands in front
 * (多年以来).
 */
function isRoughCount(
  word: DecodedWord,
  previous: DecodedWord | undefined,
): boolean {
  const [rough, measure, ...rest] = toCharacters(word.text);
  return (
    rest.length === 0 &&
    rough === ROUGHLY &&
    ROUGH_MEASURES.has(measure ?? "") &&
    isNumber(previous)
  );
}

/**
 * Whether a 个人 is the measure word and 人 after a rough number.
 *
 * 十多个人 decodes as 十, 多 and 个人, *individual*. The decode's own rule
 * for a counted 个人 stops at a rough number (see `ge-rule.ts`).
 */
function isCountedPerson(
  word: DecodedWord,
  previous: DecodedWord | undefined,
  before: DecodedWord | undefined,
): boolean {
  return (
    PERSON.has(word.text) && previous?.text === ROUGHLY && isNumber(before)
  );
}

/**
 * The parts of a count, with 个 in its fourth tone.
 *
 * The standard prints the measure word 个 as `gè` after any number (两个人
 * `liǎng gè rén`, 一百多个 `yībǎi duō gè`). The dictionary reads it toneless
 * in 多个 and 几个.
 */
function partsOf(word: DecodedWord): readonly DecodedWord[] {
  const parts = splitAt(word, 1);
  if (parts === undefined) {
    return [word];
  }
  return parts.map((part) =>
    GE.has(part.text)
      ? {
          ...part,
          reading: part.reading.map((syllable) =>
            syllable.tone === NEUTRAL_TONE
              ? { ...syllable, tone: 4 }
              : syllable,
          ),
        }
      : part,
  );
}

/**
 * 一顿 is `yí dùn`: the numeral is written apart from its measure word.
 *
 * Over the 88,866 lines of Tatoeba and zh.wikipedia this splits 4,632 words in
 * the standard tier. The parts keep the decode's readings, and the 一 sandhi
 * comes out the same as before. A 个 the dictionary reads toneless inside the
 * word takes its fourth tone (see {@link partsOf}). 多 and a measure word
 * after a number divide the same way.
 */
export const COUNTED_MEASURES: GroupingRule = {
  name: "counted-measures",
  apply: (words) =>
    words.flatMap((word, at) =>
      isCount(word) ||
      isRoughCount(word, words[at - 1]) ||
      isCountedPerson(word, words[at - 1], words[at - 2])
        ? partsOf(word)
        : [word],
    ),
};
