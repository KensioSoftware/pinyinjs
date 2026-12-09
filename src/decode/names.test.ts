import { fileURLToPath } from "node:url";

import { dictionaryOf, entry } from "#test/fixtures/decoder-dictionary.js";
import {
  assertArrayEquals,
  assertIdentical,
  assertStringIncludes,
  assertThrowsError,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { convert, convertGreedily, convertPieces } from "./convert.js";
import { resolveNames } from "./name-resolution.js";
import { type NameHints, namesIn } from "./names.js";

/**
 * A dictionary in which the names below are ordinary words: 化作 is a verb
 * that swallows a given name, 小明 a word in its own right, 明天 a word that
 * runs across a name's end, and 单 a polyphone read `dān`.
 */
const dictionary = dictionaryOf([
  entry("廖", "liào", { frequency: 500 }),
  entry("化", "huà", { partOfSpeech: "v", frequency: 8000 }),
  entry("化作", "huà zuò", { partOfSpeech: "v", frequency: 3000 }),
  entry("作", "zuò", { partOfSpeech: "v", frequency: 9000 }),
  entry("先锋", "xiān fēng", { partOfSpeech: "n", frequency: 2000 }),
  entry("王", "wáng", { frequency: 9000 }),
  entry("小", "xiǎo", { partOfSpeech: "a", frequency: 40_000 }),
  entry("明", "míng", { partOfSpeech: "a", frequency: 9000 }),
  entry("小明", "xiǎo míng", { partOfSpeech: "nr", frequency: 800 }),
  entry("明天", "míng tiān", { partOfSpeech: "t", frequency: 20_000 }),
  entry("天", "tiān", { partOfSpeech: "n", frequency: 30_000 }),
  entry("来", "lái", { partOfSpeech: "v", frequency: 60_000 }),
  entry("单", "dān", { partOfSpeech: "a", frequency: 9000 }),
  entry("雄", "xióng", { frequency: 3000 }),
  entry("信", "xìn", { partOfSpeech: "n", frequency: 9000 }),
  entry("雄信", "xióng xìn", { frequency: 10 }),
  entry("欧", "ōu", { frequency: 2000 }),
  entry("阳", "yáng", { frequency: 5000 }),
  entry("修", "xiū", { partOfSpeech: "v", frequency: 5000 }),
]);

/** What a text converts to with some names declared. */
function read(text: string, names?: NameHints): string {
  return convert(dictionary, text, {
    capitals: "proper",
    ...(names !== undefined && { names }),
  });
}

describe("names a caller declares", () => {
  it("writes the surname and the given name apart, each capitalised", () => {
    // Given a name the dictionary reads as loose characters
    // When it is converted with the name declared and without
    // Then only the declared name is written as a name
    assertIdentical(read("廖化来"), "liào huà lái");
    assertIdentical(read("廖化来", ["廖化"]), "Liào Huà lái");
  });

  it("joins a given name of two characters", () => {
    assertIdentical(read("王小明来", ["王小明"]), "Wáng Xiǎomíng lái");
  });

  it("breaks a dictionary word that runs across the name", () => {
    // Given a verb that takes the given name's character with it
    assertIdentical(read("廖化作先锋"), "liào huàzuò xiānfēng");

    // When the name is declared
    // Then the verb gives the character up
    assertIdentical(read("廖化作先锋", ["廖化"]), "Liào Huà zuò xiānfēng");
  });

  it("breaks a word that runs across the name's end", () => {
    assertIdentical(read("王明天来", ["王明"]), "Wáng Míng tiān lái");
  });

  it("finds a compound surname", () => {
    assertIdentical(read("欧阳修来", ["欧阳修"]), "Ōuyáng Xiū lái");
  });

  it("reads a surname that reads apart from its character", () => {
    assertIdentical(read("单雄信来"), "dān xióng xìn lái");
    assertIdentical(read("单雄信来", ["单雄信"]), "Shàn Xióngxìn lái");
  });

  it("takes the surname a caller gives, or none", () => {
    assertIdentical(
      read("王小明来", [{ name: "王小明", surname: "王小" }]),
      "Wángxiǎo Míng lái",
    );
    assertIdentical(
      read("小明来", [{ name: "小明", surname: "" }]),
      "Xiǎomíng lái",
    );
  });

  it("takes the reading a caller gives", () => {
    assertIdentical(
      read("单雄信来", [{ name: "单雄信", reading: "dān xióng xìn" }]),
      "Dān Xióngxìn lái",
    );
  });

  it("lets a caller's reading outrank the surname's own", () => {
    assertIdentical(
      convert(dictionary, "单雄信来", {
        capitals: "proper",
        names: ["单雄信"],
        readings: [{ at: 0, reading: "dān" }],
      }),
      "Dān Xióngxìn lái",
    );
  });

  it("reads a character the dictionary lacks from the name's reading", () => {
    // Given a name of two characters the dictionary has no entry for
    // When it is declared with a reading
    // Then both characters take it
    assertIdentical(
      read("甲乙来", [{ name: "甲乙", surname: "甲", reading: "jiǎ yǐ" }]),
      "Jiǎ Yǐ lái",
    );
  });

  it("keeps a character it cannot read in the text", () => {
    // Given a name whose last character the dictionary lacks
    // When it is declared without a reading
    // Then the character is still written, as it would be undeclared
    assertStringIncludes(read("王明𠮷来", ["王明𠮷"]), "𠮷");
  });

  it("leaves the greedy baseline as it was", () => {
    assertIdentical(
      convertGreedily(dictionary, "廖化作先锋", { names: ["廖化"] }),
      convertGreedily(dictionary, "廖化作先锋"),
    );
  });

  it("marks the name as a known proper noun in the pieces", () => {
    const pieces = convertPieces(dictionary, "廖化来", { names: ["廖化"] });

    assertArrayEquals(
      pieces.map((piece) => piece.text),
      ["Liào", " ", "Huà", " ", "lái"],
    );
  });

  it("refuses a name it cannot place", () => {
    assertThrowsError(() => resolveNames(["王"]));
    assertThrowsError(() => resolveNames([{ name: "王明", surname: "李" }]));
    assertThrowsError(() =>
      resolveNames([{ name: "王明", reading: "wáng míng tiān" }]),
    );
  });
});

describe("where declared names stand in a text", () => {
  it("claims the longest name first and never overlaps two", () => {
    // Given 王小明 and 王小, both declared
    const names = resolveNames(["王小", "王小明"]);

    // When they are found in a text holding the longer name
    const found = namesIn(names, ["他", "叫", "王", "小", "明"]);

    // Then the longer name is found once and the shorter not at all
    assertArrayEquals(
      found.map(({ name, at }) => [name.characters.join(""), at]),
      [["王小明", 2]],
    );
  });
});

describe("names declared against the full dictionary", async () => {
  const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
  const full = await loadDictionary(fileSource(dataDirectory), "full");

  it("keeps a declared part whole where the dictionary would divide it", () => {
    // Given 李白, which CC-CEDICT divides after its surname
    assertIdentical(convert(full, "李白"), "Lǐ Bái");

    // When it is declared as one part
    // Then it stays one word
    assertIdentical(
      convert(full, "李白", { names: [{ name: "李白", surname: "" }] }),
      "Lǐbái",
    );
  });

  it("finds a surname in either script", () => {
    assertIdentical(
      convert(full, "华明来了", { names: ["华明"] }),
      "Huà Míng láile",
    );
    assertIdentical(
      convert(full, "華明來了", { names: ["華明"] }),
      "Huà Míng láile",
    );
  });
});
