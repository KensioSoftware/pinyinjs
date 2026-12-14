/**
 * Which proper nouns `NAME_PARTS` divides at the boundaries CC-CEDICT states.
 */
import type { DecodedWord } from "../decode/word.js";
import { surnameLengthOf } from "../dictionary/surname-list.js";
import { toCharacters } from "../script/characters.js";

/**
 * jieba's tags for a person and an organisation.
 *
 * `nrfg` is the tag jieba gives some historical figures, 祖冲之 among them.
 */
const DIVIDED_TAGS: ReadonlySet<string> = new Set(["nr", "nrfg", "nt"]);

/**
 * Whether a proper noun jieba does not list is a personal name, divided after
 * its surname.
 *
 * CC-CEDICT lists people jieba lacks, such as 沈括 `[Shen3 Kuo4]` and 张角
 * `[Zhang1 Jue2]`, and without a tag they were written `Shěnkuò`. The one
 * boundary it states has to fall after a listed surname, and the name has to be
 * a person's length: three characters at most, or four after a two-character
 * surname. Untagged entries of four characters with a capital after a surname
 * are events and places more often than people, such as 侯景之乱, 商鞅变法 and
 * 黄海北道.
 */
function isUntaggedPersonalName(
  word: DecodedWord,
  boundaries: readonly number[],
): boolean {
  const characters = toCharacters(word.text);
  const [boundary] = boundaries;
  return (
    word.partOfSpeech === "" &&
    boundaries.length === 1 &&
    boundary === surnameLengthOf(characters) &&
    characters.length <= boundary + 2
  );
}

/**
 * jieba's tags for a place and for a name of some other kind, and the empty
 * tag of an entry only CC-CEDICT lists.
 *
 * A two-character word with one of these is left whole. 美德 `[Mei3 De2]` is
 * also `měidé`, virtue, and 黄河 and 青海 need the list in `word-list.ts`.
 * From three characters up the capitals are the generic of a place (洞庭湖
 * `[Dong4 ting2 Hu2]`, 台湾海峡 `[Tai2 wan1 Hai3 xia2]`), the words of a
 * state or an event (中华人民共和国, 辛亥革命) and the name of a paper
 * (光明日报). A city keeps its one capital: 黑龙江 is `[Hei1 long2 jiang1]`
 * and 秦皇岛 `[Qin2 huang2 dao3]`.
 */
const LONGER_TAGS: ReadonlySet<string> = new Set(["ns", "nz", ""]);

/**
 * The fewest characters a place or an event has before it is divided.
 */
const LONGER_LENGTH = 3;

/**
 * Whether a proper noun is a personal name, divided after its surname.
 */
export function isPersonalName(
  word: DecodedWord,
  boundaries: readonly number[],
): boolean {
  return (
    word.partOfSpeech === "nr" ||
    word.partOfSpeech === "nrfg" ||
    isUntaggedPersonalName(word, boundaries)
  );
}

/**
 * Whether a proper noun is divided at its boundaries: a person or an
 * organisation jieba tags, a person CC-CEDICT alone lists, or a place, an
 * event or a title of three characters or more.
 */
export function isDividedName(
  word: DecodedWord,
  boundaries: readonly number[],
): boolean {
  return (
    DIVIDED_TAGS.has(word.partOfSpeech) ||
    isUntaggedPersonalName(word, boundaries) ||
    (LONGER_TAGS.has(word.partOfSpeech) &&
      toCharacters(word.text).length >= LONGER_LENGTH)
  );
}
