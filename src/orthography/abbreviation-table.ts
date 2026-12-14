import { toCharacters } from "../script/characters.js";

/**
 * The one-character names of provinces, regions and cities, in both scripts.
 *
 * Narrower than the names {@link
 * import("./name-chains.js").ABBREVIATED_NAMES} holds: no countries and no
 * directions, since 中美关系 and 东西走向 are other rules' business.
 */
export const PLACE_ABBREVIATIONS: ReadonlySet<string> = new Set(
  toCharacters(
    "京津沪滬渝冀晋晉蒙辽遼吉黑苏蘇浙皖闽閩赣贛鲁魯豫鄂湘粤粵桂琼瓊川蜀贵貴黔云雲滇藏陕陝秦甘陇隴青宁寧新" +
      "港澳台臺杭穗蓉汉漢广廣深厦廈九哈包兰蘭昆沈瀋成渝宝寶同蒲胶膠济濟",
  ),
);

/**
 * How a name is read where the character has another, commoner reading.
 */
export const NAME_READINGS: ReadonlyMap<string, string> = new Map([
  ["藏", "zàng"],
  ["宁", "níng"],
  ["寧", "níng"],
  ["蒙", "měng"],
  ["厦", "xià"],
  ["廈", "xià"],
  ["济", "jǐ"],
  ["濟", "jǐ"],
  ["沈", "shěn"],
  ["瀋", "shěn"],
  ["广", "guǎng"],
  ["廣", "guǎng"],
  ["蕃", "bō"],
]);

/**
 * The words for a route or a region that a chain of names stands before.
 *
 * The chain is only read as names in front of one of these, since two or
 * three of the characters side by side are as often ordinary words (新青年,
 * 成云).
 */
export const ROUTE_GENERICS: ReadonlySet<string> = new Set([
  "线",
  "線",
  "铁路",
  "鐵路",
  "高铁",
  "高鐵",
  "高速",
  "公路",
  "高速公路",
  "地区",
  "地區",
  "运河",
  "運河",
  "城际",
  "城際",
  "航线",
  "航線",
  "走廊",
  "边区",
  "邊區",
]);
