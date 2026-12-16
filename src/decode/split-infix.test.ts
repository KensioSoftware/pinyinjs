import { fileURLToPath } from "node:url";

import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { convert } from "./convert.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

describe("a 离合词 parted by a verbal measure", () => {
  it("reads the tail as the compound does across a count in 次", () => {
    // Given 理发, 请假 and 洗澡 parted by an aspect particle and a count
    const texts = ["理过三次发", "理了三次发", "请过两次假"];

    // When each is converted
    const written = texts.map((text) => convert(dictionary, text));

    // Then 发 is fà and 假 is jià, and 过 is the toneless marker
    assertArrayEquals(written, [
      "lǐguo sān cì fà",
      "lǐle sān cì fà",
      "qǐngguo liǎng cì jià",
    ]);
  });

  it("reads 过 as the marker after a head jieba tags a noun", () => {
    // Given 理发 parted by 过 alone
    const texts = ["理过发"];

    // When it is converted
    const written = texts.map((text) => convert(dictionary, text));

    // Then 过 is toneless and joined to 理
    assertArrayEquals(written, ["lǐguo fà"]);
  });

  it("leaves 过 the verb after a negator that heads a compound", () => {
    // Given 没收 parted by 过三天, where 没 negates the verb 过
    const texts = ["没过三天收到通知", "沒過三天收到通知"];

    // When each is converted
    const written = texts.map((text) => convert(dictionary, text));

    // Then 过 keeps its fourth tone, written with 没 as 考试没过 is
    assertArrayEquals(written, [
      "méiguò sān tiān shōudào tōngzhī",
      "méiguò sān tiān shōudào tōngzhī",
    ]);
  });
});
