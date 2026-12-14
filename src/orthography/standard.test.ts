import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertGreaterThanOrEqual } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { STANDARD_EXAMPLES } from "#test/fixtures/gbt16159/examples.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/** Each text converted, in order. */
function converted(texts: readonly string[]): string[] {
  return texts.map((text) => convert(dictionary, text));
}

describe("the worked examples of GB/T 16159-2012", () => {
  it("writes at least as many the standard's way as it did when last measured", () => {
    // Given the examples the standard prints in clauses 5.1 to 6.5
    // When each is converted with the citation tones of 一 and 不 (6.5.2)
    const matched = STANDARD_EXAMPLES.filter((example) =>
      example.pinyin.includes(
        convert(dictionary, example.text, { sandhi: { yiBu: false } }),
      ),
    );

    // Then no fewer match than the 311 of 387 that `pnpm standard` reported
    assertGreaterThanOrEqual(matched.length, 311);
  });
});

describe("suffixes", () => {
  it("joins 性 to the word it makes a quality of", () => {
    // Given 科学性, which the dictionary lacks, and 可靠性, which it holds
    const texts = ["科学性", "可靠性"];

    // When each is converted
    // Then each is one word
    assertArrayEquals(converted(texts), ["kēxuéxìng", "kěkàoxìng"]);
  });

  it("joins 话 to the place whose speech it names", () => {
    // Given the speech of two places
    const texts = ["上海话", "广东话"];

    // When each is converted
    // Then each is one proper noun
    assertArrayEquals(converted(texts), ["Shànghǎihuà", "Guǎngdōnghuà"]);
  });
});

describe("listed names", () => {
  it("capitalises a dynasty and its history", () => {
    // Given dynasties the dictionary writes in lower case
    const texts = ["唐朝", "清代", "明史"];

    // When each is converted
    // Then each takes a capital
    assertArrayEquals(converted(texts), ["Tángcháo", "Qīngdài", "Míngshǐ"]);
  });

  it("writes a stand-in name as a surname and a given name", () => {
    // Given 张三 and 李四
    const texts = ["张三李四", "王麻子"];

    // When each is converted
    // Then each part takes a capital
    assertArrayEquals(converted(texts), ["Zhāng Sān Lǐ Sì", "Wáng Mázi"]);
  });
});

describe("quotation and title marks", () => {
  it("sets a mark off from the word outside it", () => {
    // Given a quotation and a title inside a sentence
    const texts = ["他说“好”吗", "看《红楼梦》了"];

    // When each is converted
    // Then a space stands outside each mark and none inside
    assertArrayEquals(converted(texts), [
      "tā shuō “hǎo” ma",
      "kàn 《Hónglóu Mèng》 le",
    ]);
  });
});
