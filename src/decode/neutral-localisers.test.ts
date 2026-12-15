import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertIdentical } from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { check } from "../grade/check.js";
import { convert } from "./convert.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/** Each text converted, in order. */
function converted(texts: readonly string[]): string[] {
  return texts.map((text) => convert(dictionary, text));
}

describe("toneless 方位词", () => {
  it("reads 里 after a noun without a tone", () => {
    // Given 里 after a noun, as GB/T 16159-2012 6.1.1 and 6.1.9 print it
    const texts = ["河里", "商店里摆满了吃的、穿的、用的。"];

    // When each is converted
    // Then 里 is li
    assertArrayEquals(converted(texts), [
      "hé li",
      "Shāngdiàn li bǎimǎnle chī de, chuān de, yòng de.",
    ]);
  });

  it("reads the 面 of a 方位词 without a tone", () => {
    // Given the three examples of 6.1.1 that end in 面
    const texts = ["门外面", "河里面", "火车上面"];

    // When each is converted
    // Then 面 is mian
    assertArrayEquals(converted(texts), [
      "mén wàimian",
      "hé lǐmian",
      "huǒchē shàngmian",
    ]);
  });

  it("keeps the tone of 里 as a measure, a direction and part of a word", () => {
    // Given 里 counting distance, after a preposition and inside 这里
    const texts = ["三里路", "往里走", "这里"];

    // When each is converted
    // Then 里 is lǐ
    assertArrayEquals(converted(texts), ["sān lǐ lù", "wǎng lǐ zǒu", "zhèlǐ"]);
  });

  it("keeps the tone of 面 in a noun", () => {
    // Given nouns that end in 面 and are no 方位词
    const texts = ["对面", "表面"];

    // When each is converted
    // Then 面 is miàn
    assertArrayEquals(converted(texts), ["duìmiàn", "biǎomiàn"]);
  });

  it("keeps both tones when tonelessLocalisers is false", () => {
    // Given 里 after a noun and a 方位词 in 面
    const text = "河里面";

    // When it is converted with the option off
    const written = convert(dictionary, text, { tonelessLocalisers: false });

    // Then the dictionary's tones are written
    assertIdentical(written, "hé lǐmiàn");
  });

  it("keeps both tones in 國語", () => {
    // Given the same phrase in 繁體
    const text = "河裡面";

    // When it is converted for zh-TW
    const written = convert(dictionary, text, { locale: "zh-TW" });

    // Then the tones are kept
    assertIdentical(written, "hé lǐmiàn");
  });

  it("keeps the tone a caller asserts for 里 or 面", () => {
    // Given 河里 and 门外面, which lose a tone without a hint
    // When each is converted with a reading asserted for the localiser, by
    // position and by word
    const written = [
      convert(dictionary, "河里", { readings: [{ at: 1, reading: "lǐ" }] }),
      convert(dictionary, "河里", { readings: { 里: "lǐ" } }),
      convert(dictionary, "门外面", { readings: [{ at: 2, reading: "miàn" }] }),
      convert(dictionary, "门外面", { readings: { 外面: "wài miàn" } }),
    ];

    // Then the asserted tone is written
    assertArrayEquals(written, [
      "hé lǐ",
      "hé lǐ",
      "mén wàimiàn",
      "mén wàimiàn",
    ]);
  });

  it("counts a hinted position from the start of the text", () => {
    // Given two clauses that each end in 里, and a hint for the second
    const text = "河里，山里";

    // When it is converted
    const written = convert(dictionary, text, {
      readings: [{ at: 4, reading: "lǐ" }],
    });

    // Then only the hinted 里 keeps its tone
    assertIdentical(written, "hé li, shān lǐ");
  });

  it("accepts either tone when checking a learner's pinyin", () => {
    // Given 河里 typed with and without the tone
    const typed = ["hé li", "hé lǐ"];

    // When each is checked
    const correct = typed.map(
      (attempt) => check(dictionary, "河里", attempt).isCorrect,
    );

    // Then both are right
    assertArrayEquals(correct, [true, true]);
  });
});
