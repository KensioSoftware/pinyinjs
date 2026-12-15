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

describe("a one-syllable prefix", () => {
  it("joins 副, 非 and 反 to the noun after them", () => {
    // Given the three examples of GB/T 16159-2012 5.5
    const texts = ["副总工程师", "非业务人员", "反弹道导弹"];

    // When each is converted
    // Then the prefix is solid with the next word and no further
    assertArrayEquals(converted(texts), [
      "fùzǒnggōngchéngshī",
      "fēiyèwù rényuán",
      "fǎndàndào dǎodàn",
    ]);
  });

  it("joins 副 after a word that only ends in a numeral", () => {
    // Given a deputy's title after 星期一, which ends in 一 and counts nothing
    const text = "星期一副总工程师来访";

    // When it is converted
    // Then 副 is the prefix of the title
    assertArrayEquals(converted([text]), [
      "xīngqīyī fùzǒnggōngchéngshī láifǎng",
    ]);
  });

  it("leaves 副 as a measure word after a numeral or a demonstrative", () => {
    // Given 副 counting gloves and glasses
    const texts = ["一副手套", "这副眼镜很贵", "二十副手套"];

    // When each is converted
    // Then 副 stands apart
    assertArrayEquals(converted(texts), [
      "yī fù shǒutào",
      "zhè fù yǎnjìng hěn guì",
      "èrshí fù shǒutào",
    ]);
  });

  it("leaves the 非 of 非…不可", () => {
    // Given 非 opening the frame that means must
    const text = "山姆非证明这点不可。";

    // When it is converted
    const written = convert(dictionary, text);

    // Then 非 is a word of its own
    assertIdentical(written, "Shānmǔ fēi zhèngmíng zhèdiǎn bùkě.");
  });

  it("leaves the 非 that means is not in a saying", () => {
    // Given sayings where 非 stands between a subject and a noun that ends
    // the clause
    const texts = ["客气非朋友，朋友不客气", "有恩不报非丈夫", "来者非善类"];

    // When each is converted
    // Then 非 is a word of its own
    assertArrayEquals(converted(texts), [
      "kèqi fēi péngyou, péngyou bù kèqi",
      "yǒu ēn bù bào fēi zhàngfu",
      "láizhě fēi shànlèi",
    ]);
  });

  it("joins 非 to a noun that ends the clause after a verb or a particle", () => {
    // Given 非 and its noun as an object and after 的
    const texts = ["招收非会员", "公司的非会员"];

    // When each is converted
    // Then 非 is the prefix
    assertArrayEquals(converted(texts), [
      "zhāoshōu fēihuìyuán",
      "gōngsī de fēihuìyuán",
    ]);
  });

  it("joins 素 and an erhua ending to the noun before them", () => {
    // Given 鱼腥草素 (5.3) and 脚印儿 (6.1.9)
    const texts = ["鱼腥草素", "他一步一个脚印儿地工作着。"];

    // When each is converted
    // Then each is one word
    assertArrayEquals(converted(texts), [
      "yúxīngcǎosù",
      "Tā yī bù yī gè jiǎoyìnr de gōngzuòzhe.",
    ]);
  });

  it("leaves 点儿 apart from the verb before it", () => {
    // Given 要点儿, where 要点 is also a word
    const text = "请问您要点儿甜味酱。";

    // When it is converted
    const written = convert(dictionary, text);

    // Then 点儿 is not joined to 要
    assertIdentical(written.includes("yàodiǎnr"), false);
  });
});
