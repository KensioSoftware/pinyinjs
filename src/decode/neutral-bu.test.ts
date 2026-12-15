import { fileURLToPath } from "node:url";

import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { check } from "../grade/check.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { writeGwoyeu } from "../transcription/gwoyeu-spelling.js";
import { convert, convertPieces } from "./convert.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const core = await loadDictionary(fileSource(dataDirectory), "core");
const standard = await loadDictionary(fileSource(dataDirectory), "standard");
const full = await loadDictionary(fileSource(dataDirectory), "full");

/** 一 and 不 sandhi, which a conversion leaves off unless asked. */
const MARKED = { sandhi: { yiBu: true }, tonelessBu: "all" } as const;

/** Each text converted in the standard and the full tier, side by side. */
function inBothTiers(texts: readonly string[]): string[] {
  return texts.flatMap((text) => [
    convert(standard, text, MARKED),
    convert(full, text, MARKED),
  ]);
}

/** Each expected reading twice, once for each tier. */
function twice(readings: readonly string[]): string[] {
  return readings.flatMap((reading) => [reading, reading]);
}

describe("toneless 不", () => {
  it("reads the 不 of a word grown out of a potential complement as bu", () => {
    // Given words the dictionary holds whose 不 is between a verb and its
    // result, and two that are lexicalised beyond one
    const texts = ["对不起", "差不多了。", "他真了不起。", "来不及", "忍不住"];

    // When each is converted
    // Then the 不 has no tone, in both tiers
    assertArrayEquals(
      inBothTiers(texts),
      twice([
        "duìbuqǐ",
        "Chàbuduō le.",
        "Tā zhēn liǎobuqǐ.",
        "láibují",
        "rěnbuzhù",
      ]),
    );
  });

  it("reads the 不 between a verb and its result across words as bu", () => {
    // Given potential complements the decode reads as separate words
    const texts = [
      "他着急得睡不着。",
      "吃不了",
      "他说不出来",
      "我做不到",
      "他走不动了",
    ];

    // When each is converted
    // Then the 不 has no tone, in both tiers
    assertArrayEquals(
      inBothTiers(texts),
      twice([
        "Tā zháojí de shuì bu zháo.",
        "chī bu liǎo",
        "tā shuō bu chūlái",
        "wǒ zuò budào",
        "tā zǒu bu dòngle",
      ]),
    );
  });

  it("keeps the tone of 不 as negation, sandhi and all", () => {
    // Given 不 negating a word, an A-not-A question, a clause after a verb
    // that takes one, a 成语, 不到 before a count and a 不 closing a question
    const texts = [
      "不对",
      "不是",
      "是不是",
      "对不对",
      "我想不去",
      "我决定不去了",
      "迫不及待",
      "出国不到一个月",
      "我们有不到五分钟",
      "只不过",
      "很不错",
      "你去不？",
    ];

    // When each is converted
    // Then 不 keeps bù, or bú before a fourth tone
    assertArrayEquals(
      inBothTiers(texts),
      twice([
        "bú duì",
        "bú shì",
        "shìbúshì",
        "duì bú duì",
        "wǒ xiǎng bú qù",
        "wǒ juédìng bú qùle",
        "pòbùjídài",
        "chūguó búdào yí gè yuè",
        "wǒmen yǒu búdào wǔ fēnzhōng",
        "zhǐbúguò",
        "hěn búcuò",
        "Nǐ qù bù?",
      ]),
    );
  });

  it("takes only the results a rule has read in the core tier", () => {
    // Given the core tier, which holds no words, so that 固定不动 and 走不动
    // look alike
    const texts = ["我睡不着。", "行星围着固定不动的恒星转。"];

    // When each is converted
    // Then only the 不 before a 着 read zháo loses its tone
    assertArrayEquals(
      texts.map((text) => convert(core, text, MARKED)),
      [
        "Wǒ shuì bu zháo.",
        "Xíng xīng wéizhe gù dìng bú dòng de héng xīng zhuàn.",
      ],
    );
  });

  it("keeps the tone in 國語 and where the caller asks for it", () => {
    // Given the 臺灣 standard, which writes 對不起 duìbùqǐ, and a caller that
    // turned 一 and 不 sandhi off
    // When each is converted
    // Then 不 is bù
    assertArrayEquals(
      [
        convert(full, "對不起", { locale: "zh-TW", ...MARKED }),
        convert(full, "睡不著", { locale: "zh-TW", ...MARKED }),
        convert(full, "对不起", { tonelessBu: "never" }),
      ],
      ["duìbùqǐ", "shuì bù zháo", "duìbùqǐ"],
    );
  });

  it("keeps the tone a toneless 不 had, for Gwoyeu Romatzyh to spell", () => {
    // Given a 不 that loses its fourth tone in 对不起
    // When it is converted and written in Gwoyeu Romatzyh
    const written = convertPieces(full, "对不起", MARKED).flatMap((piece) =>
      piece.syllable === undefined ? [] : [writeGwoyeu(piece.syllable)],
    );

    // Then the dot comes before the fourth-tone spelling `buh`
    assertArrayEquals(written, ["duey", ".buh", "chii"]);
  });
});

describe("which 不 the caller wants toneless", () => {
  it("drops the tone inside a word alone by default", () => {
    // Given a 不 inside a word and one between a verb and its result
    const texts = ["对不起", "我睡不着。"];

    // When each is converted with no option
    // Then the first is toneless and the second keeps its tone, as GB/T
    // 16159 prints duìbuqǐ and dǎ bù zháo
    assertArrayEquals(
      texts.map((text) => convert(full, text)),
      ["duìbuqǐ", "Wǒ shuì bù zháo."],
    );
  });

  it("drops the tone between words alone where asked for phrases", () => {
    // Given the same two texts
    const texts = ["对不起", "我睡不着。"];

    // When each is converted with tonelessBu set to phrases
    // Then only the 不 between words is toneless
    assertArrayEquals(
      texts.map((text) => convert(full, text, { tonelessBu: "phrases" })),
      ["duìbùqǐ", "Wǒ shuì bu zháo."],
    );
  });
});

describe("a 不 whose reading the caller asserts", () => {
  it("keeps the asserted tone inside a word and between words", () => {
    // Given 对不起 and 睡不着, whose 不 is toneless under tonelessBu all
    // When each is converted with `bù` asserted at the 不
    const readings = [{ at: 1, reading: "bù" }];
    const written = ["对不起", "睡不着"].map((text) =>
      convert(full, text, { tonelessBu: "all", readings }),
    );

    // Then the 不 keeps its tone
    assertArrayEquals(written, ["duìbùqǐ", "shuì bù zháo"]);
  });
});

describe("checking a 不 inside a word", () => {
  it("takes the toneless form, the citation tone and the sandhi tone", () => {
    // Given 忍不住, whose 不 a default conversion writes toneless
    const typed = ["rěnbuzhù", "rěnbùzhù", "rěnbúzhù"];

    // When each spelling is checked with no option
    const verdicts = typed.map((one) => check(full, "忍不住", one).isCorrect);

    // Then all three pass
    assertArrayEquals(verdicts, [true, true, true]);
  });
});
