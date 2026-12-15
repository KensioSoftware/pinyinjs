import { toCharacters } from "../script/characters.js";

/**
 * The measure words written apart from the numeral before them, in both
 * scripts.
 *
 * A list, because the class is closed and the tags do not mark it. Measure
 * words that make another word with 一 are left out: 一口 is also *flatly*,
 * 一道 *together*, 一行 *a party*, 一面 *at the same time*, 一分 is in 十分
 * *very*, and 一手 and 一方 are nouns. 年, 号, 日 and 周 are the number rule's
 * (see `number-grouping.ts`).
 */
export const MEASURE_WORDS = new Set(
  toCharacters(
    "个個只隻条條本张張顿頓次件位天杯碗份句步封支枝段场場遍部片套块塊间間根班双雙门門" +
      "群眼刻篇副头頭声聲代堆股对對排番层層匹束种種列阵陣盏盞卷团團滴叠疊宗局席幕台臺" +
      "尊桩樁则則记記拳脚腳招尺寸岁歲回趟名届屆轮輪章节節课課页頁集辆輛首把棵座所",
  ),
);
