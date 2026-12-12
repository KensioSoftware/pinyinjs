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
 * on one long bracket.
 *
 * A stretch already followed by its own reading in brackets is left alone, so
 * running a document through twice does not write every reading twice.
 */
export function convertInline(
  dictionary: Dictionary,
  text: string,
  options: InlineOptions = {},
): string {
  const segments = splitStretches(text);
  const written: string[] = [];
  for (const [at, segment] of segments.entries()) {
    if (!segment.isChinese) {
      written.push(segment.text);
      continue;
    }
    const after = segments.slice(at + 1).map((next) => next.text);
    const sentences = sentencesOf(segment.text);
    for (const [index, sentence] of sentences.entries()) {
      const following = [...sentences.slice(index + 1), ...after].join("");
      const reading = readingOf(dictionary, readablePart(sentence), options);
      written.push(sentence + bracketed(reading, following));
    }
  }
  return written.join("");
}

/**
 * The reading as it is written after its stretch.
 *
 * Empty where the text already carries it, and followed by a space where the
 * next thing is a word rather than punctuation or a gap.
 */
function bracketed(reading: string, following: string): string {
  const written = `(${reading})`;
  if (reading === "" || following.trimStart().startsWith(written)) {
    return "";
  }
  return SPACED_AFTER.test(following) ? ` ${written} ` : ` ${written}`;
}
