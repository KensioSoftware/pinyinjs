/**
 * Finding the stretches of Chinese in a text that is mostly something else.
 *
 * Which characters belong to a stretch and where one ends. Cutting a long one
 * into sentences is `inline-sentences.ts`.
 */
import { toCharacters } from "../script/characters.js";

import {
  CHINESE_MARK,
  CLOSERS,
  DIGIT,
  HAN,
  NUMBER_PART,
  PAIRS,
} from "./inline-marks.js";

/**
 * A piece of the text: Chinese to write a reading after, or anything else.
 */
export interface InlineSegment {
  readonly text: string;
  readonly isChinese: boolean;
}

function isStretchCharacter(character: string): boolean {
  return (
    HAN.test(character) ||
    CHINESE_MARK.test(character) ||
    NUMBER_PART.test(character)
  );
}

function isOpener(character: string): boolean {
  return PAIRS.has(character);
}

/**
 * Whether a run of stretch characters may start with this one.
 *
 * Han and digits may. An opening mark may only where its closing partner comes
 * later in the run, so that `“零` in `“零 is zero”` leaves the quote outside.
 */
function canStart(run: readonly string[]): boolean {
  const [character = "", ...rest] = run;
  if (HAN.test(character) || DIGIT.test(character)) {
    return true;
  }
  const closer = PAIRS.get(character);
  return closer !== undefined && rest.includes(closer);
}

/**
 * Whether a run of stretch characters may end with this one.
 *
 * Anything but a decimal point or an opening mark may, and a closing mark only
 * where its opening partner came earlier in the run. A curly apostrophe after
 * hanzi, as in `零’s`, is English and stays outside.
 */
function canEnd(
  characters: readonly string[],
  start: number,
  at: number,
): boolean {
  const character = characters[at] ?? "";
  if (character === "." || isOpener(character)) {
    return false;
  }
  if (!CLOSERS.has(character)) {
    return true;
  }
  const opener = [...PAIRS].find(([, closer]) => closer === character)?.[0];
  return characters.slice(start, at).includes(opener ?? "");
}

/**
 * Split a text into its Chinese stretches and everything else.
 *
 * A stretch is a run of Han characters, together with the Chinese punctuation
 * and the numbers written between them, trimmed so that it starts and ends on
 * something that belongs to it. Whitespace and Latin letters end one. The
 * segments concatenate back to the input exactly.
 */
export function splitStretches(text: string): readonly InlineSegment[] {
  const characters = toCharacters(text);
  const segments: InlineSegment[] = [];
  let plain = "";
  let at = 0;
  while (at < characters.length) {
    const stretch = stretchAt(characters, at);
    if (stretch === undefined) {
      plain += characters[at];
      at++;
      continue;
    }
    if (plain !== "") {
      segments.push({ text: plain, isChinese: false });
      plain = "";
    }
    segments.push({
      text: characters.slice(at, stretch).join(""),
      isChinese: true,
    });
    at = stretch;
  }
  if (plain !== "") {
    segments.push({ text: plain, isChinese: false });
  }
  return segments;
}

/**
 * Where a stretch starting here ends, or undefined if none starts here.
 *
 * The run is every stretch character from here on, and it is cut back to the
 * last character it may end with. A stretch holding no Han is not one: `2024`
 * on its own is English.
 */
function stretchAt(
  characters: readonly string[],
  start: number,
): number | undefined {
  let end = start;
  while (end < characters.length && isStretchCharacter(characters[end] ?? "")) {
    end++;
  }
  if (!canStart(characters.slice(start, end))) {
    return undefined;
  }
  while (end > start && !canEnd(characters, start, end - 1)) {
    end--;
  }
  const run = characters.slice(start, end);
  return run.some((character) => HAN.test(character)) ? end : undefined;
}
