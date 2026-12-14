import type { DecodedWord } from "../decode/word.js";
import { QUANTITY_CHARACTERS } from "../numerals/characters.js";
import { characterCount, toCharacters } from "../script/characters.js";
import { NEUTRAL_TONE } from "../tone/tone.js";
import { type GroupingRule, join } from "./rule.js";

/**
 * jieba's tags for the words that double: verbs, adjectives, nouns, numerals
 * and measure words. A doubled particle or pronoun is a stutter or two
 * clauses meeting.
 */
const DOUBLING_TAG = /^[vanmq]/u;

/**
 * Verbs that take another verb after them, where a repeat is two words.
 *
 * 他是是非非都不管 aside, 会会 and 要要 do not occur as reduplications, and
 * 来来 and 去去 are halves of 来来往往 and 来来去去.
 */
const NEVER_DOUBLED = new Set([
  ...toCharacters("是有在会會要能来來去"),
  // 九九 in 一九九八年 is two digits.
  ...QUANTITY_CHARACTERS,
]);

/**
 * Whether two words are read the same way.
 *
 * A caller's hint can read one 长 as `cháng` and the next as `zhǎng`, and
 * those are two words.
 */
function isSameReading(word: DecodedWord, previous: DecodedWord): boolean {
  const [syllable] = word.reading;
  const [before] = previous.reading;
  return (
    syllable?.initial === before?.initial &&
    syllable?.final === before?.final &&
    syllable?.tone === before?.tone
  );
}

/**
 * Whether a word is a single syllable that doubles the one before it.
 *
 * A name part is left out on either side. The 笑 after the name 王笑 is a verb
 * of its own.
 */
function isDoubled(word: DecodedWord, previous: DecodedWord): boolean {
  return (
    word.text === previous.text &&
    isSameReading(word, previous) &&
    toCharacters(word.text).length === 1 &&
    word.reading.length === 1 &&
    previous.reading.length === 1 &&
    word.isKnown &&
    !word.isProperNoun &&
    !previous.isProperNoun &&
    word.separator === undefined &&
    DOUBLING_TAG.test(word.partOfSpeech) &&
    !NEVER_DOUBLED.has(word.text)
  );
}

/**
 * 年年 is `niánnián` and 说说 `shuōshuo`: a doubled syllable is one word.
 *
 * GB/T 16159-2012 5.4 writes 单音节词重叠 solid. Most are dictionary words
 * already (人人, 看看, 个个). The rest decode as the same character twice. A
 * doubled verb reads its second syllable in the neutral tone, as 看看
 * `kànkan` does, and the other classes keep both tones (`dàdà`, `tiáotiáo`).
 * A second syllable whose reading the caller asserted keeps its tone.
 *
 * A doubled two-syllable word is two words (`yánjiū yánjiū`), which is how
 * the decode leaves it.
 */
export const DOUBLED_SYLLABLE: GroupingRule = {
  name: "doubled-syllable",
  apply: (words, _dictionary, context) => {
    const hinted = context?.hinted ?? new Set<number>();
    const grouped: DecodedWord[] = [];
    let offset = 0;
    for (const word of words) {
      const start = offset;
      offset += characterCount(word.text);
      const head = grouped.at(-1);
      const before = grouped.at(-2);
      if (
        head === undefined ||
        !isDoubled(word, head) ||
        before?.text === word.text
      ) {
        grouped.push(word);
        continue;
      }
      const isNeutral = word.partOfSpeech.startsWith("v") && !hinted.has(start);
      const repeated: DecodedWord = isNeutral
        ? {
            ...word,
            reading: word.reading.map((syllable) => ({
              ...syllable,
              tone: NEUTRAL_TONE,
            })),
          }
        : word;
      grouped[grouped.length - 1] = join(head, repeated);
    }
    return grouped;
  },
};
