/**
 * Whether a long word jieba tags as a person's name is a saying.
 */
import type { NameLookup } from "./proper-noun.js";

/**
 * Whether a word jieba tags as a person's name is a saying instead.
 *
 * jieba tags hundreds of 成语 and longer sayings `nr`, among them 东挪西凑,
 * 云开雾散, 瑞雪兆丰年 and 廖化作先锋. Where CC-CEDICT lacks them there is no
 * lowercase sense to veto the tag. 东, 云, 瑞 and 廖 all start names, and the
 * test of the first character kept a capital on every one. 瑞雪兆丰年 came out
 * `Ruìxuězhàofēngnián`.
 *
 * A person's name of four characters or more is a double surname, a
 * transliteration or a name with a title, and nearly always holds a shorter
 * word CC-CEDICT capitalises: 端木蕻良 holds 端木, 公孙大娘 公孙. A saying holds
 * ordinary words, which CC-CEDICT writes in lower case (瑞雪 and 丰年, 先锋).
 * From that length a word tagged `nr` loses the tag where no word inside it is
 * capitalised, wherever it sits. See {@link holdsCapitalisedWord}.
 *
 * Only `nr` is read this way. Places and organisations are often a name
 * CC-CEDICT lacks followed by a generic, as in 东沙群岛, 乌马河区 and
 * 秦山核电站, and the same test would take their capitals.
 */
export function isSayingShaped(
  characters: readonly string[],
  partOfSpeech: string,
  lookup: NameLookup,
): boolean {
  return (
    partOfSpeech === "nr" &&
    characters.length >= SAYING_LENGTH &&
    !holdsCapitalisedWord(characters, lookup)
  );
}

/**
 * The length from which a word tagged as a person's name has to hold a
 * capitalised word to keep the tag.
 */
const SAYING_LENGTH = 4;

/**
 * Whether a word of two or more characters inside this one, shorter than the
 * whole, is one CC-CEDICT capitalises.
 *
 * Single characters are left out, since most characters are a surname in one
 * sense or another and would keep every saying.
 */
function holdsCapitalisedWord(
  characters: readonly string[],
  lookup: NameLookup,
): boolean {
  for (let start = 0; start < characters.length - 1; start += 1) {
    for (let end = start + 2; end <= characters.length; end += 1) {
      if (end - start === characters.length) {
        continue;
      }
      if (lookup.isCapitalised(characters.slice(start, end).join(""))) {
        return true;
      }
    }
  }
  return false;
}
