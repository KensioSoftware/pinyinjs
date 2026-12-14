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

describe("the parts of a long proper name", () => {
  it("writes a long name by its words", () => {
    // Given a state and a university
    const texts = ["中华人民共和国", "北京大学"];

    // When each is converted
    // Then each word of the name takes a capital
    assertArrayEquals(converted(texts), [
      "Zhōnghuá Rénmín Gònghéguó",
      "Běijīng Dàxué",
    ]);
  });

  it("joins characters that are no names of their own", () => {
    // Given names CC-CEDICT capitalises a character at a time
    const texts = ["中共中央", "抗日战争"];

    // When each is converted
    // Then the loose characters are one word
    assertArrayEquals(converted(texts), [
      "Zhōnggòng Zhōngyāng",
      "Kàngrì Zhànzhēng",
    ]);
  });

  it("keeps a one-character name apart from its generic", () => {
    // Given a river
    const texts = ["长江"];

    // When each is converted
    // Then the name and 江 are two words
    assertArrayEquals(converted(texts), ["Cháng Jiāng"]);
  });
});

describe("a chain of abbreviated names", () => {
  it("hyphenates the abbreviations before a route or a region", () => {
    // Given a railway, a motorway and a region named by abbreviations
    const texts = ["京广线", "沪宁高速", "京津冀地区"];

    // When each is converted
    // Then the abbreviations take hyphens and the generic a capital
    assertArrayEquals(converted(texts), [
      "Jīng-Guǎng Xiàn",
      "Hù-Níng Gāosù",
      "Jīng-Jīn-Jì Dìqū",
    ]);
  });

  it("keeps the chain when another word of the run is hinted", () => {
    // Given a railway followed by a pronoun whose reading is asserted
    const hints = [{ at: 3, reading: "tā" }];

    // When the text is converted
    const pinyin = convert(dictionary, "京藏线他", { readings: hints });

    // Then the railway still takes its hyphen and capitals
    assertArrayEquals([pinyin], ["Jīng-Zàng Xiàn tā"]);
  });

  it("keeps a reading asserted for a name of the chain", () => {
    // Given a hint that reads the 藏 of a railway as cáng
    const hints = [{ at: 1, reading: "cáng" }];

    // When the text is converted
    const pinyin = convert(dictionary, "京藏线", { readings: hints });

    // Then the chain is formatted around the asserted reading
    assertArrayEquals([pinyin], ["Jīng-Cáng Xiàn"]);
  });

  it("hyphenates the abbreviations inside a dictionary name", () => {
    // Given a plateau named by two provinces
    const texts = ["青藏高原"];

    // When each is converted
    // Then the two abbreviations take a hyphen
    assertArrayEquals(converted(texts), ["Qīng-Zàng Gāoyuán"]);
  });

  it("writes a date used as a name with hyphens", () => {
    // Given two movements named by their dates
    const texts = ["五四运动", "九一八事变"];

    // When each is converted
    // Then the digits take hyphens and capitals
    assertArrayEquals(converted(texts), ["Wǔ-Sì Yùndòng", "Jiǔ-Yī-Bā Shìbiàn"]);
  });
});
