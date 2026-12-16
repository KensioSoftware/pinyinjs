import { fileURLToPath } from "node:url";

import {
  assertArrayEquals,
  assertArrayIncludes,
  assertArrayLength,
  assertFalse,
  assertIdentical,
  assertNonNullable,
  assertTrue,
} from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary, loadScriptTables } from "../dictionary/source.js";
import { formsOf } from "../script/conversion.js";
import { detectScript } from "../script/script.js";
import {
  isUncertainChoice,
  SCRIPT_TARGETS,
  type ScriptTarget,
  toScript,
  toScriptPieces,
} from "./script.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const source = fileSource(dataDirectory);
const dictionary = await loadDictionary(source, "full");
const tables = await loadScriptTables(source);

/**
 * Convert with the real dictionary, which is what these claims are about.
 */
function convert(text: string, to: ScriptTarget): string {
  return toScript(dictionary, tables, text, { to });
}

/** What the committed tables say a text is written in. */
function detect(text: string): string | undefined {
  return detectScript(text, tables.hansOnly, tables.hantOnly);
}

describe("the shipped script-only sets", () => {
  it("holds the 繁體 characters a stray headword used to disqualify", () => {
    for (const character of ["幾", "衛", "卻", "徵", "襪"]) {
      assertTrue(tables.hantOnly.has(character));
      assertFalse(tables.hansOnly.has(character));
    }
  });

  it("holds the variant forms normalisation folds away before counting", () => {
    for (const character of ["裏", "衞", "麪", "羣"]) {
      assertTrue(tables.hantOnly.has(character));
    }
  });

  it("leaves a character both scripts write in neither set", () => {
    // 著 is 简体 for zhù and 繁體 for that and the aspect particle, 干 is the
    // 简体 of 幹 and a 繁體 character of its own, and 里 and 台 are both.
    for (const character of ["著", "干", "里", "台"]) {
      assertFalse(tables.hansOnly.has(character));
      assertFalse(tables.hantOnly.has(character));
    }
  });

  it("settles a sentence from the characters in it", () => {
    assertIdentical(detect("幾乎所有的工作都完成了。"), "Hant");
    assertIdentical(detect("哪裏"), "Hant");
    assertIdentical(detect("軍人所失去的自由太多了。"), "Hant");
    assertIdentical(detect("几乎所有的工作都完成了。"), "Hans");
  });

  it("leaves script-neutral text undecided", () => {
    assertIdentical(detect("看著你"), undefined);
    assertIdentical(detect("你好"), undefined);
  });
});

