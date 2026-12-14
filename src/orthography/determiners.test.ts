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

describe("各, 每, 某, 本 and 该", () => {
  it("writes the determiner apart from its noun or measure word", () => {
    // Given words the dictionary holds with a determiner in front
    const texts = ["各国", "每年", "每天", "某人", "本市", "该公司"];

    // When each is converted
    // Then each is two words
    assertArrayEquals(converted(texts), [
      "gè guó",
      "měi nián",
      "měi tiān",
      "mǒu rén",
      "běn shì",
      "gāi gōngsī",
    ]);
  });

  it("leaves the words that only begin with one", () => {
    // Given 各个 and 各自, which are words of their own
    const texts = ["各个", "各自"];

    // When each is converted
    // Then both stay solid
    assertArrayEquals(converted(texts), ["gègè", "gèzì"]);
  });
});

describe("这, 那 and 哪 before 点儿 and 会儿", () => {
  it("joins the demonstrative to what follows", () => {
    // Given demonstratives the decode cut from 点儿 and 会儿
    const texts = ["这点儿", "那会儿"];

    // When each is converted
    // Then each is one word
    assertArrayEquals(converted(texts), ["zhèdiǎnr", "nàhuìr"]);
  });
});
