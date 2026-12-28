import { fileURLToPath } from "node:url";

import { assertArrayEquals, assertIdentical } from "@kensio/smartass";
import { describe, it } from "vitest";

import { convert } from "../decode/convert.js";
import { segment } from "../decode/segment.js";
import {
  COLLOQUIAL_WORDS,
  withColloquialCounts,
  withColloquialReadings,
} from "./colloquial-words.js";
import { UNCOUNTED_NAME } from "./frequency-table.js";
import { fileSource } from "./node-source.js";
import { loadDictionary } from "./source.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const dictionary = await loadDictionary(fileSource(dataDirectory), "full");

/**
 * The words a text is cut into, as they are written.
 */
function wordsOf(text: string): readonly string[] {
  return segment(dictionary, text).map((found) => found.text);
}

describe("colloquial words entered by hand", () => {
  it("reads 局气 as one word with a neutral 气, in both scripts", () => {
    // Given 局气 on its own and in a sentence, in 简体 and 繁體
    // When each is converted
    // Then it is one word read jú qi
    assertIdentical(convert(dictionary, "局气"), "júqi");
    assertIdentical(convert(dictionary, "局氣"), "júqi");
    assertIdentical(
      convert(dictionary, "他打赌输了从来不赖账，真局气。"),
      "Tā dǎdǔ shūle cóngláibù làizhàng, zhēn júqi.",
    );
    assertIdentical(
      convert(dictionary, "他打賭輸了從來不賴賬，真局氣。"),
      "Tā dǎdǔ shūle cóngláibù làizhàng, zhēn júqi.",
    );
  });

  it("leaves a word ending in 局 and a word opening with 气 apart", () => {
    // Given text where 局 ends one word and 气 opens the next
    // When it is cut into words
    // Then neither character is taken for 局气
    for (const words of [
      ["当局", "气焰", "很", "高"],
      ["當局", "氣焰", "很", "高"],
      ["饭局", "气氛", "很", "好"],
      ["棋局", "气候", "已", "成"],
      ["邮局", "气", "坏", "了", "顾客"],
      ["警察局", "气枪", "展览"],
    ]) {
      assertArrayEquals(wordsOf(words.join("")), words);
    }
  });

  it("leaves a free-standing 局 apart from the 气 word after it", () => {
    // Given 局 as a word of its own before 气氛, 气候 and 气死
    // When each is cut into words
    // Then 气 stays with the word it opens
    for (const words of [
      ["这个", "局", "气氛", "很", "好"],
      ["这个", "局", "气候", "不好"],
      ["这", "局", "气死", "我", "了"],
    ]) {
      assertArrayEquals(wordsOf(words.join("")), words);
    }
  });

  it("replaces the phrase corpus's reading", () => {
    // Given a phrase corpus reading 局气 with a full-tone 气
    const phrase = new Map([
      ["局气", ["jú", "qì"]],
      ["局面", ["jú", "miàn"]],
    ]);

    // When the colloquial readings are entered
    const entered = withColloquialReadings(phrase, COLLOQUIAL_WORDS);

    // Then 局气 has the listed reading and the other word keeps its own
    assertArrayEquals(entered.get("局气") ?? [], ["jú", "qi"]);
    assertIdentical(entered.get("局面"), phrase.get("局面"));
  });

  it("counts a word jieba lacks and keeps a larger count it has", () => {
    // Given jieba without 局气, and jieba counting it 40 times
    const word = { frequency: 9000, partOfSpeech: "n" };
    const lacking = new Map([["书", word]]);
    const counting = new Map([["局气", { frequency: 40, partOfSpeech: "n" }]]);

    // When the colloquial words are entered in each
    const added = withColloquialCounts(lacking, COLLOQUIAL_WORDS);
    const kept = withColloquialCounts(counting, COLLOQUIAL_WORDS);

    // Then the missing word takes the default count and the other its own
    assertIdentical(added.get("局气")?.frequency, UNCOUNTED_NAME);
    assertIdentical(added.get("局气")?.partOfSpeech, "a");
    assertIdentical(added.get("书"), word);
    assertIdentical(kept.get("局气")?.frequency, 40);
  });
});
