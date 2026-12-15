import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertIdentical } from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { convert } from "./convert.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

describe("the dot inside a date", () => {
  it("writes the dot between two numerals as a hyphen", () => {
    // Given dates written as a month, a dot and a day
    const texts = ["一二·九", "九·一八事变"];

    // When each is converted
    const written = texts.map((text) => convert(dictionary, text));

    // Then the dot is a hyphen
    assertArrayEquals(written, ["yī-èr-jiǔ", "jiǔ-yī bā shìbiàn"]);
  });

  it("leaves the dot of a transliterated name", () => {
    // Given a name whose parts a dot divides
    const text = "阿沛·阿旺晋美";

    // When it is converted
    const written = convert(dictionary, text);

    // Then the dot is still there
    assertIdentical(written.includes("·"), true);
  });

  it("leaves the dot where grouping is off", () => {
    // Given a date with a dot
    const text = "一二·九";

    // When it is converted without 分词连写
    const written = convert(dictionary, text, { grouping: false });

    // Then the dot is still there
    assertIdentical(written.includes("·"), true);
  });
});
