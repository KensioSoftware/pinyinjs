/**
 * A personal name the dictionary lacks, marked by the title after it.
 *
 * A name the dictionary lacks decodes a character at a time. 李民先生 is 李,
 * 民 and 先生, and the given name took no capital: `Lǐ mín xiānsheng`. A title
 * after a surname and one or two loose characters is the one place in running
 * text that says a given name is there. Measured over Chinese Boost's 例句 and
 * graded reading, guessing from anything weaker (how often a character turns
 * up in names, or a name repeated through a text) took places, states, armies
 * and foreign names apart along with the names it fixed.
 *
 * Names a caller knows are better declared with the `names` option, which
 * covers a name wherever it stands and not only before a title.
 */
import type { DecodedWord } from "../decode/word.js";
import { SURNAMES } from "../dictionary/surname-list.js";
import { characterCount, toCharacters } from "../script/characters.js";
import type { GroupingRule } from "./rule.js";
import { FAMILY_TITLES, SURNAME_TITLES } from "./surname-titles.js";
import { isCountedAt, UNFLAGGED_SURNAMES } from "./surnames.js";

/**
 * Characters that are far likelier to spell out a foreign name than to be a
 * Chinese given name.
 *
 * 伍德太太 is Mrs Wood and 韦斯特先生 Mr West, and each opens with a character
 * that is also a surname. These were the characters in the foreign names that
 * took a capital in Tatoeba and zh.wikipedia when this rule was measured.
 */
const TRANSLITERATION_CHARACTERS: ReadonlySet<string> = new Set(
  toCharacters(
    "斯尔爾德特克勒森娜莎妮丝姆普茨兹基卡索拉尼迪菲奥赫贝蒂希瑪玛士塞格",
  ),
);

/**
 * The titles a given name can stand before.
 *
 * Not a kinship term, since 熊妈妈 is a mother bear and 王小明妈妈 more often
 * the mother of a child than a woman called that. Not 某 or 氏 either, which
 * stand in for a given name rather than following one. And not the titles that
 * follow a rank or a body of people as often as a name: 宁朔将军 is a rank and
 * 全党同志 the whole party's members.
 */
function isGivenNameTitle(word: DecodedWord | undefined): boolean {
  return (
    word !== undefined &&
    SURNAME_TITLES.has(word.text) &&
    !FAMILY_TITLES.has(word.text) &&
    !UNNAMED_TITLES.has(word.text)
  );
}

/**
 * The titles that do not mark a given name before them.
 */
const UNNAMED_TITLES: ReadonlySet<string> = new Set([
  "某",
  "氏",
  "将军",
  "將軍",
  "同志",
]);

/**
 * Characters that are not a one-character given name before a title.
 *
 * 是 joins a name to a title as a verb (何塞是同学, 年轻时是同学), and 小, 大,
 * 老 and 中 make a school or a rank with what follows (高小校长 is the head of
 * a higher primary school).
 */
const NOT_GIVEN: ReadonlySet<string> = new Set(toCharacters("是小大老中"));

/**
 * jieba's tags for the words that cannot be part of a given name.
 *
 * Conjunctions, prepositions, adverbs, particles, pronouns, numerals, measure
 * words and the like. 李和老师 is Li and the teacher, so 和 cannot be a given
 * name standing between 李 and 老师.
 */
const FUNCTION_TAG = /^[cpdurmqyefot]/u;

/**
 * Whether a word could be one character of a given name.
 *
 * A single character the dictionary does not flag as a name of its own (a
 * flagged one is a surname, and the title would then belong to it), that is not
 * a common surname for the same reason, not a function word, and not a
 * character of a foreign name.
 */
function isGivenCharacter(word: DecodedWord | undefined): boolean {
  return (
    word !== undefined &&
    characterCount(word.text) === 1 &&
    word.reading.length === 1 &&
    !word.isProperNoun &&
    !UNFLAGGED_SURNAMES.has(word.text) &&
    !FUNCTION_TAG.test(word.partOfSpeech) &&
    !TRANSLITERATION_CHARACTERS.has(word.text) &&
    word.text !== "是"
  );
}

/**
 * Whether a word is a surname that a given name can follow.
 *
 * One the dictionary flags as a name, one of the common surnames it leaves
 * unflagged, or 何, which is left off that list as the pronoun *what* and is
 * still the surname before a given name and a title. The rest of the listed
 * surnames are words far more often: 全党同志 is the whole party and
 * 任宁朔将军 is being appointed a general.
 */
function isSurname(word: DecodedWord | undefined): boolean {
  return (
    word !== undefined &&
    SURNAMES.has(word.text) &&
    (word.isProperNoun ||
      UNFLAGGED_SURNAMES.has(word.text) ||
      word.text === "何")
  );
}

/**
 * How many words of given name stand between the surname at a position and a
 * title, or 0 where the words there are not a titled name.
 */
function givenLengthAt(words: readonly DecodedWord[], at: number): number {
  if (!isSurname(words[at]) || isCountedAt(words, at)) {
    return 0;
  }
  if (
    isGivenCharacter(words[at + 1]) &&
    !NOT_GIVEN.has(words[at + 1]?.text ?? "") &&
    isGivenNameTitle(words[at + 2])
  ) {
    return 1;
  }
  return isGivenCharacter(words[at + 1]) &&
    isGivenCharacter(words[at + 2]) &&
    isGivenNameTitle(words[at + 3])
    ? 2
    : 0;
}

/**
 * Characters written as one given name.
 */
function givenName(words: readonly DecodedWord[]): DecodedWord {
  return {
    text: words.map((word) => word.text).join(""),
    reading: words.flatMap((word) => [...word.reading]),
    isProperNoun: true,
    partOfSpeech: "nr",
    isKnown: false,
  };
}

/**
 * 李民先生 is `Lǐ Mín xiānsheng` and 王小明同学 `Wáng Xiǎomíng tóngxué`.
 *
 * A surname, one or two single characters, then a title. The surname and the
 * given name each take a capital, and a given name of two characters is joined
 * into one word. Runs before {@link import("./lone-name.js").LONE_NAME}, which
 * then keeps the surname's capital because a name part stands next to it.
 */
export const TITLED_NAME: GroupingRule = {
  name: "titled-name",
  apply: (words) => {
    const named: DecodedWord[] = [];
    let at = 0;
    while (at < words.length) {
      const word = words[at];
      /* c8 ignore next 3 -- the loop only reaches indices inside the array */
      if (word === undefined) {
        break;
      }
      const length = givenLengthAt(words, at);
      if (length === 0) {
        named.push(word);
        at += 1;
        continue;
      }
      named.push(
        { ...word, isProperNoun: true },
        givenName(words.slice(at + 1, at + 1 + length)),
      );
      at += 1 + length;
    }
    return named;
  },
};
