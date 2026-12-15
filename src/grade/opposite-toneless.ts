/**
 * The toneless syllables a conversion could have written the other way.
 */
import type { ConvertOptions } from "../decode/convert.js";
import type { TonelessBu } from "../decode/neutral-bu.js";

/**
 * The setting that leaves toneless every 不 another gives a tone, and gives a
 * tone to every 不 the other leaves toneless.
 *
 * 对不起 is right as `duìbuqǐ` and as `duìbùqǐ`, and 睡不着 as `shuì bu zháo`
 * and as `shuì bù zháo`, whichever a conversion writes.
 */
const OPPOSITE_BU: Readonly<Record<TonelessBu, TonelessBu>> = {
  words: "phrases",
  phrases: "words",
  all: "never",
  never: "all",
};

/**
 * The options that swap which 不 and which 方位词 are toneless.
 */
export function oppositeToneless(
  options: ConvertOptions,
): Pick<ConvertOptions, "tonelessBu" | "tonelessLocalisers"> {
  return {
    tonelessBu: OPPOSITE_BU[options.tonelessBu ?? "words"],
    tonelessLocalisers: !(options.tonelessLocalisers ?? true),
  };
}
