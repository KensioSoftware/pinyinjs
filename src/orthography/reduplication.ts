import type { DecodedWord } from "../decode/word.js";
import { toCharacters } from "../script/characters.js";
import { type GroupingRule, joinAll } from "./rule.js";

/**
 * Whether four characters repeat as AABB, with A and B different.
 *
 * 干干净净 and 高高兴兴 do; 一一得一 does not, and neither does a 叠字 name
 * like 丁丁 doubled, since A and B have to differ for there to be two halves.
 */
function isAabb(characters: readonly string[]): boolean {
  const [first, second, third, fourth] = characters;
  return (
    characters.length === 4 &&
    first === second &&
    third === fourth &&
    first !== third
  );
}

/**
 * How many words from a position spell an AABB the decode cut apart, or 0.
 *
 * Two words of two characters each are left alone. 爸爸妈妈 and 哥哥姐姐 are
 * two words, and nothing separates them from 匆匆忙忙, since 匆匆 and 爸爸 are
 * both in the dictionary. A cut through either half says the halves are no
 * words of their own: 来来往往 arrives as 来, 来 and 往往, and 清清楚楚 as
 * 清, 清楚 and 楚.
 */
function splitAabbAt(words: readonly DecodedWord[], at: number): number {
  const characters: string[] = [];
  for (let end = at; end < words.length && characters.length < 4; end++) {
    const word = words[end];
    /* c8 ignore next 3 -- end stays inside the array */
    if (word === undefined) {
      return 0;
    }
    const added = toCharacters(word.text);
    if (
      word.isProperNoun ||
      word.reading.length !== added.length ||
      (end > at && word.separator !== undefined)
    ) {
      return 0;
    }
    characters.push(...added);
    const count = end - at + 1;
    const isTwoWords = count === 2 && added.length === 2;
    if (characters.length === 4 && count > 1 && !isTwoWords) {
      return isAabb(characters) ? count : 0;
    }
  }
  return 0;
}

/**
 * 来来往往 is `láiláiwǎngwǎng`: an AABB reduplication is one word.
 *
 * GB/T 16159-2012 5.4 writes 重叠并列 solid, where the 1996 edition wrote a
 * hyphen between the halves. An AABB the dictionary holds decodes as one word
 * and needs nothing. This joins the ones the decode cut through a half.
 */
export const AABB_REDUPLICATION: GroupingRule = {
  name: "aabb-reduplication",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    let at = 0;
    while (at < words.length) {
      const count = splitAabbAt(words, at);
      const [head, ...rest] = words.slice(at, at + Math.max(count, 1));
      /* c8 ignore next 3 -- at is inside words */
      if (head === undefined) {
        break;
      }
      grouped.push(joinAll(head, rest));
      at += Math.max(count, 1);
    }
    return grouped;
  },
};
