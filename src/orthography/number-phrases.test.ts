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

describe("a number above a hundred", () => {
  it("closes a word at each of 百, 千, 万 and 亿", () => {
    // Given numbers with several places
    const texts = ["三百五十六", "一千零一", "三亿五千万", "十三亿"];

    // When each is converted
    // Then each place ends a word, and 万 and 亿 stand apart after a number of two digits or more
    assertArrayEquals(converted(texts), [
      "sānbǎi wǔshíliù",
      "yìqiān líng yī",
      "sānyì wǔqiān wàn",
      "shísān yì",
    ]);
  });

  it("cuts an ordinal the same way after its hyphen", () => {
    // Given ordinals short and long
    const texts = ["第十三", "第三百五十六"];

    // When each is converted
    // Then 第 takes a hyphen and the number is cut at its hundreds
    assertArrayEquals(converted(texts), ["dì-shísān", "dì-sānbǎi wǔshíliù"]);
  });

  it("cuts a number read from Arabic numerals the same way", () => {
    // Given numbers written in digits
    const texts = ["有356个人", "共1234567元", "增长了12.5%"];

    // When each is converted
    // Then each is cut as its 汉字 would be
    assertArrayEquals(converted(texts), [
      "yǒu sānbǎi wǔshíliù gè rén",
      "gòng yìbǎi èrshísān wàn sìqiān wǔbǎi liùshíqī yuán",
      "zēngzhǎngle bǎi fēn zhī shí'èr diǎn wǔ",
    ]);
  });
});

describe("a rough number", () => {
  it("writes a hyphen between two neighbouring digits", () => {
    // Given rough counts
    const texts = ["五六十个", "七八个人", "十二三岁"];

    // When each is converted
    // Then the two digits take a hyphen
    assertArrayEquals(converted(texts), [
      "wǔ-liùshí gè",
      "qī-bā gè rén",
      "shí'èr-sān suì",
    ]);
  });
});

describe("fractions and decimals", () => {
  it("writes a fraction a word at a time", () => {
    // Given fractions and a mixed number
    const texts = ["三分之一", "百分之五", "一又二分之一"];

    // When each is converted
    // Then 分 and 之 are words of their own, and the 一 after 之 keeps its tone
    assertArrayEquals(converted(texts), [
      "sān fēn zhī yī",
      "bǎi fēn zhī wǔ",
      "yí yòu èr fēn zhī yī",
    ]);
  });

  it("writes a decimal with a word for each digit after the point", () => {
    // Given a decimal in 汉字
    const texts = ["三点一四"];

    // When each is converted
    // Then 点 and each digit stand apart
    assertArrayEquals(converted(texts), ["sān diǎn yī sì"]);
  });
});

describe("a noun the dictionary joined to its measure word", () => {
  it("writes 个 apart from 人 after a number", () => {
    // Given counted people
    const texts = ["三个人", "十几个人"];

    // When each is converted
    // Then the number, 个 and 人 are three words
    assertArrayEquals(converted(texts), ["sān gè rén", "shíjǐ gè rén"]);
  });
});

describe("一 after 之", () => {
  it("counts the number word it opens after 分之", () => {
    // Given a hundred per cent, and fractions that end in 一
    const texts = ["百分之一百", "三分之一", "百分之一"];

    // When each is converted
    // Then the 一 of 一百 changes its tone and a numerator keeps its own
    assertArrayEquals(converted(texts), [
      "bǎi fēn zhī yìbǎi",
      "sān fēn zhī yī",
      "bǎi fēn zhī yī",
    ]);
  });
});

describe("an ordinal in the hundreds of millions", () => {
  it("hyphenates 第 with a number that ends in 亿", () => {
    // Given the hundred-millionth, in both scripts
    const texts = ["第一亿个", "第一億個"];

    // When each is converted
    // Then 亿 is part of the ordinal's number
    assertArrayEquals(converted(texts), ["dì-yīyì gè", "dì-yīyì gè"]);
  });
});
