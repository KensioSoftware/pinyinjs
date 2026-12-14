import type { NumberPart } from "../numerals/number-parts.js";

/**
 * The units that stay apart even when the decode wrote them into a single
 * word with their number. 千年 on its own is a millennium and keeps its word.
 */
export const ALWAYS_APART = new Set(["号", "號", "日", "周", "週"]);

/**
 * Words ending in a unit that mean something else. 四周 is all around, as in
 * 看了看四周, far more often than it is four weeks.
 */
export const KEPT_WHOLE = new Set(["四周", "四週"]);

/**
 * Whether a cut writes a hyphen anywhere, which a rough number does.
 */
export function hasHyphen(parts: readonly NumberPart[]): boolean {
  return parts.some((part) => part.isHyphenated);
}

/**
 * Whether a number the dictionary gave as one word keeps its unit: any unit
 * but the ones always written apart, and 四周 whatever its unit.
 */
export function isKeptWhole(text: string, unit: string | undefined): boolean {
  return unit === undefined || !ALWAYS_APART.has(unit) || KEPT_WHOLE.has(text);
}
