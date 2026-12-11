/**
 * The compass 东西 written as the one word it is.
 */
import type { DecodedWord } from "../decode/word.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import { join, type GroupingRule } from "./rule.js";

/** 东, in both scripts. */
const DONG = new Set(["东", "東"]);

/** 西, which both scripts write the same. */
const XI = "西";

/**
 * Whether two words are 东 and 西 read `dōng xī`.
 */
function isCompass(head: DecodedWord, word: DecodedWord): boolean {
  const [syllable] = word.reading;
  return (
    DONG.has(head.text) &&
    word.text === XI &&
    head.separator === undefined &&
    syllable !== undefined &&
    syllable.tone !== NEUTRAL_TONE
  );
}

/**
 * 东西走向 is `dōngxī zǒuxiàng`: east-west is one word.
 *
 * The decode takes 东西 apart where it names the directions, so that 西 keeps
 * its tone (see `src/decode/dongxi-rule.ts`), and that leaves two words, the
 * first of them flagged as a place. Joined, they are written as one word with
 * no capital, the way the dictionary writes 南北 `nánběi`. A 东 next to a 西
 * comes only from that rule: anywhere else the decode reads the thing, 东西.
 */
export const COMPASS_PAIR: GroupingRule = {
  name: "compass-pair",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    for (const word of words) {
      const head = grouped.at(-1);
      if (head !== undefined && isCompass(head, word)) {
        grouped[grouped.length - 1] = {
          ...join(head, word),
          isProperNoun: false,
        };
        continue;
      }
      grouped.push(word);
    }
    return grouped;
  },
};
