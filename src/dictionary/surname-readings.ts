/**
 * Surnames read apart from the character's commonest reading.
 *
 * 单 is `dān` as a word and `Shàn` as a surname, 曾 is `céng` and `Zēng`, 区 is
 * `qū` and `Ōu`. The decoder would give each the reading of the word.
 */
export const SURNAME_READINGS: ReadonlyMap<string, string> = new Map([
  ["单", "shàn"],
  ["單", "shàn"],
  ["曾", "zēng"],
  ["区", "ōu"],
  ["區", "ōu"],
  ["仇", "qiú"],
  ["解", "xiè"],
  ["查", "zhā"],
  ["朴", "piáo"],
  ["盖", "gě"],
  ["蓋", "gě"],
  ["缪", "miào"],
  ["繆", "miào"],
  ["乐", "yuè"],
  ["樂", "yuè"],
  ["召", "shào"],
  ["华", "huà"],
  ["華", "huà"],
  ["种", "chóng"],
  ["種", "chóng"],
  ["尉迟", "yù chí"],
  ["尉遲", "yù chí"],
  ["万俟", "mò qí"],
  ["萬俟", "mò qí"],
  ["长孙", "zhǎng sūn"],
  ["長孫", "zhǎng sūn"],
]);
