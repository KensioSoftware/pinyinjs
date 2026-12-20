import { fileURLToPath } from "node:url";

import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { fileSource } from "../dictionary/node-source.js";
import { loadDictionary } from "../dictionary/source.js";
import { decodeRun } from "./decode.js";
import { READING_RULES } from "./reading-rules.js";
import { WANTING_TO_SEE_XIANGJIAN } from "./xiangjian-rule.js";

const dataDirectory = fileURLToPath(new URL("../../data", import.meta.url));
const full = await loadDictionary(fileSource(dataDirectory), "full");
const standard = await loadDictionary(fileSource(dataDirectory), "standard");

/** The words a run is cut into, with every rule or with every rule but this. */
function wordsOf(run: string, withRule = true, dictionary = full): string {
  const rules = withRule
    ? READING_RULES
    : READING_RULES.filter((rule) => rule !== WANTING_TO_SEE_XIANGJIAN);
  return decodeRun(dictionary, run, rules)
    .map((word) => word.text)
    .join(" ");
}

describe("想见 as wanting to see", () => {
  it("cuts 想 from 见 where it is wanting to see", () => {
    // Given 想见 after a subject, a negation and an adverb, in both scripts
    // When each run is decoded in both tiers
    // Then 想 and 见 are words of their own
    const runs = ["我想见你", "我不想见她", "湯姆想見瑪麗", "我非常想见她"];
    assertArrayEquals(
      [
        ...runs.map((run) => wordsOf(run).split(" ").includes("想")),
        ...runs.map((run) =>
          wordsOf(run, true, standard).split(" ").includes("想"),
        ),
      ],
      [...runs, ...runs].map(() => true),
    );
    // And without the rule 想见 was one word
    assertArrayEquals([wordsOf("我想见你", false)], ["我 想见 你"]);
  });

  it("keeps the word where something is inferred", () => {
    // Given 想见 after 可以, 不难, 难以 and 可
    // When each run is decoded
    // Then 想见 is one word
    const runs = ["可以想见", "不難想見", "难以想见", "可想见"];
    assertArrayEquals(
      runs.map((run) => wordsOf(run).split(" ").at(-1)),
      ["想见", "想見", "想见", "想见"],
    );
  });
});
