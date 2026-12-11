import { fileURLToPath } from "node:url";

import {
  assertArrayEquals,
  assertArrayIncludes,
  assertArrayIncludesAll,
  assertArrayLength,
  assertIdentical,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import { toScript } from "../decode/script.js";
import { writeSyllable } from "../syllable/syllable.js";
import {
  characterSyllable,
  withReferenceReadings,
} from "./character-defaults.js";
import { fileSource } from "./node-source.js";
import { loadDictionary, loadScriptTables } from "./source.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");
const tables = await loadScriptTables(fileSource(dataDirectory));

/** A 简体 text in Taiwan's 繁體. */
function toTaiwan(text: string): string {
  return toScript(dictionary, tables, text, { to: "zh-Hant-TW", from: "Hans" });
}

/** Every reading the dictionary gives a character, most likely first. */
function readingsOf(character: string): readonly string[] {
  return dictionary
    .readingsOf(character)
    .map((reading) =>
      reading.map((syllable) => writeSyllable(syllable)).join(" "),
    );
}

/** The reading the dictionary stores for a word. */
function readingOf(word: string): readonly string[] {
  return (dictionary.lookup(word)?.reading ?? []).map((syllable) =>
    writeSyllable(syllable),
  );
}

/** A character's readings, written out, after the reference ones are added. */
function extended(
  defaults: ReadonlyMap<string, readonly string[]>,
  references: ReadonlyMap<string, readonly string[]>,
  character: string,
): readonly string[] {
  const parsed = new Map(
    [...defaults].map(([key, readings]) => [
      key,
      readings
        .map((reading) => characterSyllable(key, reading))
        .filter((syllable) => syllable !== undefined),
    ]),
  );
  return (withReferenceReadings(parsed, references).get(character) ?? []).map(
    (syllable) => writeSyllable(syllable),
  );
}

