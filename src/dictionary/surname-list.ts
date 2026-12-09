/**
 * The Chinese surnames, which are a closed set where given names are not.
 *
 * A given name can be any character, but a surname is one of a few hundred,
 * and the commonest three hundred cover nearly everyone. That makes the
 * surname the part of a personal name worth listing. It says where a name
 * divides (欧阳修 is 欧阳 and 修, 王小明 is 王 and 小明) without listing
 * anyone's name.
 *
 * Being a surname says nothing about whether a character is being used as one.
 * 高, 黄, 方 and 马 open 高明, 黄金, 方便 and 马上. Everything that reads this
 * list also asks something else first: a caller declared the name, a dictionary
 * entry says it is a person, or a title follows.
 */
import { toCharacters } from "../script/characters.js";

/**
 * The commonest single-character surnames, in both scripts.
 *
 * Roughly the three hundred commonest in mainland China, in order of
 * frequency.
 */
const SINGLE_SURNAMES_HANS =
  "王李张刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤常温康施文牛樊葛邢安齐易乔伍庞颜倪庄聂章鲁岳翟殷詹申欧耿关兰焦俞左柳甘祝包宁尚符舒阮柯纪梅童凌毕单季裴霍涂成苗谷盛曲翁冉骆蓝路游辛靳管柴蒙鲍华喻祁蒲房滕屈饶解牟艾尤阳时穆农司卓古吉缪简车项连芦麦褚娄窦戚岑景党宫费卜冷晏席卫米柏宗瞿桂全佟应臧闵苟邬边卞姬师和仇栾隋商刁沙荣巫寇桑郎甄丛仲虞敖巩明佘池查麻苑迟邝沈祖诸区朴盖乐召种";

/**
 * The 繁體 forms of the surnames above that have one of their own.
 *
 * Where a character's 繁體 forms split by sense, the surname keeps the form
 * that is the surname: 于, 余, 范 and 党 stay as they are, since 於, 餘, 範 and
 * 黨 are the preposition, the remainder, the pattern and the party.
 */
const SINGLE_SURNAMES_HANT =
  "張劉陳楊黃趙吳孫馬郭羅鄭梁謝許韓馮鄧蕭葉蘇魏呂盧鍾譚陸賈韋鄒趙閆龍賀顧龔萬錢嚴湯溫齊喬龐顏聶詹歐關蘭俞寧紀畢單裴塗駱藍遊饒繆簡項蘆麥婁竇戚宮衛應臧閔鄔欒隋榮鞏鄺遲諸區蓋樂種蔣莊魯鮑華陽時農車連費邊師叢甯";

/**
 * The two-character surnames, in both scripts.
 *
 * A name that opens with one of these divides after its second character, so
 * 欧阳修 is `Ōuyáng Xiū` and not `Ōu Yángxiū`.
 */
export const COMPOUND_SURNAMES: ReadonlySet<string> = new Set([
  "欧阳",
  "歐陽",
  "司马",
  "司馬",
  "诸葛",
  "諸葛",
  "上官",
  "东方",
  "東方",
  "皇甫",
  "令狐",
  "慕容",
  "尉迟",
  "尉遲",
  "公孙",
  "公孫",
  "夏侯",
  "长孙",
  "長孫",
  "宇文",
  "司徒",
  "端木",
  "独孤",
  "獨孤",
  "南宫",
  "南宮",
  "西门",
  "西門",
  "轩辕",
  "軒轅",
  "呼延",
  "申屠",
  "澹台",
  "万俟",
  "萬俟",
]);

/**
 * The single-character surnames, in both scripts.
 */
export const SURNAMES: ReadonlySet<string> = new Set(
  toCharacters(SINGLE_SURNAMES_HANS + SINGLE_SURNAMES_HANT),
);

/**
 * How long the surname at the start of a name is, in characters, or 0 where
 * the name does not start with a listed surname.
 *
 * A two-character surname is looked for first, so that 欧阳修 divides after 欧阳
 * rather than after 欧.
 */
export function surnameLengthOf(characters: readonly string[]): number {
  if (
    characters.length > 2 &&
    COMPOUND_SURNAMES.has(characters.slice(0, 2).join(""))
  ) {
    return 2;
  }
  return SURNAMES.has(characters[0] ?? "") ? 1 : 0;
}
