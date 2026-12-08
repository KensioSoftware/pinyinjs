import type { Syllable } from "../syllable/syllable.js";
import { isSpaced, numberPieces, runEdge } from "./number-pieces.js";
/**
 * The numbers in a text, said out loud.
 *
 * A digit is not Han and does not reach the decoder, so reading 1998年 as
 * `yī jiǔ jiǔ bā nián` means working out what the run around it says and
 * whether a space belongs between them. That is all this does.
 */
import {
  type NumeralSegment,
  type NumeralSurroundings,
  saidNumeral,
} from "../numerals/text.js";
import { surroundingCharacters, type TextRun } from "./runs.js";
import type { ScoredWord } from "./word.js";
import type { SandhiOptions } from "./sandhi.js";
import {
  type ConvertedPiece,
  plainPiece,
  sourcePiece,
  type Written,
} from "./pieces.js";

/**
 * What surrounds a non-Han run, as far as a number in it cares.
 */
export interface RunContext {
  readonly after: {
    readonly character: string;
    readonly syllable: Syllable | undefined;
  };
  /**
   * The character before the run and the syllable it was read as, where the
   * run follows Han. The 月 of 10月1日 is what makes the 1 a date.
   */
  readonly before?: {
    readonly character: string;
    readonly syllable: Syllable | undefined;
  };
  /** Whether pinyin was written immediately before this run. */
  readonly isAfterHan: boolean;
}

/**
 * What surrounds a run once it has been decoded: the characters either side of
 * it, and the syllables those characters are read as.
 *
 * The syllables are the part of a number's context that a decode has to
 * supply. The one after is what a 一 ending the number assimilates to, and the
 * one before stands beside the number when the sandhi pass asks what precedes
 * it.
 */
export function surrounding(
  runs: readonly TextRun[],
  decoded: readonly (readonly ScoredWord[])[],
  at: number,
): RunContext {
  const characters = surroundingCharacters(runs, at);
  return {
    after: {
      character: characters.following,
      syllable: decoded[at + 1]?.[0]?.word.reading[0],
    },
    before: {
      character: characters.preceding,
      syllable: decoded[at - 1]?.at(-1)?.word.reading.at(-1),
    },
    isAfterHan: runs[at - 1]?.isHan === true,
  };
}

/**
 * The 汉字 either side of one segment of a run, which only the run's first and
 * last segments have: a number in the middle of 1、2、3 stands between commas.
 */
function surroundingsOf(
  context: RunContext,
  index: number,
  count: number,
): NumeralSurroundings {
  const { before, after } = context;
  const isFirst = index === 0;
  const isLast = index === count - 1;
  return {
    ...(isFirst && before?.syllable !== undefined && before.character !== ""
      ? {
          preceding: { character: before.character, syllable: before.syllable },
        }
      : {}),
    ...(isLast && after.character !== ""
      ? { followingCharacter: after.character }
      : {}),
  };
}

/**
 * Write a stretch that was never Han, reading the numbers in it.
 *
 * Everything that is not a number goes through exactly as written, which is
 * what this always did: digits are the only part of a non-Han run this package
 * has anything to say about. Once a number *has* been read, though, the whole
 * stretch is being said rather than shown, so its parts take the spacing of
 * words — 3D打印 is `sān D dǎyìn` — and punctuation still takes none.
 */
export function writeNumbers(
  text: string,
  segments: readonly NumeralSegment[],
  context: RunContext,
  written: Written,
  options: { readonly sandhi: SandhiOptions | undefined },
): readonly ConvertedPiece[] {
  if (segments.every((segment) => segment.reading === undefined)) {
    return [sourcePiece(text)];
  }

  const pieces: ConvertedPiece[] = [];
  let before = runEdge(context.isAfterHan);

  for (const [index, segment] of segments.entries()) {
    if (isSpaced(before, segment.text)) {
      pieces.push(plainPiece(" "));
    }
    if (segment.reading === undefined) {
      pieces.push(sourcePiece(segment.text));
    } else {
      const around = surroundingsOf(context, index, segments.length);
      const said = saidNumeral(
        segment,
        context.after.syllable,
        options.sandhi,
        around,
      );
      pieces.push(...numberPieces(said, segment, written));
    }
    // What decides the next space is what was *written*, not what was read:
    // 95% ends in a sign and `bǎifēnzhījiǔshíwǔ` ends in a letter.
    before = pieces.at(-1)?.text ?? before;
  }
  if (isSpaced(before, runEdge(context.after.character !== ""))) {
    pieces.push(plainPiece(" "));
  }
  return pieces;
}
