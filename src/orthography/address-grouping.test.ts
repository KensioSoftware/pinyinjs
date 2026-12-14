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

describe("老 and 小 before a surname", () => {
  it("capitalises the prefix and a surname the dictionary flags", () => {
    // Given 老王, whose 王 the dictionary marks a name
    const texts = ["老王来了"];

    // When each is converted
    // Then both take a capital
    assertArrayEquals(converted(texts), ["Lǎo Wáng láile"]);
  });

  it("capitalises a common surname the dictionary leaves unflagged", () => {
    // Given 小刘 and 老张, whose surnames are tagged as other words
    const texts = ["小刘", "老张的车"];

    // When each is converted
    // Then the prefix and the surname both take a capital
    assertArrayEquals(converted(texts), ["Xiǎo Liú", "Lǎo Zhāng de chē"]);
  });

  it("leaves a surname that is a thing as often as a person", () => {
    // Given 小马, a pony, and 老钱, old money
    const texts = ["小马", "我问老钱"];

    // When each is converted
    // Then neither takes a capital
    assertArrayEquals(converted(texts), ["xiǎomǎ", "wǒ wèn lǎo qián"]);
  });
});

describe("a one-character title after a surname", () => {
  it("capitalises the surname before the title", () => {
    // Given surnames with 老, 妈, 兄 and 君 after them
    const texts = ["吴老", "张妈", "丁兄", "张君"];

    // When each is converted
    // Then the surname takes a capital and the title none
    assertArrayEquals(converted(texts), [
      "Wú lǎo",
      "Zhāng mā",
      "Dīng xiōng",
      "Zhāng jūn",
    ]);
  });

  it("capitalises the surname before a post", () => {
    // Given a surname before an accountant and a factory head
    const texts = ["吴会计", "李厂长"];

    // When each is converted
    // Then the surname takes a capital
    assertArrayEquals(converted(texts), ["Wú kuàijì", "Lǐ chǎngzhǎng"]);
  });

  it("leaves a counted measure word alone", () => {
    // Given 张 counting photographs
    const texts = ["两张妈妈的照片"];

    // When each is converted
    // Then 张 takes no capital
    assertArrayEquals(converted(texts), ["liǎng zhāng māma de zhàopiān"]);
  });
});
