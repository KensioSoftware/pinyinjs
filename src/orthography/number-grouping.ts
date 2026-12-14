/**
 * Numbers written in 汉字, and the dates they make.
 *
 * The decode cuts a number wherever the dictionary holds a word, so 二十三号
 * comes out as 二十 and 三号, and 一千年 as 一 and 千年. GB/T 16159 writes a
 * number as one word (6.1.5) and a month as one word with its 月. A day of the
 * month, a count of weeks and a year are a number and a word after it.
 */
import { hasHyphen, isKeptWhole } from "./number-units.js";
import type { DecodedWord } from "../decode/word.js";
import {
  asNumber,
  isUnitWord,
  type NumberWord,
  wordLengths,
} from "./number-cut.js";
import type { GroupingRule } from "./rule.js";

/**
 * A run of decoded words that together make one number and its unit.
 *
 * It ends at the first word that carries a unit, since what follows a unit is
 * another number or something else entirely. A unit the decode wrote as a word
 * of its own ends it too: 一九八六年 decodes to 一九, 八, 六 and 年.
 */
function groupFrom(
  words: readonly DecodedWord[],
  from: number,
): readonly NumberWord[] {
  const group: NumberWord[] = [];
  for (let at = from; at < words.length; at++) {
    const word = words[at];
    const number = word === undefined ? undefined : asNumber(word);
    if (number === undefined || (at > from && word?.separator !== undefined)) {
      break;
    }
    group.push(number);
    if (number.unit !== undefined) {
      return group;
    }
  }
  const unit = words[from + group.length];
  return group.length > 0 && unit !== undefined && isUnitWord(unit)
    ? [...group, { word: unit, characters: [unit.text], unit: unit.text }]
    : group;
}

/**
 * A new word over some of a group's characters and syllables.
 */
function part(
  group: readonly NumberWord[],
  text: readonly string[],
  reading: DecodedWord["reading"],
  partOfSpeech: string,
): DecodedWord {
  return {
    text: text.join(""),
    reading,
    isProperNoun: false,
    partOfSpeech,
    isKnown: group.every((number) => number.word.isKnown),
  };
}

/**
 * Recut a group into its number and its unit, or undefined to leave it.
 */
function recut(
  group: readonly NumberWord[],
): readonly DecodedWord[] | undefined {
  const first = group[0];
  /* c8 ignore next 3 -- a group holds at least the word it started from */
  if (first === undefined) {
    return undefined;
  }
  const unit = group.at(-1)?.unit;
  const characters = group.flatMap((number) => [...number.characters]);
  const reading = group.flatMap((number) => [...number.word.reading]);
  const cut = wordLengths(characters, unit);
  if (cut === undefined) {
    return undefined;
  }
  // A word the dictionary gave whole is kept, unless it ends in a unit that
  // is always written apart or holds a rough number: 千年 and 十月 stay, and
  // 十七八 is `shíqī-bā`.
  if (
    group.length === 1 &&
    isKeptWhole(first.word.text, unit) &&
    !hasHyphen(cut.parts)
  ) {
    return undefined;
  }
  const unitTag = group.at(-1)?.word.partOfSpeech ?? "";
  let at = 0;
  const words = cut.parts.map((numberPart, index) => {
    const from = at;
    at += numberPart.length;
    const written = part(
      group,
      characters.slice(from, at),
      reading.slice(from, at),
      index === cut.unitAt ? unitTag : "m",
    );
    return numberPart.isHyphenated
      ? { ...written, separator: "-" as const }
      : written;
  });
  const [head, ...rest] = words;
  /* c8 ignore next 3 -- lengths always holds the number */
  if (head === undefined) {
    return undefined;
  }
  return [
    first.word.separator === undefined
      ? head
      : { ...head, separator: first.word.separator },
    ...rest,
  ];
}

/**
 * 二十三号 is `èrshísān hào`, 十二月 `shí'èryuè` and 二零二六年 `èr líng èr liù
 * nián`, however the decode cut them.
 *
 * The rule takes each run of words made only of number characters, ending at
 * most in one unit, and writes it again. The number is one word if it has a
 * place in it (十, 百, 千, 万, 亿) and one word per digit if it is a year or
 * holds a zero. 月 joins the number. 号, 日, 周 and 年 are words of their own.
 *
 * A single decoded word is left alone unless it ends in 号, 日 or 周, so 千年,
 * 十月 and 一一 keep the words the dictionary gives them. 几月 is a question
 * and stays two words.
 */
export const NUMBER_WORDS: GroupingRule = {
  name: "number-words",
  apply: (words) => {
    const grouped: DecodedWord[] = [];
    let at = 0;
    while (at < words.length) {
      const group = groupFrom(words, at);
      const replaced = group.length === 0 ? undefined : recut(group);
      if (replaced === undefined) {
        const word = words[at];
        /* c8 ignore next 3 -- at is inside words */
        if (word !== undefined) {
          grouped.push(word);
        }
        at += 1;
        continue;
      }
      grouped.push(...replaced);
      at += group.length;
    }
    return grouped;
  },
};