describe("readings a reference dictionary gives", () => {
  it("adds a character's rare reading after the ones the sources give", () => {
    // Given characters whose reading in one word no source carries
    // When their readings are listed
    // Then the sources' default still leads and the rare reading follows
    assertArrayEquals(readingsOf("倡"), ["chàng", "chāng"]);
    assertArrayEquals(readingsOf("岗"), ["gǎng", "gāng", "gàng"]);
    assertArrayEquals(readingsOf("碌"), ["lù", "liù", "lū"]);
    assertArrayEquals(readingsOf("乐"), ["lè", "yuè", "lào", "yào"]);
    assertArrayEquals(readingsOf("澄"), ["chéng", "dèng", "dēng"]);
    assertArrayEquals(readingsOf("亢"), ["kàng", "háng"]);
    assertArrayEquals(readingsOf("癞"), ["lài", "là"]);
    assertArrayEquals(readingsOf("掹"), ["meng", "měng"]);
    assertArrayEquals(readingsOf("䏚"), ["chǎo", "miǎo"]);
    assertArrayEquals(readingsOf("玟"), ["wén", "mín"]);
    assertArrayEquals(readingsOf("貉"), ["hé", "háo", "mò"]);
    assertArrayEquals(readingsOf("媆"), ["ruǎn", "nèn"]);
    assertArrayEquals(readingsOf("箄"), ["bǐ", "bēi", "pái"]);
    assertArrayEquals(readingsOf("蒡"), ["bàng", "páng"]);
    assertArrayEquals(readingsOf("㾦"), ["pèi", "pēi"]);
    assertArrayEquals(readingsOf("𫔇"), ["bī", "pī"]);
    assertArrayEquals(readingsOf("芘"), ["bǐ", "pí"]);
    assertArrayEquals(readingsOf("呇"), ["mèn", "qǐ"]);
    assertArrayEquals(readingsOf("跂"), ["qí", "qì", "qǐ"]);
    assertArrayEquals(readingsOf("愒"), ["kài", "hè", "qì"]);
    assertArrayEquals(readingsOf("倩"), ["qiàn", "qìng"]);
    assertArrayEquals(readingsOf("桵"), ["ruí", "ruǐ"]);
    assertArrayEquals(readingsOf("埫"), ["tǎng", "shǎng"]);
    assertArrayEquals(readingsOf("谌"), ["chén", "shèn"]);
    assertArrayEquals(readingsOf("𥆧"), ["rún", "shùn"]);
    assertArrayEquals(readingsOf("漦"), ["chí", "sī"]);
    assertArrayEquals(readingsOf("埮"), ["tàn", "tán"]);
    assertArrayEquals(readingsOf("宕"), ["dàng", "tàn"]);
    assertArrayEquals(readingsOf("𬍡"), ["dàng", "tāng"]);
    assertArrayEquals(readingsOf("媞"), ["shì", "tí"]);
    assertArrayEquals(readingsOf("捵"), ["chēn", "tiǎn"]);
    assertArrayEquals(readingsOf("瑹"), ["shū", "tū"]);
    assertArrayEquals(readingsOf("妧"), ["yuán", "wàn"]);
    assertArrayEquals(readingsOf("蜼"), ["wèi", "wěi"]);
    assertArrayEquals(readingsOf("𰽷"), ["huì"]);
    assertArrayEquals(readingsOf("𬭬"), ["huì", "wèi"]);
    assertArrayEquals(readingsOf("鐬"), ["huì", "wèi"]);
    assertArrayEquals(readingsOf("玹"), ["xuán", "xián"]);
    assertArrayEquals(readingsOf("恔"), ["jiǎo", "xiào"]);
    assertArrayEquals(readingsOf("狌"), ["shēng", "xīng"]);
    assertArrayEquals(readingsOf("淢"), ["yù", "xù"]);
    assertArrayEquals(readingsOf("烜"), ["xuǎn", "xuān"]);
    assertArrayEquals(readingsOf("伭"), ["xián", "xuán"]);
    assertArrayEquals(readingsOf("咉"), ["yāng", "yǎng"]);
    assertArrayEquals(readingsOf("徼"), ["jiǎo", "jiào", "yāo"]);
    assertArrayEquals(readingsOf("欹"), ["qī", "yī"]);
    assertArrayEquals(readingsOf("儗"), ["nǐ", "yì"]);
    assertArrayEquals(readingsOf("圝"), ["luán", "yóu"]);
    assertArrayEquals(readingsOf("䈅"), ["yù", "yuè"]);
    assertArrayEquals(readingsOf("鲗"), ["zéi", "zé"]);
    assertArrayEquals(readingsOf("䇲"), ["cè", "jiā", "zhé"]);
    assertArrayEquals(readingsOf("茋"), ["dǐ", "zhǐ"]);
    assertArrayEquals(readingsOf("棁"), ["zhuó", "zhuō"]);
    assertArrayEquals(readingsOf("梲"), ["zhuó", "zhuō"]);
  });

  it("keeps a common character's everyday reading in words and sentences", () => {
    // Given common characters with a rare or regional reading added
    // When text using them in their everyday senses is converted
    // Then each still reads as it did, in a word and standing alone
    assertIdentical(
      convert(dictionary, "我很快乐。音乐会很好听。他姓乐。"),
      "Wǒ hěn kuàilè. Yīnyuèhuì hěn hǎotīng. Tā xìng lè.",
    );
    assertIdentical(
      convert(dictionary, "湖水很澄清。把水澄一澄。"),
      "Hú shuǐ hěn chéngqīng. Bǎ shuǐ chéng yì chéng.",
    );
    assertIdentical(
      convert(dictionary, "他的声音高亢激昂。亢姓的人不多。"),
      "Tā de shēngyīn gāokàng jī'áng. Kàng xìng de rén bù duō.",
    );
    assertIdentical(
      convert(dictionary, "这只癞蛤蟆很大。他头上长了癞。"),
      "Zhè zhī làiháma hěn dà. Tā tóushàng zhǎngle lài.",
    );
    assertIdentical(
      convert(dictionary, "一丘之貉。貉子的皮很暖。金玟来了。"),
      "Yìqiūzhīhé. Háozi de pí hěn nuǎn. Jīn wén lái le.",
    );
    assertIdentical(
      convert(dictionary, "牛蒡很好吃。他扑过来了。"),
      "Niúbàng hěn hǎochī. Tā pū guòlái le.",
    );
  });

  it("reads 伮 and 㚢 apart", () => {
    // Given 伮 (亻 beside 奴) and 㚢 (亻 beside 女), easily taken for each other
    // When their readings are listed
    // Then 伮 keeps nǔ alone and 㚢 reads nú
    assertArrayEquals(readingsOf("伮"), ["nǔ"]);
    assertArrayEquals(readingsOf("㚢"), ["nú"]);
  });

  it("gives the 繁體 form the reading its 简体 form gets", () => {
    // Given a 繁體 character with a Unihan entry of its own
    // When its readings are listed
    // Then it has the reading its 简体 form was given
    assertArrayIncludes(readingsOf("崗"), "gàng");
    assertArrayIncludes(readingsOf("酇"), "cuán");
    assertArrayIncludes(readingsOf("鱯"), "huò");
    assertArrayIncludes(readingsOf("癩"), "là");
    assertArrayIncludes(readingsOf("樂"), "lào");
    assertArrayIncludes(readingsOf("諶"), "shèn");
  });

  it("reads a character no source reads at all", () => {
    // Given characters missing from every source
    // When their readings are listed
    // Then the reference reading is their only one
    assertArrayEquals(readingsOf("𡷫"), ["chéng"]);
    assertArrayEquals(readingsOf("𭥙"), ["gǎng"]);
    assertArrayEquals(readingsOf("𫵼"), ["gēng"]);
    assertArrayEquals(readingsOf("𣪘"), ["guǐ"]);
    assertArrayEquals(readingsOf("𥉳"), ["liū"]);
    assertArrayEquals(readingsOf("𡏋"), ["pǔ"]);
  });

  it("lists every reading a character has, where it has several", () => {
    // Given place-name readings of 嵅 and the plain-vowel spellings of 欸
    // When their readings are listed
    // Then each one is there
    assertArrayIncludesAll(readingsOf("嵅"), ["dǎn", "dǎng"]);
    assertArrayIncludesAll(readingsOf("欸"), ["ē", "é", "ě", "è"]);
    assertArrayEquals(readingsOf("𫪘"), ["ōu", "óu", "ǒu", "òu"]);
  });

  it("leaves out a rare reading that would unsettle a common character", () => {
    // Given 不, 泽, 姆, 能 and 扑, each with a reading few words use
    // When their readings are listed
    // Then each keeps its one reading, so it stays certain standing alone
    assertArrayEquals(readingsOf("不"), ["bù"]);
    assertArrayEquals(readingsOf("泽"), ["zé"]);
    assertArrayEquals(readingsOf("姆"), ["mǔ"]);
    assertArrayEquals(readingsOf("能"), ["néng"]);
    assertArrayEquals(readingsOf("扑"), ["pū"]);
  });

  it("reads 道 as dāo only in 神神道道", () => {
    // Given 道, whose reading dāo belongs to the one word 神神道道
    // When 道 and the word are looked up and a sentence using both is converted
    // Then 道 keeps its own readings and only the word reads dāo
    assertArrayEquals(readingsOf("道"), ["dào", "dao"]);
    assertArrayEquals(readingOf("神神道道"), ["shén", "shen", "dāo", "dāo"]);
    assertIdentical(
      convert(dictionary, "这个人神神道道的。他知道这条道。"),
      "Zhège rén shénshen-dāodāo de. Tā zhīdào zhè tiáo dào.",
    );
  });

  it("reads 能 as néng in every tier", async () => {
    // Given 能, whose old reading nài is left out
    // When text using it in words and standing alone is converted on each tier
    // Then néng is its only reading and every 能 reads néng
    const expected = {
      core: "Wǒ néng qù. Néng bù néng? Tā hěn néng gàn. Néng.",
      standard: "Wǒ néng qù. Néng bùnéng? Tā hěn nénggàn. Néng.",
      full: "Wǒ néng qù. Néng bùnéng? Tā hěn nénggàn. Néng.",
    } as const;
    const tiers = await Promise.all(
      Object.entries(expected).map(async ([tier, reading]) => ({
        dictionary: await loadDictionary(
          fileSource(dataDirectory),
          tier as keyof typeof expected,
        ),
        reading,
      })),
    );
    for (const { dictionary: tierDictionary, reading } of tiers) {
      assertArrayEquals(
        tierDictionary
          .readingsOf("能")
          .map((syllables) =>
            syllables.map((syllable) => writeSyllable(syllable)),
          ),
        [["néng"]],
      );
      assertIdentical(
        convert(tierDictionary, "我能去。能不能？他很能干。能。"),
        reading,
      );
    }
  });

  it("reads a word the corpus read from everyday readings as print does", () => {
    // Given words the phrase corpus reads from each character's default
    // When they are looked up
    // Then each reads as a reference dictionary prints it
    assertArrayEquals(readingOf("骨碌碌"), ["gū", "lū", "lū"]);
    assertArrayEquals(readingOf("疙疙瘩瘩"), ["gē", "ge", "dā", "dā"]);
    assertArrayEquals(readingOf("道碴"), ["dào", "zhǎ"]);
    assertArrayEquals(readingOf("不子"), ["dǔn", "zi"]);
    assertArrayEquals(readingOf("岗口儿甜"), ["gàng", "kǒur", "tián"]);
    assertArrayEquals(readingOf("宕昌"), ["tàn", "chāng"]);
    assertArrayEquals(readingOf("媞媞"), ["tí", "tí"]);
    assertArrayEquals(readingOf("佁儗"), ["chì", "yì"]);
    assertArrayEquals(readingOf("着哩"), ["zhe", "li"]);
  });

  it("adds a word no source has", () => {
    // Given words missing from every source
    // When they are looked up
    // Then each has the printed reading
    assertArrayEquals(readingOf("粢饭"), ["cī", "fàn"]);
    assertArrayEquals(readingOf("螲𬠅"), ["dié", "dāng"]);
    assertArrayEquals(readingOf("瑹琈"), ["tū", "fú"]);
    assertArrayEquals(readingOf("䩺靴"), ["wēng", "xuē"]);
    assertArrayEquals(readingOf("蒠菜"), ["xī", "cài"]);
    assertArrayEquals(readingOf("咉咽"), ["yǎng", "yè"]);
    assertArrayEquals(readingOf("圝子"), ["yóu", "zi"]);
    assertArrayEquals(readingOf("䇲子"), ["zhé", "zi"]);
  });

  it("reads 宕 as tàn only in the place name 宕昌", () => {
    // Given 宕, whose reading tàn belongs to the place name 宕昌
    // When a sentence using the place name and 宕 alone is converted
    // Then the place name reads tàn and 延宕 keeps dàng
    assertIdentical(
      convert(dictionary, "他去过宕昌。事情一再延宕。"),
      "Tā qùguo tànchāng. Shìqing yízài yándàng.",
    );
  });
});

