import { fileURLToPath } from "node:url";

import { assertIdentical } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const tiers = {
  standard: await loadDictionary(fileSource(dataDirectory), "standard"),
  full: await loadDictionary(fileSource(dataDirectory), "full"),
};

/**
 * Sentences from a converter comparison held to GB/T 16159-2012 for spacing,
 * capitals and punctuation, with the pinyin the standard writes.
 */
const CASES: readonly (readonly [string, string])[] = [
  ["我了解了。", "Wǒ liǎojiě le."],
  ["我得走了。", "Wǒ děi zǒu le."],
  ["请把书还给我。", "Qǐng bǎ shū huángěi wǒ."],
  ["你在干什么？", "Nǐ zài gàn shénme?"],
  ["南京市长江大桥", "Nánjīng Shì Chángjiāng Dàqiáo"],
  ["他说的确实在理。", "Tā shuō de quèshí zàilǐ."],
  ["这条路是东西走向的。", "Zhè tiáo lù shì dōngxī zǒuxiàng de."],
  ["我们一起吃一顿饭。", "Wǒmen yīqǐ chī yī dùn fàn."],
  ["第一天", "dì-yī tiān"],
  ["一模一样", "yīmú-yīyàng"],
  ["等一会儿", "děng yīhuìr"],
  ["他看了三本书。", "Tā kànle sān běn shū."],
];

describe("strict GB/T 16159 spacing", () => {
  for (const [tier, dictionary] of Object.entries(tiers)) {
    for (const [text, wanted] of CASES) {
      it(`writes ${text} as ${wanted} in the ${tier} tier`, () => {
        // Given a sentence the standard spaces in a particular way
        // When it is converted with that tier's dictionary
        // Then the spacing, hyphens and capitals are the standard's
        assertIdentical(convert(dictionary, text), wanted);
      });
    }
  }
});

describe("sentence-final 了", () => {
  const { standard } = tiers;

  it("stands alone before a sentence's closing mark", () => {
    // Given a 了 that ends a sentence, inside and outside a quotation
    // When converted
    // Then it is written apart from the verb
    assertIdentical(convert(standard, "我累了！"), "Wǒ lèi le!");
    assertIdentical(convert(standard, "“我来了。”"), "“Wǒ lái le.”");
    assertIdentical(convert(standard, "我累了……"), "Wǒ lèi le……");
    assertIdentical(convert(standard, "我了解了 。"), "Wǒ liǎojiě le .");
    assertIdentical(convert(standard, "我累了……！"), "Wǒ lèi le……!");
  });

  it("stands alone before a comma, a semicolon or a colon", () => {
    // Given a 了 that ends a clause inside a sentence
    // When converted
    // Then it is written apart, as the standard writes 有的人死了，
    assertIdentical(convert(standard, "我累了，你呢？"), "Wǒ lèi le, nǐ ne?");
    assertIdentical(
      convert(standard, "他走了，我也走了。"),
      "Tā zǒu le, wǒ yě zǒu le.",
    );
    assertIdentical(convert(standard, "他已经死了；"), "tā yǐjīng sǐ le;");
  });

  it("stands alone before a comma that a closing quote and a space precede", () => {
    // Given a 了 with a closing quote, a space and then a comma after it
    const text = "“他走了” ，然后回来。";

    // When converted
    const written = convert(standard, text);

    // Then the 了 ends its clause and is written apart
    assertIdentical(written, "“Tā zǒu le” , ránhòu huílai.");
  });

  it("stands alone before a modal particle that ends the run", () => {
    // Given a 了 with 吗, 吧 or 没有 after it
    // When converted
    // Then it is written apart, as the standard writes 听明白了吗？
    assertIdentical(convert(standard, "你吃了吗？"), "Nǐ chī le ma?");
    assertIdentical(convert(standard, "你吃了吗"), "nǐ chī le ma");
    assertIdentical(convert(standard, "我们走了吧。"), "Wǒmen zǒu le ba.");
    assertIdentical(convert(standard, "你去过了没有？"), "Nǐ qùguo le méiyǒu?");
  });

  it("stays attached anywhere else", () => {
    // Given a 了 inside a clause, at an unpunctuated end or before an
    // ellipsis that is only a pause
    // When converted
    // Then it attaches to its verb as the aspect particle
    assertIdentical(
      convert(standard, "他看了三本书。"),
      "Tā kànle sān běn shū.",
    );
    assertIdentical(convert(standard, "他看了"), "tā kànle");
    assertIdentical(convert(standard, "我累了……你呢"), "wǒ lèile……nǐ ne");
    assertIdentical(convert(standard, "我累了……，你呢"), "wǒ lèile……, nǐ ne");
  });
});

describe("numerals, measure words and ordinals", () => {
  const { standard } = tiers;

  it("writes a numeral apart from the measure word it counts with", () => {
    assertIdentical(convert(standard, "一只猫"), "yī zhī māo");
    assertIdentical(convert(standard, "两个人"), "liǎng gè rén");
    assertIdentical(convert(standard, "几天"), "jǐ tiān");
  });

  it("keeps the words a numeral and a measure word make", () => {
    // Given 一些, 十分 (very) and 二次 (secondary)
    // When converted
    // Then each stays one word
    assertIdentical(convert(standard, "一些"), "yīxiē");
    assertIdentical(convert(standard, "十分"), "shífēn");
    assertIdentical(convert(standard, "一下"), "yīxià");
  });

  it("joins 第 to its number with a hyphen", () => {
    assertIdentical(convert(standard, "第二次"), "dì-èr cì");
    assertIdentical(convert(standard, "第十二"), "dì-shí'èr");
  });

  it("leaves a 第 word that is more than a number and a measure", () => {
    assertIdentical(convert(standard, "第三方"), "dìsānfāng");
  });

  it("recuts an ordinal the decode cut through its number", () => {
    // Given 第一百五十六, which decodes as 第一 and 百五十六
    // When converted
    // Then 第 takes its hyphen and the number is cut at its hundreds
    assertIdentical(convert(standard, "第一百五十六"), "dì-yībǎi wǔshíliù");
  });
});

describe("set phrases", () => {
  it("writes 什么 apart from the verb of a phrase", () => {
    assertIdentical(convert(tiers.standard, "没什么"), "méi shénme");
  });

  it("keeps 为什么, which is a pronoun", () => {
    assertIdentical(convert(tiers.standard, "为什么"), "wèishénme");
  });

  it("writes 一下 apart from the verb of a phrase", () => {
    assertIdentical(convert(tiers.full, "等一下"), "děng yīxià");
  });
});

describe("listed names inside a larger name", () => {
  it("divides a listed name standing alone", () => {
    assertIdentical(convert(tiers.standard, "长江"), "Cháng Jiāng");
  });

  it("divides two listed names side by side", () => {
    assertIdentical(
      convert(tiers.standard, "长江黄河"),
      "Cháng Jiāng Huáng Hé",
    );
  });
});
