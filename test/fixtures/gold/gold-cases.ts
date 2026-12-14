/**
 * A hanzi text and the pinyin a correct conversion should produce.
 */
export interface GoldCase {
  readonly hanzi: string;
  readonly pinyin: string;
  readonly script: "Hans" | "Hant";
  readonly locale?: "zh-CN" | "zh-TW";
  /** Categories this case exercises, for per-category reporting. */
  readonly tags: readonly string[];
}

/**
 * The gold corpus: hand-curated cases that define correct output.
 *
 * This corpus is the arbiter, not the upstream dictionaries. Several cases here
 * deliberately contradict what `large_pinyin.txt` or CC-CEDICT contain, because
 * those sources are wrong on them — 一点儿 is `yìdiǎnr`, not `yī diǎn er`, and
 * 大夫 meaning doctor is `dàifu`, not the `dà fū` both sources default to. Those
 * are tagged `source-defect`.
 *
 * Orthography (spacing, capitalisation, apostrophes) comes from GB/T
 * 16159—2012, since no dictionary source carries it.
 */
export const GOLD_CASES: readonly GoldCase[] = [
  // ── Basics ────────────────────────────────────────────────
  { hanzi: "你好", pinyin: "Nǐ hǎo", script: "Hans", tags: ["basic"] },
  { hanzi: "谢谢", pinyin: "Xièxie", script: "Hans", tags: ["basic", "neutral-tone"] },
  { hanzi: "中国", pinyin: "Zhōngguó", script: "Hans", tags: ["basic", "proper-noun"] },
  { hanzi: "学生", pinyin: "xuésheng", script: "Hans", tags: ["basic", "neutral-tone"] },
  { hanzi: "客气", pinyin: "kèqi", script: "Hans", tags: ["neutral-tone"] },

  // ── 3-3 sandhi is NOT written; underlying tones stand ──────
  { hanzi: "很好", pinyin: "hěn hǎo", script: "Hans", tags: ["sandhi-33"] },
  { hanzi: "手表", pinyin: "shǒubiǎo", script: "Hans", tags: ["sandhi-33"] },

  // ── Polyphones ────────────────────────────────────────────
  { hanzi: "银行", pinyin: "yínháng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "行长", pinyin: "hángzhǎng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "我得去银行还钱", pinyin: "wǒ děi qù yínháng huán qián", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他数了数桌上的数字", pinyin: "tā shǔ le shǔ zhuō shàng de shùzì", script: "Hans", tags: ["polyphone"] },
  { hanzi: "这不干你的事", pinyin: "zhè bù gān nǐ de shì", script: "Hans", tags: ["polyphone"] },
  { hanzi: "九只猫很胖", pinyin: "jiǔ zhī māo hěn pàng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他只有一个", pinyin: "tā zhǐyǒu yí gè", script: "Hans", tags: ["polyphone"] },
  { hanzi: "我妈妈量了我的体温", pinyin: "wǒ māma liáng le wǒ de tǐwēn", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他的词汇量很大", pinyin: "tā de cíhuì liàng hěn dà", script: "Hans", tags: ["polyphone"] },
  { hanzi: "你能数到十吗", pinyin: "nǐ néng shǔ dào shí ma", script: "Hans", tags: ["polyphone"] },
  { hanzi: "请把音量调低一点", pinyin: "qǐng bǎ yīnliàng tiáo dī yìdiǎn", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他不会系领带", pinyin: "tā bú huì jì lǐngdài", script: "Hans", tags: ["polyphone"] },
  { hanzi: "月球围着地球转", pinyin: "yuèqiú wéizhe dìqiú zhuàn", script: "Hans", tags: ["polyphone"] },
  { hanzi: "把桩钉进地里", pinyin: "bǎ zhuāng dìng jìn dìlǐ", script: "Hans", tags: ["polyphone"] },
  { hanzi: "树上结满了果实", pinyin: "shù shàng jiē mǎn le guǒshí", script: "Hans", tags: ["polyphone"] },
  { hanzi: "我们照了一张相", pinyin: "wǒmen zhào le yì zhāng xiàng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "味道很冲", pinyin: "wèidao hěn chòng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "这么多菜你吃得了吗", pinyin: "zhème duō cài nǐ chī de liǎo ma", script: "Hans", tags: ["polyphone"] },
  { hanzi: "我做得了", pinyin: "wǒ zuò de liǎo", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他上周被确诊得了肺炎", pinyin: "tā shàngzhōu bèi quèzhěn dé le fèiyán", script: "Hans", tags: ["polyphone"] },
  { hanzi: "我邻居得了焦虑症", pinyin: "wǒ línjū dé le jiāolǜzhèng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他得了感冒", pinyin: "tā dé le gǎnmào", script: "Hans", tags: ["polyphone"] },
  { hanzi: "长城", pinyin: "Chángchéng", script: "Hans", tags: ["polyphone", "proper-noun"] },
  { hanzi: "长大", pinyin: "zhǎngdà", script: "Hans", tags: ["polyphone"] },
  // 长 measuring a span: 长时间, 又长又冷, 变长, 时间长了, 比…长 and 的长外套.
  { hanzi: "东北的冬天又长又冷", pinyin: "Dōngběi de dōngtiān yòu cháng yòu lěng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "长时间看手机会损伤眼睛", pinyin: "cháng shíjiān kàn shǒujī huì sǔnshāng yǎnjing", script: "Hans", tags: ["polyphone"] },
  { hanzi: "夏天来了，白天日益变长", pinyin: "xiàtiān láile, báitiān rìyì biàn cháng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "时间长了，我就无聊了", pinyin: "shíjiān chángle, wǒ jiù wúliáole", script: "Hans", tags: ["polyphone"] },
  { hanzi: "跨境运输的时间比我想的长", pinyin: "kuàjìng yùnshū de shíjiān bǐ wǒ xiǎng de cháng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "她穿了一件宽松的长外套", pinyin: "tā chuān le yí jiàn kuānsōng de cháng wàitào", script: "Hans", tags: ["polyphone"] },
  { hanzi: "重要", pinyin: "zhòngyào", script: "Hans", tags: ["polyphone"] },
  { hanzi: "重复", pinyin: "chóngfù", script: "Hans", tags: ["polyphone"] },
  { hanzi: "还给", pinyin: "huán gěi", script: "Hans", tags: ["polyphone"] },
  { hanzi: "音乐", pinyin: "yīnyuè", script: "Hans", tags: ["polyphone"] },
  { hanzi: "快乐", pinyin: "kuàilè", script: "Hans", tags: ["polyphone"] },
  { hanzi: "会计", pinyin: "kuàijì", script: "Hans", tags: ["polyphone"] },
  { hanzi: "开会", pinyin: "kāihuì", script: "Hans", tags: ["polyphone"] },
  { hanzi: "睡觉", pinyin: "shuìjiào", script: "Hans", tags: ["polyphone"] },
  { hanzi: "我给你剥橙子", pinyin: "wǒ gěi nǐ bāo chéngzi", script: "Hans", tags: ["polyphone"] },
  { hanzi: "你帮我削一个苹果", pinyin: "nǐ bāng wǒ xiāo yí gè píngguǒ", script: "Hans", tags: ["polyphone"] },
  { hanzi: "这幢楼以前是医院", pinyin: "zhè zhuàng lóu yǐqián shì yīyuàn", script: "Hans", tags: ["polyphone"] },
  { hanzi: "他一直咳", pinyin: "tā yìzhí ké", script: "Hans", tags: ["polyphone"] },
  { hanzi: "你的衬衫脏了", pinyin: "nǐ de chènshān zāngle", script: "Hans", tags: ["polyphone"] },
  // Pairs nobody counted that read a function word its rare way: 没过, 上都,
  // 更香, 家给, 赚得, 着笔, 破的 and 有间.
  { hanzi: "他考试没过", pinyin: "tā kǎoshì méiguò", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "书架上都是书", pinyin: "shūjià shàng dōu shì shū", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "汤里放点葱会更香", pinyin: "tāng lǐ fàng diǎn cōng huì gèng xiāng", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "我到家给你打电话", pinyin: "wǒ dào jiā gěi nǐ dǎdiànhuà", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "这比我赚得多", pinyin: "zhè bǐ wǒ zhuàn de duō", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "他嘴里叼着笔", pinyin: "tā zuǐlǐ diāo zhe bǐ", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "气球胀得太大，会破的", pinyin: "qìqiú zhàng de tài dà, huì pò de", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "楼下有间小房子出租", pinyin: "lóuxià yǒu jiān xiǎofángzi chūzū", script: "Hans", tags: ["polyphone", "segmentation"] },
  { hanzi: "觉得", pinyin: "juéde", script: "Hans", tags: ["polyphone", "neutral-tone"] },
  { hanzi: "大夫", pinyin: "dàifu", script: "Hans", tags: ["polyphone", "source-defect"] },
  // Words CC-CEDICT reads two ways, where the phrase corpus wrote the full-tone
  // sense and the everyday word is the 轻声 one: 东西 the thing against the
  // compass directions, 告诉 the everyday verb against filing a complaint, 妻子
  // the wife against the classical wife-and-children.
  { hanzi: "飞机上可以吃东西吗？", pinyin: "Fēijī shàng kěyǐ chī dōngxi ma?", script: "Hans", tags: ["neutral-tone", "source-disagreement"] },
  { hanzi: "东西方的文化", pinyin: "dōngxīfāng de wénhuà", script: "Hans", tags: ["neutral-tone", "source-disagreement"] },
  { hanzi: "他告诉我", pinyin: "tā gàosu wǒ", script: "Hans", tags: ["neutral-tone", "source-disagreement"] },
  { hanzi: "他的妻子", pinyin: "tā de qīzi", script: "Hans", tags: ["neutral-tone", "source-disagreement"] },
  { hanzi: "还是", pinyin: "háishi", script: "Hans", tags: ["polyphone", "source-disagreement"] },

  // ── A character read on its own, not inside a word ─────────
  // kHanyuPinlu counts occurrences, so a character reduced inside a common word
  // — 西 in 东西, 朵 in 一朵, 夫 in 大夫 — outranked its own full tone there and
  // became the character's reading. The 语气词 below are the control: their
  // 轻声 really is what the bare character says.
  { hanzi: "往西走", pinyin: "wǎng xī zǒu", script: "Hans", tags: ["neutral-tone", "source-defect"] },
  { hanzi: "一朵花", pinyin: "yì duǒ huā", script: "Hans", tags: ["neutral-tone", "source-defect", "sandhi-yi"] },
  { hanzi: "你去吗", pinyin: "nǐ qù ma", script: "Hans", tags: ["neutral-tone", "particle"] },
  { hanzi: "我跑得快", pinyin: "wǒ pǎo de kuài", script: "Hans", tags: ["neutral-tone", "particle"] },

  // ── The crossing ambiguity that actually matters ───────────
  { hanzi: "南京市长江大桥", pinyin: "Nánjīng Shì Cháng Jiāng Dàqiáo", script: "Hans", tags: ["polyphone", "segmentation", "proper-noun"] },

  // ── 儿化 ──────────────────────────────────────────────────
  { hanzi: "玩儿", pinyin: "wánr", script: "Hans", tags: ["erhua"] },
  { hanzi: "这儿", pinyin: "zhèr", script: "Hans", tags: ["erhua"] },
  { hanzi: "那儿", pinyin: "nàr", script: "Hans", tags: ["erhua"] },
  { hanzi: "哪儿", pinyin: "nǎr", script: "Hans", tags: ["erhua"] },
  { hanzi: "一点儿", pinyin: "yìdiǎnr", script: "Hans", tags: ["erhua", "sandhi-yi", "source-defect"] },
  { hanzi: "女儿", pinyin: "nǚ'ér", script: "Hans", tags: ["erhua", "apostrophe"] },
  { hanzi: "儿子", pinyin: "érzi", script: "Hans", tags: ["erhua", "neutral-tone"] },
  // Not a dictionary key, while 这边儿 and 旁边儿 are. The reading is now right
  // and the spacing is not: 边儿 is reached as a word of its own, so this is
  // `nà biānr` rather than one word with a neutral 边. A known miss.
  { hanzi: "那边儿", pinyin: "nàbianr", script: "Hans", tags: ["erhua", "rule-override"] },

  // ── 得: one character, three readings, settled by context ──
  { hanzi: "我得走了", pinyin: "wǒ děi zǒule", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "你得去", pinyin: "nǐ děi qù", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "他跑得很快", pinyin: "tā pǎo de hěn kuài", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "得到", pinyin: "dédào", script: "Hans", tags: ["polyphone"] },

  // ── 教: jiāo teaches, jiào is the noun and the compounds ──
  { hanzi: "他在北京大学教了三年书。", pinyin: "Tā zài Běijīng Dàxué jiāole sān nián shū.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "我教英语", pinyin: "wǒ jiāo Yīngyǔ", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "私塾先生教孩子们写字", pinyin: "sīshú xiānsheng jiāo háizimen xiězì", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "学校下学期会开课教游泳", pinyin: "xuéxiào xià xuéqī huì kāikè jiāo yóuyǒng", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "她兢兢业业地教了多年书", pinyin: "tā jīngjīngyèyè de jiāole duōnián shū", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "教育", pinyin: "jiàoyù", script: "Hans", tags: ["polyphone"] },
  { hanzi: "宗教", pinyin: "zōngjiào", script: "Hans", tags: ["polyphone"] },
  // 好学 is studious said of a person and easy to learn said of a language.
  { hanzi: "德语好学吗", pinyin: "Déyǔ hǎo xué ma", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "只要你好好学中文", pinyin: "zhǐyào nǐ hǎohǎo xué Zhōngwén", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "聪明好学", pinyin: "cōngming hào xué", script: "Hans", tags: ["polyphone"] },

  // ── 过: the experiential marker is toneless ────────────────
  { hanzi: "他去过法国。", pinyin: "Tā qùguo Fǎguó.", script: "Hans", tags: ["polyphone", "rule-override", "neutral-tone", "sentence"] },
  { hanzi: "我见过他", pinyin: "wǒ jiànguo tā", script: "Hans", tags: ["polyphone", "rule-override", "neutral-tone"] },
  { hanzi: "经过", pinyin: "jīngguò", script: "Hans", tags: ["polyphone"] },

  // ── 长: cháng is measured, zhǎng grows and leads ───────────
  { hanzi: "这篇文章不太长。", pinyin: "Zhè piān wénzhāng bú tài cháng.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "要多长时间", pinyin: "yào duō cháng shíjiān", script: "Hans", tags: ["polyphone", "rule-override"] },
  { hanzi: "她长得很漂亮", pinyin: "tā zhǎng de hěn piàoliang", script: "Hans", tags: ["polyphone"] },
  { hanzi: "校长", pinyin: "xiàozhǎng", script: "Hans", tags: ["polyphone"] },
  { hanzi: "那条河长三百公里。", pinyin: "Nà tiáo hé cháng sānbǎi gōnglǐ.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  // The same sentence with the number in digits. The 长 ends its Han run and
  // the 公里 that measures it is two runs away, so the decode is handed what
  // the sentence would have said spelled out.
  { hanzi: "那条河长300公里。", pinyin: "Nà tiáo hé cháng sānbǎi gōnglǐ.", script: "Hans", tags: ["polyphone", "rule-override", "numbers", "sentence"] },

  // ── A 离合词 parted by more than a 个 keeps its reading ───────
  { hanzi: "我睡不着觉。", pinyin: "Wǒ shuì bù zháo jiào.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "我只睡了三个小时觉。", pinyin: "Wǒ zhǐ shuìle sān gè xiǎoshí jiào.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "我睡了个好觉。", pinyin: "Wǒ shuìle gè hǎo jiào.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "他请了假。", pinyin: "Tā qǐngle jià.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "她请了天假。", pinyin: "Tā qǐngle tiān jià.", script: "Hans", tags: ["polyphone", "rule-override", "sentence"] },
  { hanzi: "我觉得很好。", pinyin: "Wǒ juéde hěn hǎo.", script: "Hans", tags: ["polyphone", "sentence"] },
  { hanzi: "它们是假的。", pinyin: "Tāmen shì jiǎ de.", script: "Hans", tags: ["polyphone", "sentence"] },

  // ── 一 sandhi ─────────────────────────────────────────────
  { hanzi: "一个", pinyin: "yí gè", script: "Hans", tags: ["sandhi-yi"] },
  { hanzi: "一天", pinyin: "yì tiān", script: "Hans", tags: ["sandhi-yi"] },
  { hanzi: "一年", pinyin: "yì nián", script: "Hans", tags: ["sandhi-yi"] },
  { hanzi: "一起", pinyin: "yìqǐ", script: "Hans", tags: ["sandhi-yi"] },
  { hanzi: "第一", pinyin: "dìyī", script: "Hans", tags: ["sandhi-yi"] },

  // ── 不 sandhi ─────────────────────────────────────────────
  { hanzi: "不是", pinyin: "bú shì", script: "Hans", tags: ["sandhi-bu"] },
  { hanzi: "不好", pinyin: "bù hǎo", script: "Hans", tags: ["sandhi-bu"] },
  { hanzi: "不对", pinyin: "bú duì", script: "Hans", tags: ["sandhi-bu"] },
  { hanzi: "不客气", pinyin: "bú kèqi", script: "Hans", tags: ["sandhi-bu", "neutral-tone"] },

  // ── Apostrophes ───────────────────────────────────────────
  { hanzi: "西安", pinyin: "Xī'ān", script: "Hans", tags: ["apostrophe", "proper-noun"] },
  { hanzi: "天安门", pinyin: "Tiān'ānmén", script: "Hans", tags: ["apostrophe", "proper-noun"] },
  { hanzi: "可爱", pinyin: "kě'ài", script: "Hans", tags: ["apostrophe"] },
  { hanzi: "海鸥", pinyin: "hǎi'ōu", script: "Hans", tags: ["apostrophe"] },

  // ── Proper nouns and names ────────────────────────────────
  { hanzi: "北京", pinyin: "Běijīng", script: "Hans", tags: ["proper-noun"] },
  { hanzi: "上海", pinyin: "Shànghǎi", script: "Hans", tags: ["proper-noun"] },
  { hanzi: "李华", pinyin: "Lǐ Huá", script: "Hans", tags: ["proper-noun", "personal-name"] },
  { hanzi: "黄河", pinyin: "Huáng Hé", script: "Hans", tags: ["proper-noun", "orthography"] },

  // ── Names the corpus never counted ────────────────────────
  // jieba's word list holds none of these three, and a name written with
  // common characters used to lose to them. See UNCOUNTED_NAME. 中国菜 is the
  // control: it carries the same proper-noun bit and the split still suits it.
  { hanzi: "脸书", pinyin: "Liǎnshū", script: "Hans", tags: ["proper-noun", "organisation"] },
  { hanzi: "推特", pinyin: "Tuītè", script: "Hans", tags: ["proper-noun", "organisation"] },
  { hanzi: "高雄", pinyin: "Gāoxióng", script: "Hans", tags: ["proper-noun"] },
  { hanzi: "中国菜", pinyin: "Zhōngguó cài", script: "Hans", tags: ["proper-noun", "orthography"] },

  // ── 姓 and 名 written apart, GB/T 16159 5.1 ────────────────
  // A dictionary entry decodes as one word, so these are a split rather than a
  // join, and the boundary comes from CC-CEDICT's own capitalisation. The
  // compound surnames are here because nothing in the rule knows they are
  // compound, and 马克思 because a transliteration must survive it whole.
  { hanzi: "毛泽东", pinyin: "Máo Zédōng", script: "Hans", tags: ["proper-noun", "personal-name"] },
  { hanzi: "毛澤東", pinyin: "Máo Zédōng", script: "Hant", tags: ["proper-noun", "personal-name", "traditional"] },
  { hanzi: "邓小平", pinyin: "Dèng Xiǎopíng", script: "Hans", tags: ["proper-noun", "personal-name"] },
  { hanzi: "李白", pinyin: "Lǐ Bái", script: "Hans", tags: ["proper-noun", "personal-name"] },
  { hanzi: "司马迁", pinyin: "Sīmǎ Qiān", script: "Hans", tags: ["proper-noun", "personal-name"] },
  { hanzi: "诸葛亮", pinyin: "Zhūgě Liàng", script: "Hans", tags: ["proper-noun", "personal-name"] },
  { hanzi: "马克思", pinyin: "Mǎkèsī", script: "Hans", tags: ["proper-noun", "personal-name"] },

  // ── 5.1's other half: a proper noun apart from its generic ─
  // Same clause and the same evidence. 上海交通大学 is here because it wants
  // two cuts, which is what 48% of organisations carrying a boundary want.
  { hanzi: "北京大学", pinyin: "Běijīng Dàxué", script: "Hans", tags: ["proper-noun", "organisation"] },
  { hanzi: "清华大学", pinyin: "Qīnghuá Dàxué", script: "Hans", tags: ["proper-noun", "organisation"] },
  { hanzi: "上海交通大学", pinyin: "Shànghǎi Jiāotōng Dàxué", script: "Hans", tags: ["proper-noun", "organisation"] },
  { hanzi: "汇丰银行", pinyin: "Huìfēng Yínháng", script: "Hans", tags: ["proper-noun", "organisation"] },

  // ── Orthography: particles, affixes, measure words ─────────
  { hanzi: "我的书", pinyin: "wǒ de shū", script: "Hans", tags: ["orthography", "particle"] },
  { hanzi: "他看了", pinyin: "tā kànle", script: "Hans", tags: ["orthography", "particle"] },
  { hanzi: "走着", pinyin: "zǒuzhe", script: "Hans", tags: ["orthography", "particle", "glyph-forms"] },
  { hanzi: "一个人", pinyin: "yí gè rén", script: "Hans", tags: ["orthography", "sandhi-yi"] },
  { hanzi: "桌子", pinyin: "zhuōzi", script: "Hans", tags: ["orthography", "neutral-tone"] },
  { hanzi: "现代化", pinyin: "xiàndàihuà", script: "Hans", tags: ["orthography"] },

  // ── 重叠: AABB solid, ABAB two words (2012, 5.4) ──────────────────
  { hanzi: "干干净净", pinyin: "gāngānjìngjìng", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "高高兴兴", pinyin: "gāogāoxìngxìng", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "形形色色", pinyin: "xíngxíngsèsè", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "研究研究", pinyin: "yánjiū yánjiū", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "休息休息", pinyin: "xiūxi xiūxi", script: "Hans", tags: ["orthography", "hyphen", "neutral-tone"] },
  // 成语 that can be read as two disyllables, from the curated list.
  { hanzi: "风平浪静", pinyin: "fēngpíng-làngjìng", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "千军万马", pinyin: "qiānjūn-wànmǎ", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "小心翼翼", pinyin: "xiǎoxīn-yìyì", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "千軍萬馬", pinyin: "qiānjūn-wànmǎ", script: "Hant", tags: ["orthography", "hyphen", "traditional"] },
  // Not on the list and not 2+2: the standard writes these solid.
  { hanzi: "不亦乐乎", pinyin: "búyìlèhū", script: "Hans", tags: ["orthography", "hyphen"] },
  { hanzi: "目不转睛", pinyin: "mùbùzhuǎnjīng", script: "Hans", tags: ["orthography", "hyphen"] },

  // 爸爸妈妈 is that shape and is two words, so the hyphen must not reach it.
  { hanzi: "爸爸妈妈", pinyin: "bàba māma", script: "Hans", tags: ["orthography", "hyphen", "neutral-tone"] },
  // 看看 is a repeat too, and is written solid with a neutral second syllable.
  { hanzi: "看看", pinyin: "kànkan", script: "Hans", tags: ["orthography", "hyphen", "neutral-tone"] },

  // ── Numbers in text ───────────────────────────────────────
  { hanzi: "我有3个苹果。", pinyin: "Wǒ yǒu sān gè píngguǒ.", script: "Hans", tags: ["numbers", "sentence"] },
  { hanzi: "1988年", pinyin: "yī jiǔ bā bā nián", script: "Hans", tags: ["numbers"] },
  { hanzi: "25个", pinyin: "èrshíwǔ gè", script: "Hans", tags: ["numbers", "orthography"] },
  { hanzi: "95%的人", pinyin: "bǎi fēn zhī jiǔshíwǔ de rén", script: "Hans", tags: ["numbers"] },
  { hanzi: "3D打印", pinyin: "sān D dǎyìn", script: "Hans", tags: ["numbers"] },
  // The 量词 after the digits belongs to them, not to the noun behind it: 个人
  // is a common noun and 2个人 is two people. The 汉字 the digits stand for are
  // decoded with the run, so this is the same case as 两个人 written out.
  { hanzi: "我有2个人", pinyin: "wǒ yǒu liǎng gè rén", script: "Hans", tags: ["numbers", "segmentation"] },
  { hanzi: "三个人", pinyin: "sān gè rén", script: "Hans", tags: ["segmentation", "orthography"] },
  // And the words a rule firing on every character after a number would break.
  { hanzi: "5分钟", pinyin: "wǔ fēnzhōng", script: "Hans", tags: ["numbers", "segmentation"] },
  { hanzi: "第三集团军", pinyin: "dìsān jítuánjūn", script: "Hans", tags: ["segmentation"] },

  // ── Sentences ─────────────────────────────────────────────
  { hanzi: "我要去北京玩儿。", pinyin: "Wǒ yào qù Běijīng wánr.", script: "Hans", tags: ["sentence", "erhua", "proper-noun"] },
  { hanzi: "他是中国人。", pinyin: "Tā shì Zhōngguórén.", script: "Hans", tags: ["sentence", "proper-noun"] },
  { hanzi: "这是我的书。", pinyin: "Zhè shì wǒ de shū.", script: "Hans", tags: ["sentence", "particle"] },

  // ── Traditional script ────────────────────────────────────
  { hanzi: "銀行", pinyin: "yínháng", script: "Hant", tags: ["traditional", "polyphone"] },
  { hanzi: "中國", pinyin: "Zhōngguó", script: "Hant", tags: ["traditional", "proper-noun"] },
  { hanzi: "臺灣", pinyin: "Táiwān", script: "Hant", tags: ["traditional", "proper-noun"] },
  { hanzi: "學生", pinyin: "xuésheng", script: "Hant", tags: ["traditional", "neutral-tone"] },
  { hanzi: "長城", pinyin: "Chángchéng", script: "Hant", tags: ["traditional", "proper-noun"] },

  // ── A rule reaching 繁體, which needs a tag to reach it by ──
  // jieba counted 听, 读 and 买 and not 聽, 讀 or 買, so the tag every rule
  // decides on arrives only under one script unless it is carried across.
  { hanzi: "我聽過這首歌。", pinyin: "Wǒ tīngguo zhè shǒu gē.", script: "Hant", tags: ["traditional", "sentence", "rule-override", "neutral-tone"] },
  { hanzi: "我得買點新衣服了。", pinyin: "Wǒ děi mǎi diǎn xīn yīfu le.", script: "Hant", tags: ["traditional", "sentence", "rule-override", "polyphone"] },
  { hanzi: "他錯了", pinyin: "tā cuòle", script: "Hant", tags: ["traditional", "orthography", "particle"] },

  // ── A 繁體 sentence priced like the 简体 one it pairs with ──
  // jieba counted 见, 会 and 过 and not 見, 會 or 過, so a 繁體 run was decoded
  // against costs that made a pair nothing counted cheaper than its own
  // characters. 我見過他 came out `Wǒjiàn guo tā.` and 都會 stayed whole.
  { hanzi: "我見過他。", pinyin: "Wǒ jiànguo tā.", script: "Hant", tags: ["traditional", "sentence", "segmentation", "neutral-tone"] },
  { hanzi: "他們都會來。", pinyin: "Tāmen dōu huì lái.", script: "Hant", tags: ["traditional", "sentence", "segmentation"] },
  { hanzi: "生活卻過得不快樂", pinyin: "shēnghuó què guò de bú kuàilè", script: "Hant", tags: ["traditional", "segmentation", "particle"] },

  // ── A 繁體 capital settled the way its 简体 one is ──────────
  // The proper-noun flag is jieba's and jieba counted 简体, so 華 carried no
  // flag where 华 did and 後 carried one where 后 did not. 李華 came out
  // `Lǐ huá` and 退休後 came out `tuìxiū Hòu`.
  { hanzi: "李華", pinyin: "Lǐ Huá", script: "Hant", tags: ["traditional", "proper-noun", "personal-name"] },
  { hanzi: "退休後", pinyin: "tuìxiū hòu", script: "Hant", tags: ["traditional", "proper-noun"] },

  // ── The simplification merges: traditional disambiguates ───
  { hanzi: "頭髮", pinyin: "tóufa", script: "Hant", tags: ["traditional", "merge"] },
  { hanzi: "發現", pinyin: "fāxiàn", script: "Hant", tags: ["traditional", "merge"] },
  { hanzi: "萬一", pinyin: "wànyī", script: "Hant", tags: ["traditional", "merge"] },
  { hanzi: "乾淨", pinyin: "gānjìng", script: "Hant", tags: ["traditional", "merge"] },
  { hanzi: "幹部", pinyin: "gànbù", script: "Hant", tags: ["traditional", "merge"] },
  { hanzi: "麵包", pinyin: "miànbāo", script: "Hant", tags: ["traditional", "merge"] },
  { hanzi: "後來", pinyin: "hòulái", script: "Hant", tags: ["traditional", "merge"] },

  // ── Hong Kong glyph forms ─────────────────────────────────
  // 常用字字形表 against Taiwan's 教育部標準字體. Same characters, same
  // readings, different standard forms — so each of these must read exactly as
  // its Taiwan spelling does. None of them is a dictionary key: they resolve
  // because the lookup path normalises 繁體 glyph forms. See glyphs.ts.
  { hanzi: "羣眾", pinyin: "qúnzhòng", script: "Hant", tags: ["traditional", "glyph-forms"] },
  { hanzi: "麪包", pinyin: "miànbāo", script: "Hant", tags: ["traditional", "glyph-forms"] },
  { hanzi: "裏面", pinyin: "lǐmiàn", script: "Hant", tags: ["traditional", "glyph-forms"] },
  { hanzi: "衞生", pinyin: "wèishēng", script: "Hant", tags: ["traditional", "glyph-forms"] },
  { hanzi: "鑰匙", pinyin: "yàoshi", script: "Hant", tags: ["traditional", "glyph-forms"] },
  // 温 is excluded from normalisation because it is also a 简体 character. So is
  // 着, which 走着 above already covers — that case is why the rule exists.
  { hanzi: "温度", pinyin: "wēndù", script: "Hans", tags: ["glyph-forms"] },

  // ── Locale readings ───────────────────────────────────────
  { hanzi: "垃圾", pinyin: "lājī", script: "Hans", locale: "zh-CN", tags: ["locale"] },
  { hanzi: "垃圾", pinyin: "lèsè", script: "Hant", locale: "zh-TW", tags: ["locale"] },
  // The compound no source marks. CC-CEDICT annotates 垃圾 and 垃圾桶 and stops,
  // and the decoder prefers the longer word, so 垃圾分類 used to read `lājī` in
  // 國語 and the locale switch looked like it did nothing.
  { hanzi: "垃圾分類", pinyin: "lājīfēnlèi", script: "Hant", locale: "zh-CN", tags: ["locale"] },
  { hanzi: "垃圾分類", pinyin: "lèsèfēnlèi", script: "Hant", locale: "zh-TW", tags: ["locale"] },
  { hanzi: "亞洲", pinyin: "Yàzhōu", script: "Hant", locale: "zh-CN", tags: ["locale", "proper-noun"] },
  // A character's delta that was a choice between its 普通话 senses. 地 is `dì`
  // when it means the ground and `de` as the adverbial particle, in Taipei as
  // much as in Beijing; 都 is `dū` only as the capital city.
  { hanzi: "從容地", pinyin: "cōngróng de", script: "Hant", locale: "zh-TW", tags: ["locale", "particle"] },
  { hanzi: "他都知道", pinyin: "tā dōu zhīdào", script: "Hant", locale: "zh-TW", tags: ["locale", "polyphone"] },
  // A character's delta that was a note on a sense the character never carries
  // on its own. 從 is `zòng` in 侍從 and 從兄弟, all bound forms; the preposition
  // is `cóng` in Taipei as in Beijing.
  { hanzi: "我從北京來", pinyin: "wǒ cóng Běijīng lái", script: "Hant", locale: "zh-TW", tags: ["locale"] },
  { hanzi: "他很會說話", pinyin: "tā hěn huì shuōhuà", script: "Hant", locale: "zh-TW", tags: ["locale"] },
  // 和 is the same shape. CC-CEDICT's `hàn` sits on the conjunction, and
  // 教育部 lists the conjunction under `hé` first with `hàn` as a reading of
  // its own; the standard reading is the one a locale defaults to.
  { hanzi: "他和我", pinyin: "tā hé wǒ", script: "Hant", locale: "zh-TW", tags: ["locale"] },
  // What a real delta looks like beside them: words CC-CEDICT marks no
  // `Taiwan pr.` on, read as 教育部 reads them.
  { hanzi: "下星期見", pinyin: "xiàxīngqí jiàn", script: "Hant", locale: "zh-TW", tags: ["locale"] },
  { hanzi: "這很危險", pinyin: "zhè hěn wéixiǎn", script: "Hant", locale: "zh-TW", tags: ["locale"] },
];