describe("readings a 成语 dictionary gives", () => {
  it("adds an old reading after the ones the sources give", () => {
    // Given characters a 成语 dictionary reads in a 成语 as no source does
    // When their readings are listed
    // Then the sources' default still leads and the old reading follows
    assertArrayEquals(readingsOf("捱"), ["ái", "āi"]);
    assertArrayEquals(readingsOf("敖"), ["áo", "ào"]);
    assertArrayEquals(readingsOf("间"), ["jiān", "jiàn", "jian", "gān"]);
    assertArrayEquals(readingsOf("华"), ["huá", "huà", "huā"]);
    assertArrayEquals(readingsOf("擿"), ["tī", "zhì", "tì"]);
    assertArrayEquals(readingsOf("怨"), ["yuàn", "yuan", "yuān"]);
    assertArrayEquals(readingsOf("弟"), ["dì", "di", "tì"]);
    assertArrayEquals(readingsOf("血"), ["xuè", "xiě", "xuě"]);
    assertArrayEquals(readingsOf("参"), ["cān", "shēn", "cēn", "sān"]);
    assertArrayEquals(readingsOf("贾"), ["jiǎ", "gǔ", "jià"]);
    assertArrayEquals(readingsOf("乐"), ["lè", "yuè", "lào", "yào"]);
    assertArrayEquals(readingsOf("齐"), ["qí", "jì", "zhāi"]);
    assertArrayEquals(readingsOf("轴"), ["zhóu", "zhòu", "zhú"]);
    assertArrayEquals(readingsOf("么"), ["me", "ma", "yāo", "mó"]);
    assertArrayEquals(readingsOf("讷"), ["nè", "nà"]);
    assertArrayEquals(readingsOf("穰"), ["ráng", "rǎng"]);
    assertArrayEquals(readingsOf("𫗦"), ["bù", "bǔ"]);
    assertArrayEquals(readingsOf("帑"), ["tǎng", "nú"]);
    assertArrayEquals(readingsOf("罢"), ["ba", "bà", "pí"]);
  });

  it("gives the 繁體 form the old reading its 简体 form gets", () => {
    // Given 繁體 characters with Unihan entries of their own
    // When their readings are listed
    // Then each has the reading its 简体 form was given
    assertArrayIncludes(readingsOf("間"), "gān");
    assertArrayIncludes(readingsOf("華"), "huā");
    assertArrayIncludes(readingsOf("參"), "sān");
    assertArrayIncludes(readingsOf("賈"), "jià");
    assertArrayIncludes(readingsOf("樂"), "yào");
    assertArrayIncludes(readingsOf("齊"), "zhāi");
    assertArrayIncludes(readingsOf("軸"), "zhú");
    assertArrayIncludes(readingsOf("麼"), "mó");
    assertArrayIncludes(readingsOf("訥"), "nà");
    assertArrayIncludes(readingsOf("諝"), "xǔ");
    assertArrayIncludes(readingsOf("贓"), "zàng");
    assertArrayIncludes(readingsOf("撏"), "xún");
  });

  it("keeps a common character's one reading where the old one is a word's", () => {
    // Given common characters whose old reading a 成语 dictionary gives in a few 成语
    // When their readings are listed
    // Then each keeps its one reading, so it stays certain standing alone
    for (const [character, reading] of [
      ["知", "zhī"],
      ["被", "bèi"],
      ["景", "jǐng"],
      ["乡", "xiāng"],
      ["告", "gào"],
      ["射", "shè"],
      ["岂", "qǐ"],
      ["荼", "tú"],
      ["垒", "lěi"],
      ["远", "yuǎn"],
      ["蹦", "bèng"],
      ["抚", "fǔ"],
      ["锡", "xī"],
      ["札", "zhá"],
      ["偎", "wēi"],
    ] as const) {
      assertArrayEquals(readingsOf(character), [reading]);
    }
    assertArrayEquals(readingsOf("长"), ["zhǎng", "cháng"]);
  });

  it("reads a 成语 in a sentence with its old reading", () => {
    // Given sentences holding 成语 a 成语 dictionary reads with an old reading
    // When they are converted
    // Then each 成语 takes that reading
    assertIdentical(
      convert(dictionary, "他被发左衽，被坚执锐。"),
      "Tā pīfàzuǒrèn, pījiānzhíruì.",
    );
    assertIdentical(
      convert(dictionary, "他靡然乡风，心乡往之。"),
      "Tā mǐránxiàngfēng, xīnxiàngwǎngzhī.",
    );
    assertIdentical(
      convert(dictionary, "急景流年，暮景残光。"),
      "Jíyǐngliúnián, mùyǐngcánguāng.",
    );
    assertIdentical(
      convert(dictionary, "他知不诈愚，知小谋大。"),
      "Tā zhìbúzhàyú, zhìxiǎomóudà.",
    );
    assertIdentical(
      convert(dictionary, "献可替不，臣之职也。"),
      "Xiànkětìfǒu, chén zhī zhí yě.",
    );
    assertIdentical(
      convert(dictionary, "傍观者清，当局者迷。"),
      "Pángguānzhěqīng, dāngjúzhěmí.",
    );
    assertIdentical(
      convert(dictionary, "他们疲于奔命，罢于奔命。"),
      "Tāmen píyúbēnmìng, píyúbēnmìng.",
    );
    assertIdentical(
      convert(dictionary, "人生半间不界。此人谏争如流。"),
      "Rénshēng bàngānbúgà. Cǐrén jiànzhèngrúliú.",
    );
    assertIdentical(
      convert(dictionary, "他朴讷诚笃。相濡以沫，相呴相濡。"),
      "Tā pǔnàchéngdǔ. Xiāngrúyǐmò, xiāngxūxiāngrú.",
    );
  });

  it("reads a 成语 the corpus read from everyday readings the old way", () => {
    // Given 成语 the phrase corpus reads from each character's default
    // When they are looked up
    // Then each takes the 成语 dictionary's reading
    assertArrayEquals(readingOf("乐山乐水"), ["yào", "shān", "yào", "shuǐ"]);
    assertArrayEquals(readingOf("夜行被绣"), ["yè", "xíng", "pī", "xiù"]);
    assertArrayEquals(readingOf("千乘万骑"), ["qiān", "shèng", "wàn", "jì"]);
    assertArrayEquals(readingOf("善贾而沽"), ["shàn", "jià", "ér", "gū"]);
    assertArrayEquals(readingOf("齐心涤虑"), ["zhāi", "xīn", "dí", "lǜ"]);
    assertArrayEquals(readingOf("罪人不帑"), ["zuì", "rén", "bù", "nú"]);
    assertArrayEquals(readingOf("诗肠鼓吹"), ["shī", "cháng", "gǔ", "chuì"]);
    assertArrayEquals(readingOf("擿埴索涂"), ["tì", "zhí", "suǒ", "tú"]);
    assertArrayEquals(readingOf("摘山煮海"), ["tì", "shān", "zhǔ", "hǎi"]);
  });

  it("keeps the 成语 the corpus already reads the old way", () => {
    // Given 成语 the sources already read with the old reading
    // When they are looked up
    // Then each keeps that reading
    assertArrayEquals(readingOf("神荼郁垒"), ["shēn", "shū", "yù", "lǜ"]);
    assertArrayEquals(readingOf("岂弟君子"), ["kǎi", "tì", "jūn", "zǐ"]);
    assertArrayEquals(readingOf("姑射神人"), ["gū", "yè", "shén", "rén"]);
    assertArrayEquals(readingOf("告朔饩羊"), ["gù", "shuò", "xì", "yáng"]);
    assertArrayEquals(readingOf("拔来报往"), ["bá", "lái", "fù", "wǎng"]);
  });

  it("keeps the current reading of a 成语 in everyday use", () => {
    // Given 成语 a 成语 dictionary reads the old way and current use does not
    // When text using them is converted
    // Then each keeps the reading it has now
    assertIdentical(
      convert(dictionary, "他不远万里而来。春华秋实。身无长物。"),
      "Tā bùyuǎnwànlǐ ér lái. Chūnhuáqiūshí. Shēnwúchángwù.",
    );
    assertIdentical(
      convert(dictionary, "痴呆懵懂。民穷财匮。"),
      "Chīdāiměngdǒng. Mínqióngcáikuì.",
    );
  });

  it("keeps the everyday readings of the characters outside their 成语", () => {
    // Given the characters the old readings were added to, in everyday words
    // When text using them is converted
    // Then each reads as it did
    assertIdentical(
      convert(dictionary, "我知道他被骗了。家乡的景色很美。"),
      "Wǒ zhīdào tā bèi piàn le. Jiāxiāng de jǐngsè hěn měi.",
    );
    assertIdentical(
      convert(dictionary, "他骑马。他杀了人。他们在争论。"),
      "Tā qímǎ. Tāshāle rén. Tāmen zài zhēnglùn.",
    );
    assertIdentical(
      convert(dictionary, "这是乐山的风景。县城很远。"),
      "Zhè shì Lèshān de fēngjǐng. Xiànchéng hěn yuǎn.",
    );
  });
});

