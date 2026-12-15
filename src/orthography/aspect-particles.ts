/**
 * The aspect particles 了, 着 and 过, which attach to the verb in front.
 */
import type { DecodedWord } from "../decode/word.js";
import { characterCount } from "../script/characters.js";
import type { Tone } from "../tone/tone.js";
import { isHost, isTaggedHost, isTaggedVerbal } from "./aspect-hosts.js";
import { closingLeIn, isLe, isToneless } from "./closing-le.js";
import { type GroupingRule, join } from "./rule.js";

/**
 * jieba's tag for the experiential 过.
 */
const EXPERIENTIAL_TAG = "ug";

/**
 * The durative particle in both scripts.
 */
const DURATIVE_TEXT = new Set(["着", "著"]);

/**
 * Whether a word is the durative particle: 着 or 著 read toneless `zhe`.
 *
 * jieba tags 着 `uz` and the 繁體 著 `n`, after 著 `zhù` *a written work*. The
 * reading decides it, since the 着 of 睡不着 is `zháo` under the same tag.
 */
function isDurative(word: DecodedWord): boolean {
  return DURATIVE_TEXT.has(word.text) && isToneless(word, "zh", "e");
}

/**
 * A particle, the word in front of it and the word after it.
 */
interface Placed {
  readonly word: DecodedWord;
  readonly head: DecodedWord;
  readonly next: DecodedWord | undefined;
}

/**
 * Whether a particle attaches to the word in front of it.
 *
 * 着 and 了 attach to any host. The decode reads 过 toneless after a word it
 * knows for a verb, and that 过 attaches to any host as well. A 过 read `guò`
 * is the verb unless the word in front is tagged one: 路过北京 is `lùguò
 * Běijīng`.
 *
 * A 着 before 了 is the verb `zháo` (着了迷, 着了火) whatever the decode read,
 * and stays apart.
 */
function attachesTo({ word, head, next }: Placed): boolean {
  if (isDurative(word)) {
    return isHost(head) && (next === undefined || !isLe(next));
  }
  if (isLe(word)) {
    return next === undefined ? isTaggedHost(head) : isHost(head);
  }
  if (word.partOfSpeech !== EXPERIENTIAL_TAG) {
    return false;
  }
  return isToneless(word, "g", "uo") ? isHost(head) : isTaggedVerbal(head);
}

/**
 * 得 in front of 了 is the verb `dé`: 得了重感冒 is `déle zhòng gǎnmào`.
 *
 * The decode reads a lone 得 as the toneless particle. A reading the caller
 * asserted is kept.
 */
function asHost(
  head: DecodedWord,
  word: DecodedWord,
  isHinted: boolean,
): DecodedWord {
  if (head.text !== "得" || !isToneless(head, "d", "e") || !isLe(word)) {
    return head;
  }
  return isHinted
    ? head
    : {
        ...head,
        reading: head.reading.map((syllable) => ({
          ...syllable,
          tone: RISING_TONE,
        })),
      };
}

const RISING_TONE: Tone = 2;

/**
 * 了, 着 and 过 attach to the word in front of them, except a 了 that closes
 * a clause: 他看了三本书 is `Tā kànle sān běn shū`, and 我了解了。 is `Wǒ
 * liǎojiě le.`
 */
export const ASPECT_PARTICLES: GroupingRule = {
  name: "aspect-particles",
  apply: (words, _dictionary, context) => {
    const closing = closingLeIn(words, context?.endsClause === true);
    const hinted = context?.hinted ?? new Set<number>();
    const grouped: DecodedWord[] = [];
    let offset = 0;
    let headStart = 0;
    words.forEach((word, at) => {
      const head = grouped.at(-1);
      const start = offset;
      offset += characterCount(word.text);
      if (
        head !== undefined &&
        at !== closing &&
        attachesTo({ word, head, next: words[at + 1] })
      ) {
        grouped[grouped.length - 1] = join(
          asHost(head, word, hinted.has(headStart)),
          word,
        );
        return;
      }
      grouped.push(word);
      headStart = start;
    });
    return grouped;
  },
};
