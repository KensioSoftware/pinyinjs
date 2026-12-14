import { fileURLToPath } from "node:url";

import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/** Each text converted, in order. */
function converted(texts: readonly string[]): string[] {
  return texts.map((text) => convert(dictionary, text));
}

describe("a verb and its complement", () => {
  it("joins a verb to a one-syllable complement", () => {
    // Given verbs with a result or a direction after them
    const texts = ["打开门", "飞去", "拿来", "变成了"];

    // When each is converted
    // Then the verb and its complement are one word
    assertArrayEquals(converted(texts), [
      "dǎkāi mén",
      "fēiqù",
      "nálái",
      "biànchéngle",
    ]);
  });

  it("reads 为 after a verb as wéi", () => {
    // Given a verb with 为 as its complement
    const texts = ["选为"];

    // When each is converted
    // Then the two are one word and 为 is read in the second tone
    assertArrayEquals(converted(texts), ["xuǎnwéi"]);
  });

  it("writes a two-syllable complement apart", () => {
    // Given verbs with 进来 and 起来 after them
    const texts = ["走进来", "站起来"];

    // When each is converted
    // Then the complement is a word of its own
    assertArrayEquals(converted(texts), ["zǒu jìnlái", "zhàn qǐlai"]);
  });
});

describe("着 between two verbs", () => {
  it("attaches 着 to the first verb", () => {
    // Given entries of a verb, 着 and another word
    const texts = ["走着瞧", "说着话"];

    // When each is converted
    // Then 着 is written with the first and the rest apart
    assertArrayEquals(converted(texts), ["zǒuzhe qiáo", "shuōzhe huà"]);
  });
});

describe("的 and 地 after a phrase", () => {
  it("writes the particle as a word of its own", () => {
    // Given phrases the dictionary holds with their particle
    const texts = ["慢慢地走", "高高兴兴地说", "轻轻的"];

    // When each is converted
    // Then 的 and 地 stand apart
    assertArrayEquals(converted(texts), [
      "mànmàn de zǒu",
      "gāogāoxìngxìng de shuō",
      "qīngqīng de",
    ]);
  });
});

describe("a complement whose reading is asserted", () => {
  it("keeps the reading a caller gave 为", () => {
    // Given 选为 with and without a hint for 为
    const text = "选为代表";

    // When each is converted
    const pinyin = [
      convert(dictionary, text),
      convert(dictionary, text, { readings: { 为: "wèi" } }),
      convert(dictionary, text, { readings: [{ at: 1, reading: "wèi" }] }),
    ];

    // Then only the unhinted 为 is rewritten as wéi
    assertArrayEquals(pinyin, [
      "xuǎnwéi dàibiǎo",
      "xuǎnwèi dàibiǎo",
      "xuǎnwèi dàibiǎo",
    ]);
  });
});

describe("aspect particles after another particle", () => {
  it("attaches 了 to a two-syllable word tagged as a preposition", () => {
    // Given 通过, which jieba tags a preposition
    const texts = ["通过了"];

    // When each is converted
    // Then 了 is written with it
    assertArrayEquals(converted(texts), ["tōngguòle"]);
  });
});
