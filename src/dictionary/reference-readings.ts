/**
 * Readings a standard reference dictionary gives that no source carries.
 *
 * Unihan, the phrase corpus and CC-CEDICT between them miss a tail of
 * readings that print dictionaries list (a character's reading in one literary
 * word, a surname, a place name, a dialect word). Where a source has the word
 * and reads it from the character's everyday reading, the printed reading is
 * the better evidence, and it replaces the corpus's.
 */

/**
 * A reference dictionary's readings, by character and by word.
 */
export interface ReferenceReadings {
  readonly characters: ReadonlyMap<string, readonly string[]>;
  readonly words: ReadonlyMap<string, readonly string[]>;
  /** 繁體 forms, by 简体 word, that replace CC-CEDICT's and the derived ones. */
  readonly traditional: ReadonlyMap<string, string>;
}

/**
 * A character's readings a standard reference dictionary gives and the
 * sources lack, as tone-marked pinyin.
 *
 * They follow every reading a source gives, so they never set a character's
 * default and only ever stand as alternates. The three characters no source
 * reads at all take the reading here as their only one. A 繁體 form is listed
 * beside its 简体 one, since each has a Unihan entry of its own.
 *
 * Three dialect readings are left out, 不 `dǔn` in 不子, 泽 `duó` in 凌泽 (an
 * icicle) and syllabic 姆 `m̄`, along with the old reading 能 `nài` and the
 * surname reading 扑 `pú`. Each character has one reading otherwise, and a
 * second would mark every free-standing 不, 能 and 扑, every 泽 in a given
 * name and every 姆 in a transliterated one uncertain. 不子 carries its
 * reading as a word. So does 神神道道, the one word that reads 道 as `dāo`.
 *
 * Old and 通假 readings a 成语 dictionary gives are here where the character
 * already has several readings, or where it stands as a word of its own
 * fewer than 200 times in jieba's counts (亢 has 143). A more common
 * character with one reading carries the old reading in its 成语 only, so 知 `zhì`, 被 `pī`, 景 `yǐng`, 乡 `xiàng` and the
 * rest sit in the words below. 神 `shēn`, 荼 `shū`, 垒 `lǜ`, 岂 `kǎi`, 射
 * `yè`, 告 `gù` and 不 `fǒu` belong to one phrase each and are words only.
 * 远 `yuàn`, 蹦 `bēng`, 抚 `fú`, 锡 `cì` and 札 `zhā` are left out. Each is
 * a common character with one reading, and its 成语 read otherwise in current
 * use or in every other reference. So is 偎 `wèi`, which the other references
 * read `wēi`, and 长 `zhàng`. 身无长物 reads `cháng` today, and `zhàng` would
 * stand as an alternate to every 长 in a word such as 长江.
 */
