import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertStringIncludes } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const full = await loadDictionary(fileSource(dataDirectory), "full");

/** How a list of texts converts in the full tier. */
function convertAll(texts: readonly string[]): string[] {
  return texts.map((text) => convert(full, text));
}

describe("a given name before a title", () => {
  it("is written as a name after a surname", () => {
    // Given a surname, a given name the dictionary lacks, and a title, in
    // either script
    const texts = [
      "请你告诉李民先生。",
      "王小明同学来了。",
      "何伟先生说好。",
      "請你告訴王小明同學。",
    ];

    // When each is converted
    // Then the given name is capitalised, and two characters of it joined
    assertArrayEquals(convertAll(texts), [
      "Qǐng nǐ gàosu Lǐ Mín xiānsheng.",
      "Wáng Xiǎomíng tóngxué lái le.",
      "Hé Wěi xiānsheng shuōhǎo.",
      "Qǐng nǐ gàosu Wáng Xiǎomíng tóngxué.",
    ]);
  });

  it("leaves a word before a title that is no given name", () => {
    // Given a conjunction, a preposition, a verb, a counted surname, the
    // characters of a foreign name, kinship terms, ranks and bodies of people
    const texts = [
      "李和老师",
      "向王老师问好。",
      "于是老师来了。",
      "两张老师的照片",
      "伍德太太",
      "我看见熊妈妈。",
      "任宁朔将军",
      "领导全党同志",
      "安娜和何塞是同学。",
      "高小校长",
    ];

    // When each is converted
    // Then none of them gains a capitalised given name
    assertArrayEquals(convertAll(texts), [
      "Lǐ hé lǎoshī",
      "Xiàng Wáng lǎoshī wènhǎo.",
      "Yúshì lǎoshī lái le.",
      "liǎng zhāng lǎoshī de zhàopiān",
      "Wǔ Dé tàitai",
      "Wǒ kànjiàn xióng māma.",
      "rèn níng shuò jiāngjūn",
      "lǐngdǎo quán dǎng tóngzhì",
      "Ānnà hé hé sāi shì tóngxué.",
      "Gāo xiǎo xiàozhǎng",
    ]);
  });

  it("keeps a character it cannot read out of the given name", () => {
    assertStringIncludes(convert(full, "王𠮷明先生"), "𠮷");
  });
});
