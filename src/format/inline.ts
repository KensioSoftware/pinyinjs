/**
 * Writing the reading in brackets after the Chinese in a mixed text.
 *
 * For notes, vocabulary lists and English prose that quotes Chinese: the text
 * is left as it was, and each stretch of Chinese gains its reading after it.
 * Finding the stretches is `inline-stretches.ts`.
 */
import { convert, convertPieces } from "../decode/convert.js";
import type { ConvertOptions } from "../decode/convert.js";
import type { Dictionary } from "../dictionary/dictionary.js";
import type { TranscriptionSystem } from "../transcription/systems.js";
import { CLOSERS } from "./inline-marks.js";
import { withoutLoneMarks } from "./inline-pairs.js";
import { readablePart, sentencesOf } from "./inline-sentences.js";
import { splitStretches } from "./inline-stretches.js";
import { toTranscription } from "./transcription.js";

/**
 * How the readings written inline are converted.
 */
export interface InlineOptions extends ConvertOptions {
  /**
   * A system to write the reading in instead of pinyin, as for HTML.
   *
   * `BOPOMOFO`, `WADE_GILES`, `YALE`, `GWOYEU` or `IPA`, or a
   * {@link TranscriptionSystem} of the caller's own.
   */
  readonly transcription?: TranscriptionSystem;
}

/**
 * What needs a space between it and the closing bracket: a word, which here is
 * a letter or a number, and Han is letters. Punctuation and Markdown marks such
 * as the `**` closing a bold stretch stay against it.
 */
const SPACED_AFTER = /^[\p{L}\p{N}]/u;

/**
 * The reading of one stretch, in pinyin or the system asked for.
 */
function readingOf(
  dictionary: Dictionary,
  text: string,
  options: InlineOptions,
): string {
  const { transcription } = options;
  if (transcription === undefined) {
    return convert(dictionary, text, options);
  }
  return toTranscription(
    convertPieces(dictionary, text, options),
    (syllables) => transcription.word(syllables, options.notation !== "none"),
    { capitals: transcription.capitals },
  );
}

/**
 * Add the reading in brackets after each stretch of Chinese in a text.
 *
 * Everything that is not Chinese is left exactly as it was, so the formatting
 * of a list or a Markdown document survives:
 *
 * ```ts
 * convertInline(dictionary, "- 零 zero");
 * // "- 零 (líng) zero"
 * ```
 *
 * A stretch is Han characters with the Chinese punctuation and the digits
 * between them. A stretch holding more than one sentence gets a reading after
 * each, so a paragraph of Chinese reads sentence by sentence rather than ending
 * on one long bracket. A quote mark or bracket goes into a reading only with
 * its partner, so a quotation of two sentences reads without its quotes.
 *
 * A stretch already followed by its own reading in brackets is left alone, so
 * running a document through twice does not write every reading twice. A
 * stretch the dictionary has no reading for gets no brackets, since its
 * reading would repeat it and a second run would read the copy again.
 */
export function convertInline(
  dictionary: Dictionary,
  text: string,
  options: InlineOptions = {},
): string {
  const written: string[] = [];
  let end = 0;
  for (const segment of splitStretches(text)) {
    if (!segment.isChinese) {
      written.push(segment.text);
      end += segment.text.length;
      continue;
    }
    for (const sentence of sentencesOf(segment.text)) {
      end += sentence.length;
      const readable = readablePart(sentence);
      const reading = withoutLoneMarks(
        readingOf(dictionary, readable, options),
      );
      written.push(
        reading === readable
          ? sentence
          : sentence + bracketed(reading, text, end),
      );
    }
  }
  return written.join("");
}

/**
 * The reading as it is written after its stretch, which ends at `end` in the
 * text.
 *
 * Empty where the text already carries it, after any space and closing marks,
 * and followed by a space where the next thing is a word rather than
 * punctuation or a gap. The closing quote of a quotation read sentence by
 * sentence stands between the last sentence and its reading, and a second run
 * finds the stretch ending before it.
 */
function bracketed(reading: string, text: string, end: number): string {
  const written = `(${reading})`;
  let next = end;
  while (
    next < text.length &&
    (/\s/u.test(text.charAt(next)) || CLOSERS.has(text.charAt(next)))
  ) {
    next++;
  }
  if (reading === "" || text.startsWith(written, next)) {
    return "";
  }
  const following = text.slice(end, end + 2);
  return SPACED_AFTER.test(following) ? ` ${written} ` : ` ${written}`;
}
