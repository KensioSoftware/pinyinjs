/**
 * Cutting a stretch of Chinese into sentences, and finding the part of one to
 * read.
 */
import { toCharacters } from "../script/characters.js";
import { CLOSERS, HAN, PAIRS, SENTENCE_END } from "./inline-marks.js";

/**
 * Cut a stretch after each sentence it holds, keeping closing marks with the
 * sentence they close.
 *
 * `我要去北京。你呢？` is two sentences and gets two readings. A piece with no
 * Han in it is nothing to read on its own, so `你好！！` stays whole and the
 * `1。` of `银行。1。北京` stays with `银行。`.
 */
export function sentencesOf(stretch: string): readonly string[] {
  const sentences: string[] = [];
  let held = "";
  for (const piece of piecesOf(stretch)) {
    const last = sentences.at(-1);
    if (HAN.test(piece)) {
      sentences.push(held + piece);
      held = "";
    } else if (last === undefined) {
      held += piece;
    } else {
      sentences[sentences.length - 1] = last + piece;
    }
  }
  return sentences;
}

/**
 * Cut a stretch after each sentence-ending mark and the closing marks after it.
 */
function piecesOf(stretch: string): readonly string[] {
  const pieces: string[] = [];
  let current = "";
  let isEnded = false;
  for (const character of toCharacters(stretch)) {
    if (isEnded && !SENTENCE_END.test(character) && !CLOSERS.has(character)) {
      pieces.push(current);
      current = "";
      isEnded = false;
    }
    current += character;
    isEnded ||= SENTENCE_END.test(character);
  }
  pieces.push(current);
  return pieces;
}

/**
 * The part of a stretch to read: the whole of it, or what is inside the pair
 * of marks that wraps it.
 *
 * `“零”` in an English sentence reads `líng` rather than `“líng”`. A stretch
 * that is more than the one pair, such as `他说：“你好。”` or `“你”和“我”`,
 * is read whole.
 */
export function readablePart(stretch: string): string {
  const characters = toCharacters(stretch);
  const first = characters[0] ?? "";
  const last = characters.at(-1) ?? "";
  const inside = characters.slice(1, -1);
  if (
    inside.length > 0 &&
    PAIRS.get(first) === last &&
    !inside.includes(first) &&
    !inside.includes(last)
  ) {
    return inside.join("");
  }
  return stretch;
}
