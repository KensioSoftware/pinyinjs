import { dictionaryOf, reading } from "#test/fixtures/decoder-dictionary.js";
import {
  assertArrayEquals,
  assertIdentical,
  assertNonNullable,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import type { DecodedWord } from "../decode/word.js";
import { COMPASS_PAIR } from "./compass.js";
import { COUNTED_MEASURES } from "./measure-words.js";
import { ORDINAL_HYPHEN } from "./ordinals.js";
import type { GroupingRule } from "./rule.js";

function word(text: string, pinyin: string, partOfSpeech = "m"): DecodedWord {
  return {
    text,
    reading: reading(pinyin),
    isProperNoun: false,
    partOfSpeech,
    isKnown: true,
  };
}

const dictionary = dictionaryOf([]);

/**
 * The words a rule writes, with a hyphen before any it joins with one.
 */
function written(
  rule: GroupingRule,
  words: readonly DecodedWord[],
): readonly string[] {
  return rule
    .apply(words, dictionary)
    .map((result) => `${result.separator ?? ""}${result.text}`);
}

describe("counted measure words", () => {
  it("splits a numeral from its measure word", () => {
    assertArrayEquals(
      written(COUNTED_MEASURES, [word("一顿", "yī dùn"), word("饭", "fàn")]),
      ["一", "顿", "饭"],
    );
  });

  it("leaves a word that is not a count", () => {
    assertArrayEquals(
      written(COUNTED_MEASURES, [
        word("一些", "yī xiē"),
        word("十分", "shí fēn"),
        word("二次", "èr cì"),
        word("一顿饭", "yī dùn fàn"),
      ]),
      ["一些", "十分", "二次", "一顿饭"],
    );
  });

  it("leaves a word whose reading cannot be cut", () => {
    assertArrayEquals(written(COUNTED_MEASURES, [word("一个", "yī")]), [
      "一个",
    ]);
  });
});

describe("the ordinal hyphen", () => {
  it("hyphenates 第 and its number", () => {
    assertArrayEquals(written(ORDINAL_HYPHEN, [word("第一", "dì yī")]), [
      "第",
      "-一",
    ]);
  });

  it("writes a measure word after the number apart", () => {
    assertArrayEquals(written(ORDINAL_HYPHEN, [word("第一次", "dì yī cì")]), [
      "第",
      "-一",
      "次",
    ]);
  });

  it("hyphenates a bare 第 to the number after it", () => {
    assertArrayEquals(
      written(ORDINAL_HYPHEN, [word("第", "dì"), word("十二", "shí èr")]),
      ["第", "-十二"],
    );
  });

  it("leaves a 第 word with more than a number in it", () => {
    assertArrayEquals(
      written(ORDINAL_HYPHEN, [
        word("第三方", "dì sān fāng"),
        word("第", "dì"),
        word("一线", "yī xiàn"),
      ]),
      ["第三方", "第", "一线"],
    );
  });

  it("hyphenates an ordinal with its measure before a number word", () => {
    assertArrayEquals(
      written(ORDINAL_HYPHEN, [word("第一次", "dì yī cì"), word("一", "yī")]),
      ["第", "-一", "次", "一"],
    );
  });

  it("cuts an ordinal the decode cut through its number", () => {
    // 第一百五十六 is `dì-yībǎi wǔshíliù` (6.1.5.3 and 6.1.5.1).
    assertArrayEquals(
      written(ORDINAL_HYPHEN, [
        word("第一", "dì yī"),
        word("百五十六", "bǎi wǔ shí liù"),
      ]),
      ["第", "-一百", "五十六"],
    );
  });
});

describe("the compass pair", () => {
  it("joins 东 and 西 read with full tones", () => {
    const [joined, ...rest] = COMPASS_PAIR.apply(
      [
        { ...word("东", "dōng", "ns"), isProperNoun: true },
        word("西", "xī", "f"),
        word("走向", "zǒu xiàng", "v"),
      ],
      dictionary,
    );
    assertNonNullable(joined);
    assertIdentical(joined.text, "东西");
    assertIdentical(joined.isProperNoun, false);
    assertIdentical(rest.length, 1);
  });

  it("leaves a neutral 西 apart", () => {
    assertArrayEquals(
      written(COMPASS_PAIR, [word("东", "dōng"), word("西", "xi")]),
      ["东", "西"],
    );
  });
});
