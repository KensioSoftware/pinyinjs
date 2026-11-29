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
  /** 繁體 forms, by 简体 word, for words CC-CEDICT does not pair. */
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
 */
const WORD_READINGS: ReadonlyMap<string, readonly string[]> = new Map([
  ["半间不界", ["bàn", "gān", "bù", "gà"]],
  ["不间不界", ["bù", "gān", "bù", "gà"]],
  ["佁儗", ["chì", "yì"]],
  ["川渟岳峙", ["chuān", "tíng", "yuè", "zhì"]],
  ["粢饭", ["cī", "fàn"]],
  ["道碴", ["dào", "zhǎ"]],
  ["螲𬠅", ["dié", "dāng"]],
  ["豆重榆瞑", ["dòu", "zhòng", "yú", "mián"]],
  ["不子", ["dǔn", "zi"]],
  ["发奸擿伏", ["fā", "jiān", "tì", "fú"]],
  ["发奸摘隐", ["fā", "jiān", "tì", "yǐn"]],
  ["发擿奸伏", ["fā", "tì", "jiān", "fú"]],
  ["发隐摘伏", ["fā", "yǐn", "tì", "fú"]],
  ["繁华损枝", ["fán", "huā", "sǔn", "zhī"]],
  ["负山戴岳", ["fù", "shān", "dài", "yuè"]],
  ["附赘县疣", ["fù", "zhuì", "xuán", "yóu"]],
  ["岗尖", ["gàng", "jiān"]],
  ["岗口儿甜", ["gàng", "kǒu", "r5", "tián"]],
  ["疙疙瘩瘩", ["gē", "ge", "dā", "dā"]],
  ["疙里疙瘩", ["gē", "li", "gē", "dā"]],
  ["构怨连兵", ["gòu", "yuān", "lián", "bīng"]],
  ["骨碌碌", ["gū", "lū", "lū"]],
  ["骨碌碌地", ["gū", "lū", "lū", "de"]],
  ["寒木春华", ["hán", "mù", "chūn", "huā"]],
  ["悔之亡及", ["huǐ", "zhī", "wú", "jí"]],
  ["急景流年", ["jí", "yǐng", "liú", "nián"]],
  ["贱敛贵出", ["jiàn", "liàn", "guì", "chū"]],
  ["贱敛贵发", ["jiàn", "liàn", "guì", "fā"]],
  ["谏争如流", ["jiàn", "zhèng", "rú", "liú"]],
  ["桀敖不驯", ["jié", "ào", "bù", "xùn"]],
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
  ["蹑景追飞", ["niè", "yǐng", "zhuī", "fēi"]],
  ["傍观者清", ["páng", "guān", "zhě", "qīng"]],
  ["被发拊膺", ["pī", "fà", "fǔ", "yīng"]],
  ["被发徒跣", ["pī", "fà", "tú", "xiǎn"]],
  ["被发详狂", ["pī", "fà", "xiáng", "kuáng"]],
  ["被发阳狂", ["pī", "fà", "yáng", "kuáng"]],
  ["被发佯狂", ["pī", "fà", "yáng", "kuáng"]],
  ["被坚执锐", ["pī", "jiān", "zhí", "ruì"]],
  ["罢于奔命", ["pí", "yú", "bēn", "mìng"]],
  ["朴讷诚笃", ["pǔ", "nà", "chéng", "dǔ"]],
  ["千乘万骑", ["qiān", "shèng", "wàn", "jì"]],
  ["趣舍有时", ["qū", "shě", "yǒu", "shí"]],
  ["人稠物穰", ["rén", "chóu", "wù", "rǎng"]],
  ["参参伍伍", ["sān", "sān", "wǔ", "wǔ"]],
  ["参天贰地", ["sān", "tiān", "èr", "dì"]],
  ["参天两地", ["sān", "tiān", "liǎng", "dì"]],
  ["杀衣缩食", ["shài", "yī", "suō", "shí"]],
  ["善贾而沽", ["shàn", "jià", "ér", "gū"]],
  ["神神道道", ["shén", "shen", "dāo", "dāo"]],
  ["声闻过情", ["shēng", "wèn", "guò", "qíng"]],
  ["诗肠鼓吹", ["shī", "cháng", "gǔ", "chuì"]],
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
  ["䩺靴", ["wēng", "xuē"]],
  ["亡立锥之地", ["wú", "lì", "zhuī", "zhī", "dì"]],
  ["无偏无陂", ["wú", "piān", "wú", "bì"]],
  ["蒠菜", ["xī", "cài"]],
  ["系风捕景", ["xì", "fēng", "bǔ", "yǐng"]],
  ["献可替不", ["xiàn", "kě", "tì", "fǒu"]],
  ["乡风慕义", ["xiàng", "fēng", "mù", "yì"]],
  ["相呴相濡", ["xiāng", "xū", "xiāng", "rú"]],
  ["乡隅而泣", ["xiàng", "yú", "ér", "qì"]],
  ["心劳意穰", ["xīn", "láo", "yì", "rǎng"]],
  ["心乡往之", ["xīn", "xiàng", "wǎng", "zhī"]],
  ["袖手傍观", ["xiù", "shǒu", "páng", "guān"]],
  ["挦毛捣鬓", ["xún", "máo", "dǎo", "bìn"]],
  ["厌难折冲", ["yā", "nán", "zhé", "chōng"]],
  ["咉咽", ["yǎng", "yè"]],
  ["乐山乐水", ["yào", "shān", "yào", "shuǐ"]],
  ["夜行被绣", ["yè", "xíng", "pī", "xiù"]],
  ["彝伦攸斁", ["yí", "lún", "yōu", "dù"]],
  ["景从云集", ["yǐng", "cóng", "yún", "jí"]],
  ["圝子", ["yóu", "zi"]],
  ["齐心涤虑", ["zhāi", "xīn", "dí", "lǜ"]],
  ["朝华夕秀", ["zhāo", "huā", "xī", "xiù"]],
  ["着哩", ["zhe", "li"]],
  ["䇲子", ["zhé", "zi"]],
  ["知不诈愚", ["zhì", "bù", "zhà", "yú"]],
  ["摭华损实", ["zhí", "huā", "sǔn", "shí"]],
  ["知尽能索", ["zhì", "jìn", "néng", "suǒ"]],
  ["知水仁山", ["zhì", "shuǐ", "rén", "shān"]],
  ["知小谋大", ["zhì", "xiǎo", "móu", "dà"]],
  ["轴轳千里", ["zhú", "lú", "qiān", "lǐ"]],
  ["珠玉在傍", ["zhū", "yù", "zài", "páng"]],
  ["濯缨沧浪", ["zhuó", "yīng", "cāng", "láng"]],
  ["罪人不帑", ["zuì", "rén", "bù", "nú"]],
]);

/**
 * 繁體 forms a 成语 dictionary gives for words CC-CEDICT does not have, where
 * converting the word character by character writes the wrong one.
 *
 * 岳 is 嶽 where it means a mountain and stays 岳 as a surname and in 岳父.
 * Both read `yuè`, so neither the character table nor the reading can tell
 * them apart. CC-CEDICT pairs 五岳 and 山岳 with 嶽 itself, and these 成语
 * are the ones it does not have.
 */
const TRADITIONAL_FORMS: ReadonlyMap<string, string> = new Map([
  ["川渟岳峙", "川渟嶽峙"],
  ["负山戴岳", "負山戴嶽"],
  ["崧生岳降", "崧生嶽降"],
  ["渊渟岳立", "淵渟嶽立"],
]);

/**
 * The readings the build adds to the sources.
 */
export const REFERENCE_READINGS: ReferenceReadings = {
  characters: CHARACTER_READINGS,
  words: WORD_READINGS,
  traditional: TRADITIONAL_FORMS,
};
