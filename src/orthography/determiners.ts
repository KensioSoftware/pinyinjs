/**
 * 各, 每, 某, 本 and 该 before the noun or measure word they point at, and
 * 这, 那 and 哪 joined to 点儿 and 会儿.
 *
 * GB/T 16159-2012 6.1.4.3 writes 各国 `gè guó`, 每年 `měi nián`, 某人 `mǒu
 * rén` and 本市 `běn shì`. The dictionary holds each as a word, tagged a
 * pronoun or a noun like the words that are written solid (各自, 本来).
 */
import type { DecodedWord } from "../decode/word.js";
import { toCharacters } from "../script/characters.js";
import { type GroupingRule, join, splitAt } from "./rule.js";

/**
 * What follows 各, 每 and 某 in a word that is written solid.
 *
 * 各自 and 各个 are pronouns, 各别 and 各色 adjectives, and 各式 is half of
 * 各式各样. 每每 and 每当 are an adverb and a conjunction. 某些 and 某某 are
 * pronouns. Any other two-character word that opens with one of the three is
 * the determiner and a noun or measure word.
 */
const SOLID_AFTER: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ["各", new Set(toCharacters("自个個别別色式"))],
  ["每", new Set(toCharacters("每当當逢况況"))],
  ["某", new Set(toCharacters("些某"))],
]);

/**
 * What follows 本 and 该 where they point at something.
 *
 * 本 opens far more words than it points with (本来, 本身, 本质, 本领), and
 * 该 is a verb as often as a determiner, so the nouns are listed. They are
 * the places, bodies, publications and periods an official text calls *this*
 * or *the said*.
 */
const POINTED_AT: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    "本",
    new Set(
      toCharacters(
        "市省县縣区區镇鎮乡鄉村校厂廠院所店站局部处處社台臺刊报報书書文章节節届屆次周週",
      ),
    ),
  ],
  [
    "该",
    new Set(
      toCharacters("市省县縣区區镇鎮村校厂廠院所店站局部处處社刊报報书書"),
    ),
  ],
  [
    "該",
    new Set(
      toCharacters("市省县縣区區镇鎮村校厂廠院所店站局部处處社刊报報书書"),
    ),
  ],
]);

/**
 * Whether a two-character word is a determiner and what it points at.
 */
function isDetermined(word: DecodedWord): boolean {
  const [determiner = "", pointed = "", ...rest] = toCharacters(word.text);
  if (rest.length > 0 || word.isProperNoun || word.reading.length !== 2) {
    return false;
  }
  const solid = SOLID_AFTER.get(determiner);
  return solid === undefined
    ? (POINTED_AT.get(determiner)?.has(pointed) ?? false)
    : pointed !== "" && !solid.has(pointed);
}

/**
 * 各国 is `gè guó` and 每年 `měi nián`: a determiner is written apart from
 * the noun or measure word after it.
 */
export const DETERMINERS: GroupingRule = {
  name: "determiners",
  apply: (words) =>
    words.flatMap((word) =>
      isDetermined(word) ? (splitAt(word, 1) ?? [word]) : [word],
    ),
};

/**
 * The demonstratives, in both scripts.
 */
const DEMONSTRATIVES: ReadonlySet<string> = new Set(toCharacters("这那哪這"));

/**
 * The words a demonstrative is joined to where the decode left them apart.
 *
 * 6.1.4.2 lists 点儿, 般, 边, 时 and 会儿. 这般, 这边 and 那时 are dictionary
 * words already.
 */
const JOINED_TAILS: ReadonlySet<string> = new Set([
  "点儿",
  "點兒",
  "会儿",
  "會兒",
]);

/**
 * 这点儿 is `zhèdiǎnr` and 那会儿 `nàhuìr`.
 */
export const DEMONSTRATIVE_TAILS: GroupingRule = {
  name: "demonstrative-tails",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    for (const word of words) {
      const head = grouped.at(-1);
      if (
        head !== undefined &&
        DEMONSTRATIVES.has(head.text) &&
        JOINED_TAILS.has(word.text) &&
        word.separator === undefined
      ) {
        grouped[grouped.length - 1] = join(head, word);
        continue;
      }
      grouped.push(word);
    }
    return grouped;
  },
};
