import { fileURLToPath } from "node:url";

import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { NOT_WANTING_BUXIANG } from "./buxiang-rule.js";
import { decodeRun } from "./decode.js";
import { READING_RULES } from "./reading-rules.js";
import { toCharacters } from "../script/characters.js";
import { writeSyllable } from "../syllable/syllable.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const full = await loadDictionary(fileSource(dataDirectory), "full");
const standard = await loadDictionary(fileSource(dataDirectory), "standard");

/** The words a run is cut into, with every rule or with every rule but this. */
function wordsOf(run: string, withRule = true, dictionary = full): string {
  const rules = withRule
    ? READING_RULES
    : READING_RULES.filter((rule) => rule !== NOT_WANTING_BUXIANG);
  return decodeRun(dictionary, run, rules)
    .map((word) => word.text)
    .join(" ");
}

describe("不想 as not wanting", () => {
  it("cuts 不 from 想 where 想 is the verb", () => {
    // Given 不想 before a verb, before 的话, in A-not-A and in both scripts
    // When each run is decoded
    // Then 不 and 想 are words of their own
    const runs = [
      "我不想去",
      "你想不想去",
      "如果你不想的话",
      "我不想出去",
      "不想学了",
      "不想他知道",
      "我再不想去",
      "我不想說",
    ];
    assertArrayEquals(
      runs.map((run) => wordsOf(run).split(" ").includes("想")),
      runs.map(() => true),
    );
    // And no word runs through the 不想
    assertArrayEquals(
      runs.map((run) =>
        wordsOf(run)
          .split(" ")
          .some((word) => word.length > 1 && word.includes("不想")),
      ),
      runs.map(() => false),
    );
    // And without the rule 不想 was one word
    assertArrayEquals([wordsOf("我不想去", false)], ["我 不想 去"]);
  });

  it("cuts it in the standard tier too", () => {
    // Given the standard tier, which holds 不想 as a key
    // When a run is decoded
    // Then 不 and 想 are apart
    assertArrayEquals(
      [wordsOf("我不想去", true, standard).split(" ").includes("想")],
      [true],
    );
  });

  it("keeps the conjunction that opens a clause of surprise", () => {
    // Given 不想 opening a run whose subject goes on to 竟, 居然 or 却
    // When each run is decoded
    // Then 不想 is one word
    const runs = ["不想他竟然来了", "不想他居然答應了", "不想她却走了"];
    assertArrayEquals(
      runs.map((run) => wordsOf(run).split(" ")[0]),
      runs.map(() => "不想"),
    );
  });

  it("cuts a 不想 that does not open the run or has no subject", () => {
    // Given 竟 after a 不想 that is mid-run, or straight after it
    // When each run is decoded
    // Then 不想 is taken apart
    const runs = ["我不想他竟然来了", "不想竟然这样"];
    assertArrayEquals(
      runs.map((run) => wordsOf(run).split(" ").includes("不想")),
      runs.map(() => false),
    );
  });
});

/** How the 过 or 過 of a run reads. */
function readingOfGuo(run: string, dictionary = full): string {
  const words = decodeRun(dictionary, run);
  const syllables = words.flatMap((word) =>
    word.reading.map((syllable) => writeSyllable(syllable)),
  );
  const characters = words.flatMap((word) => toCharacters(word.text));
  const at = characters.findIndex((character) => /[过過]/u.test(character));
  return syllables[at] ?? "";
}

describe("过 two characters after a 不", () => {
  it("reads the verb, since 不 never negates the experiential marker", () => {
    // Given a 过 after 不 and one character, in both tiers and both scripts
    // When each run is decoded
    // Then 过 keeps its fourth tone
    const runs = ["我不想不通过考试", "我不想过这样的生活", "忘功不忘過"];
    assertArrayEquals(
      [
        ...runs.map((run) => readingOfGuo(run)),
        ...runs.map((run) => readingOfGuo(run, standard)),
      ],
      [...runs, ...runs].map(() => "guò"),
    );
  });

  it("still reads the marker negated by 没", () => {
    // Given a 过 after 没 and a verb
    // When it is decoded
    // Then 过 is toneless
    assertArrayEquals([readingOfGuo("我没去过")], ["guo"]);
  });
});
