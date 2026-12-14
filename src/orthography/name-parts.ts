import { isDividedName } from "./divided-name.js";
import { nameParts } from "./name-chains.js";
import type { GroupingRule } from "./rule.js";

/**
 * The parts of a proper name are written apart: 齐白石 is `Qí Báishí`.
 *
 * GB/T 16159 5.1 writes 姓 apart from 名 and a proper noun apart from its
 * generic, each part capitalised. Both halves of that clause are this rule,
 * because the evidence for them is the same evidence.
 *
 * 齐白石 and 北京大学 are dictionary entries, so the decoder produces **one**
 * word each — and reading them as one word is what makes them read correctly at
 * all. That makes this a *split*, and splitting contradicts the dictionary's own
 * claim that the characters belong together. It needs a condition strong enough
 * to survive the whole dictionary, and the obvious ones are not: a surname list
 * takes 马克思, 高尔基, 巴赫 and 牛顿 apart, none of which is a Chinese name,
 * and a list of generics cannot say where 上海浦东发展银行 divides.
 *
 * **The condition is CC-CEDICT's own capitalisation**, which states the
 * boundaries outright: 齐白石 is `[Qi2 Bai2 shi2]`, 司马迁 `[Si1 ma3 Qian1]`,
 * 上海交通大学 `[Shang4 hai3 Jiao1 tong1 Da4 xue2]`, and 马克思 `[Ma3 ke4 si1]`
 * with no second capital at all. So a compound surname is recognised without a
 * list of compound surnames, a generic without a list of generics, and a
 * transliteration is excluded without a list of transliterations. It is the same
 * source and the same signal the proper-noun veto already trusts — see "jieba's
 * 专名 tags need a second opinion" in ROADMAP.md — extended from *whether* a
 * word is a proper noun to *where* its parts divide.
 *
 * **Every stated boundary is cut, not only the first**, which is what separates
 * an organisation from a person: 48% of `nt` entries carrying a boundary carry
 * more than one, against 1.6% of `nr`. One cut would leave 上海交通大学 as
 * `Shànghǎi Jiāotōngdàxué`.
 *
 * A tag is still required, because the mark is not confined to what 5.1 covers:
 * 5,341 `ns` entries carry one, where `PLACE_GENERICS` already applies a
 * measured condition, and `nz` carries 346 of which 第二次世界大战
 * `[Di4 er4 Ci4 Shi4 jie4 Da4 zhan4]` divides in the wrong place. Both are
 * measured out in `docs/orthography/`.
 */
export const NAME_PARTS: GroupingRule = {
  name: "name-parts",
  apply: (words, dictionary) =>
    words.flatMap((word) => {
      const boundaries = dictionary.lookup(word.text)?.nameBoundaries ?? [];
      if (boundaries.length === 0 || !word.isProperNoun) {
        return [word];
      }
      if (!isDividedName(word, boundaries)) {
        return [word];
      }
      const parts = nameParts(word, boundaries, dictionary);
      // Every part is a proper noun in its own right, so each takes a capital:
      // `Qí Báishí`, `Běijīng Dàxué`.
      return parts.map((part) => ({ ...part, isProperNoun: true }));
    }),
};
