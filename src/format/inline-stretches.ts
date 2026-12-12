/**
 * Finding the stretches of Chinese in a text that is mostly something else.
 *
 * Which characters belong to a stretch and where one ends. Cutting a long one
 * into sentences is `inline-sentences.ts`, and where one may start and end is
 * `inline-bounds.ts`.
 */
import { toCharacters } from "../script/characters.js";

import { canEnd, canStart } from "./inline-bounds.js";
import { CHINESE_MARK, HAN, NUMBER_PART } from "./inline-marks.js";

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

/**
 * Split a text into its Chinese stretches and everything else.
 *
 * A stretch is a run of Han characters, together with the Chinese punctuation
 * and the numbers written between them, trimmed so that it starts and ends on
 * something that belongs to it. Whitespace and Latin letters end one. The
 * segments concatenate back to the input exactly.
 *
 * Each run of stretch characters is scanned once for its end and its last Han
 * character, and every start inside it reuses them.
 */
export function splitStretches(text: string): readonly InlineSegment[] {
  const characters = toCharacters(text);
  const segments: InlineSegment[] = [];
  let plain = "";
  let at = 0;
  while (at < characters.length) {
    const run = runAt(characters, at);
    while (at < run.end) {
      const end = stretchEnd(characters, at, run);
      if (end === undefined) {
        plain += characters[at];
        at++;
        continue;
      }
      plain = flushPlain(segments, plain);
      segments.push({
        text: characters.slice(at, end).join(""),
        isChinese: true,
      });
      at = end;
    }
  }
  flushPlain(segments, plain);
  return segments;
}

/**
 * Push the plain text gathered so far as a segment, and return it emptied.
 */
function flushPlain(segments: InlineSegment[], plain: string): string {
  if (plain !== "") {
    segments.push({ text: plain, isChinese: false });
  }
  return "";
}

/**
 * The run of stretch characters from here: where it ends, and the position of
 * its last Han character (-1 for none). A character that cannot be in a
 * stretch is a run of its own with no Han.
 */
interface Run {
  readonly end: number;
  readonly lastHan: number;
}

function runAt(characters: readonly string[], start: number): Run {
  let end = start;
  let lastHan = -1;
  while (end < characters.length && isStretchCharacter(characters[end] ?? "")) {
    if (HAN.test(characters[end] ?? "")) {
      lastHan = end;
    }
    end++;
  }
  return { end: Math.max(end, start + 1), lastHan };
}

/**
 * Where a stretch starting here ends, or undefined if none starts here.
 *
 * The rest of the run is cut back to the last character the stretch may end
 * with. A stretch holding no Han is not one: `2024` on its own is English.
 * Trimming never passes a Han character, so the run's last Han says whether
 * any is left.
 */
function stretchEnd(
  characters: readonly string[],
  start: number,
  run: Run,
): number | undefined {
  if (run.lastHan < start || !canStart(characters, start, run.end)) {
    return undefined;
  }
  let end = run.end;
  while (!canEnd(characters, start, end - 1)) {
    end--;
  }
  return end;
}
