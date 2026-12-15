import { toCharacters } from "../script/characters.js";
import { type RewriteCharacters, rewriteParts } from "./parts.js";

/**
 * Which capitals are written.
 *
 * `auto` capitalises proper nouns always, and the first word of a sentence only
 * where the source is punctuated as one — see {@link capitaliseSentences} for
 * why that condition is there. `proper` writes proper nouns and nothing else,
 * `none` writes neither.
 */
export type CapitalStyle = "auto" | "proper" | "none";

/**
 * Punctuation a sentence ends with, in either script.
 */
const SENTENCE_ENDINGS = new Set([".", "!", "?", "。", "！", "？"]);

/**
 * Marks a colon introduces quoted speech with: 他说：“你好。”
 */
const COLONS = new Set([":", "："]);

/**
 * Quotation marks that open a quotation, in either script.
 */
const OPENING_QUOTES = new Set(["“", "‘", "「", "『"]);

/**
 * A digit either side of a full stop, which is what makes it a decimal point.
 */
const DIGIT = /\d/u;

/**
 * Whether a character ends a sentence where it stands.
 *
 * A full stop with a digit either side of it is the point of a decimal rather
 * than the end of anything: 75.5元 is a price and not two sentences, so the
 * stop in it neither makes the text a sentence nor starts a new one. Only the
 * half-width stop can be a decimal point; 。 is never one.
 */
function isEnding(
  character: string,
  characters: readonly string[],
  at: number,
): boolean {
  if (!SENTENCE_ENDINGS.has(character)) {
    return false;
  }
  return !(
    character === "." &&
    DIGIT.test(characters[at - 1] ?? "") &&
    DIGIT.test(characters[at + 1] ?? "")
  );
}

/**
 * An ellipsis closing the text, which ends a sentence trailing off: 一千年前……
 *
 * Only at the end. An ellipsis inside a line is a pause, and the sentence goes
 * on after it without a capital: 我想……还是算了。
 */
const ELLIPSIS = /(?:…|\.\.\.)\s*$/u;

/**
 * Quotation marks a sentence's closing mark may follow: 他说“我走了”。
 */
const CLOSING_QUOTES = /^[”’」』]*/u;

/**
 * An ellipsis at the start of some text, which is a pause unless it ends it.
 */
const LEADING_ELLIPSIS = /^(?:…|\.\.\.)/u;

/**
 * Whether the text after a Han run starts by ending a sentence.
 *
 * The 。 of 我了解了。 does, and so does the 。 of “我了解了。” inside its
 * quotation mark and the one after it in “我了解了”。 Spaces before the mark
 * are skipped. A comma does not end a sentence. An ellipsis does where a
 * closing mark follows it (我了解了……！) or where it ends the text, as
 * {@link isSentence} reads it: `isLast` says whether anything comes after this
 * text.
 */
export function startsBySentenceEnding(text: string, isLast: boolean): boolean {
  const rest = text.trimStart().replace(CLOSING_QUOTES, "");
  if (LEADING_ELLIPSIS.test(rest)) {
    const after = toCharacters(rest.replace(/^(?:…|\.)+/u, ""));
    if (after.length > 0 && isEnding(after[0] ?? "", after, 0)) {
      return true;
    }
    return isLast && ELLIPSIS.test(rest);
  }
  const characters = toCharacters(rest);
  return isEnding(characters[0] ?? "", characters, 0);
}

/**
 * Marks that end a clause inside a sentence, in either script.
 */
const CLAUSE_ENDINGS = new Set([",", ";", ":", "，", "；", "："]);

/**
 * Whether the text after a Han run starts with a comma, semicolon or colon.
 *
 * Spaces and closing quotation marks before the mark are skipped, as
 * {@link startsBySentenceEnding} skips them.
 */
export function startsByClauseEnding(text: string): boolean {
  const rest = toCharacters(
    text.trimStart().replace(CLOSING_QUOTES, "").trimStart(),
  );
  return CLAUSE_ENDINGS.has(rest[0] ?? "");
}

/**
 * Whether text is punctuated as a sentence rather than quoted as a word.
 */
export function isSentence(text: string): boolean {
  const characters = toCharacters(text);
  return (
    ELLIPSIS.test(text) ||
    characters.some((character, at) => isEnding(character, characters, at))
  );
}

/**
 * Capitalise the first letter of a word.
 */
export function capitaliseWord(text: string): string {
  return text.slice(0, 1).toUpperCase() + text.slice(1);
}

/**
 * Capitalise the first letter of each sentence.
 *
 * Applied only when the source text is punctuated as a sentence, which is the
 * one signal available for telling a sentence from a word quoted on its own.
 * 学生 converts to `xuésheng` rather than `Xuésheng` because it is a word being
 * looked up; 这是我的书。 converts to `Zhè shì wǒ de shū.` because it is not.
 * Without that condition every single-word conversion would come back
 * capitalised, which is wrong far more often than it is right.
 *
 * Anything that is not a letter — an opening bracket, a quotation mark, a space
 * — is passed over rather than ending the search, so a sentence inside brackets
 * still capitalises.
 *
 * Speech a colon introduces is a sentence of its own, so 拉胡尔说：“你好。” is
 * `Lāhú'ěr shuō: “Nǐ hǎo.”`. Only a colon before the opening mark starts one.
 * A word quoted in the middle of a sentence, as in 他说“好”字, keeps the
 * small letter it would have had without the marks.
 */
export function capitaliseSentences(text: string): string {
  /* c8 ignore next -- rewriteParts returns one part for each it was given */
  return rewriteParts([text], capitaliseCharacters)[0] ?? text;
}

/**
 * The same, over parts that are kept separate rather than joined into a string.
 *
 * A sentence capital belongs to whichever syllable starts the sentence, and an
 * output format that wraps each syllable separately still has to find it.
 */
export function capitaliseSentenceParts(
  parts: readonly string[],
): readonly string[] {
  return rewriteParts(parts, capitaliseCharacters);
}

/**
 * Capitalise the first letter of each sentence, character by character.
 */
const capitaliseCharacters: RewriteCharacters = (characters) => {
  let isPending = true;
  let previous = "";

  return characters.map((character, at) => {
    if (isPending && character.toLowerCase() !== character.toUpperCase()) {
      isPending = false;
      previous = character;
      return character.toUpperCase();
    }
    if (
      isEnding(character, characters, at) ||
      (OPENING_QUOTES.has(character) && COLONS.has(previous))
    ) {
      isPending = true;
    }
    if (character.trim() !== "") {
      previous = character;
    }
    return character;
  });
};