const CHARACTER_READINGS: ReadonlyMap<string, readonly string[]> = new Map([
  ["捱", ["āi"]], // 捱三顶四
  ["咹", ["ǎn"]],
  ["敖", ["ào"]], // a variant of 傲, as in 桀敖不驯
  ["㼎", ["báo"]],
  ["箄", ["bēi", "pái"]],
  ["睥", ["bì"]], // 睥睨, in older dictionaries
  ["陂", ["bì"]], // 无偏无陂
  ["屏", ["bīng"]], // 屏营
  ["𫗦", ["bǔ"]], // 𫗦糟歠醨
  ["礤", ["cā"]],
  ["倡", ["chāng"]], // 倡优
  ["樘", ["chēng"]],
  ["𡷫", ["chéng"]], // a surname
  ["郗", ["chī"]], // a surname
  ["佁", ["chì"]], // 佁儗
  ["哆", ["chǐ"]], // 目瞠口哆
  ["玼", ["cī"]],
  ["粢", ["cī"]], // 粢饭
  ["酂", ["cuán"]], // a place name
  ["酇", ["cuán"]],
  ["嵅", ["dǎn", "dǎng"]], // place names in Guangxi
  ["儋", ["dàn"]], // 家无儋石
  ["窬", ["dòu"]], // 筚门圭窬
  ["斁", ["dù"]], // 彝伦攸斁
  ["番", ["fàn"]], // 覆去番来
  ["间", ["gān"]], // 半间不界
  ["間", ["gān"]],
  ["擐", ["guàn"]], // 擐甲执兵, in older dictionaries
  ["华", ["huā"]], // a variant of 花, as in 朝华夕秀
  ["華", ["huā"]],
  ["矱", ["huò"]], // 矩矱绳尺
  ["贾", ["jià"]], // a variant of 价, as in 善贾而沽
  ["賈", ["jià"]],
  ["彊", ["jiāng"]], // 目瞪舌彊
  ["裾", ["jù"]], // 科头箕裾
  ["券", ["juàn"]], // 左券, in older dictionaries
  ["咳", ["kài"]], // a variant of 欬, as in 咳唾成珠
  ["獠", ["lǎo"]], // 扑杀此獠
  ["氂", ["lí"]], // 差若豪氂
  ["懵", ["méng"]], // 懵懂, in older dictionaries
  ["瞑", ["mián"]], // 豆重榆瞑
  ["佰", ["mò"]], // a variant of 陌, as in 田连仟佰
  ["么", ["mó"]], // 幺么小丑
  ["麼", ["mó"]],
  ["讷", ["nà"]], // 朴讷诚笃
  ["訥", ["nà"]],
  ["帑", ["nú"]], // a variant of 孥, as in 罪人不帑
  ["契", ["qiè"]], // 死生契阔
  ["趣", ["qū"]], // a variant of 趋, as in 趣舍有时
  ["穰", ["rǎng"]], // 人烟浩穰
  ["参", ["sān"]], // a variant of 三, as in 参天两地
  ["參", ["sān"]],
  ["陟", ["shè"]], // 黜陟, in older dictionaries
  ["咶", ["shì"]], // 伏而咶天
  ["擿", ["tì"]], // 发奸擿伏
  ["弟", ["tì"]], // a variant of 悌, as in 岂弟
  ["馘", ["xù"]], // 槁项黄馘
  ["谞", ["xǔ"]], // 谋无遗谞
  ["諝", ["xǔ"]],
  ["呴", ["xū"]], // 相呴相濡
  ["血", ["xuě"]], // 血刃, in older dictionaries
  ["挦", ["xún"]], // 挦毛捣鬓
  ["撏", ["xún"]],
  ["褎", ["yòu"]], // 褎然举首
  ["怨", ["yuān"]], // 构怨连兵
  ["赃", ["zàng"]], // 赃官, in older dictionaries
  ["贓", ["zàng"]],
  ["碴", ["zhǎ"]], // 道碴
  ["嘚", ["dè"]], // 嘚瑟
  ["镫", ["dēng"]],
  ["鐙", ["dēng"]],
  ["澄", ["dēng"]],
  ["螲", ["dié"]], // 螲𬠅
  ["𭣧", ["dù"]],
  ["柂", ["duò"]],
  ["媠", ["duò"]],
  ["欸", ["ē", "é", "ě", "è"]],
  ["噁", ["è"]], // 二噁英
  ["胲", ["gǎi"]],
  ["𭥙", ["gǎng"]],
  ["岗", ["gàng"]], // 岗尖, 岗口儿甜
  ["崗", ["gàng"]],
  ["瘩", ["dā"]], // 疙疙瘩瘩, 疙里疙瘩
  ["𫵼", ["gēng"]],
  ["𣪘", ["guǐ"]],
  ["亢", ["háng"]], // the throat, in literary use
  ["猲", ["hè"]],
  ["愒", ["hè", "qì"]],
  ["沕", ["hū"]],
  ["鳠", ["huò"]],
  ["鱯", ["huò"]],
  ["雘", ["huò"]],
  ["筊", ["jiǎo"]],
  ["寁", ["jié"]],
  ["蹴", ["jiù"]],
  ["菹", ["jù"]],
  ["朘", ["juān"]],
  ["蠼", ["jué"]],
  ["焅", ["kào"]],
  ["㲉", ["kòu"]],
  ["磈", ["kuǐ"]],
  ["癞", ["là"]], // 癞痢
  ["癩", ["là"]],
  ["乐", ["lào", "yào"]], // 乐亭, a place name, and 乐山乐水
  ["樂", ["lào", "yào"]],
  ["嘞", ["lē"]],
  ["𥉳", ["liū"]],
  ["蹓", ["liù"]],
  ["碌", ["lū"]], // 骨碌碌
  ["掹", ["měng"]],
  ["䏚", ["miǎo"]], // a term in Chinese medicine
  ["玟", ["mín"]], // a stone like jade
  ["貉", ["mò"]], // the same as 貊
  ["媆", ["nèn"]], // the same as 嫩
  ["𫪘", ["óu", "ǒu", "òu"]], // an interjection
  ["蒡", ["páng"]], // 蒡葧
  ["㾦", ["pēi"]],
  ["𫔇", ["pī"]],
  ["芘", ["pí"]], // 芘芣
  ["罢", ["pí"]], // a variant of 疲, as in 罢于奔命
  ["𡏋", ["pǔ"]],
  ["呇", ["qǐ"]],
  ["跂", ["qǐ"]],
  ["倩", ["qìng"]], // to ask someone to do something, as in 倩人执笔
  ["桵", ["ruǐ"]], // a tree named in ancient texts
  ["埫", ["shǎng"]], // the same as 垧
  ["谌", ["shèn"]], // a surname
  ["諶", ["shèn"]],
  ["𥆧", ["shùn"]],
  ["漦", ["sī"]],
  ["埮", ["tán"]],
  ["宕", ["tàn"]], // 宕昌, a place name
  ["𬍡", ["tāng"]],
  ["媞", ["tí"]], // 媞媞, fair and lovely
  ["捵", ["tiǎn"]],
  ["瑹", ["tū"]], // 瑹琈, a kind of jade
  ["妧", ["wàn"]],
  ["蜼", ["wěi"]], // a long-tailed monkey, in literary use
  ["𬭬", ["wèi"]], // an old kind of 鼎
  ["鐬", ["wèi"]],
  ["玹", ["xián"]], // a surname
  ["恔", ["xiào"]], // pleased, content
  ["狌", ["xīng"]], // a variant of 猩
  ["箵", ["xǐng"]],
  ["淢", ["xù"]], // flowing water
  ["烜", ["xuān"]],
  ["伭", ["xuán"]], // a surname
  ["咉", ["yǎng"]], // 咉咽, water held back
  ["徼", ["yāo"]], // a variant of 邀, in literary use
  ["欹", ["yī"]], // a variant of 猗, in literary use
  ["儗", ["yì"]], // 佁儗
  ["圝", ["yóu"]], // 圝子, a decoy bird
  ["䈅", ["yuè"]], // a variant of 籰
  ["鲗", ["zé"]], // 鲗鱼涌, a place name in Hong Kong
  ["鰂", ["zé"]],
  ["齐", ["zhāi"]], // a variant of 斋, as in 齐心涤虑
  ["齊", ["zhāi"]],
  ["䇲", ["zhé"]], // 䇲子, a coarse bamboo mat
  ["螫", ["zhē"]], // 撩蜂吃螫
  ["茋", ["zhǐ"]], // a plant name
  ["轴", ["zhú"]], // a variant of 舳, as in 轴轳千里
  ["軸", ["zhú"]],
  ["柚", ["zhú"]], // 杼柚其空
  ["棁", ["zhuō"]], // the short post on a roof beam
  ["梲", ["zhuō"]],
]);

