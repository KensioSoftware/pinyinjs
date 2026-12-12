/**
 * Where a stretch of Chinese may start and end inside a run of the characters
 * it can hold.
 */
import { CLOSERS, DIGIT, HAN, PAIRS } from "./inline-marks.js";

function isOpener(character: string): boolean {
  return PAIRS.has(character);
}

/**
 * Whether a stretch may start at this character of a run.
 *
 * Han and digits may. An opening mark may only where its closing partner comes
 * later in the run, so that `“零` in `“零 is zero”` leaves the quote outside.
 */
export function canStart(
  characters: readonly string[],
  start: number,
  runEnd: number,
): boolean {
  const character = characters[start] ?? "";
  if (HAN.test(character) || DIGIT.test(character)) {
    return true;
  }
  const closer = PAIRS.get(character);
  return (
    closer !== undefined && characters.slice(start + 1, runEnd).includes(closer)
  );
}

/**
 * Whether a stretch starting at `start` may end with the character at `at`.
 *
 * Anything but a decimal point or an opening mark may, and a closing mark only
 * where it closes an opening partner left open earlier in the stretch. A curly
 * apostrophe after hanzi, as in `零’s`, is English and stays outside, and so is
 * the last `”` of `“银行”北京”`.
 */
export function canEnd(
  characters: readonly string[],
  start: number,
  at: number,
): boolean {
  const character = characters[at] ?? "";
  if (character === "." || isOpener(character)) {
    return false;
  }
  if (!CLOSERS.has(character)) {
    return true;
  }
  const opener = [...PAIRS].find(([, closer]) => closer === character)?.[0];
  let open = 0;
  for (const earlier of characters.slice(start, at)) {
    if (earlier === opener) {
      open++;
    } else if (earlier === character && open > 0) {
      open--;
    }
  }
  return open > 0;
}
