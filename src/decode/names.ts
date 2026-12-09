/**
 * Personal names a caller declares, and what the decoder does with them.
 *
 * The dictionary lists the names its sources list, and no more. A name it
 * lacks decodes a character at a time, and each character is read as the word
 * it happens to be: 何伟说 came out `Hé wěi shuō`, and 廖化来了 `liào huà
 * láile`. Nothing in the text says these are names. Measured over Chinese
 * Boost's 例句 and graded reading, and checked against Tatoeba and
 * zh.wikipedia, every guess at an unlisted name that fixed the reading passages
 * also took transliterated foreign names, places, states and armies apart.
 *
 * A caller usually knows. A graded reading series has a cast, and a page about
 * a historical figure knows who it is about. So the caller says which names
 * the text holds, and the decoder writes each the way GB/T 16159 writes a
 * personal name: the surname and the given name apart, each with a capital
 * (`Hé Wěi`, `Ōuyáng Xiū`, `Wáng Xiǎomíng`).
 */
import type { Syllable } from "../syllable/syllable.js";
import {
  type ReadingHints,
  type ResolvedHints,
  resolveHints,
} from "./hints.js";
import { resolveNames } from "./name-resolution.js";

/**
 * A personal name, with how it divides and reads where the defaults are wrong.
 */
export interface PersonalName {
  /** The name as it is written in the text: `"欧阳修"`. */
  readonly name: string;
  /**
   * The surname the name opens with.
   *
   * Found from the list of surnames where it is left out, so it only needs
   * saying for a rare surname, or as `""` for a given name used on its own:
   * `{ name: "小美", surname: "" }` is `Xiǎoměi`.
   */
  readonly surname?: string;
  /**
   * The reading of the whole name, space-separated: `"ōu yáng xiū"`.
   *
   * Left out, each character takes the reading the decoder would have given
   * it, and a surname with a reading of its own takes that (单 is `Shàn`).
   */
  readonly reading?: string;
}

/**
 * The names a caller declares, each as its characters or with its details.
 *
 * ```ts
 * convert(dictionary, text, { names: ["何伟", "许静"] });
 * convert(dictionary, text, { names: [{ name: "单雄信", reading: "shàn xióng xìn" }] });
 * ```
 */
export type NameHints = readonly (string | PersonalName)[];

/**
 * One declared name, taken apart.
 */
export interface NameHint {
  readonly characters: readonly string[];
  /** How many characters the surname has, which is 0 for a given name alone. */
  readonly surnameLength: number;
  /**
   * The syllable each character is read as, where something settles it.
   *
   * The caller's reading settles every character. Without one, only a surname
   * listed in {@link SURNAME_READINGS} is settled.
   */
  readonly reading: readonly (Syllable | undefined)[];
}

/**
 * Where each declared name stands in a run, longest first and never
 * overlapping.
 */
export function namesIn(
  names: readonly NameHint[],
  characters: readonly string[],
): readonly NameAt[] {
  const claimed = new Set<number>();
  const found: NameAt[] = [];
  for (const name of names) {
    const length = name.characters.length;
    for (let at = 0; at + length <= characters.length; at++) {
      const span = Array.from({ length }, (_, index) => at + index);
      if (
        name.characters.every(
          (character, index) => characters[at + index] === character,
        ) &&
        span.every((position) => !claimed.has(position))
      ) {
        for (const position of span) {
          claimed.add(position);
        }
        found.push({ name, at });
      }
    }
  }
  return found.toSorted((left, right) => left.at - right.at);
}

/**
 * One declared name at the position it stands at.
 */
export interface NameAt {
  readonly name: NameHint;
  readonly at: number;
}

/**
 * Where the parts of a name begin and end: the start, the end of the surname
 * where there is one, and the end.
 */
export function boundariesOf({ name, at }: NameAt): readonly number[] {
  const end = at + name.characters.length;
  return name.surnameLength > 0
    ? [at, at + name.surnameLength, end]
    : [at, end];
}

/**
 * Every position a declared name covers in a run.
 */
export function namedPositions(
  names: readonly NameHint[],
  characters: readonly string[],
): readonly number[] {
  return namesIn(names, characters).flatMap(({ name, at }) =>
    name.characters.map((_, index) => at + index),
  );
}

/**
 * A caller's readings and names, parsed together, or nothing where neither was
 * given.
 *
 * Parsed once for the whole text rather than per run, so that a malformed hint
 * is reported whether or not a run happens to reach it.
 */
export function resolveCallerHints({
  readings,
  names,
}: {
  readonly readings?: ReadingHints;
  readonly names?: NameHints;
}): ResolvedHints | undefined {
  if (readings === undefined && names === undefined) {
    return undefined;
  }
  return {
    ...resolveHints(readings ?? []),
    names: resolveNames(names ?? []),
  };
}