/**
 * Words a standard reference dictionary reads, with the reading it gives, as
 * the phrase corpus writes one. That is a syllable per character, tone-marked,
 * and unmarked for 轻声. An 儿 read as 儿化 is `r5`, as CC-CEDICT writes it.
 *
 * Each either has no source at all or is read in the phrase corpus from its
 * characters' everyday readings. 凌泽 is left out. It is a dialect word for an
 * icicle, and as a word it would take every given name 凌泽 apart.
 *
 * The 成语 are read as a 成语 dictionary gives them, where Unihan's
 * 汉语大字典 readings, the Taiwan MOE dictionaries or CC-CEDICT give the same
 * reading of the character. A 成语 in everyday use keeps the reading it has
 * now (不远万里, 春华秋实, 含英咀华, 痴呆懵懂, 民穷财匮, 身无长物 and the
 * two 睥睨 phrases). 诗肠鼓吹 is here for 肠, which the phrase corpus reads
 * `chá`, and 川渟岳峙 for 渟, which it reads `tīng`.
 *
 * Some 成语 are here only so that a 繁體 form below has a word to belong to.
 * No source has them, and their characters converted one at a time take the
 * wrong form (须 as 鬚 in 救人须救彻, 尽 as 儘 in 兔尽狗烹).
 *
 * Others are here because their 繁體 form below fixes the sense of a
 * character, and the phrase corpus reads it in another sense. 发 is 髮 at
 * `fà` in 丝发之功 and 黄发鲐背, and the corpus reads it `fā`. 于思于思
 * reads 思 as 于思 does.
 */
