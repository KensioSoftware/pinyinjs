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

describe("an interjection standing alone", () => {
  it("reads 啊 by the mark after it", () => {
    // Given 啊 alone, before a comma, an exclamation mark and a question mark
    const texts = ["啊", "啊，是你", "啊！真美！", "啊？你说什么"];

    // When each is converted
    // Then it is said in surprise, exclaimed and asked
    assertArrayEquals(converted(texts), [
      "ā",
      "ā, shì nǐ",
      "À! Zhēn měi!",
      "Á? Nǐ shuō shénme",
    ]);
  });

  it("reads 嗯 as ńg and 哼 as hng", () => {
    // Given the two examples of GB/T 16159-2012 6.1.10
    const texts = ["嗯，你说什么？", "哼，走着瞧吧！"];

    // When each is converted
    // Then each interjection has the spelling the standard prints
    assertArrayEquals(converted(texts), [
      "Ńg, nǐ shuō shénme?",
      "Hng, zǒuzhe qiáo ba!",
    ]);
  });

  it("leaves the particle and the verb inside a longer run", () => {
    // Given 啊 closing a sentence and 哼 as the verb to hum
    const texts = ["好啊！", "他哼着歌。"];

    // When each is converted
    // Then 啊 is toneless and 哼 is hēng
    assertArrayEquals(converted(texts), ["Hǎo a!", "Tā hēngzhe gē."]);
  });

  it("looks past a space for the word beside 啊", () => {
    // Given 啊 with a space between it and the word in front
    const texts = ["好 啊！", "啊 ！"];

    // When each is converted
    // Then the first is the particle and the second the interjection
    assertArrayEquals(converted(texts), ["Hǎo a!", "À !"]);
  });

  it("leaves a 啊 that follows Latin letters", () => {
    // Given 啊 after a name written in Latin letters
    const text = "Tom啊！";

    // When it is converted
    const written = convert(dictionary, text);

    // Then the 啊 is the toneless particle
    assertIdentical(written, "Toma!");
  });

  it("keeps a reading the caller asserted", () => {
    // Given 啊 alone with its reading given as a hint
    const text = "啊！";

    // When it is converted with the hint
    const written = convert(dictionary, text, { readings: { 啊: "ǎ" } });

    // Then the hint is written
    assertIdentical(written, "Ǎ!");
  });
});
