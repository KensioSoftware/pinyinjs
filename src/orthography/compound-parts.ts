/**
 * The words inside a long dictionary entry.
 *
 * GB/T 16159-2012 5.3 writes a name of four syllables or more by its words:
 * 无缝钢管 is `wúfèng gāngguǎn` and 环境保护规划 `huánjìng bǎohù guīhuà`. One
 * that does not divide into words stays whole, as 研究生院 and 古生物学家 do.
 * The dictionary holds many of these as one entry, and the decode returns the
 * entry.
 */
import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import { HYPHENATED_IDIOM_FORMS } from "./idiom-list.js";
import { divideAt, type GroupingRule } from "./rule.js";

/**
 * jieba's tags for a common noun and for a noun it calls a name of some other
 * kind, which holds the technical terms (无缝钢管, 集成电路).
 *
 * Measured over the full tier's four-character words. Of 13,380 tagged `n`,
 * 7,317 halve into two dictionary words with no three-character word across
 * the middle, and the frequent ones are compounds: 有限公司, 社会主义,
 * 高速公路, 工作人员. The same test over the `i` and `l` tags takes 成语 apart
 * (不可思议, 引人注目), and over the untagged words it takes whatever
 * CC-CEDICT lists.
 */
const NOUN_TAGS: ReadonlySet<string> = new Set(["n", "nz"]);

/**
 * The tags of the longer entries that divide: nouns, set phrases and entries
 * no source tags.
 */
const LONG_TAGS: ReadonlySet<string> = new Set(["n", "l", ""]);

/**
 * Tails that are a suffix on the whole word and no word of their own.
 *
 * 古生物学家 is 古生物学 and 家, and 学家 is in the dictionary only as the
 * end of such words.
 */
const SUFFIX_TAILS: ReadonlySet<string> = new Set(["学家", "學家"]);

/**
 * Whether characters make a word the dictionary holds.
 */
function isWord(
  dictionary: Dictionary,
  characters: readonly string[],
): boolean {
  return dictionary.lookup(characters.join("")) !== undefined;
}

/**
 * Whether characters make a word met on its own.
 *
 * 急景流年 is tagged a noun and is a 成语, and 急景 is in the dictionary with
 * no count of its own.
 */
function isFreeWord(
  dictionary: Dictionary,
  characters: readonly string[],
): boolean {
  return (dictionary.frequencyOf(characters.join("")) ?? 0) > 0;
}

/**
 * Where a four-character word halves, or undefined.
 *
 * Both halves have to be words met on their own, and no three characters of it
 * may be a word. 糖尿病人 holds 糖尿病 and 研究生院 holds
 * 研究生, so neither is two disyllables.
 */
function halfOf(
  dictionary: Dictionary,
  characters: readonly string[],
): number | undefined {
  const [first, second, third, fourth] = characters;
  // 世世代代 and 方方面面 are reduplications, written solid (5.4).
  if (first === second && third === fourth) {
    return undefined;
  }
  return isFreeWord(dictionary, characters.slice(0, 2)) &&
    isFreeWord(dictionary, characters.slice(2)) &&
    !isWord(dictionary, characters.slice(0, 3)) &&
    !isWord(dictionary, characters.slice(1))
    ? 2
    : undefined;
}

/**
 * Where a longer entry divides into two words of two characters or more.
 *
 * The cut with the commoner rarer half wins, so 国民生产总值 is 国民 and
 * 生产总值 and not 国民生产 and 总值.
 */
function cutOf(
  dictionary: Dictionary,
  characters: readonly string[],
): number | undefined {
  let best: { readonly at: number; readonly frequency: number } | undefined;
  for (let at = 2; at <= characters.length - 2; at++) {
    const head = dictionary.frequencyOf(characters.slice(0, at).join(""));
    const tail = characters.slice(at).join("");
    const tailFrequency = dictionary.frequencyOf(tail);
    if (
      head === undefined ||
      tailFrequency === undefined ||
      SUFFIX_TAILS.has(tail)
    ) {
      continue;
    }
    const frequency = Math.min(head, tailFrequency);
    if (best === undefined || frequency > best.frequency) {
      best = { at, frequency };
    }
  }
  return best?.at;
}

/**
 * The character offsets a word divides at, in order.
 */
export function compoundCutsOf(
  dictionary: Dictionary,
  characters: readonly string[],
  tag: string,
): readonly number[] {
  if (characters.length < 4) {
    return [];
  }
  if (characters.length === 4) {
    const half = NOUN_TAGS.has(tag)
      ? halfOf(dictionary, characters)
      : undefined;
    return half === undefined ? [] : [half];
  }
  const at = LONG_TAGS.has(tag) ? cutOf(dictionary, characters) : undefined;
  if (at === undefined) {
    return [];
  }
  const inner = (part: readonly string[]): readonly number[] =>
    compoundCutsOf(
      dictionary,
      part,
      dictionary.lookup(part.join(""))?.partOfSpeech ?? "",
    );
  return [
    ...inner(characters.slice(0, at)),
    at,
    ...inner(characters.slice(at)).map((offset) => at + offset),
  ];
}

/**
 * 无缝钢管 is `wúfèng gāngguǎn`: a long name is written by its words.
 *
 * A four-character noun divides into two words where both halves are words. A
 * longer noun, set phrase or untagged entry divides in two where both parts
 * are words of two characters or more, and each part divides again by the same
 * test. A proper noun is left to {@link
 * import("./word-grouping.js").NAME_PARTS}, and a 成语 to the hyphen list.
 */
export const COMPOUND_PARTS: GroupingRule = {
  name: "compound-parts",
  apply: (words, dictionary) =>
    words.flatMap((word) => {
      if (
        word.isProperNoun ||
        !word.isKnown ||
        // 洋洋大观 is tagged a noun and both halves are words. The idiom
        // list writes its hyphen, and a space here would pre-empt it.
        HYPHENATED_IDIOM_FORMS.has(word.text)
      ) {
        return [word];
      }
      const cuts = compoundCutsOf(
        dictionary,
        toCharacters(word.text),
        word.partOfSpeech,
      );
      return cuts.length === 0 ? [word] : divideAt(word, cuts);
    }),
};
