/**
 * The characters `inline.ts` sorts a text by: Han, the punctuation Chinese is
 * written with, and the pairs of marks that open and close a quotation.
 */
export const HAN = /\p{Script=Han}/u;

/**
 * Punctuation that belongs to Chinese text: the CJK symbols block, the
 * fullwidth punctuation and digits, the vertical forms, curly quotes, the
 * ellipsis, the dash and the middle dot. The ideographic space is left out,
 * because a space ends a stretch whichever width it is. So are the fullwidth
 * Latin letters, which end a stretch as ASCII letters do.
 */
export const CHINESE_MARK = /[、-〿︰-﹏！-＠［-｀｛-｠‘-‟…—·・]/u;

/**
 * ASCII a stretch can carry inside it: digits, and the decimal point and
 * percent sign that a number reads with. Latin letters are left out on
 * purpose. A conversion passes them through without the spaces around them, so
 * 我用iPhone打电话 would come back as `wǒ yòngiPhonedǎdiànhuà`.
 */
export const NUMBER_PART = /[0-9.%]/u;

export const DIGIT = /[0-9]/u;

/**
 * Each opening mark and the mark that closes it.
 */
export const PAIRS = new Map<string, string>([
  ["“", "”"],
  ["‘", "’"],
  ["「", "」"],
  ["『", "』"],
  ["（", "）"],
  ["《", "》"],
  ["〈", "〉"],
  ["【", "】"],
  ["〔", "〕"],
  ["［", "］"],
  ["｛", "｝"],
]);

export const CLOSERS = new Set(PAIRS.values());

/**
 * Marks that end a sentence, after which a long stretch gets its own reading.
 */
export const SENTENCE_END = /[。．！？]/u;
