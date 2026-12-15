import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertIdentical } from "@kensio/smartass";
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

describe("the words inside a set phrase", () => {
  it("writes a phrase no source tags by its words", () => {
    // Given phrases the full tier holds as one entry
    const texts = ["为人民服务", "团结就是力量", "他不打高尔夫球。"];

    // When each is converted
    // Then every word inside is written apart
    assertArrayEquals(converted(texts), [
      "wèi rénmín fúwù",
      "tuánjié jiùshì lìliang",
      "Tā bù dǎ gāo'ěrfūqiú.",
    ]);
  });

  it("groups the parts like any other words", () => {
    // Given a phrase holding 一个 twice
    const text = "一个接一个";

    // When it is converted
    const written = convert(dictionary, text);

    // Then each numeral is apart from its measure word
    assertIdentical(written, "yī gè jiē yī gè");
  });

  it("leaves a transliteration and a noun with a suffix whole", () => {
    // Given a transliterated name and nouns ending in a suffix
    const texts = ["布尔什维克", "乐观主义者", "骨质疏松症"];

    // When each is converted
    // Then none is divided
    assertArrayEquals(converted(texts), [
      "bù'ěrshíwéikè",
      "lèguānzhǔyìzhě",
      "gǔzhìshūsōngzhèng",
    ]);
  });

  it("leaves a saying whose parts are another entry for it", () => {
    // Given 羊毛出在羊身上, which holds the entry 毛出在羊身上
    const text = "羊毛出在羊身上";

    // When it is converted
    const written = convert(dictionary, text);

    // Then it is not divided into 羊 and that entry
    assertIdentical(written, "yángmáochūzàiyángshēnshàng");
  });

  it("leaves a four-character idiom to the idiom rules", () => {
    // Given a 成语 of four characters
    const text = "不亦乐乎";

    // When it is converted
    const written = convert(dictionary, text);

    // Then it is one word
    assertIdentical(written, "bùyìlèhū");
  });
});
