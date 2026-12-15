import { fileURLToPath } from "node:url";

import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { convert } from "./convert.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/** Each text converted, in order. */
/** 一 and 不 sandhi, which a conversion leaves off unless asked. */
const MARKED = { sandhi: { yiBu: true } } as const;

function converted(texts: readonly string[]): string[] {
  return texts.map((text) => convert(dictionary, text, MARKED));
}

describe("一 that names rather than counts", () => {
  it("keeps its tone in a month", () => {
    // Given months, one of them inside a sentence
    const texts = ["一月", "一月份", "十一月", "我们一月一号见"];

    // When each is converted
    // Then 一 is yī wherever it names the month
    assertArrayEquals(converted(texts), [
      "yīyuè",
      "yīyuèfèn",
      "shíyīyuè",
      "wǒmen yīyuè yī hào jiàn",
    ]);
  });

  it("keeps its tone in a day of the month", () => {
    // Given days written with 号 and 日
    const texts = ["一号", "十月一号", "二十一号", "三十一日", "十月一日"];

    // When each is converted
    // Then 一 is yī in each
    assertArrayEquals(converted(texts), [
      "yī hào",
      "shíyuè yī hào",
      "èrshíyī hào",
      "sānshíyī rì",
      "shíyuè yī rì",
    ]);
  });

  it("still counts in a 一日 with no month before it", () => {
    // Given 一日 as a span of time, which is how it is usually meant
    const texts = ["一日三餐", "有朝一日"];

    // When each is converted
    // Then 一 takes its sandhi
    assertArrayEquals(converted(texts), ["yírìsāncān", "yǒuzhāo-yírì"]);
  });

  it("keeps its tone in a year read digit by digit", () => {
    // Given years with 一 after a digit and before one
    const texts = ["二零零一年", "一九八六年", "九一八"];

    // When each is converted
    // Then every 一 is yī
    assertArrayEquals(converted(texts), [
      "èr líng líng yī nián",
      "yī jiǔ bā liù nián",
      "jiǔ-yī-bā",
    ]);
  });

  it("keeps its tone in a weekday", () => {
    // Given the three ways of saying Monday
    const texts = ["星期一", "周一", "礼拜一"];

    // When each is converted
    // Then 一 is yī in each
    assertArrayEquals(converted(texts), ["xīngqīyī", "zhōuyī", "lǐbàiyī"]);
  });

  it("keeps its tone as an ordinal", () => {
    // Given ordinals, floors, a grade, a class and a line number
    const texts = [
      "第一",
      "第一次",
      "一楼",
      "他住在一楼",
      "一年级",
      "三年级一班",
      "一号线",
    ];

    // When each is converted
    // Then 一 is yī in each
    assertArrayEquals(converted(texts), [
      "dì-yī",
      "dì-yī cì",
      "yī lóu",
      "tā zhù zài yī lóu",
      "yīniánjí",
      "sān niánjí yī bān",
      "yī hào xiàn",
    ]);
  });

  it("keeps its tone at the end of a word and on its own", () => {
    // Given words that end in 一, and 一 alone
    const texts = ["统一", "唯一", "万一", "一"];

    // When each is converted
    // Then 一 is yī in each
    assertArrayEquals(converted(texts), ["tǒngyī", "wéiyī", "wànyī", "yī"]);
  });

  it("still takes its sandhi where it counts", () => {
    // Given counts, some of them of months, years and classes
    const texts = [
      "一个月",
      "一年",
      "一天",
      "一千年",
      "一起",
      "一定",
      "一样",
      "下一班车",
      "大一号",
      "唯一一个",
    ];

    // When each is converted
    // Then 一 assimilates to what follows it
    assertArrayEquals(converted(texts), [
      "yí gè yuè",
      "yì nián",
      "yì tiān",
      "yìqiān nián",
      "yìqǐ",
      "yídìng",
      "yíyàng",
      "xià yì bānchē",
      "dà yí hào",
      "wéiyī yí gè",
    ]);
  });

  it("reads the same dates the same way in digits", () => {
    // Given dates and ordinals written with Arabic digits
    const texts = ["1月1日", "10月1日", "1号线", "1楼", "第1次", "2001年"];

    // When each is converted
    // Then the 1 is yī in each
    assertArrayEquals(converted(texts), [
      "yīyuè yī rì",
      "shíyuè yī rì",
      "yī hào xiàn",
      "yī lóu",
      "dì yī cì",
      "èr líng líng yī nián",
    ]);
  });

  it("still counts in digits where the number is a quantity", () => {
    // Given counts written with Arabic digits, and an ordinal past a hundred
    const texts = ["1个", "1年", "第120节"];

    // When each is converted
    // Then the 一 of each takes its sandhi
    assertArrayEquals(converted(texts), [
      "yí gè",
      "yì nián",
      "dì yìbǎi èrshí jié",
    ]);
  });
});
