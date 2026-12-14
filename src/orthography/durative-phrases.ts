import { toCharacters } from "../script/characters.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import { type GroupingRule, splitAt } from "./rule.js";

/**
 * The durative particle in both scripts.
 */
const DURATIVE: ReadonlySet<string> = new Set(["着", "著"]);

/**
 * 走着瞧 is `zǒuzhe qiáo` and 看着办 `kànzhe bàn`.
 *
 * The dictionary holds a few phrases of a verb, 着 and a second verb. 6.1.2.1
 * joins 着 to the verb before it, and the verb after is a word of its own. A
 * 着 read `zháo` or `zhuó` is a complement or part of a word (用不着,
 * 不着边际), and is left alone.
 */
export const DURATIVE_PHRASES: GroupingRule = {
  name: "durative-phrases",
  apply: (words) =>
    words.flatMap((word) => {
      const characters = toCharacters(word.text);
      const particle = word.reading[1];
      if (
        characters.length !== 3 ||
        word.reading.length !== 3 ||
        !DURATIVE.has(characters[1] ?? "") ||
        particle?.tone !== NEUTRAL_TONE ||
        particle.final !== "e"
      ) {
        return [word];
      }
      return splitAt(word, 2) ?? [word];
    }),
};
