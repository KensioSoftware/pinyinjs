/**
 * Whether a 喂 standing alone is the interjection, which 繁體 writes 喂.
 *
 * 喂 has two senses that read alike. `wèi` is the verb to feed, written 餵 in
 * 繁體 (餵貓, 餵養, 餵了小貓一點兒魚), and `wèi` is also the call that opens a
 * phone call or catches someone's attention, written 喂 in both scripts
 * (喂，是張老師嗎？). The syllable cannot tell them apart. The character table
 * takes 餵 by default, and the words that hold 喂 (喂养, 喂奶, 投喂) are all the
 * verb, so they convert whole. A 喂 the decode leaves as a word of its own is
 * the interjection when it opens its run and nothing after it is fed: no
 * noun, no aspect particle and no complement.
 */
import type { Dictionary } from "../dictionary/dictionary.js";
import { toCharacters } from "../script/characters.js";
import type { ScriptChoice } from "./script-types.js";

/**
 * The interjection, which is the same character in both scripts.
 */
const CALLING = "喂";

/**
 * The longest word looked for after a 喂.
 */
const LONGEST_WORD = 4;

/**
 * Characters that make the 喂 before them a verb whatever the dictionary tags
 * them: 喂饱, 喂给, 喂完, 喂点水, and the third-person pronouns it feeds (喂它,
 * 喂他吃药, 喂她们).
 */
const FED_AFTER = new Set(toCharacters("饱飽给給完点點它他她"));

/**
 * The longest dictionary word starting at a position, or undefined where no
 * character is left in the run.
 */
function wordFrom(
  dictionary: Dictionary,
  characters: readonly string[],
  at: number,
): string | undefined {
  for (let length = LONGEST_WORD; length > 0; length--) {
    if (at + length > characters.length) {
      continue;
    }
    const word = characters.slice(at, at + length).join("");
    if (length === 1 || dictionary.lookup(word) !== undefined) {
      return word;
    }
  }
  return undefined;
}

/**
 * Whether the word after a 喂 is something fed, or marks the 喂 as a verb.
 *
 * Nouns and names are what is fed (喂猫, 喂宝宝, 喂鱼), a numeral or a
 * measure word counts it out (喂一点水, 喂两口水), and a particle after it is
 * an aspect or a complement (喂了, 喂过, 喂得太多). A 喂 followed by a
 * pronoun asking who (喂哪一位), an adverb (喂赶快) or a greeting (喂你好)
 * feeds nothing.
 */
function isFed(dictionary: Dictionary, word: string): boolean {
  const [first] = toCharacters(word);
  if (first !== undefined && FED_AFTER.has(first)) {
    return true;
  }
  const partOfSpeech = dictionary.lookup(word)?.partOfSpeech ?? "";
  return ["n", "u", "m", "q"].some((tag) => partOfSpeech.startsWith(tag));
}

/**
 * Whether the 喂 at a position is the interjection.
 *
 * The caller has already settled that the character is a 喂 standing alone.
 * It has to open its run, with nothing before it but other 喂 (喂喂), since a
 * subject or an adverb before it makes it the verb: 我喂猫, 他在喂狗. What
 * follows is read past a run of 喂, so 喂喂它 feeds as a whole. A run
 * starts after punctuation, so 喂，你好 and 听明白了吗？喂！ both open one.
 */
function isCallingAt(
  dictionary: Dictionary,
  characters: readonly string[],
  at: number,
): boolean {
  if (characters.slice(0, at).some((character) => character !== CALLING)) {
    return false;
  }
  let after = at + 1;
  while (characters[after] === CALLING) {
    after++;
  }
  const next = wordFrom(dictionary, characters, after);
  return next === undefined || !isFed(dictionary, next);
}

/**
 * Write 喂 where a 喂 standing alone is the interjection.
 *
 * The character table takes 餵 by default, which is right for 喂猫 and 喂养
 * and wrote 喂，是张老师吗？ as 餵，是張老師嗎？. A 喂 the decode left as a
 * word of its own at the head of its run, with nothing fed after it, is the
 * interjection. See {@link isCallingAt}.
 *
 * Only a choice that names 喂 as a rival is touched, which confines this to
 * 简→繁: converting into 简体 writes 喂 for both senses already.
 */
export function writeCalling(
  choices: readonly ScriptChoice[],
  dictionary: Dictionary,
  characters: readonly string[],
  from: number,
): readonly ScriptChoice[] {
  const [choice] = choices;
  if (
    choices.length !== 1 ||
    choice === undefined ||
    choice.from !== CALLING ||
    !choice.alternatives.includes(CALLING) ||
    !isCallingAt(dictionary, characters, from)
  ) {
    return choices;
  }
  return [
    {
      from: choice.from,
      to: CALLING,
      evidence: "reading",
      alternatives: [choice.to, ...choice.alternatives].filter(
        (form) => form !== CALLING,
      ),
    },
  ];
}
