import {
  assertArrayEquals,
  assertFalse,
  assertIdentical,
  assertTrue,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import {
  capitaliseSentenceParts,
  capitaliseSentences,
  capitaliseWord,
  isSentence,
} from "./capitals.js";

describe("capitalisation", () => {
  describe("isSentence", () => {
    it("recognises a sentence by the punctuation it ends with", () => {
      assertTrue(isSentence("这是我的书。"));
      assertTrue(isSentence("你好吗？"));
      assertTrue(isSentence("Hello."));
    });

    it("does not take a word quoted on its own for a sentence", () => {
      assertFalse(isSentence("学生"));
      assertFalse(isSentence("《北京》"));
      assertFalse(isSentence(""));
    });

    it("takes a line that trails off in an ellipsis for a sentence", () => {
      assertTrue(isSentence("一千年前……"));
      assertTrue(isSentence("等一下..."));
      // An ellipsis inside a line is a pause, and says nothing on its own.
      assertFalse(isSentence("我想……还是算了"));
    });

    it("does not take a decimal point for a full stop", () => {
      assertFalse(isSentence("一共75.5元"));
      // A stop that only has a digit on one side of it still ends a sentence.
      assertTrue(isSentence("我有75."));
      assertTrue(isSentence(".5元"));
    });
  });

  describe("capitaliseWord", () => {
    it("capitalises the first letter", () => {
      assertIdentical(capitaliseWord("běijīng"), "Běijīng");
    });

    it("leaves a word with no letters alone", () => {
      assertIdentical(capitaliseWord(""), "");
      assertIdentical(capitaliseWord("囧"), "囧");
    });
  });

  describe("capitaliseSentences", () => {
    it("capitalises the first letter of the text", () => {
      assertIdentical(
        capitaliseSentences("zhè shì wǒ de shū."),
        "Zhè shì wǒ de shū.",
      );
    });

    it("capitalises after each sentence ending", () => {
      assertIdentical(
        capitaliseSentences("nǐ hǎo. wǒ hěn hǎo! nǐ ne?"),
        "Nǐ hǎo. Wǒ hěn hǎo! Nǐ ne?",
      );
    });

    it("does not start a new sentence at a decimal point", () => {
      // Digits survive a conversion that was asked to keep them, and the point
      // in 75.5 is part of the number rather than the end of a sentence.
      assertIdentical(capitaliseSentences("wǒ yǒu75.5gè."), "Wǒ yǒu75.5gè.");
    });

    it("capitalises a letter that carries a tone mark", () => {
      assertIdentical(capitaliseSentences("ān quán."), "Ān quán.");
    });

    it("passes over anything that is not a letter to find one", () => {
      assertIdentical(capitaliseSentences('  "hǎo."'), '  "Hǎo."');
    });

    it("capitalises speech a colon introduces", () => {
      // Given quoted speech after a colon, in either script's marks
      // When the sentences are capitalised
      // Then the first word inside the quotation takes a capital
      assertIdentical(
        capitaliseSentences("tā shuō：“nǐ hǎo。”"),
        "Tā shuō：“Nǐ hǎo。”",
      );
      assertIdentical(
        capitaliseSentences("tā shuō: “nǐ hǎo.”"),
        "Tā shuō: “Nǐ hǎo.”",
      );
      assertIdentical(
        capitaliseSentences("tā shuō：「nǐ hǎo。」"),
        "Tā shuō：「Nǐ hǎo。」",
      );
    });

    it("leaves a word quoted inside a sentence in small letters", () => {
      // Given a quotation no colon introduces
      // When the sentences are capitalised
      // Then the word inside it keeps its small letter
      assertIdentical(
        capitaliseSentences("tā shuō “hǎo” zì."),
        "Tā shuō “hǎo” zì.",
      );
    });

    it("leaves a word already capitalised as it is", () => {
      assertIdentical(capitaliseSentences("Běijīng."), "Běijīng.");
    });

    it("capitalises nothing in text with no letters", () => {
      assertIdentical(capitaliseSentences("囧。"), "囧。");
      assertIdentical(capitaliseSentences(""), "");
    });
  });
});

describe("capitalising sentences across separate parts", () => {
  it("capitalises the first letter, wherever it falls", () => {
    assertArrayEquals(capitaliseSentenceParts(["zhè", " ", "shì"]), [
      "Zhè",
      " ",
      "shì",
    ]);
  });

  it("finds the next sentence in a later part", () => {
    assertArrayEquals(capitaliseSentenceParts(["hǎo", ". ", "zhè"]), [
      "Hǎo",
      ". ",
      "Zhè",
    ]);
  });

  it("passes over a part that has no letter in it at all", () => {
    assertArrayEquals(capitaliseSentenceParts(["“", "hǎo"]), ["“", "Hǎo"]);
  });
});
