import { sampleDictionary } from "#test/fixtures/decoder-dictionary.js";
import { assertArrayEquals, assertIdentical } from "@kensio/smartass";
import { describe, it } from "vitest";

import { BOPOMOFO } from "../transcription/systems.js";
import { convertInline, type InlineOptions } from "./inline.js";

const dictionary = sampleDictionary();

/**
 * Add readings to a text with the shared test dictionary.
 */
function inline(text: string, options?: InlineOptions): string {
  return convertInline(dictionary, text, options);
}

describe("writing readings inline", () => {
  it("writes the reading in brackets after the hanzi", () => {
    assertIdentical(inline("银行 bank"), "银行 (yínháng) bank");
  });

  it("leaves list formatting and line breaks as they were", () => {
    assertIdentical(
      inline(" - 一 one\n - 大 big\n"),
      " - 一 (yī) one\n - 大 (dà) big\n",
    );
  });

  it("leaves text with no Chinese in it untouched", () => {
    assertIdentical(inline('"zero", 2024 & <b>'), '"zero", 2024 & <b>');
  });

  it("writes a reading after each stretch of hanzi", () => {
    assertIdentical(
      inline('银行 "bank" and 北京 "Beijing"'),
      '银行 (yínháng) "bank" and 北京 (Běijīng) "Beijing"',
    );
  });

  it("keeps Chinese punctuation inside the stretch it divides", () => {
    assertIdentical(
      inline("银行，北京 are words"),
      "银行，北京 (yínháng, Běijīng) are words",
    );
  });

  it("writes a reading after each sentence of a longer stretch", () => {
    assertIdentical(
      inline("北京大。银行好！"),
      "北京大。 (Běijīng dà.) 银行好！ (Yínháng hǎo!)",
    );
  });

  it("keeps a number after the last sentence with that sentence", () => {
    assertIdentical(inline("银行好。1"), "银行好。1 (Yínháng hǎo. Yī)");
  });

  it("keeps a number between sentences with the sentence before it", () => {
    assertIdentical(
      inline("银行。1。北京"),
      "银行。1。 (Yínháng. Yī.) 北京 (Běijīng)",
    );
  });

  it("reads a number at the start of a stretch with the sentence after it", () => {
    assertIdentical(inline("1。银行"), "1。银行 (Yī. Yínháng)");
  });

  it("leaves a full stop after the hanzi in the English", () => {
    assertIdentical(inline("It is 北京."), "It is 北京 (Běijīng).");
  });

  it("keeps a closing quote with the sentence it closes", () => {
    assertIdentical(
      inline("“银行。”北京大。"),
      "“银行。” (Yínháng.) 北京大。 (Běijīng dà.)",
    );
  });

  it("reads inside the quotes that wrap a stretch", () => {
    assertIdentical(
      inline("the word “银行” means bank"),
      "the word “银行” (yínháng) means bank",
    );
  });

  it("reads each sentence of a quotation without its quotes", () => {
    assertIdentical(
      inline("she said “北京大。银行好！” and left"),
      "she said “北京大。 (Běijīng dà.) 银行好！” (Yínháng hǎo!) and left",
    );
  });

  it.each([
    ["「", "」"],
    ["『", "』"],
    ["‘", "’"],
    ["（", "）"],
  ])("reads the sentences inside %s%s without the marks", (open, close) => {
    assertIdentical(
      inline(`${open}北京大。银行好！${close}`),
      `${open}北京大。 (Běijīng dà.) 银行好！${close} (Yínháng hǎo!)`,
    );
  });

  it("leaves the quotes out of the readings of a quotation inside a stretch", () => {
    assertIdentical(
      inline("北京：“银行大。银行好！”一。"),
      "北京：“银行大。 (Běijīng: Yínháng dà.) 银行好！” (Yínháng hǎo!) 一。 (Yī.)",
    );
  });

  it("leaves a quote with no partner in the stretch out of the reading", () => {
    assertIdentical(inline("北京“银行"), "北京“银行 (Běijīng yínháng)");
  });

  it("does not write the readings of a quotation twice", () => {
    for (const text of [
      "she said “北京大。银行好！” and left",
      "北京：“银行大。银行好！”一。",
    ]) {
      const once = inline(text);
      assertIdentical(inline(once), once);
    }
  });

  it("leaves a quote outside a stretch it does not close", () => {
    assertIdentical(inline("“银行 is bank”"), "“银行 (yínháng) is bank”");
  });

  it("leaves a closing quote outside once its opener is closed", () => {
    assertIdentical(
      inline("“银行”北京” is"),
      "“银行”北京 (“yínháng” Běijīng)” is",
    );
  });

  it("starts a stretch after a mark that cannot start one", () => {
    assertIdentical(inline("、北京"), "、北京 (Běijīng)");
  });

  it("leaves an apostrophe after the hanzi in the English", () => {
    assertIdentical(inline("北京’s size"), "北京 (Běijīng)’s size");
  });

  it("reads digits written against the hanzi", () => {
    assertIdentical(inline("buy 1个 now"), "buy 1个 (yī gè) now");
  });

  it("ends a stretch at Latin letters, which a conversion would run together", () => {
    assertIdentical(inline("银行ATM北京"), "银行 (yínháng) ATM北京 (Běijīng)");
  });

  it("ends a stretch at fullwidth Latin letters too", () => {
    assertIdentical(inline("银Ａ北京"), "银 (yín) Ａ北京 (Běijīng)");
  });

  it("keeps a Markdown mark against the bracket rather than spacing it off", () => {
    assertIdentical(inline("**银行** is bank"), "**银行 (yínháng)** is bank");
  });

  it("does not write a reading twice over text that already has it", () => {
    assertIdentical(inline("银行 (yínháng) bank"), "银行 (yínháng) bank");
  });

  it("writes no reading for hanzi the dictionary cannot read", () => {
    // Given a character the test dictionary has no reading for
    const texts = ["𠀀", "x 𠀀 y", "𠀀银行"];

    // When each is converted, and the result converted again
    const once = texts.map((text) => inline(text));
    const twice = once.map((text) => inline(text));

    // Then it gains no brackets of its own, and a second run changes nothing
    assertArrayEquals(once, ["𠀀", "x 𠀀 y", "𠀀银行 (𠀀 yínháng)"]);
    assertArrayEquals(twice, once);
  });

  it("writes the reading in the system it was asked for", () => {
    assertIdentical(
      inline("银 is silver", { transcription: BOPOMOFO }),
      "银 (ㄧㄣˊ) is silver",
    );
  });

  it("passes the conversion options on to the reading", () => {
    assertIdentical(
      inline("银行 bank", { notation: "numbers" }),
      "银行 (yin2hang2) bank",
    );
  });
});
