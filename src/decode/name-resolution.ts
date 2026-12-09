/**
 * The names a caller declares, checked and divided into surname and given
 * name, with the readings they settle.
 */
import { surnameLengthOf } from "../dictionary/surname-list.js";
import { SURNAME_READINGS } from "../dictionary/surname-readings.js";
import { toCharacters } from "../script/characters.js";
import type { Syllable } from "../syllable/syllable.js";
import { readHintReading } from "./hints.js";
import type { NameHint, NameHints } from "./names.js";

/**
 * Parse a caller's names once, before any run is decoded.
 *
 * Throws on a name of fewer than two characters, a surname the name does not
 * open with, or a reading with the wrong number of syllables. Each is a
 * mistake in the calling code, and the hints in `hints.ts` take the same
 * line for the same reason.
 */
export function resolveNames(names: NameHints): readonly NameHint[] {
  const resolved = names.map((given) => {
    const name = typeof given === "string" ? { name: given } : given;
    const characters = toCharacters(name.name);
    if (characters.length < 2) {
      throw new Error(`name has fewer than two characters: ${name.name}`);
    }
    const surnameLength =
      name.surname === undefined
        ? surnameLengthOf(characters)
        : surnameLengthIn(characters, name.surname, name.name);
    return {
      characters,
      surnameLength,
      reading:
        name.reading === undefined
          ? surnameReading(characters, surnameLength)
          : wholeReading(characters, name.reading, name.name),
    };
  });
  return resolved.toSorted(
    (left, right) => right.characters.length - left.characters.length,
  );
}

/**
 * The length of a surname a caller stated, once it is checked against the
 * name.
 */
function surnameLengthIn(
  characters: readonly string[],
  surname: string,
  name: string,
): number {
  const length = toCharacters(surname).length;
  if (length >= characters.length || !name.startsWith(surname)) {
    throw new Error(`name ${name} does not open with the surname ${surname}`);
  }
  return length;
}

/**
 * The caller's reading of a whole name, one syllable per character.
 */
function wholeReading(
  characters: readonly string[],
  reading: string,
  name: string,
): readonly Syllable[] {
  const syllables = readHintReading(reading, name);
  if (syllables.length !== characters.length) {
    throw new Error(
      `reading of ${name} has ${String(syllables.length)} syllables for ${String(characters.length)} characters`,
    );
  }
  return syllables;
}

/**
 * The settled reading of a surname that reads apart from its character, and
 * nothing for the rest of the name.
 */
function surnameReading(
  characters: readonly string[],
  surnameLength: number,
): readonly (Syllable | undefined)[] {
  const surname = characters.slice(0, surnameLength).join("");
  const reading = SURNAME_READINGS.get(surname);
  const settled =
    reading === undefined ? [] : readHintReading(reading, surname);
  return characters.map((_, at) => settled[at]);
}