const WORD_READINGS: ReadonlyMap<string, readonly string[]> = new Map([
  ["百炼之钢", ["bǎi", "liàn", "zhī", "gāng"]],
  ["半间不界", ["bàn", "gān", "bù", "gà"]],
  ["不惮强御", ["bù", "dàn", "qiáng", "yù"]],
  ["捕风系影", ["bǔ", "fēng", "xì", "yǐng"]],
  ["不间不界", ["bù", "gān", "bù", "gà"]],
  ["不畏强御", ["bù", "wèi", "qiáng", "yù"]],
  ["齿危发秀", ["chǐ", "wēi", "fà", "xiù"]],
  ["佁儗", ["chì", "yì"]],
  ["川渟岳峙", ["chuān", "tíng", "yuè", "zhì"]],
  ["粢饭", ["cī", "fàn"]],
  ["戴发含齿", ["dài", "fà", "hán", "chǐ"]],
  ["道碴", ["dào", "zhǎ"]],
  ["螲𬠅", ["dié", "dāng"]],
  ["洞见症结", ["dòng", "jiàn", "zhēng", "jié"]],
  ["斗斛之禄", ["dǒu", "hú", "zhī", "lù"]],
  ["斗升之禄", ["dǒu", "shēng", "zhī", "lù"]],
  ["斗重山齐", ["dǒu", "zhòng", "shān", "qí"]],
  ["豆重榆瞑", ["dòu", "zhòng", "yú", "mián"]],
  ["不子", ["dǔn", "zi"]],
  ["发奸擿伏", ["fā", "jiān", "tì", "fú"]],
  ["发奸摘隐", ["fā", "jiān", "tì", "yǐn"]],
  ["发擿奸伏", ["fā", "tì", "jiān", "fú"]],
  ["发隐摘伏", ["fā", "yǐn", "tì", "fú"]],
  ["反复不常", ["fǎn", "fù", "bù", "cháng"]],
  ["繁华损枝", ["fán", "huā", "sǔn", "zhī"]],
  ["飞燕游龙", ["fēi", "yàn", "yóu", "lóng"]],
  ["凤凰于蜚", ["fèng", "huáng", "yú", "fēi"]],
  ["风卷残雪", ["fēng", "juǎn", "cán", "xuě"]],
  ["负山戴岳", ["fù", "shān", "dài", "yuè"]],
  ["附赘县疣", ["fù", "zhuì", "xuán", "yóu"]],
  ["岗尖", ["gàng", "jiān"]],
  ["岗口儿甜", ["gàng", "kǒu", "r5", "tián"]],
  ["疙疙瘩瘩", ["gē", "ge", "dā", "dā"]],
  ["疙里疙瘩", ["gē", "li", "gē", "dā"]],
  ["构怨连兵", ["gòu", "yuān", "lián", "bīng"]],
  ["骨碌碌", ["gū", "lū", "lū"]],
  ["骨碌碌地", ["gū", "lū", "lū", "de"]],
  ["含齿戴发", ["hán", "chǐ", "dài", "fà"]],
  ["寒木春华", ["hán", "mù", "chūn", "huā"]],
  ["红丝暗系", ["hóng", "sī", "àn", "jì"]],
  ["黄发鲐背", ["huáng", "fà", "tái", "bèi"]],
  ["悔之亡及", ["huǐ", "zhī", "wú", "jí"]],
  ["急景流年", ["jí", "yǐng", "liú", "nián"]],
  ["急征重敛", ["jí", "zhēng", "zhòng", "liǎn"]],
  ["贱敛贵出", ["jiàn", "liàn", "guì", "chū"]],
  ["贱敛贵发", ["jiàn", "liàn", "guì", "fā"]],
  ["谏争如流", ["jiàn", "zhèng", "rú", "liú"]],
  ["桀敖不驯", ["jié", "ào", "bù", "xùn"]],
  ["截发留宾", ["jié", "fà", "liú", "bīn"]],
  ["救人须救彻", ["jiù", "rén", "xū", "jiù", "chè"]],
  ["矩矱绳尺", ["jǔ", "huò", "shéng", "chǐ"]],
  ["绝圣弃知", ["jué", "shèng", "qì", "zhì"]],
  ["抉瑕擿衅", ["jué", "xiá", "tì", "xìn"]],
  ["科头箕裾", ["kē", "tóu", "jī", "jù"]],
  ["磊落轶荡", ["lěi", "luò", "dié", "dàng"]],
  ["撩蜂吃螫", ["liáo", "fēng", "chī", "zhē"]],
  ["靡然乡风", ["mǐ", "rán", "xiàng", "fēng"]],
  ["磨而不磷", ["mó", "ér", "bù", "lìn"]],
  ["谋无遗谞", ["móu", "wú", "yí", "xǔ"]],
  ["目瞠口哆", ["mù", "chēng", "kǒu", "chǐ"]],
  ["暮景残光", ["mù", "yǐng", "cán", "guāng"]],
  ["暮云亲舍", ["mù", "yún", "qīn", "shè"]],
  ["蹑景追飞", ["niè", "yǐng", "zhuī", "fēi"]],
  ["傍观者清", ["páng", "guān", "zhě", "qīng"]],
  ["辟恶除患", ["pì", "è", "chú", "huàn"]],
  ["被发拊膺", ["pī", "fà", "fǔ", "yīng"]],
  ["被发徒跣", ["pī", "fà", "tú", "xiǎn"]],
  ["被发详狂", ["pī", "fà", "xiáng", "kuáng"]],
  ["被发阳狂", ["pī", "fà", "yáng", "kuáng"]],
  ["被发佯狂", ["pī", "fà", "yáng", "kuáng"]],
  ["披发缨冠", ["pī", "fà", "yīng", "guān"]],
  ["被坚执锐", ["pī", "jiān", "zhí", "ruì"]],
  ["皮松肉紧", ["pí", "sōng", "ròu", "jǐn"]],
  ["罢于奔命", ["pí", "yú", "bēn", "mìng"]],
  ["片语只辞", ["piàn", "yǔ", "zhī", "cí"]],
  ["朴讷诚笃", ["pǔ", "nà", "chéng", "dǔ"]],
  ["前仆后起", ["qián", "pū", "hòu", "qǐ"]],
  ["千乘万骑", ["qiān", "shèng", "wàn", "jì"]],
  ["倾家尽产", ["qīng", "jiā", "jìn", "chǎn"]],
  ["情之所钟", ["qíng", "zhī", "suǒ", "zhōng"]],
  ["趣舍有时", ["qū", "shě", "yǒu", "shí"]],
  ["人稠物穰", ["rén", "chóu", "wù", "rǎng"]],
  ["参参伍伍", ["sān", "sān", "wǔ", "wǔ"]],
  ["参天贰地", ["sān", "tiān", "èr", "dì"]],
  ["参天两地", ["sān", "tiān", "liǎng", "dì"]],
  ["三瓦四舍", ["sān", "wǎ", "sì", "shè"]],
  ["杀衣缩食", ["shài", "yī", "suō", "shí"]],
  ["善贾而沽", ["shàn", "jià", "ér", "gū"]],
  ["神神道道", ["shén", "shen", "dāo", "dāo"]],
  ["声闻过情", ["shēng", "wèn", "guò", "qíng"]],
  ["食不糊口", ["shí", "bù", "hú", "kǒu"]],
  ["诗肠鼓吹", ["shī", "cháng", "gǔ", "chuì"]],
  ["诗云子曰", ["shī", "yún", "zǐ", "yuē"]],
  ["尸鸠之仁", ["shī", "jiū", "zhī", "rén"]],
  ["束发封帛", ["shù", "fà", "fēng", "bó"]],
  ["丝发之功", ["sī", "fà", "zhī", "gōng"]],
  ["死生契阔", ["sǐ", "shēng", "qiè", "kuò"]],
  ["宕昌", ["tàn", "chāng"]],
  ["摘伏发隐", ["tì", "fú", "fā", "yǐn"]],
  ["擿奸发伏", ["tì", "jiān", "fā", "fú"]],
  ["摘奸发伏", ["tì", "jiān", "fā", "fú"]],
  ["摘山煮海", ["tì", "shān", "zhǔ", "hǎi"]],
  ["擿埴索涂", ["tì", "zhí", "suǒ", "tú"]],
  ["田连仟佰", ["tián", "lián", "qiān", "mò"]],
  ["挑唇料嘴", ["tiǎo", "chún", "liáo", "zuǐ"]],
  ["瑹琈", ["tū", "fú"]],
  ["兔尽狗烹", ["tù", "jìn", "gǒu", "pēng"]],
  ["文身断发", ["wén", "shēn", "duàn", "fà"]],
  ["䩺靴", ["wēng", "xuē"]],
  ["亡立锥之地", ["wú", "lì", "zhuī", "zhī", "dì"]],
  ["无偏无陂", ["wú", "piān", "wú", "bì"]],
  ["蒠菜", ["xī", "cài"]],
  ["细不容发", ["xì", "bù", "róng", "fà"]],
  ["系而不食", ["xì", "ér", "bù", "shí"]],
  ["系风捕景", ["xì", "fēng", "bǔ", "yǐng"]],
  ["匣里龙吟", ["xiá", "lǐ", "lóng", "yín"]],
  ["献可替不", ["xiàn", "kě", "tì", "fǒu"]],
  ["乡风慕义", ["xiàng", "fēng", "mù", "yì"]],
  ["相须而行", ["xiāng", "xū", "ér", "xíng"]],
  ["相呴相濡", ["xiāng", "xū", "xiāng", "rú"]],
  ["乡隅而泣", ["xiàng", "yú", "ér", "qì"]],
  ["萧行范篆", ["xiāo", "xíng", "fàn", "zhuàn"]],
  ["心劳意穰", ["xīn", "láo", "yì", "rǎng"]],
  ["心乡往之", ["xīn", "xiàng", "wǎng", "zhī"]],
  ["袖手傍观", ["xiù", "shǒu", "páng", "guān"]],
  ["循环反复", ["xún", "huán", "fǎn", "fù"]],
  ["挦毛捣鬓", ["xún", "máo", "dǎo", "bìn"]],
  ["厌难折冲", ["yā", "nán", "zhé", "chōng"]],
  ["阳台云雨", ["yáng", "tái", "yún", "yǔ"]],
  ["咉咽", ["yǎng", "yè"]],
  ["乐山乐水", ["yào", "shān", "yào", "shuǐ"]],
  ["夜行被绣", ["yè", "xíng", "pī", "xiù"]],
  ["彝伦攸斁", ["yí", "lún", "yōu", "dù"]],
  ["意切辞尽", ["yì", "qiè", "cí", "jìn"]],
  ["意切言尽", ["yì", "qiè", "yán", "jìn"]],
  ["以咽废飧", ["yǐ", "yè", "fèi", "sūn"]],
  ["景从云集", ["yǐng", "cóng", "yún", "jí"]],
  ["圝子", ["yóu", "zi"]],
  ["于思于思", ["yú", "sāi", "yú", "sāi"]],
  ["齐心涤虑", ["zhāi", "xīn", "dí", "lǜ"]],
  ["朝华夕秀", ["zhāo", "huā", "xī", "xiù"]],
  ["着哩", ["zhe", "li"]],
  ["䇲子", ["zhé", "zi"]],
  ["芝艾俱尽", ["zhī", "ài", "jù", "jìn"]],
  ["知不诈愚", ["zhì", "bù", "zhà", "yú"]],
  ["志冲斗牛", ["zhì", "chōng", "dǒu", "niú"]],
  ["摭华损实", ["zhí", "huā", "sǔn", "shí"]],
  ["跖犬吠尧", ["zhí", "quǎn", "fèi", "yáo"]],
  ["知尽能索", ["zhì", "jìn", "néng", "suǒ"]],
  ["知水仁山", ["zhì", "shuǐ", "rén", "shān"]],
  ["知小谋大", ["zhì", "xiǎo", "móu", "dà"]],
  ["轴轳千里", ["zhú", "lú", "qiān", "lǐ"]],
  ["朱颜鹤发", ["zhū", "yán", "hè", "fà"]],
  ["珠玉在傍", ["zhū", "yù", "zài", "páng"]],
  ["擢发抽肠", ["zhuó", "fà", "chōu", "cháng"]],
  ["濯缨沧浪", ["zhuó", "yīng", "cāng", "láng"]],
  ["子曰诗云", ["zǐ", "yuē", "shī", "yún"]],
  ["罪人不帑", ["zuì", "rén", "bù", "nú"]],
]);

