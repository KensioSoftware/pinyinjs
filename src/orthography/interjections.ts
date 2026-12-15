/**
 * The 叹词 that read differently from the particle or verb they are written
 * like.
 */
import type { DecodedWord } from "../decode/word.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import { writeSyllable } from "../syllable/syllable.js";
import type { GroupingContext, GroupingRule } from "./rule.js";

/**
 * The reading each interjection takes, by the mark written after it.
 *
 * GB/T 16159-2012 5.1 and 6.1.10 print 啊 `ā` alone and `à` before an
 * exclamation mark, 嗯 `ńg` and 哼 `hng`. The 现代汉语词典 gives 啊 a tone for
 * each use: `á` asks, `à` exclaims and `ā` is said in surprise. The decode
 * reads 啊 as the toneless particle that ends a sentence, 嗯 as `ń`, a second
 * spelling of the same sound, and 哼 as the verb `hēng`, to hum.
 *
 * The empty key is the reading before any other mark, and before none.
 */
const READINGS: ReadonlyMap<string, ReadonlyMap<string, string>> = new Map([
  [
    "啊",
    new Map([
      ["", "ā"],
      ["!", "à"],
      ["！", "à"],
      ["?", "á"],
      ["？", "á"],
    ]),
  ],
  ["嗯", new Map([["", "ńg"]])],
  ["哼", new Map([["", "hng"]])],
]);

/**
 * Whether a character is a letter or a digit, of any script.
 */
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/**
 * Whether a run is an utterance of its own.
 *
 * Punctuation or the start of the text has to come before it. The 啊 after a
 * name in Latin letters (Tom啊！) is the particle, and so is one after a
 * number.
 */
function standsAlone(context: GroupingContext | undefined): boolean {
  return (
    context?.before.length === 0 &&
    context.after.length === 0 &&
    !WORD_CHARACTER.test(context.markBefore ?? "") &&
    !WORD_CHARACTER.test(context.markAfter ?? "") &&
    context.hinted?.has(0) !== true
  );
}

/**
 * The interjection's reading, taken from the readings the dictionary lists.
 */
function interjectionOf(
  word: DecodedWord,
  dictionary: Dictionary,
  markAfter: string,
): DecodedWord {
  const readings = READINGS.get(word.text);
  const wanted = readings?.get(markAfter) ?? readings?.get("");
  const reading = dictionary
    .readingsOf(word.text)
    .find(
      (listed) =>
        listed.length === 1 &&
        listed[0] !== undefined &&
        writeSyllable(listed[0]) === wanted,
    );
  return reading === undefined ? word : { ...word, reading };
}

/**
 * 啊！ is `À!` and 哼， `Hng,`: an interjection alone between marks.
 *
 * Only a run made of the one character is read this way. Inside a longer run
 * 啊 is the sentence particle (好啊), 哼 the verb (哼着歌) and 嗯 is left as
 * the decode read it. A reading the caller asserted is kept.
 */
export const INTERJECTIONS: GroupingRule = {
  name: "interjections",
  apply: (words, dictionary, context) => {
    const [word] = words;
    return words.length === 1 &&
      word !== undefined &&
      READINGS.has(word.text) &&
      standsAlone(context)
      ? [interjectionOf(word, dictionary, context?.markAfter ?? "")]
      : words;
  },
};