describe("script conversion", () => {
  describe("简 → 繁, the ambiguous direction", () => {
    it("uses the reading to split a merged character", () => {
      // The whole argument for doing this in a pinyin package: 发 is 發 or 髮,
      // and only the reading tells them apart.
      assertIdentical(convert("头发", "zh-Hant"), "頭髮");
      assertIdentical(convert("出发", "zh-Hant"), "出發");
    });

    it("splits 干 three ways", () => {
      assertIdentical(convert("干燥", "zh-Hant"), "乾燥");
      assertIdentical(convert("干部", "zh-Hant"), "幹部");
      assertIdentical(convert("干扰", "zh-Hant"), "干擾");
    });

    it("keeps 干 where it means to concern", () => {
      // gān as in 干扰, standing alone, where the syllable would take 乾.
      assertIdentical(convert("这不干你的事", "zh-Hant"), "這不干你的事");
      assertIdentical(convert("与你无干", "zh-Hant"), "與你無干");
      assertIdentical(convert("干卿底事", "zh-Hant"), "干卿底事");
      assertIdentical(convert("干你什么事", "zh-Hant"), "干你什麼事");
    });

    it("leaves the other senses of 干 beside the frames", () => {
      assertIdentical(convert("你干你的事", "zh-Hant"), "你幹你的事");
      assertIdentical(convert("无干粮", "zh-Hant"), "無乾糧");
      assertIdentical(convert("无干部", "zh-Hant"), "無幹部");
    });

    it("splits 只 and 面, which the reading cannot always settle", () => {
      assertIdentical(convert("一只猫", "zh-Hant"), "一隻貓");
      assertIdentical(convert("只有", "zh-Hant"), "只有");
      assertIdentical(convert("面条", "zh-Hant"), "麵條");
      assertIdentical(convert("下面", "zh-Hant"), "下面");
    });

    it("converts the common words of characters 繁體 also writes unchanged", () => {
      for (const [hans, hant] of [
        ["以后", "以後"],
        ["后来", "後來"],
        ["皇后", "皇后"],
        ["太后", "太后"],
        ["头发", "頭髮"],
        ["出发", "出發"],
        ["于是", "於是"],
        ["单于", "單于"],
        ["广告", "廣告"],
        ["茶几", "茶几"],
        ["几乎", "幾乎"],
      ] as const) {
        assertIdentical(convert(hans, "zh-Hant"), hant);
      }
    });

    it("leaves characters alone that CC-CEDICT lists variants of", () => {
      // CC-CEDICT holds 陻 as a variant of 堙 and 獧 as a variant of 狷. Those
      // entries used to tie with 堙 and 狷 themselves, and the tie went to the
      // variant.
      for (const [hans, hant] of [
        ["堙没", "堙沒"],
        ["狷介", "狷介"],
        ["舟楫", "舟楫"],
        ["玉卮", "玉卮"],
        ["败衄", "敗衄"],
      ] as const) {
        assertIdentical(convert(hans, "zh-Hant"), hant);
      }
    });

    it("keeps 里 apart from 裡 on word evidence", () => {
      assertIdentical(convert("这里", "zh-Hant"), "這裡");
      assertIdentical(convert("公里", "zh-Hant"), "公里");
    });

    it("writes 裡 for a 里 standing alone after a noun", () => {
      // No word holds 镜子里, so the 里 is converted alone, where the
      // character table would take 里 as it does in 公里.
      assertIdentical(
        convert("我笑了，镜子里的我没有笑。", "zh-Hant-TW"),
        "我笑了，鏡子裡的我沒有笑。",
      );
      assertIdentical(convert("他在房间里", "zh-Hant"), "他在房間裡");
      assertIdentical(convert("冰箱里有牛奶", "zh-Hant"), "冰箱裡有牛奶");
      assertIdentical(convert("这几天里", "zh-Hant"), "這幾天裡");
      assertIdentical(convert("往里走", "zh-Hant"), "往裡走");
      assertIdentical(convert("屋子里", "zh-Hant-HK"), "屋子裏");
    });

    it("keeps 里 where it counts distance or names a neighbourhood", () => {
      assertIdentical(convert("走了十里", "zh-Hant"), "走了十里");
      assertIdentical(convert("五十多里", "zh-Hant"), "五十多里");
      assertIdentical(convert("好几里", "zh-Hant"), "好幾里");
      assertIdentical(convert("一百公里", "zh-Hant"), "一百公里");
      assertIdentical(convert("邻里", "zh-Hant"), "鄰里");
      assertIdentical(convert("里程", "zh-Hant"), "里程");
      assertIdentical(convert("里长", "zh-Hant"), "里長");
      // A run starts after a digit, so nothing says what the 里 is inside.
      assertIdentical(convert("5里", "zh-Hant"), "5里");
    });

    it("keeps 里 in a foreign name the decode splits up", () => {
      assertIdentical(convert("克里斯没有车", "zh-Hant"), "克里斯沒有車");
      assertIdentical(convert("他叫杰弗里", "zh-Hant"), "他叫傑弗里");
      assertIdentical(convert("齐里吃了桃子", "zh-Hant"), "齊里吃了桃子");
      assertIdentical(
        convert("齐莉和里玛喝牛奶", "zh-Hant"),
        "齊莉和里瑪喝牛奶",
      );
    });

    it("writes 裡 after a noun that ends in a name syllable", () => {
      // 克 and 格 start names, but 坦克 and 表格 are words of their own.
      assertIdentical(convert("坦克里", "zh-Hant"), "坦克裡");
      assertIdentical(convert("表格里", "zh-Hant"), "表格裡");
    });

    it("keeps 喂 where it opens a call", () => {
      // Given a 喂 at the head of its run with nothing fed after it
      // When it is converted into 繁體
      // Then it is the interjection, which 繁體 writes 喂 too
      assertIdentical(
        convert("喂，是张老师吗？", "zh-Hant"),
        "喂，是張老師嗎？",
      );
      assertIdentical(convert("喂哪一位啊", "zh-Hant"), "喂哪一位啊");
      assertIdentical(
        convert("喂赶快把那些球传回来", "zh-Hant"),
        "喂趕快把那些球傳回來",
      );
      assertIdentical(convert("喂！你好", "zh-Hant"), "喂！你好");
      assertIdentical(convert("喂你好", "zh-Hant"), "喂你好");
      assertIdentical(convert("喂喂，听得见吗", "zh-Hant"), "喂喂，聽得見嗎");
      assertIdentical(
        convert("听明白了吗？喂！", "zh-Hant"),
        "聽明白了嗎？喂！",
      );
    });

    it("writes 餵 where 喂 feeds something", () => {
      // Given a 喂 with a subject before it, or something fed after it
      // When it is converted into 繁體
      // Then it is the verb, which 繁體 writes 餵
      assertIdentical(convert("喂养", "zh-Hant"), "餵養");
      assertIdentical(convert("母乳喂养", "zh-Hant"), "母乳餵養");
      assertIdentical(convert("喂猫", "zh-Hant"), "餵貓");
      assertIdentical(convert("喂狗", "zh-Hant"), "餵狗");
      assertIdentical(convert("喂宝宝", "zh-Hant"), "餵寶寶");
      assertIdentical(
        convert("喂了小猫一点儿鱼", "zh-Hant"),
        "餵了小貓一點兒魚",
      );
      assertIdentical(convert("喂它吃点东西", "zh-Hant"), "餵它吃點東西");
      assertIdentical(convert("喂饱了", "zh-Hant"), "餵飽了");
      assertIdentical(convert("喂一点水", "zh-Hant"), "餵一點水");
      assertIdentical(convert("喂两口水", "zh-Hant"), "餵兩口水");
      assertIdentical(convert("喂喂它", "zh-Hant"), "餵餵它");
      assertIdentical(convert("我喂猫", "zh-Hant"), "我餵貓");
      assertIdentical(convert("他在喂狗", "zh-Hant"), "他在餵狗");
      assertIdentical(convert("妈妈喂孩子吃饭", "zh-Hant"), "媽媽餵孩子吃飯");
    });

    it("writes 喂 for both senses when converting into 简体", () => {
      assertIdentical(convert("餵貓", "zh-Hans"), "喂猫");
      assertIdentical(convert("喂，你好", "zh-Hans"), "喂，你好");
    });

    it("writes 里 for both senses when converting into 简体", () => {
      assertIdentical(convert("鏡子裡", "zh-Hans"), "镜子里");
      assertIdentical(convert("走了十里", "zh-Hans"), "走了十里");
    });

    it("does not convert a rare variant no source writes", () => {
      // Unihan knows 咊 as a variant of 和. Nobody writes it.
      assertIdentical(convert("和平", "zh-Hant"), "和平");
    });

    it("leaves text with nothing to convert alone", () => {
      assertIdentical(convert("你好，OK！123", "zh-Hant"), "你好，OK！123");
    });
  });

  describe("繁 → 简, which only looks deterministic", () => {
    it("converts the ordinary merges", () => {
      assertIdentical(convert("頭髮", "zh-Hans"), "头发");
      assertIdentical(convert("出發", "zh-Hans"), "出发");
      assertIdentical(convert("幹部", "zh-Hans"), "干部");
    });

    it("keeps 乾 where it is not 干", () => {
      // 乾燥 gānzào simplifies, 乾隆 Qiánlóng does not.
      assertIdentical(convert("乾燥", "zh-Hans"), "干燥");
      assertIdentical(convert("乾隆", "zh-Hans"), "乾隆");
    });

    it("leaves 简体 words alone that the phrase corpus spells with 峯", () => {
      // The phrase corpus writes 山峯 and 高峯 as 简体 headwords. 峯 is a 繁體
      // variant of 峰, and 简体 output keeps 峰.
      for (const word of ["高峰", "山峰", "峰会", "早高峰地铁里人太多了。"]) {
        assertIdentical(
          toScript(dictionary, tables, word, { to: "zh-Hans", from: "Hant" }),
          word,
        );
      }
    });
  });

  describe("regional 繁體 orthography", () => {
    it("writes Taiwan by default for a bare zh-Hant", () => {
      assertIdentical(
        convert("群众", "zh-Hant"),
        convert("群众", "zh-Hant-TW"),
      );
    });

    it("writes the Hong Kong forms when asked", () => {
      assertIdentical(convert("群众", "zh-Hant-HK"), "羣眾");
      assertIdentical(convert("面包", "zh-Hant-HK"), "麪包");
      assertIdentical(convert("里面", "zh-Hant-HK"), "裏面");
      assertIdentical(convert("卫生", "zh-Hant-HK"), "衞生");
    });

    it("splits 著 and 着 by the reading, which Taiwan does not", () => {
      assertIdentical(convert("看着", "zh-Hant-TW"), "看著");
      assertIdentical(convert("看着", "zh-Hant-HK"), "看着");
      assertIdentical(convert("著作", "zh-Hant-HK"), "著作");
    });

    it("writes 蔘 only for the 參 that is ginseng", () => {
      assertIdentical(convert("人参", "zh-Hant-HK"), "人蔘");
      assertIdentical(convert("参加", "zh-Hant-HK"), "參加");
      assertIdentical(convert("参差", "zh-Hant-HK"), "參差");
      // Taiwan merges the two, so it writes 參 for both.
      assertIdentical(convert("人参", "zh-Hant-TW"), "人參");
    });

    it("accepts Hong Kong input and converts it like its Taiwan spelling", () => {
      assertIdentical(convert("羣眾", "zh-Hans"), "群众");
      assertIdentical(convert("麪包", "zh-Hans"), "面包");
    });

    it("reports a variant glyph as it was written", () => {
      for (const to of ["zh-Hans", "zh-Hant-HK"] as const) {
        const { choices } = toScriptPieces(dictionary, tables, "麪包裏", {
          from: "Hant",
          to,
        });
        assertArrayEquals(
          choices.map((choice) => choice.from),
          ["麪", "包", "裏"],
        );
      }
    });
  });

  describe("confidence", () => {
    it("locks a character with only one form", () => {
      const { choices } = toScriptPieces(dictionary, tables, "头发", {
        to: "zh-Hant",
      });
      const [tou] = choices;
      assertNonNullable(tou);
      assertIdentical(tou.evidence, "locked");
      assertFalse(isUncertainChoice(tou));
    });

    it("credits the reading where it separated the rivals", () => {
      // 干货 gānhuò is 乾貨 because 干 read gān is 乾, not because any word list
      // was consulted. That is the evidence no orthographic converter has.
      const { choices } = toScriptPieces(dictionary, tables, "干货", {
        to: "zh-Hant",
      });
      const [gan] = choices;
      assertNonNullable(gan);
      assertIdentical(gan.to, "乾");
      assertIdentical(gan.evidence, "reading");
      assertFalse(isUncertainChoice(gan));
    });

    it("credits the reading where it kept 干 to concern", () => {
      const { choices } = toScriptPieces(dictionary, tables, "与你无干", {
        to: "zh-Hant",
      });
      const gan = choices.at(-1);
      assertNonNullable(gan);
      assertIdentical(gan.to, "干");
      assertIdentical(gan.evidence, "reading");
      assertArrayEquals(gan.alternatives, ["乾", "幹"]);
    });

    it("credits the reading where it wrote 裡 for a 里 alone", () => {
      const { choices } = toScriptPieces(dictionary, tables, "镜子里", {
        to: "zh-Hant",
      });
      const li = choices.at(-1);
      assertNonNullable(li);
      assertIdentical(li.to, "裡");
      assertIdentical(li.evidence, "reading");
      assertArrayEquals(li.alternatives, ["里"]);
    });

    it("credits an attested word above the characters", () => {
      const { choices } = toScriptPieces(dictionary, tables, "干扰", {
        to: "zh-Hant",
      });
      const [gan] = choices;
      assertNonNullable(gan);
      assertIdentical(gan.to, "干");
      assertIdentical(gan.evidence, "word");
      assertFalse(isUncertainChoice(gan));
    });

    it("reports an unseparated guess as uncertain, with its rivals", () => {
      // 下面 is a surface or a bowl of noodles, both read xiàmiàn. Nothing here
      // can settle it, and saying so is more use than picking silently.
      const { choices } = toScriptPieces(dictionary, tables, "下面", {
        to: "zh-Hant",
      });
      const mian = choices.at(-1);
      assertNonNullable(mian);
      assertIdentical(mian.evidence, "default");
      assertTrue(isUncertainChoice(mian));
      assertArrayIncludes(mian.alternatives, "麵");
    });

    it("names the character's own form where that is what it beat", () => {
      // 万 is 萬 counting and stays 万 in the surname 万俟, so the form the
      // character was already written as is one of the two it was chosen
      // between. 准 is the same shape, against 准將.
      for (const [text, to] of [
        ["万", "萬"],
        ["准", "準"],
      ] as const) {
        const [choice] = toScriptPieces(dictionary, tables, text, {
          to: "zh-Hant",
          from: "Hans",
        }).choices;
        assertNonNullable(choice);
        assertIdentical(choice.to, to);
        assertIdentical(choice.evidence, "default");
        assertArrayEquals(choice.alternatives, [text]);
      }
    });

    it("names the unchanged form for characters 繁體 writes both ways", () => {
      // 后 is 後 in 以后 and 后 in 皇后. The tables used to give 后 one 繁體 form,
      // so a caller listing the forms of 后 never saw 后 itself.
      for (const character of "丰于云价余冢几厂后尸帘广愿涂筑苹郁杰") {
        assertArrayIncludes(
          formsOf(tables.toTraditional.get(character)),
          character,
        );
      }
    });

    it("leaves out the unchanged forms only one source attests", () => {
      // OpenCC lists none of these as its own 繁體 form. CC-CEDICT writes some
      // of them unchanged for archaic senses (听 as a smile, 离 as a beast).
      for (const character of "凄发听圣苏弥烟瓮痒祢离纤汇") {
        assertFalse(
          formsOf(tables.toTraditional.get(character)).includes(character),
        );
      }
    });

    it("reports 后 in 以后 as a choice against 后", () => {
      const hou = toScriptPieces(dictionary, tables, "以后", {
        to: "zh-Hant",
        from: "Hans",
      }).choices[1];
      assertNonNullable(hou);
      assertIdentical(hou.to, "後");
      assertArrayEquals(hou.alternatives, ["后"]);
    });

    it("credits the word where it overrode a one-form character", () => {
      // 钟 has one 繁體 form by the characters and 一见钟情 is 一見鍾情. The
      // choice used to name 鐘 as the road not taken while calling itself
      // locked, which is the same contradiction the other way up.
      const zhong = toScriptPieces(dictionary, tables, "一见钟情", {
        to: "zh-Hant",
        from: "Hans",
      }).choices[2];
      assertNonNullable(zhong);
      assertIdentical(zhong.to, "鍾");
      assertIdentical(zhong.evidence, "word");
      assertArrayEquals(zhong.alternatives, ["鐘"]);
    });

    it("names the rival a region left it choosing between", () => {
      // 闹着玩儿 is one syllable short of its characters, so nothing says how
      // the 着 is read and Hong Kong needs the reading to write it. The rival
      // is 著, which is what the `zhù` reading would have kept.
      const zhe = toScriptPieces(dictionary, tables, "闹着玩儿", {
        to: "zh-Hant-HK",
        from: "Hans",
      }).choices[1];
      assertNonNullable(zhe);
      assertIdentical(zhe.to, "着");
      assertIdentical(zhe.evidence, "default");
      assertArrayEquals(zhe.alternatives, ["著"]);
    });

    it("locks a character a region leaves one form", () => {
      // 台 and 臺 are two characters in Taiwan and one in Hong Kong, so the
      // guess the script conversion was making has nothing left in it.
      const [tai] = toScriptPieces(dictionary, tables, "台北", {
        to: "zh-Hant-HK",
        from: "Hans",
      }).choices;
      assertNonNullable(tai);
      assertIdentical(tai.to, "台");
      assertIdentical(tai.evidence, "locked");
      assertArrayLength(tai.alternatives, 0);
    });

    it("keeps the evidence and the alternatives from contradicting each other", () => {
      // `default` says rival forms existed and `locked` says none did, so an
      // empty list beside the first and a full one beside the second are both
      // the choice arguing with itself. Both readings of the contract are
      // asserted at once, along with all four kinds of evidence still being
      // reached, so that answering `locked` everywhere would not satisfy it.
      const texts = [
        "一万人",
        "他游过河",
        "根据这个",
        "划一条线",
        "准他去",
        "只有一只",
        "下面的头发",
        "干货和干扰",
        "闹着玩儿",
        "台北和台湾",
        "这里面",
      ];
      const seen = new Set<string>();
      for (const target of SCRIPT_TARGETS) {
        for (const text of texts) {
          for (const choice of toScriptPieces(dictionary, tables, text, {
            to: target,
            from: "Hans",
          }).choices) {
            seen.add(choice.evidence);
            assertIdentical(
              choice.alternatives.length === 0,
              choice.evidence === "locked",
              `${choice.from}→${choice.to} ${choice.evidence} ${target}`,
            );
          }
        }
      }
      assertArrayEquals([...seen].toSorted(), [
        "default",
        "locked",
        "reading",
        "word",
      ]);
    });

    it("does not offer the form it chose as an alternative to itself", () => {
      const { choices } = toScriptPieces(dictionary, tables, "这里", {
        to: "zh-Hant",
      });
      const offered = choices.filter((choice) =>
        choice.alternatives.includes(choice.to),
      );
      assertArrayLength(offered, 0);
    });

    it("reports one choice per character, in order", () => {
      const { text, choices } = toScriptPieces(dictionary, tables, "头发", {
        to: "zh-Hant",
      });
      assertArrayLength(choices, 2);
      assertIdentical(choices.map((choice) => choice.from).join(""), "头发");
      assertIdentical(choices.map((choice) => choice.to).join(""), text);
    });

    it("defaults to 简体 when no target is named", () => {
      assertIdentical(toScript(dictionary, tables, "頭髮"), "头发");
    });
  });

  describe("script detection sets", () => {
    it("names 发 as 简体-only and 髮 as 繁體-only", () => {
      assertTrue(tables.hansOnly.has("发"));
      assertTrue(tables.hantOnly.has("髮"));
    });

    it("leaves a character both scripts write in neither set", () => {
      for (const character of ["中", "人", "好"]) {
        assertFalse(tables.hansOnly.has(character));
        assertFalse(tables.hantOnly.has(character));
      }
    });
  });
});