/**
 * 繁體 forms a 成语 dictionary gives, where converting the word character by
 * character writes the wrong one. They are Taiwan's forms.
 *
 * 岳 is 嶽 where it means a mountain and stays 岳 as a surname and in 岳父.
 * Both read `yuè`, so neither the character table nor the reading can tell
 * them apart. CC-CEDICT pairs 五岳 and 山岳 with 嶽 itself, and these 成语
 * are the ones it does not have. The same holds for 须 (須 or 鬚), 斗 (斗 or
 * 鬥 at `dǒu` and `dòu`), 干 (干, 乾 or 幹), 卜 (卜 or 蔔), 里 (里 or 裡),
 * 回 (回 or 迴), 采 (采 or 採) and the rest. Each character takes its
 * commonest form, and in these words that form is wrong.
 *
 * A form here replaces CC-CEDICT's too. It gives 矢志 as 矢誌, 心折 as 心摺,
 * 轮回 as 輪回 and 了若指掌 as 了若指掌, and Taiwan writes 矢志, 心折, 輪迴
 * and 瞭若指掌. CC-CEDICT's form stays a key for the word.
 *
 * A shorter word stands in for a 成语 where the decoder splits the 成语 at
 * that word. 系铃人 settles 解铃还仗系铃人, 冲霄 settles 怒气冲霄, and
 * 轮回, 凄断, 矢志 and 心折 settle the 成语 they appear in. A 成语 the
 * dictionary holds as one word is decoded whole, and needs its own form.
 */
