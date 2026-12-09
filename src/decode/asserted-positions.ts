/**
 * Where a caller's reading hints reach in a run.
 */
import { matchesAt } from "./hint-lattice.js";
import type { ResolvedHints } from "./hints.js";

/**
 * The positions in a run whose reading a caller asserted: every positional
 * hint, and every character of each place a word hint's characters stand.
 */
export function assertedPositions(
  hints: ResolvedHints,
  characters: readonly string[],
): ReadonlySet<number> {
  const asserted = new Set(hints.at.keys());
  for (const hint of hints.words) {
    for (let at = 0; at < characters.length; at++) {
      if (matchesAt(hint, characters, at)) {
        for (let index = 0; index < hint.characters.length; index++) {
          asserted.add(at + index);
        }
      }
    }
  }
  return asserted;
}
