import { assertArrayEquals } from "@kensio/smartass";
import { describe, it } from "vitest";

import { parseCedict } from "../sources/cedict.js";
import { glossBoundaries } from "./gloss-boundary.js";
import { surnameLengthOf } from "./surname-list.js";

/** The CC-CEDICT entries for one line of the source file. */
function entriesOf(line: string) {
  return parseCedict(line);
}

describe("a boundary read off a name's English", () => {
  it("divides after the surname the English spells as a word", () => {
    // Given entries written in one piece whose English spells two words
    const zu = entriesOf(
      "祖沖之 祖冲之 [Zu3 chong1 zhi1] /Zu Chongzhi (429-500), astronomer and mathematician/",
    );
    const ao = entriesOf(
      "敖閏 敖闰 [Ao2 run4] /Dragon King of the West Sea, Ao Run/",
    );

    // When their boundaries are read
    // Then each divides after its surname
    assertArrayEquals(glossBoundaries("祖冲之", zu), [1]);
    assertArrayEquals(glossBoundaries("敖闰", ao), [1]);
  });

  it("divides after a compound surname", () => {
    const entries = entriesOf(
      "歐陽詢 欧阳询 [Ou1 yang2 xun2] /Ouyang Xun (557-641), calligrapher/",
    );

    assertArrayEquals(glossBoundaries("欧阳询", entries), [2]);
  });

  it("reads ü however the English spells it", () => {
    const entries = entriesOf("呂布 吕布 [Lu:3 bu4] /Lü Bu (-198), general/");

    assertArrayEquals(glossBoundaries("吕布", entries), [1]);
  });

  it("leaves a word whose English spells it as one word", () => {
    // Given a transliteration that opens with a surname character
    const entries = entriesOf("馬克思 马克思 [Ma3 ke4 si1] /Marx/");

    // When its boundaries are read
    // Then there are none
    assertArrayEquals(glossBoundaries("马克思", entries), []);
  });

  it("leaves a surname with a title after it", () => {
    const entries = entriesOf(
      "雷公 雷公 [Lei2 gong1] /Lei Gong or Duke of Thunder, the God of Thunder in Chinese mythology/",
    );

    assertArrayEquals(glossBoundaries("雷公", entries), []);
  });

  it("leaves a word that opens with no listed surname", () => {
    const entries = entriesOf("阿斗 阿斗 [A1 Dou3] /A Dou, a weak ruler/");

    assertArrayEquals(glossBoundaries("阿斗", entries), []);
  });
});

describe("the length of a name's surname", () => {
  it("finds a single surname, a compound one, or none", () => {
    assertArrayEquals(
      [
        surnameLengthOf(["王", "小", "明"]),
        surnameLengthOf(["欧", "阳", "修"]),
        surnameLengthOf(["歐", "陽", "修"]),
        surnameLengthOf(["欧", "阳"]),
        surnameLengthOf(["阿", "斗"]),
        surnameLengthOf(["華", "明"]),
        surnameLengthOf(["莊", "子", "明"]),
      ],
      [1, 2, 2, 1, 0, 1, 1],
    );
  });
});
