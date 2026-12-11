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
import { toCharacters } from "../script/characters.js";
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
const MEASURE_WORDS = new Set(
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
 * 一顿 is `yí dùn`: the numeral is written apart from its measure word.
 *
 * Over the 88,866 lines of Tatoeba and zh.wikipedia this splits 4,632 words in
 * the standard tier. The parts keep the decode's readings, and the 一 sandhi
 * comes out the same as before.
 */
export const COUNTED_MEASURES: GroupingRule = {
  name: "counted-measures",
  apply: (words) =>
    words.flatMap((word) =>
      isCount(word) ? (splitAt(word, 1) ?? [word]) : [word],
    ),
};

/**
 * The prefix of an ordinal, in both scripts.
 */
const ORDINAL = "第";

/**
 * The characters the number after 第 is written with.
 */
const ORDINAL_NUMBERS = new Set(
  toCharacters("零〇一二三四五六七八九十百千万萬两兩"),
);

/**
 * Whether characters are all number characters.
 */
function isNumber(characters: readonly string[]): boolean {
  return (
    characters.length > 0 &&
    characters.every((character) => ORDINAL_NUMBERS.has(character))
  );
}

/**
 * Write a 第 word as 第, its number with a hyphen, and a measure word after.
 *
 * 第一 becomes 第 and -一, and 第一次 becomes 第, -一 and 次. A word with
 * anything else after the number is left whole: 第三方 is *a third party* and
 * 第一线 *the front line*. So is one the decode cut through the middle of its
 * number: 第一百五十六 comes as 第一 and 百五十六, and the 一 of 第一 was read
 * as an ordinal's `yī`, which a hyphen would turn into the `yì` of 一百.
 */
function ordinalParts(
  word: DecodedWord,
  next: DecodedWord | undefined,
): readonly DecodedWord[] {
  const characters = toCharacters(word.text);
  const following = toCharacters(next?.text ?? "")[0] ?? "";
  const last = characters.at(-1) ?? "";
  const hasMeasure = characters.length > 2 && MEASURE_WORDS.has(last);
  // A measure word closes the number, so a number after it is another one.
  if (
    characters[0] !== ORDINAL ||
    (!hasMeasure && ORDINAL_NUMBERS.has(following))
  ) {
    return [word];
  }
  const number = characters.slice(1, hasMeasure ? -1 : undefined);
  const split = isNumber(number) ? splitAt(word, 1) : undefined;
  if (split === undefined) {
    return [word];
  }
  const [prefix, rest] = split;
  const counted = hasMeasure ? splitAt(rest, number.length) : [rest];
  /* c8 ignore next 3 -- splitAt only refuses a word the first split took */
  if (counted === undefined) {
    return [word];
  }
  const [hyphenated, ...after] = counted;
  return [prefix, { ...hyphenated, separator: "-" }, ...after];
}

/**
 * 第一 is `dì-yī`: 第 takes a hyphen before the number it orders.
 *
 * GB/T 16159 6.1.3. The number may come as part of the 第 word (第一, 第一次)
 * or as a word of its own after a bare 第 (第 二十三), and either way is joined
 * to it with the hyphen.
 */
export const ORDINAL_HYPHEN: GroupingRule = {
  name: "ordinal-hyphen",
  apply: (words) =>
    words.flatMap((word, at) => {
      const before = words[at - 1];
      if (
        before?.text === ORDINAL &&
        word.separator === undefined &&
        isNumber(toCharacters(word.text))
      ) {
        return [{ ...word, separator: "-" }];
      }
      return ordinalParts(word, words[at + 1]);
    }),
};
