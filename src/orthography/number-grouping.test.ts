import { fileURLToPath } from "node:url";

import { reading } from "#test/fixtures/decoder-dictionary.js";
import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import type { DecodedWord } from "../decode/word.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { NUMBER_WORDS } from "./number-grouping.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/** Each text converted, in order. */
function converted(texts: readonly string[]): string[] {
  return texts.map((text) => convert(dictionary, text));
}

/**
 * The words the rule leaves of words cut as given, each written `text:pinyin`.
 */
function regrouped(cut: readonly string[]): string[] {
  const words = cut.map((one): DecodedWord => {
    const [text = "", pinyin = ""] = one.split(":");
    return {
      text,
      reading: reading(pinyin),
      isProperNoun: false,
      partOfSpeech: "m",
      isKnown: true,
    };
  });
  return NUMBER_WORDS.apply(words, dictionary).map(
    (word) => `${word.separator ?? ""}${word.text}`,
  );
}

describe("numbers in 汉字", () => {
  it("writes a whole number as one word", () => {
    // Given numbers the dictionary cuts into pieces
    const texts = ["二十三", "一千", "今天二十三号。", "一千年前……"];

    // When each is converted
    // Then the number is one word, and the line trailing off takes a capital
    assertArrayEquals(converted(texts), [
      "èrshísān",
      "yīqiān",
      "Jīntiān èrshísān hào.",
      "Yīqiān nián qián……",
    ]);
  });

  it("writes a number apart from the measure word the decode joined to it", () => {
    // Given counts where the dictionary holds 十二个, 二级 and 三级 as words
    const texts = [
      "十二个人",
      "三十二个人",
      "十二级台风",
      "十三级台风",
      "第十二级",
    ];

    // When each is converted
    // Then the number is one word and the measure word stands apart
    assertArrayEquals(converted(texts), [
      "shí'èr gè rén",
      "sānshí'èr gè rén",
      "shí'èr jí táifēng",
      "shísān jí táifēng",
      "dì-shí'èr jí",
    ]);
  });

  it("writes a year read digit by digit a digit to a word", () => {
    // Given years, one in a sentence and one with two 一 together
    const texts = [
      "我二零二六年去北京。",
      "二零二零年",
      "一九八六年",
      "二零一一年",
    ];

    // When each is converted
    // Then each digit is its own word, and the second 一 of 二零一一 is a digit
    assertArrayEquals(converted(texts), [
      "Wǒ èr líng èr liù nián qù Běijīng.",
      "èr líng èr líng nián",
      "yī jiǔ bā liù nián",
      "èr líng yī yī nián",
    ]);
  });

  it("writes a month as one word, and a day apart from its 号 or 日", () => {
    // Given dates written out in 汉字
    const texts = [
      "二零二六年十二月二十五日星期五",
      "我的飞机是十月三号星期六。",
      "今天五号",
      "十八号",
      "十一号",
      "十月一日",
      "十月一号",
      "一月",
    ];

    // When each is converted
    // Then the month is one word and the day number stands apart
    assertArrayEquals(converted(texts), [
      "èr líng èr liù nián shí'èryuè èrshíwǔ rì xīngqīwǔ",
      "Wǒ de fēijī shì shíyuè sān hào xīngqīliù.",
      "jīntiān wǔ hào",
      "shíbā hào",
      "shíyī hào",
      "shíyuè yī rì",
      "shíyuè yī hào",
      "yīyuè",
    ]);
  });

  it("writes 几 apart from the 号 and the 月 it asks about", () => {
    // Given questions about the date
    const texts = ["今天几号？", "你的生日是几月几号"];

    // When each is converted
    // Then 几 is a word of its own
    assertArrayEquals(converted(texts), [
      "Jīntiān jǐ hào?",
      "nǐ de shēngrì shì jǐ yuè jǐ hào",
    ]);
  });

  it("writes a count of weeks apart from its 周", () => {
    // Given weeks counted, and 四周 meaning all around
    const texts = ["我三周之后回来。", "她环顾了一下四周。"];

    // When each is converted
    // Then the count stands apart, and 四周 keeps its word
    assertArrayEquals(converted(texts), [
      "Wǒ sān zhōu zhīhòu huílai.",
      "Tā huángùle yīxià sìzhōu.",
    ]);
  });

  it("writes a rough count with a hyphen between its numbers", () => {
    // Given two neighbouring numbers, which give a range rather than a year
    const texts = ["两三年就想掌握法语是很困难的。", "三四天", "五六十个"];

    // When each is converted
    // Then the pair takes the hyphen of 6.1.5.4 and is not read as digits
    assertArrayEquals(converted(texts), [
      "Liǎng-sān nián jiù xiǎng zhǎngwò Fǎyǔ shì hěn kùnnan de.",
      "sān-sì tiān",
      "wǔ-liùshí gè",
    ]);
  });

  it("joins a month however the decode cut it", () => {
    // Given 十二 and 月 decoded apart, and 几 before 月
    // When the rule runs
    // Then the month is one word, and the question stays two
    assertArrayEquals(regrouped(["十二:shí èr", "月:yuè"]), ["十二月"]);
    assertArrayEquals(regrouped(["几:jǐ", "月:yuè"]), ["几", "月"]);
    assertArrayEquals(regrouped(["万一:wàn yī", "三月:sān yuè"]), [
      "万一",
      "三月",
    ]);
    assertArrayEquals(regrouped(["三四:sān sì", "年:nián"]), [
      "三",
      "-四",
      "年",
    ]);
    assertArrayEquals(regrouped(["二:èr", "零:líng", "六年:liù nián"]), [
      "二",
      "零",
      "六",
      "年",
    ]);
  });
});

describe("numbers in digits", () => {
  it("writes a month as one word, and leaves 月底 apart", () => {
    // Given months written with Arabic digits
    const texts = ["2026年12月8号", "12月份", "4月底", "12个月"];

    // When each is converted
    // Then a number before 月 or 月份 joins it
    assertArrayEquals(converted(texts), [
      "èr líng èr liù nián shí'èryuè bā hào",
      "shí'èryuèfèn",
      "sì yuèdǐ",
      "shí'èr gè yuè",
    ]);
  });
});
