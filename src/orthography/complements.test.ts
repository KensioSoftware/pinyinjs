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

describe("a verb and its complement", () => {
  it("joins a verb to a one-syllable complement", () => {
    // Given verbs with a result or a direction after them
    const texts = ["打开门", "飞去", "拿来", "变成了"];

    // When each is converted
    // Then the verb and its complement are one word
    assertArrayEquals(converted(texts), [
      "dǎkāi mén",
      "fēiqù",
      "nálái",
      "biànchéngle",
    ]);
  });

  it("reads 为 after a verb as wéi", () => {
    // Given a verb with 为 as its complement
    const texts = ["选为"];

    // When each is converted
    // Then the two are one word and 为 is read in the second tone
    assertArrayEquals(converted(texts), ["xuǎnwéi"]);
  });

  it("writes a two-syllable complement apart", () => {
    // Given verbs with 进来 and 起来 after them
    const texts = ["走进来", "站起来"];

    // When each is converted
    // Then the complement is a word of its own
    assertArrayEquals(converted(texts), ["zǒu jìnlái", "zhàn qǐlai"]);
  });
});

describe("着 between two verbs", () => {
  it("attaches 着 to the first verb", () => {
    // Given entries of a verb, 着 and another word
    const texts = ["走着瞧", "说着话"];

    // When each is converted
    // Then 着 is written with the first and the rest apart
    assertArrayEquals(converted(texts), ["zǒuzhe qiáo", "shuōzhe huà"]);
  });
});

describe("的 and 地 after a phrase", () => {
  it("writes the particle as a word of its own", () => {
    // Given phrases the dictionary holds with their particle
    const texts = ["慢慢地走", "高高兴兴地说", "轻轻的"];

    // When each is converted
    // Then 的 and 地 stand apart
    assertArrayEquals(converted(texts), [
      "mànmàn de zǒu",
      "gāogāoxìngxìng de shuō",
      "qīngqīng de",
    ]);
  });
});

describe("a complement whose reading is asserted", () => {
  it("keeps the reading a caller gave 为", () => {
    // Given 选为 with and without a hint for 为
    const text = "选为代表";

    // When each is converted
    const pinyin = [
      convert(dictionary, text),
      convert(dictionary, text, { readings: { 为: "wèi" } }),
      convert(dictionary, text, { readings: [{ at: 1, reading: "wèi" }] }),
    ];

    // Then only the unhinted 为 is rewritten as wéi
    assertArrayEquals(pinyin, [
      "xuǎnwéi dàibiǎo",
      "xuǎnwèi dàibiǎo",
      "xuǎnwèi dàibiǎo",
    ]);
  });
});

describe("aspect particles after another particle", () => {
  it("attaches 了 to a two-syllable word tagged as a preposition", () => {
    // Given 通过, which jieba tags a preposition
    const texts = ["通过了"];

    // When each is converted
    // Then 了 is written with it
    assertArrayEquals(converted(texts), ["tōngguòle"]);
  });
});

describe("上 and 下 before 了", () => {
  it("joins 上 or 下 to a one-syllable verb where 了 follows", () => {
    // Given verbs with 上 or 下 and then 了 after them
    const texts = ["他闭上了眼睛。", "猫爬上了树。", "警察拦下了他。"];

    // When each is converted
    // Then the verb, its direction and the 了 are one word
    assertArrayEquals(converted(texts), [
      "Tā bìshangle yǎnjing.",
      "Māo páshàngle shù.",
      "Jǐngchá lánxiàle tā.",
    ]);
  });

  it("leaves 上 a verb of its own after a verb that governs one", () => {
    // Given 去, which takes another verb after it
    const texts = ["他去上了一节课。"];

    // When each is converted
    // Then 上 is not joined to 去
    assertArrayEquals(converted(texts), ["Tā qù shàngle yī jié kè."]);
  });
});

describe("aspect particles after a word jieba tags no verb", () => {
  it("attaches 了 inside a clause whatever the tag in front", () => {
    // Given 给 (tagged p), 问 and 整理 (n) and 病 (n) with 了 and more after
    const texts = [
      "他给了我一本书。",
      "他问了我两个问题。",
      "她整理了桌子。",
      "他病了三天。",
      "鞠了一个躬",
    ];

    // When each is converted
    // Then 了 is written with the word in front
    assertArrayEquals(converted(texts), [
      "Tā gěile wǒ yī běn shū.",
      "Tā wènle wǒ liǎng gè wèntí.",
      "Tā zhěnglǐle zhuōzi.",
      "Tā bìngle sān tiān.",
      "jūle yī gè gōng",
    ]);
  });

  it("attaches 着 read zhe whatever the tag in front", () => {
    // Given 等 (tagged u) and 对 (p) with 着 after them
    const texts = ["我等着你。", "狗对着陌生人叫。"];

    // When each is converted
    // Then 着 is written with the word in front
    assertArrayEquals(converted(texts), [
      "Wǒ děngzhe nǐ.",
      "Gǒu duìzhe mòshēngrén jiào.",
    ]);
  });

  it("leaves 了 apart after a pronoun, a name or a count", () => {
    // Given a 了 inside a run after 你, after 北京 and after 三天
    const texts = ["我还给你了才走", "他到北京了才说", "过三天了才来"];

    // When each is converted
    // Then no 了 is joined to the word in front of it
    assertArrayEquals(
      converted(texts).map((written) => / le /u.test(written)),
      [true, true, true],
    );
  });

  it("leaves a 着 read zháo apart", () => {
    // Given 睡不着, whose 着 is the result zháo
    const texts = ["我睡不着。"];

    // When each is converted
    // Then 着 is not joined as the durative particle
    assertArrayEquals(converted(texts), ["Wǒ shuì bù zháo."]);
  });

  it("reads 得 before 了 as dé", () => {
    // Given 得了 where something is obtained
    const texts = ["他数学得了一个好成绩。"];

    // When each is converted
    // Then 得 is the verb and takes the 了
    assertArrayEquals(converted(texts), ["Tā shùxué déle yī gè hǎo chéngjì."]);
  });

  it("leaves 了 apart at an unpunctuated end after a noun", () => {
    // Given a run that ends on 酒了 with nothing after it
    const texts = ["我昨天喝太多酒了"];

    // When each is converted
    // Then the 了 stays a word of its own
    assertArrayEquals(converted(texts), ["wǒ zuótiān hē tài duō jiǔ le"]);
  });
});

describe("过 after a verb jieba tags no verb", () => {
  it("reads 过 toneless and attaches it after a listed verb", () => {
    // Given 学 and 问 (tagged n), 用 (p) and 经历 (n) with 过 after them
    const texts = [
      "我学过汉语。",
      "我问过他。",
      "你用过吗？",
      "他经历过战争。",
    ];

    // When each is converted
    // Then 过 is the experiential marker, written with its verb
    assertArrayEquals(converted(texts), [
      "Wǒ xuéguo Hànyǔ.",
      "Wǒ wènguo tā.",
      "Nǐ yòngguo ma?",
      "Tā jīnglìguo zhànzhēng.",
    ]);
  });

  it("keeps 过 the verb after a noun that is not listed", () => {
    // Given 过 as "to spend" after 回家 and after 阴历
    const texts = ["我们回家过年。", "中国按阴历过新年。"];

    // When each is converted
    // Then 过 keeps its tone and stands apart
    assertArrayEquals(converted(texts), [
      "Wǒmen huíjiā guònián.",
      "Zhōngguó àn yīnlì guò xīnnián.",
    ]);
  });
});