const TRADITIONAL_FORMS: ReadonlyMap<string, string> = new Map([
  ["百炼之钢", "百鍊之鋼"],
  ["白日升天", "白日昇天"],
  ["饱暖生淫欲", "飽暖生淫慾"],
  ["饱暖思淫欲", "飽暖思淫慾"],
  ["拔宅飞升", "拔宅飛昇"],
  ["拔宅上升", "拔宅上昇"],
  ["鞭辟近里", "鞭辟近裡"],
  ["表里山河", "表裡山河"],
  ["表里受敌", "表裡受敵"],
  ["表里相济", "表裡相濟"],
  ["表里相应", "表裡相應"],
  ["避凶趋吉", "避凶趨吉"],
  ["播糠眯目", "播糠眯目"],
  ["不惮强御", "不憚強禦"],
  ["捕风系影", "捕風繫影"],
  ["不畏强御", "不畏強禦"],
  ["不时之须", "不時之須"],
  ["不药而愈", "不藥而癒"],
  ["捕影系风", "捕影繫風"],
  ["采椽不斫", "采椽不斫"],
  ["采薪之疾", "采薪之疾"],
  ["采薪之忧", "采薪之憂"],
  ["长驱径入", "長驅逕入"],
  ["长绳系景", "長繩繫景"],
  ["成群结伙", "成群結夥"],
  ["尺板斗食", "尺板斗食"],
  ["齿危发秀", "齒危髮秀"],
  ["冲霄", "沖霄"],
  ["川渟岳峙", "川渟嶽峙"],
  ["戴发含齿", "戴髮含齒"],
  ["荡检逾闲", "蕩檢逾閑"],
  ["倒载干戈", "倒載干戈"],
  ["倒置干戈", "倒置干戈"],
  ["大有径庭", "大有逕庭"],
  ["吊古寻幽", "弔古尋幽"],
  ["洞见症结", "洞見癥結"],
  ["斗斛之禄", "斗斛之祿"],
  ["斗升之禄", "斗升之祿"],
  ["斗重山齐", "斗重山齊"],
  ["多凶少吉", "多凶少吉"],
  ["发蒙振聩", "發矇振聵"],
  ["反复不常", "反覆不常"],
  ["范张鸡黍", "范張雞黍"],
  ["飞燕游龙", "飛燕游龍"],
  ["飞刍挽粒", "飛芻輓粒"],
  ["飞刍挽粮", "飛芻輓糧"],
  ["飞刍挽粟", "飛芻輓粟"],
  ["飞粮挽秣", "飛糧輓秣"],
  ["非意相干", "非意相干"],
  ["凤凰于蜚", "鳳凰于蜚"],
  ["风卷残雪", "風捲殘雪"],
  ["丰标不凡", "丰標不凡"],
  ["葑菲之采", "葑菲之采"],
  ["丰富多采", "豐富多采"],
  ["凤凰于飞", "鳳凰于飛"],
  ["风里杨花", "風裡楊花"],
  ["丰神绰约", "丰神綽約"],
  ["丰姿绰约", "丰姿綽約"],
  ["丰姿冶丽", "丰姿冶麗"],
  ["负山戴岳", "負山戴嶽"],
  ["干戈载戢", "干戈載戢"],
  ["干名采誉", "干名采譽"],
  ["干云蔽日", "干雲蔽日"],
  ["躬擐甲胄", "躬擐甲冑"],
  ["狗口里吐不出象牙", "狗口裡吐不出象牙"],
  ["挂灯结彩", "掛燈結綵"],
  ["谷贱伤农", "穀賤傷農"],
  ["沽名干誉", "沽名干譽"],
  ["含齿戴发", "含齒戴髮"],
  ["汗洽股栗", "汗洽股慄"],
  ["昊天不吊", "昊天不弔"],
  ["红丝暗系", "紅絲暗繫"],
  ["黄发鲐背", "黃髮鮐背"],
  ["回肠寸断", "迴腸寸斷"],
  ["回肠九转", "迴腸九轉"],
  ["回肠伤气", "迴腸傷氣"],
  ["回文织锦", "迴文織錦"],
  ["壶里乾坤", "壺裡乾坤"],
  ["急征重敛", "急征重斂"],
  ["家长里短", "家長裡短"],
  ["矫情干誉", "矯情干譽"],
  ["家无斗储", "家無斗儲"],
  ["截发留宾", "截髮留賓"],
  ["解铃须用系铃人", "解鈴須用繫鈴人"],
  ["惊采绝艳", "驚采絕艷"],
  ["敬姜犹绩", "敬姜猶績"],
  ["鸡尸牛从", "雞尸牛從"],
  ["救人须救彻", "救人須救徹"],
  ["九回肠", "九迴腸"],
  ["九回肠断", "九迴腸斷"],
  ["夸父逐日", "夸父逐日"],
  ["旷若发蒙", "曠若發矇"],
  ["昆山片玉", "崑山片玉"],
  ["琅嬛福地", "琅嬛福地"],
  ["琅琅上口", "琅琅上口"],
  ["老迈龙钟", "老邁龍鍾"],
  ["老医少卜", "老醫少卜"],
  ["了若指掌", "瞭若指掌"],
  ["栗栗危惧", "慄慄危懼"],
  ["里通外国", "裡通外國"],
  ["六道轮回", "六道輪迴"],
  ["流风回雪", "流風迴雪"],
  ["六通四辟", "六通四辟"],
  ["乱世凶年", "亂世凶年"],
  ["轮回", "輪迴"],
  ["绿衣黄里", "綠衣黃裡"],
  ["蜜里调油", "蜜裡調油"],
  ["摩厉以须", "摩厲以須"],
  ["磨厉以须", "磨厲以須"],
  ["磨砺以须", "磨礪以須"],
  ["暮云亲舍", "暮雲親舍"],
  ["男大须婚", "男大須婚"],
  ["女大须嫁", "女大須嫁"],
  ["怒火冲天", "怒火沖天"],
  ["女长须嫁", "女長須嫁"],
  ["辟恶除患", "辟惡除患"],
  ["皮松肉紧", "皮鬆肉緊"],
  ["片语只辞", "片語隻辭"],
  ["披发缨冠", "披髮纓冠"],
  ["披红挂彩", "披紅掛綵"],
  ["皮里春秋", "皮裡春秋"],
  ["皮里阳秋", "皮裡陽秋"],
  ["前仆后起", "前仆後起"],
  ["强干弱枝", "強幹弱枝"],
  ["强奸民意", "強姦民意"],
  ["墙里开花墙外香", "牆裡開花牆外香"],
  ["千回百转", "千迴百轉"],
  ["迁思回虑", "遷思迴慮"],
  ["气冲斗牛", "氣沖斗牛"],
  ["凄断", "悽斷"],
  ["倾家尽产", "傾家盡產"],
  ["情之所钟", "情之所鍾"],
  ["情深友于", "情深友于"],
  ["青蝇吊客", "青蠅弔客"],
  ["气杀钟馗", "氣殺鍾馗"],
  ["趣舍有时", "趣舍有時"],
  ["人欲横流", "人慾橫流"],
  ["三瓦四舍", "三瓦四舍"],
  ["神采焕发", "神采煥發"],
  ["神采英拔", "神采英拔"],
  ["神采奕然", "神采奕然"],
  ["折腰五斗", "折腰五斗"],
  ["食不糊口", "食不餬口"],
  ["尸鸠之仁", "尸鳩之仁"],
  ["尸鸠之平", "尸鳩之平"],
  ["尸居龙见", "尸居龍見"],
  ["尸居余气", "尸居餘氣"],
  ["尸禄素餐", "尸祿素餐"],
  ["诗云子曰", "詩云子曰"],
  ["矢志", "矢志"],
  ["束发封帛", "束髮封帛"],
  ["书声琅琅", "書聲琅琅"],
  ["丝发之功", "絲髮之功"],
  ["死里求生", "死裡求生"],
  ["崧生岳降", "崧生嶽降"],
  ["素餐尸位", "素餐尸位"],
  ["兔尽狗烹", "兔盡狗烹"],
  ["托孤寄命", "託孤寄命"],
  ["托物寓兴", "託物寓興"],
  ["徒托空言", "徒託空言"],
  ["外合里应", "外合裡應"],
  ["文采风流", "文采風流"],
  ["文身断发", "文身斷髮"],
  ["文章星斗", "文章星斗"],
  ["五谷丰熟", "五穀豐熟"],
  ["系而不食", "繫而不食"],
  ["匣里龙吟", "匣裡龍吟"],
  ["相须而行", "相須而行"],
  ["相生相克", "相生相剋"],
  ["想望风采", "想望風采"],
  ["相为表里", "相為表裡"],
  ["相须为命", "相須為命"],
  ["萧行范篆", "蕭行范篆"],
  ["小丑跳梁", "小丑跳梁"],
  ["细不容发", "細不容髮"],
  ["邪不干正", "邪不干正"],
  ["系风捕影", "繫風捕影"],
  ["系风捕景", "繫風捕景"],
  ["系铃解铃", "繫鈴解鈴"],
  ["系铃人", "繫鈴人"],
  ["心折", "心折"],
  ["凶年饥岁", "凶年饑歲"],
  ["凶终隙末", "凶終隙末"],
  ["雪窗萤几", "雪窗螢几"],
  ["循环反复", "循環反覆"],
  ["旭日初升", "旭日初昇"],
  ["阳台云雨", "陽臺雲雨"],
  ["牙签锦轴", "牙籤錦軸"],
  ["牙签万轴", "牙籤萬軸"],
  ["牙签犀轴", "牙籤犀軸"],
  ["牙签玉轴", "牙籤玉軸"],
  ["意切辞尽", "意切辭盡"],
  ["意切言尽", "意切言盡"],
  ["以咽废飧", "以咽廢飧"],
  ["衣不完采", "衣不完采"],
  ["衣不重采", "衣不重采"],
  ["一飞冲天", "一飛沖天"],
  ["一树百获", "一樹百穫"],
  ["一物克一物", "一物剋一物"],
  ["用舍行藏", "用舍行藏"],
  ["用行舍藏", "用行舍藏"],
  ["于思于思", "于思于思"],
  ["渊渟岳立", "淵渟嶽立"],
  ["月里嫦娥", "月裡嫦娥"],
  ["于飞之乐", "于飛之樂"],
  ["逾墙越舍", "逾牆越舍"],
  ["逾闲荡检", "逾閑蕩檢"],
  ["鱼游釜底", "魚游釜底"],
  ["鱼游釜中", "魚游釜中"],
  ["赞口不绝", "讚口不絕"],
  ["折冲御侮", "折衝禦侮"],
  ["芝艾俱尽", "芝艾俱盡"],
  ["志冲斗牛", "志沖斗牛"],
  ["跖狗吠尧", "跖狗吠堯"],
  ["跖犬吠尧", "跖犬吠堯"],
  ["朱干玉戚", "朱干玉戚"],
  ["属毛离里", "屬毛離裡"],
  ["擢发抽肠", "擢髮抽腸"],
  ["朱颜鹤发", "朱顏鶴髮"],
  ["子曰诗云", "子曰詩云"],
]);

/**
 * The readings the build adds to the sources.
 */
export const REFERENCE_READINGS: ReferenceReadings = {
  characters: CHARACTER_READINGS,
  words: WORD_READINGS,
  traditional: TRADITIONAL_FORMS,
};
