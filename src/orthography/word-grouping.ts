/**
 * The grouping rules that work from a list of words rather than from a tag.
 *
 * The spaced-word list, the 老/小 address prefixes and the 姓名 division all
 * ask what a word *is* rather than what jieba called it, which is why they
 * sit apart from the aspect and suffix rules.
 */
import type { DecodedWord } from "../decode/word.js";
export { ADDRESS_PREFIX, COUNTED_UNIT } from "./address-grouping.js";
import { characterCount, toCharacters } from "../script/characters.js";
export { NAME_PARTS } from "./name-parts.js";
import type { GroupingRule } from "./rule.js";
import {
  LONGEST_SPACED_WORD,
  SPACED_NAMES,
  SPACED_WORD_FORMS,
} from "./word-list.js";

/**
 * The mark a listed part opens with where it follows a hyphen.
 */
const HYPHEN = "-";

/**
 * The character span each decoded word covers, in order.
 */
function spansOf(
  words: readonly DecodedWord[],
): readonly { readonly at: number; readonly word: DecodedWord }[] {
  let at = 0;
  return words.map((word) => {
    const span = { at, word };
    at += toCharacters(word.text).length;
    return span;
  });
}

/**
 * Rewrite the words covering a span into the parts the standard writes.
 *
 * The readings are redistributed by character count, so this only applies where
 * every covered word reads one syllable per character. 儿化 cannot be
 * redistributed and is left alone.
 */
function respace(
  covered: readonly DecodedWord[],
  parts: readonly string[],
): readonly DecodedWord[] | undefined {
  const reading = covered.flatMap((word) => [...word.reading]);
  const characters = covered.flatMap((word) => toCharacters(word.text));
  if (reading.length !== characters.length) {
    return undefined;
  }
  const head = covered[0];
  /* c8 ignore next 3 -- the caller only passes a span it matched */
  if (head === undefined) {
    return undefined;
  }

  let at = 0;
  return parts.map((listed) => {
    // A part listed with a hyphen in front is joined to the part before it
    // with one: 中小学 is 中 and -小学, `zhōng-xiǎoxué`.
    const isHyphenated = listed.startsWith(HYPHEN);
    const part = isHyphenated ? listed.slice(HYPHEN.length) : listed;
    const length = toCharacters(part).length;
    const written: DecodedWord = {
      text: part,
      reading: reading.slice(at, at + length),
      isProperNoun: head.isProperNoun,
      partOfSpeech: head.partOfSpeech,
      isKnown: head.isKnown,
      ...(isHyphenated && { separator: HYPHEN }),
    };
    at += length;
    return written;
  });
}

/**
 * The longest listed form starting at a word, with how many words it consumed.
 *
 * Longest-first, so 一个人 would beat 一个 if both were listed. A listed entry
 * has to end on a word boundary too: it is a claim about whole words, not
 * about the middle of one. A listed name followed by another proper noun is
 * the specific of a larger name and is left whole: 长江大桥 is `Chángjiāng
 * Dàqiáo`. Two listed names side by side are two names, 长江黄河.
 */
function longestListedFrom(
  spans: readonly { readonly at: number; readonly word: DecodedWord }[],
  index: number,
):
  | { readonly written: readonly DecodedWord[]; readonly consumed: number }
  | undefined {
  for (let end = spans.length; end > index; end--) {
    const covered = spans.slice(index, end).map((span) => span.word);
    const text = covered.map((word) => word.text).join("");
    const after = spans[end]?.word;
    const isInName =
      SPACED_NAMES.has(text) &&
      after?.isProperNoun === true &&
      !SPACED_NAMES.has(after.text);
    if (characterCount(text) <= LONGEST_SPACED_WORD && !isInName) {
      const parts = SPACED_WORD_FORMS.get(text);
      const written = parts === undefined ? undefined : respace(covered, parts);
      if (written !== undefined) {
        return { written, consumed: end - index - 1 };
      }
    }
  }
  return undefined;
}

/**
 * Write the words GB/T 16159 spaces in a way no rule reaches.
 *
 * Matches longest-first at each word boundary, and only where the entry ends on
 * a word boundary too: a table entry is a claim about a whole word or several,
 * not about the middle of one.
 */
export const SPACED_WORD_LIST: GroupingRule = {
  name: "spaced-word-list",
  apply: (words) => {
    const spans = spansOf(words);
    const grouped: DecodedWord[] = [];

    for (let index = 0; index < spans.length; index++) {
      const start = spans[index];
      /* c8 ignore next 3 -- index stays inside the array */
      if (start === undefined) {
        continue;
      }
      const matched = longestListedFrom(spans, index);
      grouped.push(...(matched?.written ?? [start.word]));
      index += matched?.consumed ?? 0;
    }

    return grouped;
  },
};
