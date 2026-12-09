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
 * Whether a proper noun is divided at its boundaries: a person or an
 * organisation jieba tags, or a person CC-CEDICT alone lists.
 */
export function isDividedName(
  word: DecodedWord,
  boundaries: readonly number[],
): boolean {
  return (
    DIVIDED_TAGS.has(word.partOfSpeech) ||
    isUntaggedPersonalName(word, boundaries)
  );
}