describe("繁體 forms a 成语 dictionary gives", () => {
  it("writes 崧生岳降 as 崧生嶽降", () => {
    // Given a 成语 whose 岳 is a mountain
    // When it is converted to 繁體
    // Then 岳 is 嶽, and the reading is the one the corpus gives
    assertIdentical(toTaiwan("崧生岳降"), "崧生嶽降");
    assertArrayEquals(readingOf("崧生岳降"), ["sōng", "shēng", "yuè", "jiàng"]);
  });

  it("writes 川渟岳峙 as 川渟嶽峙", () => {
    // Given a 成语 the phrase corpus reads with 渟 as tīng
    // When it is converted to 繁體 and looked up
    // Then 岳 is 嶽 and 渟 is tíng
    assertIdentical(toTaiwan("川渟岳峙"), "川渟嶽峙");
    assertArrayEquals(readingOf("川渟岳峙"), ["chuān", "tíng", "yuè", "zhì"]);
  });

  it("writes 渊渟岳立 as 淵渟嶽立", () => {
    // Given a 成语 whose 岳 is a mountain
    // When it is converted to 繁體
    // Then 岳 is 嶽, and the reading is the one the corpus gives
    assertIdentical(toTaiwan("渊渟岳立"), "淵渟嶽立");
    assertArrayEquals(readingOf("渊渟岳立"), ["yuān", "tíng", "yuè", "lì"]);
  });

  it("writes 负山戴岳 as 負山戴嶽", () => {
    // Given a 成语 no source has
    // When it is converted to 繁體 and looked up
    // Then 岳 is 嶽 and the word has the printed reading
    assertIdentical(toTaiwan("负山戴岳"), "負山戴嶽");
    assertArrayEquals(readingOf("负山戴岳"), ["fù", "shān", "dài", "yuè"]);
  });

  it("finds each 成语 under its 繁體 form", () => {
    // Given the 繁體 forms the 成语 dictionary gives
    // When they are looked up
    // Then each reads as its 简体 entry does
    for (const [hant, hans] of [
      ["崧生嶽降", "崧生岳降"],
      ["川渟嶽峙", "川渟岳峙"],
      ["淵渟嶽立", "渊渟岳立"],
      ["負山戴嶽", "负山戴岳"],
    ] as const) {
      assertArrayEquals(readingOf(hant), readingOf(hans));
      assertArrayLength(readingOf(hant), 4);
    }
  });

  it("keeps 岳 as 岳 for the surname and in 岳父", () => {
    // Given 岳 outside these 成语
    // When it is converted to 繁體
    // Then it stays 岳
    assertIdentical(toTaiwan("岳父"), "岳父");
    assertIdentical(toTaiwan("岳飞"), "岳飛");
    assertIdentical(toTaiwan("五岳"), "五嶽");
  });

  it("writes the form each 成语 means where a character has several", () => {
    // Given 成语 whose characters' commonest 繁體 forms are the wrong ones
    // When they are converted to Taiwan's 繁體
    // Then each takes the form its meaning calls for
    for (const [hans, hant] of [
      ["女大须嫁", "女大須嫁"],
      ["老医少卜", "老醫少卜"],
      ["倒置干戈", "倒置干戈"],
      ["倒载干戈", "倒載干戈"],
      ["匣里龙吟", "匣裡龍吟"],
      ["旷若发蒙", "曠若發矇"],
      ["回肠九转", "迴腸九轉"],
      ["家无斗储", "家無斗儲"],
      ["朱颜鹤发", "朱顏鶴髮"],
      ["凤凰于飞", "鳳凰于飛"],
      ["相生相克", "相生相剋"],
      ["了若指掌", "瞭若指掌"],
      ["解铃须用系铃人", "解鈴須用繫鈴人"],
    ] as const) {
      assertIdentical(toTaiwan(hans), hant);
    }
  });

  it("writes 成语 no source has, at the readings the book gives", () => {
    // Given 成语 the sources lack, which the decoder used to split
    // When they are converted and looked up
    // Then each has its 繁體 form and its printed reading
    assertIdentical(toTaiwan("志冲斗牛"), "志沖斗牛");
    assertArrayEquals(readingOf("志冲斗牛"), ["zhì", "chōng", "dǒu", "niú"]);
    assertIdentical(toTaiwan("前仆后起"), "前仆後起");
    assertArrayEquals(readingOf("前仆后起"), ["qián", "pū", "hòu", "qǐ"]);
    assertIdentical(toTaiwan("兔尽狗烹"), "兔盡狗烹");
    assertIdentical(toTaiwan("救人须救彻"), "救人須救徹");
    assertIdentical(toTaiwan("三瓦四舍"), "三瓦四舍");
    assertIdentical(toTaiwan("于思于思"), "于思于思");
    assertArrayEquals(readingOf("于思于思"), ["yú", "sāi", "yú", "sāi"]);
  });

  it("reads a character at the sense its 繁體 form writes", () => {
    // Given 成语 whose 繁體 form fixes 发 as 髮 and 症 as 癥
    // When they are looked up
    // Then 髮 reads fà and 癥 reads zhēng
    assertArrayEquals(readingOf("丝发之功"), ["sī", "fà", "zhī", "gōng"]);
    assertArrayEquals(readingOf("絲髮之功"), ["sī", "fà", "zhī", "gōng"]);
    assertArrayEquals(readingOf("黄发鲐背"), ["huáng", "fà", "tái", "bèi"]);
    assertArrayEquals(readingOf("戴髮含齒"), ["dài", "fà", "hán", "chǐ"]);
    assertArrayEquals(readingOf("洞见症结"), ["dòng", "jiàn", "zhēng", "jié"]);
    assertIdentical(toTaiwan("丝发之功"), "絲髮之功");
    assertIdentical(toTaiwan("黄发鲐背"), "黃髮鮐背");
  });

  it("writes 馀 as 餘 in the 成语 that keep it", () => {
    // Given 成语 the book writes with 馀
    // When they are converted to 繁體
    // Then 馀 is 餘 and the characters around it are converted too
    assertIdentical(toTaiwan("馀勇可贾"), "餘勇可賈");
    assertIdentical(toTaiwan("遗风馀烈"), "遺風餘烈");
  });

  it("settles a 成语 through a shorter word the decoder finds in it", () => {
    // Given 成语 the decoder splits at 系铃人, 冲霄, 轮回 and 矢志
    // When they are converted to 繁體
    // Then the shorter word's form carries the 成语
    assertIdentical(toTaiwan("解铃还仗系铃人"), "解鈴還仗繫鈴人");
    assertIdentical(toTaiwan("怒气冲霄"), "怒氣沖霄");
    assertIdentical(toTaiwan("生死轮回"), "生死輪迴");
    assertIdentical(toTaiwan("矢志不屈"), "矢志不屈");
    assertIdentical(toTaiwan("心折首肯"), "心折首肯");
  });

  it("puts Taiwan's form ahead of CC-CEDICT's and keeps CC-CEDICT's a key", () => {
    // Given words CC-CEDICT pairs with a form Taiwan does not write
    // When they are converted, and CC-CEDICT's form is looked up
    // Then Taiwan's form is written, and CC-CEDICT's still finds the word
    assertIdentical(toTaiwan("矢志"), "矢志");
    assertIdentical(toTaiwan("心折"), "心折");
    assertIdentical(toTaiwan("轮回"), "輪迴");
    assertArrayEquals(readingOf("矢誌"), readingOf("矢志"));
    assertArrayEquals(readingOf("輪回"), readingOf("轮回"));
  });

  it("keeps the spelling the derivation gives a key", () => {
    // Given a 成语 whose characters convert one at a time to 豐富多採
    // When that spelling is looked up
    // Then it finds the word, which is now written 豐富多采
    assertIdentical(toTaiwan("丰富多采"), "豐富多采");
    assertArrayEquals(readingOf("豐富多採"), readingOf("丰富多采"));
  });

  it("leaves the everyday words that share these characters alone", () => {
    // Given words where the commonest form is the right one
    // When they are converted to 繁體
    // Then they keep it
    for (const [hans, hant] of [
      ["斗牛", "鬥牛"],
      ["回肠", "回腸"],
      ["头发", "頭髮"],
      ["萝卜", "蘿蔔"],
      ["必须", "必須"],
      ["胡须", "鬍鬚"],
      ["干杯", "乾杯"],
      ["里面", "裡面"],
      ["采访", "採訪"],
      ["一见钟情", "一見鍾情"],
      ["钟表", "鐘錶"],
    ] as const) {
      assertIdentical(toTaiwan(hans), hant);
    }
  });
});

describe("adding reference readings to the character defaults", () => {
  it("puts a reference reading after the sources' and skips a known one", () => {
    // Given a character the sources read two ways
    // When the reference gives one of those and one more
    // Then only the new reading is added, and it comes last
    assertArrayEquals(
      extended(
        new Map([["岗", ["gǎng", "gāng"]]]),
        new Map([["岗", ["gāng", "gàng"]]]),
        "岗",
      ),
      ["gǎng", "gāng", "gàng"],
    );
  });

  it("reads a character the sources do not have", () => {
    // Given a character absent from the defaults
    // When the reference reads it
    // Then the reference reading is its only one
    assertArrayEquals(extended(new Map(), new Map([["𫵼", ["gēng"]]]), "𫵼"), [
      "gēng",
    ]);
  });
});
