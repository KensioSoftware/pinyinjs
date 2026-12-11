import {
  dictionaryOf,
  entry,
  reading,
} from "#test/fixtures/decoder-dictionary.js";
import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import type { DecodedWord } from "../decode/word.js";
import { writeSyllable } from "../syllable/syllable.js";
import { PHRASE_TAILS } from "./phrase-tails.js";

function word(text: string, pinyin: string, partOfSpeech: string): DecodedWord {
  return {
    text,
    reading: reading(pinyin),
    isProperNoun: false,
    partOfSpeech,
    isKnown: true,
  };
}

const dictionary = dictionaryOf([
  entry("干", "gàn"),
  entry("等", "děng"),
  entry("为", "wèi"),
  entry("那儿", "nàr"),
]);

/**
 * Each word a rule writes, with its pinyin.
 */
function written(words: readonly DecodedWord[]): readonly string[] {
  return PHRASE_TAILS.apply(words, dictionary).map(
    (result) =>
      `${result.text}:${result.reading.map((syllable) => writeSyllable(syllable)).join("")}`,
  );
}

describe("set phrases with a tail written apart", () => {
  it("writes 什么 apart from a set phrase's verb", () => {
    assertArrayEquals(written([word("干什么", "gàn shén me", "l")]), [
      "干:gàn",
      "什么:shénme",
    ]);
  });

  it("cuts a phrase whose tail ends in 儿化", () => {
    // Given 等一会儿, read in three syllables over four characters
    // When the rule cuts it
    // Then the verb keeps its syllable and the tail keeps the 儿化
    assertArrayEquals(written([word("等一会儿", "děng yí huìr", "")]), [
      "等:děng",
      "一会儿:yíhuìr",
    ]);
  });

  it("leaves a word that is not a set phrase", () => {
    assertArrayEquals(written([word("为什么", "wèi shén me", "r")]), [
      "为什么:wèishénme",
    ]);
  });

  it("leaves a phrase whose head is no dictionary word", () => {
    assertArrayEquals(written([word("说什么", "shuō shén me", "")]), [
      "说什么:shuōshénme",
    ]);
  });

  it("leaves a phrase with 儿化 in its head", () => {
    assertArrayEquals(written([word("那儿一下", "nàr yí xià", "")]), [
      "那儿一下:nàryíxià",
    ]);
  });
});
