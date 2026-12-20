/**
 * Whether a 想见 is 想 and 见, "want to see", or the word 想见, "infer".
 *
 * jieba and CC-CEDICT hold 想见 as a word, and the decode took it as one in
 * 我想见你 and 汤姆不想见玛丽 alike. The word is the literary "it can be
 * inferred" of 可以想见 and 不难想见. Everywhere else it is the verb 想 before
 * 见, "want to see", which GB/T 16159-2012 writes as two words.
 */
import type { EdgeContext, EdgeRule } from "./rules.js";

/** The word, in both scripts. */
const XIANGJIAN = new Set(["想见", "想見"]);

/**
 * The words before 想见 that make it "infer", in both scripts.
 *
 * 可以想见, 不难想见 and 难以想见 all say how readily something can be
 * inferred. 可 alone covers 可想见, the shorter written form.
 */
const INFERRING = new Set(["可以", "不难", "不難", "难以", "難以"]);

/** The 可 of 可想见. */
const KE = "可";

/**
 * Whether the 想见 starting at a position is the word "infer".
 */
function isInferringAt(characters: readonly string[], from: number): boolean {
  const before = characters.slice(Math.max(0, from - 2), from);
  return INFERRING.has(before.join("")) || before.at(-1) === KE;
}

/**
 * 想见 taken apart where it is "want to see".
 *
 * 我想见你 came out `wǒ xiǎngjiàn nǐ`, the word for "infer", and 我想见见她 cut
 * 想见 and left the second 见 alone. Taking the edge away leaves 想 and 见 to
 * the decode, which reads 想 before a verb as it reads it anywhere.
 *
 * Over the 88,866 lines of Tatoeba and zh.wikipedia and both CPP splits, 46
 * Han runs hold a 想见 or 想見. The decode joined it in 40 of them in each of
 * the standard and full tiers, and 39 of those are "want to see". The rule
 * cuts all 39 apart and keeps the one 可以想见.
 */
export const WANTING_TO_SEE_XIANGJIAN: EdgeRule = {
  name: "wanting-to-see-xiangjian",
  verdictFor: (context: EdgeContext) => {
    const { characters, edge } = context;
    return XIANGJIAN.has(edge.text) && !isInferringAt(characters, edge.from)
      ? "forbid"
      : "keep";
  },
};
