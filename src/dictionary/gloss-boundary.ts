/**
 * Where a personal name divides, read off how CC-CEDICT's English spells it.
 *
 * CC-CEDICT marks the parts of a name by capitalising each one, and
 * `nameBoundariesOf` reads that. Some names are entered in one piece all the
 * same: 祖冲之 is `[Zu3 chong1 zhi1]` and 敖闰 `[Ao2 run4]`, so they were
 * written `Zǔchōngzhī` and `Áorùn`. The English beside them spells the person
 * out as GB/T 16159 writes them, "Zu Chongzhi (429-500), astronomer and
 * mathematician" and "Dragon King of the West Sea, Ao Run", with the space
 * where the surname ends.
 *
 * The space is only trusted after a listed surname. 马克思 is `[Ma3 ke4 si1]`
 * as well, and its English is "Marx".
 */
import { toCharacters } from "../script/characters.js";
import type { CedictEntry } from "../sources/cedict.js";
import { surnameLengthOf } from "./surname-list.js";

/**
 * Characters that make a title of the surname before them, not a given name.
 *
 * 雷公 is the thunder god, glossed "Lei Gong or Duke of Thunder", and 周公 is
 * the Duke of Zhou. Their English spells two words where the Chinese is one
 * title.
 */
const TITLE_GIVEN_NAMES: ReadonlySet<string> = new Set(
  toCharacters("公婆母爷爺王神君帝仙娘"),
);

/**
 * A tone-numbered syllable without its tone, as the English spells it.
 *
 * `u:` is ü, which the English writes `u`, `ü` or `v`.
 */
function spelledAs(reading: string): string {
  return reading
    .replace(/\d$/u, "")
    .toLowerCase()
    .replaceAll("u:", "(?:u|ü|v)");
}

/**
 * Capitalise the first letter of a spelling.
 */
function capitalised(spelling: string): string {
  return spelling.charAt(0).toUpperCase() + spelling.slice(1);
}

/**
 * The boundary after a name's surname, where the English spells the surname
 * and the given name as two words, or nothing.
 */
export function glossBoundaries(
  word: string,
  entries: readonly CedictEntry[],
): readonly number[] {
  const characters = toCharacters(word);
  const surnameLength = surnameLengthOf(characters);
  if (
    surnameLength === 0 ||
    TITLE_GIVEN_NAMES.has(characters.slice(surnameLength).join(""))
  ) {
    return [];
  }
  const found = entries.some((entry) => {
    if (entry.readings.length <= surnameLength) {
      return false;
    }
    const spelled = entry.readings.map((reading) => spelledAs(reading));
    const surname = capitalised(spelled.slice(0, surnameLength).join(""));
    const given = capitalised(spelled.slice(surnameLength).join(""));
    // The spellings are pinyin letters and the `u:` alternation above, so
    // nothing a caller wrote reaches the pattern.
    const pattern = new RegExp(`\\b${surname} ${given}\\b`, "u");
    return entry.definitions.some((definition) => pattern.test(definition));
  });
  return found ? [surnameLength] : [];
}
