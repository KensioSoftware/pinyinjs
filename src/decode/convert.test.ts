import {
  dictionaryOf,
  entry,
  reading,
  sampleDictionary,
} from "#test/fixtures/decoder-dictionary.js";
import {
  assertArrayEquals,
  assertArrayLength,
  assertIdentical,
  assertNonNullable,
  assertTrue,
  assertUndefined,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import {
  convert as convert_,
  convertGreedily,
  convertPieces,
  type ConvertOptions,
  joinPieces,
} from "./convert.js";

const dictionary = sampleDictionary();

/**
 * Convert with the shared test dictionary.
 */
/** 一 and 不 sandhi, which a conversion leaves off unless asked. */
const MARKED = { sandhi: { yiBu: true } } as const;

function convert(text: string, options?: ConvertOptions): string {
  return convertGreedily(dictionary, text, options);
}

describe("converting with the greedy baseline", () => {
  it("writes a word's reading with tone marks", () => {
    assertIdentical(convert("银行"), "yínháng");
  });

  it("separates the words it matched", () => {
    assertIdentical(convert("北京银行"), "Běijīng yínháng");
  });

  it("capitalises a proper noun", () => {
    assertIdentical(convert("北京"), "Běijīng");
  });

  it("reads the digits and passes the rest of the non-Han through", () => {
    // The digit is said and the letter stays a letter, which is how
    // CC-CEDICT reads 3D打印: `san1 D da3 yin4`.
    assertIdentical(convert("3D银行"), "sān D yínháng");
    assertIdentical(convert("3D银行", { numbers: "keep" }), "3Dyínháng");
    // 《》 marks a title, which the Latin script sets in italics rather than
    // with a bracket, so there is nothing to rewrite it to.
    assertIdentical(convert("《北京》"), "《Běijīng》");
  });

  it("keeps a character it cannot read, rather than dropping it", () => {
    assertIdentical(convert("囧"), "囧");
  });

  it("applies 一 sandhi across the words it matched", () => {
    assertIdentical(convert("一个", MARKED), "yí gè");
    assertIdentical(convert("一天", MARKED), "yì tiān");
  });

  it("applies 不 sandhi across a word boundary", () => {
    assertIdentical(convert("不是", MARKED), "bú shì");
    assertIdentical(convert("不好", MARKED), "bù hǎo");
  });

  it("does not write third-tone sandhi by default", () => {
    assertIdentical(convert("好好"), "hǎo hǎo");
  });

  it("writes third-tone sandhi when asked", () => {
    assertIdentical(
      convert("好好", { sandhi: { thirdTone: true } }),
      "háo hǎo",
    );
  });

  it("writes numbered tones when asked", () => {
    assertIdentical(convert("银行", { notation: "numbers" }), "yin2hang2");
  });

  it("writes no tones when asked", () => {
    assertIdentical(convert("银行", { notation: "none" }), "yinhang");
  });

  it("keeps the citation tones where yiBu is passed as undefined", () => {
    // Given a JavaScript caller that passes yiBu with no value
    const options = {
      sandhi: { yiBu: undefined },
    } as unknown as ConvertOptions;

    // When converted
    // Then the default still applies
    assertIdentical(lattice("不是", options), "bù shì");
  });

  it("takes the zh-TW reading where one differs", () => {
    assertIdentical(convert("垃圾"), "lājī");
    assertIdentical(convert("垃圾", { locale: "zh-TW" }), "lèsè");
  });

  it("falls back to the zh-CN reading where no delta is stored", () => {
    assertIdentical(convert("银行", { locale: "zh-TW" }), "yínháng");
  });

  it("leaves a reading the delta was not measured against alone", () => {
    // The delta sits beside the entry's own 普通话 reading and describes that
    // reading. Where the decode settled on another of the character's, the
    // delta is talking about a different word — so 得 forced to the modal
    // `děi` keeps it, rather than being rewritten as the particle's delta.
    const modal = dictionaryOf([
      entry("我", "wǒ", { partOfSpeech: "r" }),
      entry("得", "de", {
        readings: { cn: reading("de"), tw: reading("dì") },
        alternates: [reading("dé"), reading("děi")],
      }),
      entry("走", "zǒu", { partOfSpeech: "v" }),
    ]);
    assertIdentical(convert_(modal, "得", { locale: "zh-TW" }), "dì");
    assertIdentical(
      convert_(modal, "我得走", { locale: "zh-TW" }),
      "wǒ děi zǒu",
    );
  });

  it("reads 儿化 as one syllable", () => {
    assertIdentical(convert("玩儿"), "wánr");
  });

  it("converts a whole sentence, punctuation and all", () => {
    assertIdentical(convert("北京银行。"), "Běijīng yínháng.");
  });

  it("converts empty text to nothing", () => {
    assertIdentical(convert(""), "");
  });
});

/**
 * Convert with the lattice decoder and the shared test dictionary.
 */
function lattice(text: string, options?: ConvertOptions): string {
  return convert_(dictionary, text, options);
}

describe("converting with the lattice", () => {
  it("writes a word's reading with tone marks", () => {
    assertIdentical(lattice("银行"), "yínháng");
  });

  it("separates the words it decoded", () => {
    assertIdentical(lattice("北京银行"), "Běijīng yínháng");
  });

  it("capitalises a proper noun", () => {
    assertIdentical(lattice("北京"), "Běijīng");
  });

  it("reads the digits and passes the rest of the non-Han through", () => {
    assertIdentical(lattice("3D银行"), "sān D yínháng");
    assertIdentical(lattice("《北京》"), "《Běijīng》");
  });

  it("applies sandhi across the words it decoded", () => {
    assertIdentical(lattice("一天", MARKED), "yì tiān");
    assertIdentical(lattice("不是", MARKED), "bú shì");
  });

  it("writes 一 and 不 with their citation tones unless asked", () => {
    // Given a 一 and a 不 that sandhi would change
    // When converted with no sandhi option
    // Then each keeps its citation tone, as GB/T 16159 6.5.2 writes it
    assertIdentical(lattice("一天"), "yī tiān");
    assertIdentical(lattice("不是"), "bù shì");
  });

  it("takes the zh-TW reading where one differs", () => {
    assertIdentical(lattice("垃圾", { locale: "zh-TW" }), "lèsè");
  });

  it("reads 儿化 as one syllable", () => {
    assertIdentical(lattice("玩儿"), "wánr");
  });

  it("keeps a character it cannot read, rather than dropping it", () => {
    assertIdentical(lattice("囧"), "囧");
  });

  it("converts empty text to nothing", () => {
    assertIdentical(lattice(""), "");
  });
});

describe("the orthography options", () => {
  it("writes the 隔音符号 inside a word", () => {
    assertIdentical(lattice("西安"), "Xī'ān");
    assertIdentical(lattice("海鸥"), "hǎi'ōu");
  });

  it("writes only the apostrophes the standard requires when asked", () => {
    // Xīān would read as the single syllable xian, so the mark stays; hǎiōu
    // could not be read any other way, so it goes.
    assertIdentical(lattice("西安", { apostrophe: "standard" }), "Xī'ān");
    assertIdentical(lattice("海鸥", { apostrophe: "standard" }), "hǎiōu");
  });

  it("writes none when asked", () => {
    assertIdentical(lattice("西安", { apostrophe: "never" }), "Xīān");
  });

  it("leaves numbered tones unapostrophised, since they cannot be misread", () => {
    assertIdentical(lattice("西安", { notation: "numbers" }), "Xi1an1");
  });

  it("capitalises the first word of a sentence, but not a word on its own", () => {
    assertIdentical(lattice("银行北京。"), "Yínháng Běijīng.");
    assertIdentical(lattice("银行"), "yínháng");
  });

  it("capitalises after each sentence ending", () => {
    assertIdentical(lattice("银行。北京。"), "Yínháng. Běijīng.");
  });

  it("capitalises proper nouns only when asked", () => {
    assertIdentical(
      lattice("银行北京。", { capitals: "proper" }),
      "yínháng Běijīng.",
    );
  });

  it("writes no capitals at all when asked", () => {
    assertIdentical(
      lattice("银行北京。", { capitals: "none" }),
      "yínháng běijīng.",
    );
  });

  it("keeps the source punctuation when asked", () => {
    assertIdentical(lattice("北京。", { punctuation: "keep" }), "Běijīng。");
  });
});

/**
 * A dictionary holding the two shapes 重叠 arrives in: 干干净净 as one entry,
 * and 研究 as an entry the text repeats.
 */
const reduplicating = dictionaryOf([
  entry("干", "gān"),
  entry("净", "jìng"),
  entry("研", "yán"),
  entry("究", "jiū"),
  entry("干干净净", "gān gān jìng jìng", { frequency: 300 }),
  entry("研究", "yán jiū", { frequency: 4000 }),
]);

describe("word grouping", () => {
  it("writes the generic half of a place name separately", () => {
    assertIdentical(lattice("北京市"), "Běijīng Shì");
  });

  it("leaves the grouping alone when asked", () => {
    assertIdentical(lattice("北京市", { grouping: false }), "Běijīngshì");
  });

  it("writes a reduplication the way GB/T 16159-2012 5.4 does", () => {
    // AABB is one word, and a doubled disyllable is two.
    assertIdentical(convert_(reduplicating, "干干净净"), "gāngānjìngjìng");
    assertIdentical(convert_(reduplicating, "研究研究"), "yánjiū yánjiū");
  });

  it("writes a space instead when the grouping is off", () => {
    assertIdentical(
      convert_(reduplicating, "研究研究", { grouping: false }),
      "yánjiū yánjiū",
    );
  });
});

describe("numbers in text", () => {
  const counting = dictionaryOf([
    entry("个", "gè", { partOfSpeech: "q", frequency: 90_000 }),
    entry("人", "rén", { frequency: 80_000 }),
    // Common enough that the spacing decode takes it over 个 and 人 apart,
    // which is what makes 2个人 a case at all.
    entry("个人", "gè rén", { partOfSpeech: "n", frequency: 20_000 }),
    entry("年", "nián", { frequency: 70_000 }),
    entry("我", "wǒ", { frequency: 60_000 }),
    entry("有", "yǒu", { frequency: 50_000 }),
    entry("的", "de", { frequency: 99_000 }),
    entry("月", "yuè", { frequency: 40_000 }),
    entry("第", "dì", { frequency: 30_000 }),
    entry("次", "cì", { frequency: 20_000 }),
    entry("买", "mǎi", { frequency: 10_000 }),
    entry("了", "le", { frequency: 95_000 }),
  ]);
  const written = (text: string, options?: ConvertOptions): string =>
    convert_(counting, text, options);

  it("counts a number and spaces it as a word", () => {
    assertIdentical(written("我有3个"), "wǒ yǒu sān gè");
  });

  it("writes a counted number as one word, as 正词法 asks", () => {
    assertIdentical(written("我有25个"), "wǒ yǒu èrshíwǔ gè");
  });

  it("says a lone counted 2 as 两", () => {
    // 我买了2个 is 两个 and never 二个, which is what a 量词 after the digit
    // does to it.
    assertIdentical(written("我买了2个"), "wǒ mǎi le liǎng gè");
    assertIdentical(written("2人"), "liǎng rén");
    // 2月 is February, 第2次 is an ordinal, and a bare 2 counts nothing.
    assertIdentical(written("2月"), "èryuè");
    assertIdentical(written("第2次"), "dì èr cì");
    assertIdentical(written("我有2"), "wǒ yǒu èr");
    // The 二 of a larger number is a digit inside it.
    assertIdentical(written("22个"), "èrshí'èr gè");
  });

  it("keeps a 量词 after the digits out of the word behind it", () => {
    // 个人 is a common noun and 2个人 is two people. The Han run is decoded
    // with the 汉字 the digits stand for in front of it, so the 个 is seen to
    // belong to the number rather than to the 人 after it.
    assertIdentical(written("2个人"), "liǎng gè rén");
    assertIdentical(written("我有3个人"), "wǒ yǒu sān gè rén");
    // And with the digits kept there is no number to count with, so the word
    // stands: this is the decode of 个人 on its own.
    assertIdentical(written("2个人", { numbers: "keep" }), "2gèrén");
  });

  it("keeps the counted part of a decimal one word", () => {
    // The integer part is the word it is without the point: 75个 is
    // `qīshíwǔ gè`, and 75.5个 says the same 75. Only what follows the 点 is
    // read a digit at a time.
    assertIdentical(written("75.5个"), "qīshíwǔ diǎn wǔ gè");
    assertIdentical(written("12.5%的人"), "bǎi fēn zhī shí'èr diǎn wǔ de rén");
    // Sandhi still stops at the point, and still applies before it.
    assertIdentical(written("3.14个"), "sān diǎn yī sì gè");
    assertIdentical(written("100.5个", MARKED), "yìbǎi diǎn wǔ gè");
    // And the counted part takes the 隔音符号 rules a whole number takes: a
    // tone digit already ends its syllable, so it needs no apostrophe.
    assertIdentical(
      written("12.5个", { notation: "numbers" }),
      "shi2er4 dian3 wu3 ge4",
    );
    assertIdentical(written("12.5个"), "shí'èr diǎn wǔ gè");
  });

  it("spells out a four-digit year and spaces its digits", () => {
    assertIdentical(written("1998年"), "yī jiǔ jiǔ bā nián");
    // Two digits before 年 is a count of years.
    assertIdentical(written("30年"), "sānshí nián");
  });

  it("reverses a percentage", () => {
    assertIdentical(written("95%的人"), "bǎi fēn zhī jiǔshíwǔ de rén");
  });

  it("assimilates a 一 to the word after the number", () => {
    assertIdentical(written("1个", MARKED), "yí gè");
  });

  it("keeps the letters beside a number, spaced", () => {
    assertIdentical(written("3D的"), "sān D de");
  });

  it("leaves an identifier exactly as written", () => {
    assertIdentical(written("3202-5625的"), "3202-5625de");
    assertIdentical(written("16:9的"), "16:9de");
  });

  it("reads a time, a word at a time", () => {
    assertIdentical(written("6:30的"), "liù diǎn sānshí fēn de");
    assertIdentical(written("2:30的"), "liǎng diǎn sānshí fēn de");
    assertIdentical(written("12:00的"), "shí'èr diǎn de");
  });

  it("leaves every digit alone when asked", () => {
    assertIdentical(written("我有3个", { numbers: "keep" }), "wǒ yǒu3gè");
  });
});

describe("converting to pieces", () => {
  it("joins back to exactly what convert writes", () => {
    for (const text of [
      "银行",
      "北京市",
      "我是银行。",
      "3D银行",
      "西安",
      "玩儿",
    ]) {
      assertIdentical(
        joinPieces(convertPieces(dictionary, text)),
        convert_(dictionary, text),
      );
    }
  });

  it("keeps one piece per syllable, with the syllable beside it", () => {
    const pieces = convertPieces(dictionary, "银行");
    assertArrayEquals(
      pieces.map((piece) => piece.text),
      ["yín", "háng"],
    );
    assertIdentical(pieces[0]?.syllable?.final, "in");
  });

  it("writes the text between the syllables as pieces of its own", () => {
    assertArrayEquals(
      convertPieces(dictionary, "北京银行").map((piece) => piece.text),
      ["Běi", "jīng", " ", "yín", "háng"],
    );
  });

  it("reports a syllable for a number, and none for a letter", () => {
    // A number that has been read is said, so it has a syllable behind it like
    // any other piece; the letter beside it does not.
    const pieces = convertPieces(dictionary, "3D银行");
    const [first] = pieces;
    assertNonNullable(first);
    assertIdentical(first.text, "sān");
    assertIdentical(first.syllable?.final, "an");
    // A space, then the letter: the number is a word and takes the spacing of
    // one.
    assertArrayEquals(
      pieces.slice(0, 5).map((piece) => piece.text),
      ["sān", " ", "D", " ", "yín"],
    );
    assertUndefined(pieces[2]?.syllable);
  });

  it("reports what each syllable was chosen over", () => {
    const pieces = convertPieces(dictionary, "银行");
    assertTrue(pieces[0]?.confidence?.isLocked ?? false);
    assertArrayLength(pieces[1]?.confidence?.alternatives ?? [], 2);
  });

  it("keeps confidence beside the syllable through the orthography", () => {
    // 北京市 is regrouped into two words and capitalised, and the pieces still
    // line up with the readings they were decoded from.
    const pieces = convertPieces(dictionary, "北京市");
    assertArrayEquals(
      pieces.map((piece) => piece.text),
      ["Běi", "jīng", " ", "Shì"],
    );
    assertTrue(
      pieces.every(
        (piece) => piece.syllable !== undefined || piece.text === " ",
      ),
    );
  });

  it("keeps confidence for a locale reading that lines up", () => {
    const pieces = convertPieces(dictionary, "垃圾", { locale: "zh-TW" });
    assertArrayEquals(
      pieces.map((piece) => piece.text),
      ["lè", "sè"],
    );
    assertTrue(pieces.every((piece) => piece.confidence !== undefined));
  });

  it("reports no confidence for a locale reading of a different length", () => {
    // 那儿 read as one syllable in one locale and two in the other: there is
    // no syllable of the 國語 reading to hang the 普通话 decode's choice on.
    const split = dictionaryOf([
      entry("那", "nà"),
      entry("儿", "ér"),
      entry("那儿", "nàr", {
        readings: { cn: reading("nàr"), tw: reading("nà ér") },
        frequency: 500,
      }),
    ]);
    const pieces = convertPieces(split, "那儿", { locale: "zh-TW" });
    assertArrayEquals(
      pieces.map((piece) => piece.text),
      ["nà", "'ér"],
    );
    assertTrue(pieces.every((piece) => piece.confidence === undefined));
  });
});
