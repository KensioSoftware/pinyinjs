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

describe("the words inside a long dictionary entry", () => {
  it("divides a four-character noun into its two words", () => {
    // Given nouns the dictionary holds as one entry
    const texts = ["无缝钢管", "有限公司"];

    // When each is converted
    // Then each is written as two words
    assertArrayEquals(converted(texts), ["wúfèng gāngguǎn", "yǒuxiàn gōngsī"]);
  });

  it("divides a longer entry at each word", () => {
    // Given entries of five characters and more
    const texts = ["环境保护规划", "国民生产总值"];

    // When each is converted
    // Then every word inside is written apart
    assertArrayEquals(converted(texts), [
      "huánjìng bǎohù guīhuà",
      "guómín shēngchǎn zǒngzhí",
    ]);
  });

  it("leaves an entry whose first three characters are a word", () => {
    // Given 研究生院, which holds 研究生, and 古生物学家, which ends in a suffix
    const texts = ["研究生院", "古生物学家"];

    // When each is converted
    // Then neither is divided
    assertArrayEquals(converted(texts), ["yánjiūshēngyuàn", "gǔshēngwùxuéjiā"]);
  });

  it("leaves a reduplication and a 成语 whole", () => {
    // Given an AABB noun, and a 成语 tagged as a noun whose half is no word elsewhere
    const texts = ["世世代代", "急景流年"];

    // When each is converted
    // Then both stay solid
    assertArrayEquals(converted(texts), ["shìshìdàidài", "jíyǐngliúnián"]);
  });
});
