import {
  dictionaryOf,
  entry,
  reading,
} from "#test/fixtures/decoder-dictionary.js";
import {
  assertArrayEquals,
  assertIdentical,
  assertNonNullable,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import type { DecodedWord } from "../decode/word.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import { DOUBLED_SYLLABLE } from "./doubled-syllable.js";
import { AABB_REDUPLICATION } from "./reduplication.js";

/**
 * A decoded word, with the fields the rules read.
 */
function word(
  text: string,
  pinyin: string,
  flags: {
    readonly isProperNoun?: boolean;
    readonly isKnown?: boolean;
    readonly partOfSpeech?: string;
  } = {},
): DecodedWord {
  const { isProperNoun = false, isKnown = true, partOfSpeech = "" } = flags;
  return {
    text,
    reading: reading(pinyin),
    isProperNoun,
    partOfSpeech,
    isKnown,
  };
}

const dictionary = dictionaryOf([entry("干", "gān"), entry("净", "jìng")]);

/**
 * How a rule writes a run: the words it leaves, with their separators.
 */
function written(
  rule: typeof AABB_REDUPLICATION,
  words: readonly DecodedWord[],
): readonly string[] {
  return rule
    .apply(words, dictionary)
    .map((result) => `${result.separator ?? ""}${result.text}`);
}

describe("reduplication", () => {
  describe("AABB", () => {
    it("leaves a four-character AABB word solid", () => {
      // GB/T 16159-2012 5.4 dropped the hyphen the 1996 edition wrote.
      assertArrayEquals(
        written(AABB_REDUPLICATION, [word("干干净净", "gān gān jìng jìng")]),
        ["干干净净"],
      );
    });

    it("joins an AABB the decode cut through its first half", () => {
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("来", "lái"),
          word("来", "lái"),
          word("往往", "wǎng wǎng"),
        ]),
        ["来来往往"],
      );
    });

    it("joins an AABB the decode cut through both halves", () => {
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("清", "qīng"),
          word("清楚", "qīng chu"),
          word("楚", "chǔ"),
        ]),
        ["清清楚楚"],
      );
    });

    it("keeps the words either side of a joined AABB", () => {
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("他", "tā"),
          word("说", "shuō"),
          word("说", "shuō"),
          word("笑笑", "xiào xiào"),
          word("的", "de"),
        ]),
        ["他", "说说笑笑", "的"],
      );
    });

    it("leaves four of the same character alone", () => {
      // A and B have to differ for there to be two halves.
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("丁", "dīng"),
          word("丁", "dīng"),
          word("丁丁", "dīng dīng"),
        ]),
        ["丁", "丁", "丁丁"],
      );
    });

    it("leaves a run with a proper noun in it alone", () => {
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("斯", "sī", { isProperNoun: true }),
          word("斯", "sī"),
          word("文文", "wén wén"),
        ]),
        ["斯", "斯", "文文"],
      );
    });

    it("leaves two words of two characters alone, since they are two words", () => {
      // 爸爸妈妈 is `bàba māma`, not a reduplication of 爸妈.
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("爸爸", "bà ba"),
          word("妈妈", "mā ma"),
        ]),
        ["爸爸", "妈妈"],
      );
    });

    it("leaves a reading that is not one syllable per character alone", () => {
      const erhua: DecodedWord = {
        text: "点点",
        reading: reading("diǎnr"),
        isProperNoun: false,
        partOfSpeech: "",
        isKnown: true,
      };
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("花", "huā"),
          word("花", "huā"),
          erhua,
        ]),
        ["花", "花", "点点"],
      );
    });

    it("leaves words a hyphen already separates alone", () => {
      const hyphenated: DecodedWord = {
        ...word("往往", "wǎng wǎng"),
        separator: "-",
      };
      assertArrayEquals(
        written(AABB_REDUPLICATION, [
          word("来", "lái"),
          word("来", "lái"),
          hyphenated,
        ]),
        ["来", "来", "-往往"],
      );
    });
  });

  describe("a doubled syllable", () => {
    it("joins a doubled verb and reads the repeat in the neutral tone", () => {
      const [doubled] = DOUBLED_SYLLABLE.apply(
        [
          word("说", "shuō", { partOfSpeech: "v" }),
          word("说", "shuō", { partOfSpeech: "v" }),
        ],
        dictionary,
      );
      assertNonNullable(doubled);
      assertIdentical(doubled.text, "说说");
      assertArrayEquals(
        doubled.reading.map((syllable) => syllable.tone),
        [1, 5],
      );
    });

    it("joins a doubled measure word and keeps both tones", () => {
      const [doubled] = DOUBLED_SYLLABLE.apply(
        [
          word("条", "tiáo", { partOfSpeech: "q" }),
          word("条", "tiáo", { partOfSpeech: "q" }),
        ],
        dictionary,
      );
      assertNonNullable(doubled);
      assertIdentical(doubled.text, "条条");
      assertArrayEquals(
        doubled.reading.map((syllable) => syllable.tone),
        [2, 2],
      );
    });

    it("leaves a doubled particle or pronoun alone", () => {
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("的", "de", { partOfSpeech: "uj" }),
          word("的", "de", { partOfSpeech: "uj" }),
        ]),
        ["的", "的"],
      );
    });

    it("leaves a doubled verb that takes another verb alone", () => {
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("是", "shì", { partOfSpeech: "v" }),
          word("是", "shì", { partOfSpeech: "v" }),
        ]),
        ["是", "是"],
      );
    });

    it("leaves two digits alone", () => {
      // 九九 in 一九九八年 is two digits of a year.
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("九", "jiǔ", { partOfSpeech: "m" }),
          word("九", "jiǔ", { partOfSpeech: "m" }),
        ]),
        ["九", "九"],
      );
    });

    it("leaves a repeated two-character word as two words", () => {
      // 研究研究 is `yánjiū yánjiū` (5.4).
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("研究", "yán jiū", { partOfSpeech: "v" }),
          word("研究", "yán jiū", { partOfSpeech: "v" }),
        ]),
        ["研究", "研究"],
      );
    });

    it("leaves a doubled proper noun or unknown character alone", () => {
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("丁", "dīng", { partOfSpeech: "n", isProperNoun: true }),
          word("丁", "dīng", { partOfSpeech: "n", isProperNoun: true }),
          word("㐀", "qiū", { partOfSpeech: "n", isKnown: false }),
          word("㐀", "qiū", { partOfSpeech: "n", isKnown: false }),
        ]),
        ["丁", "丁", "㐀", "㐀"],
      );
    });

    it("joins only the first pair of a character said three times", () => {
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("好", "hǎo", { partOfSpeech: "a" }),
          word("好", "hǎo", { partOfSpeech: "a" }),
          word("好", "hǎo", { partOfSpeech: "a" }),
        ]),
        ["好好", "好"],
      );
    });

    it("leaves a verb apart from the name part before it", () => {
      // Given the given name 笑 and then the verb 笑
      const words = [
        word("笑", "xiào", { partOfSpeech: "nr", isProperNoun: true }),
        word("笑", "xiào", { partOfSpeech: "v" }),
      ];

      // When the rule is applied
      // Then the two stay separate words
      assertArrayEquals(written(DOUBLED_SYLLABLE, words), ["笑", "笑"]);
    });

    it("keeps the tone a caller asserted for the second syllable", () => {
      // Given 说说 with the second 说 hinted, after one other character
      const words = [
        word("我", "wǒ", { partOfSpeech: "r" }),
        word("说", "shuō", { partOfSpeech: "v" }),
        word("说", "shuō", { partOfSpeech: "v" }),
      ];
      const context = { before: [], after: [], hinted: new Set([2]) };

      // When the rule is applied with and without the hint
      const hinted = DOUBLED_SYLLABLE.apply(words, dictionary, context);
      const unhinted = DOUBLED_SYLLABLE.apply(words, dictionary);

      // Then only the unhinted pair reads its second syllable neutral
      assertArrayEquals(
        [hinted, unhinted].map((result) => result[1]?.reading[1]?.tone),
        [1, NEUTRAL_TONE],
      );
    });

    it("leaves a different word after a syllable alone", () => {
      assertArrayEquals(
        written(DOUBLED_SYLLABLE, [
          word("看", "kàn", { partOfSpeech: "v" }),
          word("书", "shū", { partOfSpeech: "n" }),
        ]),
        ["看", "书"],
      );
    });
  });
});
