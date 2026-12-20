/**
 * Whether a 不想 is 不 and 想, "not want to", or the conjunction 不想,
 * "unexpectedly".
 *
 * jieba holds 不想 as a word, tagged `v`, and the decode took it as one in
 * 我不想去 and 你想不想去 alike. The dictionaries that give it a sense of its
 * own give the conjunction, the 不料 or 没想到 of 不想他竟然来了, and nothing
 * else. Everywhere else it is the verb 想 under 不, which GB/T 16159-2012
 * writes as two words: `bù xiǎng`.
 */
import { toCharacters } from "../script/characters.js";
import type { EdgeContext, EdgeRule } from "./rules.js";

/**
 * The keys that run through a 不想, the same in both scripts.
 *
 * 不想出, 不想道 and 再不想 are in the full tier. Each is a 不想 and a
 * neighbour, and each would take the decode back through the word as soon as
 * 不想 alone was gone: 我不想出去 would come out 不想出 and 去.
 */
const THROUGH_BUXIANG = new Set(["不想", "不想出", "不想道", "再不想"]);

/** The conjunction itself. */
const BUXIANG = "不想";

/**
 * The adverbs of surprise the clause after the conjunction carries.
 *
 * 不想他竟然来了, 不想他居然答应了, 不想她却走了. 倒 is left out, because
 * 不想他倒下 is a wish that he not fall.
 */
const SURPRISE = new Set(toCharacters("竟却卻"));

/** 居然, which is not a single character. */
const JURAN = "居然";

/**
 * Whether the 不想 between two positions is the conjunction.
 *
 * It opens the run, and the clause it opens has a subject before an adverb of
 * surprise. The subject is what tells it from a 不想 with its own subject
 * dropped: 法文好难，不想学了 and 他嫌房间太小，不想租 both open a clause and
 * both are "not want".
 */
function isConjunctionAt(
  characters: readonly string[],
  from: number,
  to: number,
): boolean {
  if (from !== 0) {
    return false;
  }
  for (let at = to + 1; at < characters.length; at++) {
    const character = characters[at] ?? "";
    if (
      SURPRISE.has(character) ||
      `${character}${characters[at + 1] ?? ""}` === JURAN
    ) {
      return true;
    }
  }
  return false;
}

/**
 * 不想 taken apart where it is not the conjunction.
 *
 * 我不想去 came out `wǒ bùxiǎng qù` with the word 不想 in it, so a reader that
 * glosses words glossed it "unexpectedly". Taking the edge away leaves 不 and
 * 想 to the decode, which reads them as it reads 不 before any verb.
 *
 * Over the 88,866 lines of Tatoeba and zh.wikipedia and both CPP splits, 不想
 * is written 491 times and every one is "not want". The rule cuts 457 of them
 * apart in each of the standard and full tiers, and the other 34 were apart
 * already. No reading moves except one in the full tier, where 我不想不通过考试
 * exposed 想不通 to `EXPERIENTIAL_GUO` and its 过 now has to be told from the
 * marker by the 不 in front (see `guo-rule.ts`). None is the conjunction, which is a written, rather
 * literary use, so the exception is sized against the dictionaries' own
 * examples and kept narrow.
 */
export const NOT_WANTING_BUXIANG: EdgeRule = {
  name: "not-wanting-buxiang",
  verdictFor: (context: EdgeContext) => {
    const { characters, edge } = context;
    if (!THROUGH_BUXIANG.has(edge.text)) {
      return "keep";
    }
    return edge.text === BUXIANG &&
      isConjunctionAt(characters, edge.from, edge.to)
      ? "keep"
      : "forbid";
  },
};
