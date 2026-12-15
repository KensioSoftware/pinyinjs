import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertGreaterThanOrEqual } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert, convertPieces } from "../decode/convert.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { STANDARD_EXAMPLES } from "#test/fixtures/gbt16159/examples.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/** Each text converted, in order. */
function converted(texts: readonly string[]): string[] {
  return texts.map((text) => convert(dictionary, text));
}

describe("the worked examples of GB/T 16159-2012", () => {
  it("writes at least as many the standard's way as it did when last measured", () => {
    // Given the examples the standard prints in clauses 5.1 to 6.5
    // When each is converted with the citation tones of 一 and 不 (6.5.2)
    const matched = STANDARD_EXAMPLES.filter((example) =>
      example.pinyin.includes(
        convert(dictionary, example.text, { sandhi: { yiBu: false } }),
      ),
    );

    // Then no fewer match than the 334 of 387 that `pnpm standard` reported
    assertGreaterThanOrEqual(matched.length, 334);
  });
});

describe("suffixes", () => {
  it("joins 性 to the word it makes a quality of", () => {
    // Given 科学性, which the dictionary lacks, and 可靠性, which it holds
    const texts = ["科学性", "可靠性"];

    // When each is converted
    // Then each is one word
    assertArrayEquals(converted(texts), ["kēxuéxìng", "kěkàoxìng"]);
  });

  it("joins 话 to the place whose speech it names", () => {
    // Given the speech of two places
    const texts = ["上海话", "广东话"];

    // When each is converted
    // Then each is one proper noun
    assertArrayEquals(converted(texts), ["Shànghǎihuà", "Guǎngdōnghuà"]);
  });
});

describe("listed names", () => {
  it("capitalises a dynasty and its history", () => {
    // Given dynasties the dictionary writes in lower case
    const texts = ["唐朝", "清代", "明史"];

    // When each is converted
    // Then each takes a capital
    assertArrayEquals(converted(texts), ["Tángcháo", "Qīngdài", "Míngshǐ"]);
  });

  it("writes a stand-in name as a surname and a given name", () => {
    // Given 张三 and 李四
    const texts = ["张三李四", "王麻子"];

    // When each is converted
    // Then each part takes a capital
    assertArrayEquals(converted(texts), ["Zhāng Sān Lǐ Sì", "Wáng Mázi"]);
  });
});

describe("quotation and title marks", () => {
  it("sets a mark off from the word outside it", () => {
    // Given a quotation and a title inside a sentence
    const texts = ["他说“好”吗", "看《红楼梦》了"];

    // When each is converted
    // Then a space stands outside each mark and none inside
    assertArrayEquals(converted(texts), [
      "tā shuō “hǎo” ma",
      "kàn 《Hónglóu Mèng》 le",
    ]);
  });
});

describe("reduplication read from the word it doubles", () => {
  it("reads a split AABB with the tones of its base word", () => {
    // Given 漂漂亮亮, which the decode cuts as 漂, 漂亮 and 亮
    const texts = ["漂漂亮亮", "清清楚楚", "来来往往"];

    // When each is converted
    // Then each half reads as it does in 漂亮, 清楚 and 来往, with its tone
    assertArrayEquals(converted(texts), [
      "piàopiàoliàngliàng",
      "qīngqīngchǔchǔ",
      "láiláiwǎngwǎng",
    ]);
  });

  it("reports no confidence for a word a grouping rule read again", () => {
    // Given 漂漂亮亮, decoded with 漂 as piāo and read again from 漂亮
    const text = "漂漂亮亮，北京";

    // When its pieces are written
    const pieces = convertPieces(dictionary, text);

    // Then the reread word has no confidence and the untouched one keeps its
    const syllables = pieces.filter((piece) => piece.syllable !== undefined);
    assertArrayEquals(
      syllables.map((piece) => piece.confidence !== undefined),
      [false, false, false, false, true, true],
    );
  });

  it("keeps the readings of an AABB the caller asserted a syllable of", () => {
    // Given 漂漂亮亮 with its first 漂 hinted
    const text = "漂漂亮亮";

    // When it is converted with the hint
    const written = convert(dictionary, text, {
      readings: [{ at: 0, reading: "piāo" }],
    });

    // Then the decode's readings stand
    assertArrayEquals([written], ["piāopiàoliangliàng"]);
  });
});

describe("a listed idiom jieba tags a noun", () => {
  it("takes its hyphen where both halves are words", () => {
    // Given 洋洋大观, tagged n, with 洋洋 and 大观 both in the dictionary
    const texts = ["洋洋大观"];

    // When it is converted
    // Then the idiom list writes the hyphen
    assertArrayEquals(converted(texts), ["yángyáng-dàguān"]);
  });
});

describe("为 after a verb of two syllables", () => {
  it("reads wéi and stays a word of its own", () => {
    // Given verbs that end in a character 为 completes
    const texts = ["改写为", "他被评选为代表", "转变为机器"];

    // When each is converted
    // Then 为 is wéi, written apart
    assertArrayEquals(converted(texts), [
      "gǎixiě wéi",
      "tā bèi píngxuǎn wéi dàibiǎo",
      "zhuǎnbiàn wéi jīqì",
    ]);
  });

  it("leaves 为了 and a 为 after another verb as they were", () => {
    // Given 为了 after a verb, and 为 after a verb outside the list
    const texts = ["我们工作为了生活", "他努力为大家服务"];

    // When each is converted
    // Then 为 is wèi
    assertArrayEquals(converted(texts), [
      "wǒmen gōngzuò wèile shēnghuó",
      "tā nǔlì wèi dàjiā fúwù",
    ]);
  });
});

describe("a rough number and its measure word", () => {
  it("writes 多 apart from the measure word after a number", () => {
    // Given numbers followed by 多 and a measure word
    const texts = ["一百多个", "二十多岁", "三十多年", "十多个人"];

    // When each is converted
    // Then 多 and the measure word are two words and 个 is gè
    assertArrayEquals(converted(texts), [
      "yībǎi duō gè",
      "èrshí duō suì",
      "sānshí duō nián",
      "shí duō gè rén",
    ]);
  });

  it("reads 个 as gè after 几", () => {
    // Given 几个 alone and after 十
    const texts = ["几个人", "十几个"];

    // When each is converted
    // Then 个 has its fourth tone
    assertArrayEquals(converted(texts), ["jǐ gè rén", "shíjǐ gè"]);
  });

  it("leaves 多年 whole where no number stands in front", () => {
    // Given 多年 meaning many years
    const texts = ["多年以来"];

    // When it is converted
    // Then it is one word
    assertArrayEquals(converted(texts), ["duōnián yǐlái"]);
  });
});

describe("点儿 after an adjective", () => {
  it("is written apart", () => {
    // Given adverbs jieba holds that are an adjective and 点儿
    const texts = ["快点儿", "早点儿"];

    // When each is converted
    // Then 点儿 is a word of its own
    assertArrayEquals(converted(texts), ["kuài diǎnr", "zǎo diǎnr"]);
  });

  it("stays in 有点儿 and 差点儿", () => {
    // Given words in 点儿 whose head is no adjective, or that are a phrase
    const texts = ["有点儿", "差点儿"];

    // When each is converted
    // Then each is one word
    assertArrayEquals(converted(texts), ["yǒudiǎnr", "chàdiǎnr"]);
  });
});
