/**
 * The names a caller declares, put into the lattice the decode searches.
 */
import type { Syllable } from "../syllable/syllable.js";
import type { Lattice, LatticeEdge } from "./lattice-types.js";
import { boundariesOf, type NameHint, namesIn } from "./names.js";

/**
 * Whether an edge runs across a position, rather than up to it or from it.
 */
function crosses(edge: LatticeEdge, position: number): boolean {
  return edge.from < position && position < edge.to;
}

/**
 * The declared names, put into a lattice that was built without them.
 *
 * Every edge running across the start of a name, its end, or the boundary
 * between its surname and given name is removed, so the decode has to cut the
 * run there. 廖化作先锋 is one dictionary entry, and with 廖化 declared it
 * decodes as 廖, 化 and 作先锋. What lies inside each part is decoded as it
 * would have been, which is what reads its characters. A settled reading then
 * replaces the reading of every edge inside the name that it covers, except
 * at a position whose reading the caller asserted: `readings` outranks the
 * surname's own reading, so 单 can still be read `dān`.
 */
export function applyNames(
  lattice: Lattice,
  names: readonly NameHint[],
  asserted: ReadonlySet<number> = new Set(),
): Lattice {
  const found = namesIn(names, lattice.characters);
  if (found.length === 0) {
    return lattice;
  }
  const cuts = found.flatMap((name) => boundariesOf(name));
  const settled = new Map<number, Syllable>();
  for (const { name, at } of found) {
    name.reading.forEach((syllable, index) => {
      if (syllable !== undefined && !asserted.has(at + index)) {
        settled.set(at + index, syllable);
      }
    });
  }
  return {
    characters: lattice.characters,
    edges: lattice.edges.map((edges) =>
      edges
        .filter((edge) => !cuts.some((cut) => crosses(edge, cut)))
        .flatMap((edge) => settledEdge(edge, settled)),
    ),
  };
}

/**
 * An edge with the settled readings it covers written into it, or nothing
 * where it cannot carry them.
 *
 * Only an edge reading one syllable per character has a place for a syllable.
 * One that does not, such as a 儿化 edge, is dropped where a settled reading
 * falls inside it, since the single-character edges beneath it carry the name.
 * A character the dictionary cannot read has an edge with no syllables, and
 * takes the settled one.
 */
function settledEdge(
  edge: LatticeEdge,
  settled: ReadonlyMap<number, Syllable>,
): readonly LatticeEdge[] {
  const covered = Array.from(
    { length: edge.to - edge.from },
    (_, index) => edge.from + index,
  );
  if (!covered.some((position) => settled.has(position))) {
    return [edge];
  }
  const only = settled.get(edge.from);
  if (covered.length === 1 && edge.reading.length === 0 && only !== undefined) {
    return [{ ...edge, reading: [only] }];
  }
  if (edge.reading.length !== covered.length) {
    return [];
  }
  const reading = edge.reading.map(
    (syllable, index) => settled.get(edge.from + index) ?? syllable,
  );
  return [{ ...edge, reading }];
}
