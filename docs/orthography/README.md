# Orthography

PinyinJS applies word spacing, capitalisation and punctuation after selecting readings. For example, 我要去北京玩儿。becomes `Wǒ yào qù Běijīng wánr.`.

```ts
convert(dictionary, "我要去北京玩儿。"); // "Wǒ yào qù Běijīng wánr."
```

In this example, 北京 forms one word and is capitalised as a place name. 儿 becomes an r-suffix on `wán`. The rules implement parts of the pinyin orthography standard, GB/T 16159-2012.

Set `grouping: false` to disable word grouping. Capitalisation and apostrophes have separate [options](../options/).

## Word spacing (分词连写)

The decoder finds words. The orthography pass then decides which neighbouring words should be joined or separated in written pinyin.

```ts
convert(dictionary, "他看了"); // "tā kànle", aspect particle attaches
convert(dictionary, "我了解了。"); // "Wǒ liǎojiě le.", sentence-final 了 stands alone
convert(dictionary, "走着"); // "zǒuzhe"
convert(dictionary, "我的"); // "wǒ de", 的 stands alone
convert(dictionary, "桌子"); // "zhuōzi", suffix attaches to its stem
convert(dictionary, "现代化"); // "xiàndàihuà"
convert(dictionary, "一个人"); // "yī gè rén", measure word separates
convert(dictionary, "南京市"); // "Nánjīng Shì", place generic separates
convert(dictionary, "南京市", { grouping: false }); // "Nánjīngshì"
```

The implemented rules cover:

- the aspect particles 了, 着 and 过 attaching to the word in front, except a
  了 that closes a clause (see [sentence-final 了](#sentence-final-了))
- the 繁體 著 attaching wherever it reads `zhe` (jieba tags it as the noun 著
  `zhù`)
- a `k`-tagged suffix attaching to its stem
- the generic half of an administrative place name, where the word is tagged
  `ns` **and** the part before the generic is itself a dictionary entry
- numbers and dates written in 汉字 (see [numbers and dates](#numbers-and-dates))
- a numeral written apart from its measure word, and 第 joined to its number
  with a hyphen (see [measure words and ordinals](#measure-words-and-ordinals))
- 什么, 一下 and 一会儿 written apart from the verb of a set phrase (see
  [set phrases](#set-phrases))
- the compass 东西 written as one word (see [the compass 东西](#the-compass-东西))

The second condition prevents incorrect place-name splits. For example, 上山下乡 is tagged `ns`, but it should remain one word.

### The curated list

A curated word list handles spacing that cannot be determined reliably from these rules:

```ts
convert(dictionary, "不是"); // "bù shì"
convert(dictionary, "黄河"); // "Huáng Hé"
convert(dictionary, "中国人"); // "Zhōngguórén"
convert(dictionary, "他说的确实在理。"); // "Tā shuō de quèshí zàilǐ."
```

These entries require word-specific handling:

| Wanted               | Why no rule reaches it                                           |
| -------------------- | ---------------------------------------------------------------- |
| 不是 `bù shì`        | jieba tags it `c`, the same tag as 不但 `bùdàn`                  |
| 黄河 `Huáng Hé`      | 青海 is `Qīnghǎi` and 上海 is `Shànghǎi`; nothing separates them |
| 中国人 `Zhōngguórén` | no suffix tag marks 人, and the decode splits it                 |
| 在理 `zàilǐ`         | only the full tier holds it, and the decode reads 在 and 理      |

The list writes 在理 as one word wherever the decode gives 在 and 理 side by side. In 他在理头发 that is wrong (`zàilǐ tóufa`). Neither the corpus nor the 例句 hold a case of it.

A name divided from its generic (黄河, 长江 and the rest of 6.3.1) is divided only where it stands alone. Before another proper noun it is the specific of a larger name, and stays one word:

```ts
convert(dictionary, "长江"); // "Cháng Jiāng"
convert(dictionary, "南京市长江大桥"); // "Nánjīng Shì Chángjiāng Dàqiáo"
convert(dictionary, "长江黄河"); // "Cháng Jiāng Huáng Hé", two names
```

The verb and complement of 还给 are both one syllable, and the standard joins them (`huángěi`). The decode reads 还给 as one word, so it needs no entry. Where 还 means _also_, as in 他还给我食物, the decode still reads it `huán`, and the spacing follows that reading.

Words outside the list use the general rules:

```ts
convert(dictionary, "不但"); // "bùdàn"
convert(dictionary, "大米"); // "dàmǐ"
convert(dictionary, "青海"); // "Qīnghǎi"
```

<a id="why-splitting-is-harder-than-joining"></a>

### Splitting dictionary words

A dictionary entry provides evidence that its characters form one word. Splitting it requires a specific orthographic rule or an entry in the curated list. Adjacent decoded words can also be joined when spelling rules require it.

### Numbers and dates

The decode cuts a number wherever the dictionary holds a word, so 二十三号 comes out of it as 二十 and 三号. The orthography pass writes it again:

```ts
convert(dictionary, "今天二十三号。"); // "Jīntiān èrshísān hào."
convert(dictionary, "一千年前……"); // "Yīqiān nián qián……"
convert(dictionary, "二零二六年十二月二十五日"); // "èr líng èr liù nián shí'èryuè èrshíwǔ rì"
convert(dictionary, "我三周之后回来。"); // "Wǒ sān zhōu zhīhòu huílai."
convert(dictionary, "今天几号？"); // "Jīntiān jǐ hào?"
convert(dictionary, "2026年12月8号"); // "èr líng èr liù nián shí'èryuè bā hào"
```

A number with a place in it (十, 百, 千, 万 or 亿) is one word (正词法 6.1.5). A year or a string with a zero in it is read digit by digit, and each digit is a word. 月 joins the number to make a month, as 十二月 is `shí'èryuè`. 号, 日, 周 and 年 are written apart from the number before them. 几 asks for a number and is written apart from 号 and from 月.

Some words stay as the dictionary has them. 千年 on its own and 四周 (all around, as in 看了看四周) keep one word. Two neighbouring digits, as in 三四年 and 两三年, give a range and are left as the decode cut them. 九八年 is the year 98 and is read digit by digit.

### Sentence-final 了

6.1.2.2 writes a 了 that ends a sentence apart from the verb before it. That 了 is the modal particle as well as the aspect marker. A 了 anywhere else attaches:

```ts
convert(dictionary, "我得走了。"); // "Wǒ děi zǒu le."
convert(dictionary, "他看了三本书。"); // "Tā kànle sān běn shū."
convert(dictionary, "我累了，你呢？"); // "Wǒ lèi le, nǐ ne?"
convert(dictionary, "你吃了吗？"); // "Nǐ chī le ma?"
convert(dictionary, "他看了"); // "tā kànle"
```

A 了 closes its clause in two positions. The first is the last word before 。, ！, ？, a comma, a semicolon or a colon (a closing quotation mark may stand between them), or before an ellipsis that ends the text. The second is in front of a modal particle or a tag question that ends the run (吗, 吧, 呢, 啊, 没有). The standard prints both, in 有的人死了， (`Yǒude rén sǐ le,`) and 听明白了吗？ (`Tīng míngbai le ma?`).

A run that ends on 了 with no punctuation after it gives no sign of where the clause ends. There the 了 attaches to a word jieba tags a verb or an adjective and stays apart from anything else, as the standard's 讨论并通过了 (`tǎolùn bìng tōngguòle`) does.

### What a particle attaches to

jieba gives each word one tag, and many common verbs carry a noun or preposition tag (给 is `p`, 问 and 整理 are `n`, 等 is `u`). A 了, a 着 read `zhe` or a 过 read `guo` attaches to the word in front whatever its tag. The exceptions are a pronoun, a time word, a count, a name, a conjunction and another particle:

```ts
convert(dictionary, "他给了我一本书。"); // "Tā gěile wǒ yī běn shū."
convert(dictionary, "我等着你。"); // "Wǒ děngzhe nǐ."
convert(dictionary, "他闭上了眼睛。"); // "Tā bìshangle yǎnjing."
```

上 and 下 join a one-syllable verb in front where a 了 follows them, as 闭上了 does. A 过 read `guò` attaches only to a word tagged a verb, since after anything else it is likely the verb _to pass_.

Over the 22,734 Tatoeba sentences that hold 了, 着 or 过, these rules change 2,761 conversions in the full tier.

### Measure words and ordinals

6.1.3 writes a numeral apart from its measure word, and joins 第 to the number after it with a hyphen:

```ts
convert(dictionary, "我们一起吃一顿饭。"); // "Wǒmen yīqǐ chī yī dùn fàn."
convert(dictionary, "一个人"); // "yī gè rén"
convert(dictionary, "第一天"); // "dì-yī tiān"
convert(dictionary, "第二次"); // "dì-èr cì"
convert(dictionary, "第十二"); // "dì-shí'èr"
convert(dictionary, "一些"); // "yīxiē", one word
convert(dictionary, "第三方"); // "dìsānfāng", one word
```

The dictionary holds many of these pairs as words (一顿, 一只, 第一), and jieba tags the measure characters inconsistently (顿 as a measure word, 只 as an adverb, 条 as a noun). The rule therefore uses a list of measure words. A two-character word splits where it is a numeral from 一 to 十, 两 or 几, followed by a listed measure word. 二 is left out, since a count of two takes 两 and 二次 is _secondary_. Measure words that form another word with 一 are left off the list (一口, 一道, 一行, 一面, 一手, 一方, and 分, because of 十分), and 一些, 一点, 一下, 一切 and 四声 are kept whole. 年, 号, 日 and 周 belong to the [number rules](#numbers-and-dates).

A 第 word is cut when the rest of it is a number, or a number and a listed measure word. A bare 第 before a number word takes the hyphen too. 第一百五十六 comes from the decode as 第一 and 百五十六, and is left as it was (`dìyī bǎiwǔshíliù`), since a hyphen there would change the 一 to the `yī` of 一百.

A longer number splits from its measure word in the same way. The dictionary holds 十二个 and 十二层 as words, and the decode cuts 十二级 as 十 and 二级. After a number that ends in a place (十, 百, 千, 万, 亿), a digit belongs to the number, and the measure word after it stands apart. 级 counts as a measure word there, and so do the ones left off the list above:

```ts
convert(dictionary, "十二个人"); // "shí'èr gè rén"
convert(dictionary, "十二级台风"); // "shí'èr jí táifēng"
convert(dictionary, "十一口人"); // "shíyī kǒu rén"
convert(dictionary, "二级"); // "èrjí", no number in front
```

多 after a number makes it a rough one, and the measure word after it is written apart as well (6.1.5.6). The measure word 个 takes its fourth tone after any number, where the dictionary reads 几个 and 多个 with a toneless 个:

```ts
convert(dictionary, "一百多个"); // "yībǎi duō gè"
convert(dictionary, "三十多年"); // "sānshí duō nián"
convert(dictionary, "十多个人"); // "shí duō gè rén"
convert(dictionary, "几个人"); // "jǐ gè rén"
convert(dictionary, "多年以来"); // "duōnián yǐlái", no number in front
```

Over 29,537 Tatoeba sentences this changes 71. Most are 几个, which was `jǐ ge`.

Over the 88,866 corpus lines the numeral rule changes 4,632 words in the standard tier and 4,569 in the full tier, and the ordinal rule 763 and 748. A sample of 60 numeral splits held no errors. The errors found by searching are adverbs: 一头撞到车窗上 (_headlong_) is written `yī tóu`.

### Set phrases

jieba tags 干什么 and 没什么 `l`, a set phrase, and the full tier holds phrases with no tag at all, such as 等一会儿. The decode reads each as one word. GB/T 16159 writes the pronoun 什么 and the verbal measures 一下 and 一会儿 apart from the verb in front:

```ts
convert(dictionary, "你在干什么？"); // "Nǐ zài gàn shénme?"
convert(dictionary, "没什么"); // "méi shénme"
convert(dictionary, "为什么"); // "wèishénme", tagged a pronoun
```

`--tier full` writes 等一会儿 as `děng yīhuìr` by the same rule. The part in front has to be a dictionary word. Over the corpus the rule changes 103 phrases in each tier (all 没什么 and 干什么), and 14 more in the full tier (等一会儿). All are corrections.

### The compass 东西

The decode takes 东西 apart where it names the two directions (see [东西 as east and west](../converting/#dongxi-as-directions)). The orthography pass joins the two characters back into one word with no capital, the way the dictionary writes 南北:

```ts
convert(dictionary, "这条路是东西走向的。"); // "Zhè tiáo lù shì dōngxī zǒuxiàng de."
```

A 东 beside a 西 comes only from that rule. Elsewhere the decode reads the word 东西.

## Reduplication (重叠)

GB/T 16159-2012 5.4 writes a doubled syllable and an AABB reduplication as one word. A doubled two-syllable word is two words. (The 1996 edition wrote a hyphen in both AABB and ABAB.)

```ts
convert(dictionary, "干干净净"); // "gāngānjìngjìng"
convert(dictionary, "来来往往"); // "láiláiwǎngwǎng"
convert(dictionary, "年年"); // "niánnián"
convert(dictionary, "说说"); // "shuōshuo"
convert(dictionary, "研究研究"); // "yánjiū yánjiū"
convert(dictionary, "请你休息休息。"); // "Qǐng nǐ xiūxi xiūxi."
```

Most reduplications are dictionary words and decode whole. The AABB rule joins the ones the decode cut through a half, such as 来来往往 (来, 来 and 往往). The doubled-syllable rule joins the same character decoded twice when jieba tags it a verb, adjective, noun, numeral or measure word. A doubled verb reads its second syllable in the neutral tone.

An AABB the decode cut apart reads each half as the word it doubles does. 漂漂亮亮 doubles 漂亮 `piàoliang`, and the decode reads its first 漂 as the verb `piāo`. A syllable the word says without a tone takes its tone back, as 6.5 prints it:

```ts
convert(dictionary, "漂漂亮亮"); // "piàopiàoliàngliàng"
```

Two words of two characters each stay apart, and so do two digits:

```ts
convert(dictionary, "爸爸妈妈"); // "bàba māma", two words
convert(dictionary, "一九九八年"); // "yī jiǔ jiǔ bā nián"
```

<a id="成语-from-a-list"></a>

### Idiom hyphenation

Four-syllable idioms (成语) take a hyphen when they consist of two independent two-syllable units. A curated list identifies these idioms:

```ts
convert(dictionary, "风平浪静"); // "fēngpíng-làngjìng"
convert(dictionary, "千军万马"); // "qiānjūn-wànmǎ"
convert(dictionary, "一模一样"); // "yīmú-yīyàng"
convert(dictionary, "千軍萬馬"); // "qiānjūn-wànmǎ", either script
convert(dictionary, "不亦乐乎"); // "bùyìlèhū", cannot be halved
convert(dictionary, "目不转睛"); // "mùbùzhuǎnjīng", 目 ｜ 不转睛
```

Two dictionary matches alone cannot establish this boundary. That test also matches phrases requiring a space and misses some examples specified by the standard.

The list contains 122 idioms in both scripts and covers 15.2% of the four-character `i`-tagged idioms in the measured corpus. 一模一样 is listed as well and is tagged `l`. Unlisted idioms retain the spacing produced by the general rules.

## Long compounds

GB/T 16159-2012 5.3 writes a name of four syllables or more by its words. The dictionary holds many of these as one entry:

```ts
convert(dictionary, "无缝钢管"); // "wúfèng gāngguǎn"
convert(dictionary, "环境保护规划"); // "huánjìng bǎohù guīhuà"
convert(dictionary, "研究生院"); // "yánjiūshēngyuàn", 研究生 is a word
```

A four-character entry tagged `n` or `nz` divides in two where both halves are dictionary words with a frequency of their own and no three characters of it make a word. A longer entry tagged `n`, `l` or untagged divides at the cut whose rarer part is commonest, and each part divides again by the same test. Entries tagged `i` are left to the [idiom list](#成语-from-a-list).

### Set phrases

6.1.12 writes a four-syllable 成语 as one word and every other 熟语 by its words. The dictionary holds thousands of sayings and phrases as single entries. An entry of five characters or more that is tagged a set phrase, tagged an idiom or has no tag is decoded again without the entry itself, and divided where that decode puts its word boundaries:

```ts
convert(dictionary, "为人民服务"); // "wèi rénmín fúwù"
convert(dictionary, "团结就是力量"); // "tuánjié jiùshì lìliang"
convert(dictionary, "一个接一个"); // "yī gè jiē yī gè"
convert(dictionary, "布尔什维克"); // "bù'ěrshíwéikè", a transliteration
convert(dictionary, "乐观主义者"); // "lèguānzhǔyìzhě", a noun and its suffix
```

The readings stay the entry's own. Three conditions keep an entry whole. Words of two characters or more have to be at least as many as the single characters, which keeps a transliteration together. The last part has to be longer than one character, since a lone character at the end is usually a suffix. No part may be five characters or longer, because such a part is another entry for the same saying (毛出在羊身上 inside 羊毛出在羊身上). Nouns are left to the compound rule above.

Over 29,537 Tatoeba sentences the rule changes 40. The largest group is 打高尔夫球 (`dǎ gāo'ěrfūqiú`, 11 sentences), and the rest are sayings such as 山中无老虎 and 天下没有不散的宴席. One phrase comes out worse than a reader would write it: 大规模杀伤性武器 is `dàguīmó shāshāng xìng wǔqì`, with 性 apart.

### Prefixes and suffixes

5.5 writes a one-syllable prefix or suffix solid with its word. The dictionary holds the common ones (副部长, 非金属, 科学性), and these rules join the rest:

```ts
convert(dictionary, "副总工程师"); // "fùzǒnggōngchéngshī"
convert(dictionary, "非业务人员"); // "fēiyèwù rényuán"
convert(dictionary, "反弹道导弹"); // "fǎndàndào dǎodàn"
convert(dictionary, "鱼腥草素"); // "yúxīngcǎosù"
convert(dictionary, "脚印儿"); // "jiǎoyìnr"
convert(dictionary, "一副手套"); // "yī fù shǒutào", a measure word
```

副, 非 and 反 join a common noun of two characters or more. 副 after a numeral or a demonstrative is a measure word, and 非 in the frame 非…不可 is left alone. So is the 非 that means _is not_ in a saying, between a noun or an adjective and a noun that ends the clause (客气非朋友 `kèqi fēi péngyou`). 素 joins a noun in front of it. An 儿化 ending joins the word in front where the characters without the 儿 make a tagged word, as 脚印 does. 点儿 is the exception, since 要点儿 is 要 and 点儿.

The standard lists 总, 超, 老, 无 and 半 as prefixes too. Each is also a word of its own before a noun (always, to exceed, old, to lack, half), and they are joined only where the dictionary holds the word. 手 in 拖拉机手 stays apart for the same reason (`tuōlājī shǒu`).

## Numbers

A number up to 100 is one word. Above that, each of 百, 千, 万 and 亿 closes a word (6.1.5.1). A rough number takes a hyphen between its two digits, and 第 takes one before its number:

```ts
convert(dictionary, "三百五十六"); // "sānbǎi wǔshíliù"
convert(dictionary, "第三百五十六"); // "dì-sānbǎi wǔshíliù"
convert(dictionary, "两三年"); // "liǎng-sān nián"
convert(dictionary, "三分之一"); // "sān fēn zhī yī"
```

The dot between the month and the day of a date becomes a hyphen, as 6.1.5 writes 一二·九. The characters either side of it have to be Han numerals:

```ts
convert(dictionary, "一二·九"); // "yī-èr-jiǔ"
```

Numbers read from Arabic numerals are cut the same way (see [numerals](../numerals/)).

## Function words and complements

各, 每, 某, 本 and 该 are written apart from the noun or measure word after them (6.1.4.2). A verb and a one-syllable complement are one word, and 着 between two verbs attaches to the first (6.1.2):

```ts
convert(dictionary, "各国"); // "gè guó"
convert(dictionary, "每年"); // "měi nián"
convert(dictionary, "选为"); // "xuǎnwéi"
convert(dictionary, "走着瞧"); // "zǒuzhe qiáo"
convert(dictionary, "慢慢地走"); // "mànmàn de zǒu"
convert(dictionary, "改写为"); // "gǎixiě wéi"
convert(dictionary, "快点儿"); // "kuài diǎnr"
```

A verb of two syllables and its complement are two words. 为 after such a verb still reads `wéi` where the verb ends in a character from the list of verbs 为 completes (写, 选, 变, 化 and others). 点儿 is written apart from a one-syllable adjective (6.1.3), which divides the adverbs 快点儿 and 早点儿 that jieba holds. 有点儿 and 差点儿 stay whole.

A 离合词 keeps its readings across a count in 次, 回, 遍 or 趟, and a 过 inside one is the toneless aspect marker:

```ts
convert(dictionary, "理过三次发"); // "lǐguo sān cì fà"
```

Each rule works from a short list of characters and the part-of-speech tags. None of them consults the sentence.

## Interjections (叹词)

啊, 嗯 and 哼 standing alone between punctuation marks are interjections. Inside a longer run 啊 is the toneless particle and 哼 the verb `hēng`:

```ts
convert(dictionary, "啊"); // "ā"
convert(dictionary, "啊！真美！"); // "À! Zhēn měi!"
convert(dictionary, "啊？你说什么"); // "Á? Nǐ shuō shénme"
convert(dictionary, "嗯，你说什么？"); // "Ńg, nǐ shuō shénme?"
convert(dictionary, "哼，走着瞧吧！"); // "Hng, zǒuzhe qiáo ba!"
convert(dictionary, "好啊！"); // "Hǎo a!"
```

5.1 and 6.1.10 print these spellings. 啊 takes `à` before an exclamation mark, `á` before a question mark and `ā` otherwise, following the uses the 现代汉语词典 gives each tone. Every reading comes from the alternates the dictionary lists for the character. Over 29,537 Tatoeba sentences the rule changes 28.

## Toneless 方位词

里 after a noun is written without a tone, and so is the 面 of a two-syllable 方位词 (上面, 下面, 前面, 后面, 里面, 外面):

```ts
convert(dictionary, "河里"); // "hé li"
convert(dictionary, "火车上面"); // "huǒchē shàngmian"
convert(dictionary, "河里面"); // "hé lǐmian"
convert(dictionary, "河里面", { tonelessLocalisers: false }); // "hé lǐmiàn"
convert(dictionary, "三里路"); // "sān lǐ lù", a measure
convert(dictionary, "这里"); // "zhèlǐ", a word
```

The standard prints 河里 `hé li`, 商店里 `shāngdiàn li`, 上面 `shàngmian`, 外面 `wàimian` and 里面 `lǐmian`. It is inconsistent with itself here. It prints 前面 `qiánmiàn` once, and the one word 心里 as `xīnlǐ`. The default follows the larger group, and a word the dictionary holds (心里, 家里) keeps the dictionary's reading. The dictionary's own sources disagreed about 面 from word to word (后面 was `hòumian` and 上面 `shàngmiàn`).

上 after a noun keeps its tone. The standard prints 山上 `shān shàng` and 永定河上 `Yǒngdìng Hé shàng`, against one 大街上 `dàjiē shang`.

`tonelessLocalisers: false` keeps the dictionary's tones. `locale: "zh-TW"` keeps them as well. `check` accepts either spelling. Over 29,537 Tatoeba sentences the default changes 632, all of them a 里 after a noun or one of the six words in 面.

## Capitals

```ts
convert(dictionary, "银行"); // "yínháng", not "Yínháng"
convert(dictionary, "我要去北京。"); // "Wǒ yào qù Běijīng."
convert(dictionary, "李华"); // "Lǐ Huá"
convert(dictionary, "长江"); // "Cháng Jiāng"
convert(dictionary, "你好，世界"); // "nǐ hǎo, shìjiè"
```

Dictionary-marked proper nouns are capitalised. Sentence-initial capitalisation requires sentence punctuation in the input. A comma does not start a new sentence. An ellipsis at the end of the input counts as sentence punctuation, so 不好意思…… is `Bùhǎoyìsi……`. An ellipsis inside a line is a pause, and the text after it takes no capital.

Proper-noun flags come from jieba tags (`nr` for people, `ns` for places, `nt` for organisations and `nz` for other names). CC-CEDICT entries with lowercase readings can remove the flag. PinyinJS has no general name recogniser. A short list of common surnames gives a capital to a character before a title (see [a lone character is a name only beside one](#a-lone-character-is-a-name-only-beside-one)).

Only definitions with their own meaning can remove a proper-noun flag. Cross-references are excluded from that check. For example, the capitalised reference from 长寿 to 长寿区 describes the district, while the lowercase entry for 长寿 describes longevity.

```ts
convert(dictionary, "祝你健康长寿。"); // "Zhù nǐ jiànkāng chángshòu."
convert(dictionary, "长寿区在重庆。"); // "Chángshòu Qū zài Chóngqìng."
convert(dictionary, "我们的友谊很深。"); // "Wǒmen de yǒuyì hěn shēn."
```

This removed flags from 118 keys, including 友谊, 温泉 and 白云. It corrected about two thirds of the affected corpus cases. It can also remove a needed capital when a longer place name is missing from the dictionary, such as 青山公路.

Bound forms are excluded from the check in the same way. CC-CEDICT marks the capitalised senses of 美 as `(bound form)` (the 美 of 美元 and 中美), and the lowercase sense is beautiful. A bare 美 is lowercase, and words that contain it keep their own flag.

```ts
convert(dictionary, "她很美。"); // "Tā hěn měi."
convert(dictionary, "我去过美国。"); // "Wǒ qùguo Měiguó."
```

The same applies to 奥, whose capitalised senses (Austria and the Olympics) are bound forms too. A transliterated name that starts with 奥 and has no dictionary entry loses its first capital, as in 奥布莱恩 (`ào Bùlái'ēn`). 美 for the US loses its capital where it stands alone, as in 驻美 and 美日.

If all senses are cross-references, their capitalisation is used. This applies to 2,347 flagged keys, including 三亚, 上饶 and 三门峡.

Single-character names require an additional frequency check. A character must occur more often at the start of names than in ordinary words, including its standalone occurrences. This helps distinguish a surname such as 李 from a common word that can also be a surname, such as 连.

```ts
convert(dictionary, "他连再见也不说"); // "tā lián zàijiàn yě bù shuō"
convert(dictionary, "这周我一直在工作"); // "zhè zhōu wǒ yīzhí zài gōngzuò"
convert(dictionary, "他很帅"); // "tā hěn shuài"
```

The check retains 243 of 511 single-character flags. A common character can still pass it when it starts names often, as 福 and 毛 do. Such a character takes its capital only next to a name (see [a lone character is a name only beside one](#a-lone-character-is-a-name-only-beside-one)).

A word that jieba tags as a name and CC-CEDICT does not hold at all has no lowercase sense to remove the flag. Such a word keeps it only if its first character passes the same check, or if it opens with a word that CC-CEDICT capitalises. 小姑娘, 老先生 and 黑狗 lose the flag. 梁山伯 keeps it on 梁, and 肯塔基州 keeps it on 肯塔基.

```ts
convert(dictionary, "她只是个小姑娘"); // "tā zhǐshì gè xiǎogūniáng"
convert(dictionary, "我有一只黑狗"); // "wǒ yǒu yī zhī hēigǒu"
convert(dictionary, "梁山伯"); // "Liángshānbó"
convert(dictionary, "肯塔基州"); // "Kěntǎjī Zhōu"
```

This removed the flag from 6,284 keys. About one in eight is a real name. Some start with a character that also opens ordinary words (琵琶湖, 祝英台, 何仙姑), and some are an administrative place whose own name has no entry (闸北区, 胶南市). The names found in the Chinese Boost 例句 and Tatoeba (长岛, 静安寺, 琵琶湖 and a few more) are listed in `src/dictionary/kept-names.ts` and keep the flag.

jieba also tags hundreds of 成语 and longer sayings `nr`, and their first characters (瑞, 廖, 东, 云) start names often enough to pass. A word tagged `nr` of four characters or more therefore keeps the flag only if it holds a shorter word that CC-CEDICT capitalises, wherever that word sits. 公孙大娘 keeps it on 公孙. 瑞雪兆丰年 holds 瑞雪 and 丰年, which CC-CEDICT writes in lower case, and loses it.

```ts
convert(dictionary, "没有大将，廖化作先锋。"); // "Méiyǒu dàjiàng, liàohuàzuòxiānfēng."
convert(dictionary, "侯门深似海"); // "hóuménshēnsìhǎi"
convert(dictionary, "公孙大娘"); // "Gōngsūndàniáng"
convert(dictionary, "东沙群岛"); // "Dōngshāqúndǎo"
```

This removed the flag from 1,039 keys. Places and organisations are read the old way (东沙群岛 and 秦山核电站 hold no capitalised word either), and the few people among the 1,039 (斯琴高娃, 乌孙公主) are listed in `src/dictionary/kept-names.ts`.

A given name that no source lists decodes a character at a time. 文东 came out `Wén Dōng`, with 东 flagged as a place, and 小美的 lost its 美 to 美的, the company Midea, and read the 的 `dí`. The given names found in the Chinese Boost graded reading are listed in `src/dictionary/given-names.ts`, which enters each as a person's name, one word with one capital:

```ts
convert(dictionary, "文东今天来了。"); // "Wéndōng jīntiān lái le."
convert(dictionary, "小美的妈妈生病了。"); // "Xiǎoměi de māma shēngbìng le."
convert(dictionary, "拉胡尔来了。"); // "Lāhú'ěr lái le."
```

Each is entered at a count of 100, within the range jieba counts the given names it does list. That is enough to keep 小美 whole against 美的 and to leave 美国兴起 as 美国 兴起. 新雨 and 爱雪 are names in the same series and are not listed, since 一场新雨 (_a fresh rain_) and 我爱雪 (_I love snow_) took them.

`Lǐ Huá` is produced from two individually flagged characters because 李华 has no dictionary entry. The result follows dictionary tags, without recognising the full text as a person's name.

Names whose characters lack the flag may remain lowercase. This affects 42 of the first hundred surnames in 百家姓. 华 loses its capital as well, because the character beside it is no name:

```ts
convert(dictionary, "李华"); // "Lǐ Huá"
convert(dictionary, "钱华"); // "qián huá", 钱 is not flagged
convert(dictionary, "孙华"); // "sūn huá"
convert(dictionary, "錢華"); // "qián huá", the same gap in 繁體
```

Check name capitalisation when presenting converted text to readers.

Simplified and traditional forms share proper-noun flags derived from jieba. See [shared tags and counts](../scripts-and-locales/#tags-frequency-and-names).

Incorrect source tags can also cause unwanted capitals. jieba tags 美梦 as `nz`, and 美 starts more names than ordinary words, producing `Měimèng`. CC-CEDICT only holds 新店 as a district of New Taipei, so 新店开张 is `Xīndiàn kāizhāng`.

### The parts of a proper name are written apart

```ts
convert(dictionary, "齐白石"); // "Qí Báishí"
convert(dictionary, "司马迁"); // "Sīmǎ Qiān", a compound surname
convert(dictionary, "马克思"); // "Mǎkèsī", a transliteration, left whole
convert(dictionary, "北京大学"); // "Běijīng Dàxué"
convert(dictionary, "上海交通大学"); // "Shànghǎi Jiāotōng Dàxué"
```

GB/T 16159 section 5.1 separates surnames from given names and proper names from generic terms. Each part is capitalised.

The decoder returns dictionary names such as 齐白石 and 北京大学 as single words. The orthography pass can then [split those words](#why-splitting-is-harder-than-joining) at boundaries recorded by CC-CEDICT.

The boundary comes from the entry itself. Surname or generic-term lists cannot reliably distinguish names such as 齐白石 from transliterations such as 马克思, or find every boundary in an organisation name.

Capital letters in CC-CEDICT's pinyin identify the boundaries:

| Entry        | CC-CEDICT pinyin                   | Divides at           |
| ------------ | ---------------------------------- | -------------------- |
| 齐白石       | `Qi2 Bai2 shi2`                    | 齐 ｜ 白石           |
| 司马迁       | `Si1 ma3 Qian1`                    | 司马 ｜ 迁           |
| 北京大学     | `Bei3 jing1 Da4 xue2`              | 北京 ｜ 大学         |
| 上海交通大学 | `Shang4 hai3 Jiao1 tong1 Da4 xue2` | 上海 ｜ 交通 ｜ 大学 |
| 马克思       | `Ma3 ke4 si1`                      | nothing, one word    |

This handles compound surnames, generic terms and transliterated names according to the source entry.

Every recorded boundary is applied. Among tagged entries with boundaries, 48% of organisations (`nt`) and 1.6% of people (`nr`) have more than one boundary.

Only `nr` and `nt` entries use this rule, with two additions for people:

- jieba tags some famous people `nrfg` (郑和, 祖冲之, 习近平). These are proper nouns where CC-CEDICT capitalises a sense, and they divide like `nr`. The tag also covers 刘家 and 庄稼人, which CC-CEDICT writes in lower case and which stay that way.
- CC-CEDICT lists people jieba lacks, such as 沈括 `Shen3 Kuo4` and 张角 `Zhang1 Jue2`. An entry with no tag divides where it states one boundary, that boundary falls after a listed surname, and the given name has one or two characters.

```ts
convert(dictionary, "郑和"); // "Zhèng Hé"
convert(dictionary, "沈括"); // "Shěn Kuò"
convert(dictionary, "习近平"); // "Xí Jìnpíng"
```

Some names are entered in one piece. 祖冲之 is `Zu3 chong1 zhi1` and 敖闰 is `Ao2 run4`. Their English spells them as two words ("Zu Chongzhi", "Ao Run"), and the dictionary build takes the boundary from there when the first word is a listed surname. A title in place of the given name keeps the entry whole (雷公, "Lei Gong or Duke of Thunder"). 马克思 is `Ma3 ke4 si1` as well, and its English is "Marx".

```ts
convert(dictionary, "祖冲之"); // "Zǔ Chōngzhī"
convert(dictionary, "马克思"); // "Mǎkèsī"
```

The other tags stay out:

| Tag  | With a boundary | Why not                                                                                                              |
| ---- | --------------: | -------------------------------------------------------------------------------------------------------------------- |
| `ns` |           5,341 | the [place rule](#word-spacing-分词连写) has its own measured condition, and 美德 `Mei3 De2` is also `měidé`, virtue |
| `nz` |             346 | 第二次世界大战 is `Di4 er4 Ci4 Shi4 jie4 Da4 zhan4`, which divides after 第二                                        |

Across 88,866 lines from Tatoeba and Chinese Wikipedia, the rule applied 548 times to 221 distinct words. These included 304 personal names and 244 organisations.

An abbreviation of two or more names takes a hyphen between them (6.2.2), and one that CC-CEDICT capitalises a character at a time is joined where the characters are no names of their own:

```ts
convert(dictionary, "京广线"); // "Jīng-Guǎng Xiàn"
convert(dictionary, "中共中央"); // "Zhōnggòng Zhōngyāng"
convert(dictionary, "中华人民共和国"); // "Zhōnghuá Rénmín Gònghéguó"
```

Known source-data errors include:

- Transliterated names marked as Chinese names. CC-CEDICT's capitalisation makes 白求恩 (Bethune) become `Bái Qiú'ēn`.
- Missing proper-noun tags. 周恩来 is tagged `t` and never reaches this rule.
- Untagged entries that are abbreviations. CC-CEDICT writes 苏超 (the Scottish Premiership) `Su1 Chao1`, and 苏 is a surname, so it becomes `Sū Chāo`. 马面, a guardian of the underworld, divides the same way.

### 老王 is Lǎo Wáng

```ts
convert(dictionary, "我去把老王找来。"); // "Wǒ qù bǎ Lǎo Wáng zhǎo lái."
convert(dictionary, "那是小李的书。"); // "Nà shì Xiǎo Lǐ de shū."
```

The prefixes 老 and 小 are written separately and capitalised when they precede a single-character word marked as a proper noun.

The dictionary also marks 毛 standing alone as a proper noun, the surname Máo. After a word written in numerals it is a tenth of a yuan and takes no capital:

```ts
convert(dictionary, "一斤四元五毛"); // "yī jīn sì yuán wǔ máo"
convert(dictionary, "他姓毛"); // "tā xìng Máo"
```

大 is excluded because it often acts as an ordinary adjective. In 88,866 corpus lines, the 老 and 小 rule matched 38 forms of address across 12 distinct pairs, including 小王, 小李 and 老王.

### A lone character is a name only beside one

```ts
convert(dictionary, "这只小猫的毛是雪白的。"); // "Zhè zhī xiǎomāo de máo shì xuěbái de."
convert(dictionary, "天上的云很白。"); // "Tiānshàng de yún hěn bái."
convert(dictionary, "我们往东走。"); // "Wǒmen wǎng dōng zǒu."
convert(dictionary, "王先生来了。"); // "Wáng xiānsheng lái le."
convert(dictionary, "他们叫他吉姆。"); // "Tāmen jiào tā Jí mǔ."
convert(dictionary, "马奶奶见了冯奶奶"); // "Mǎ nǎinai jiànle Féng nǎinai"
convert(dictionary, "郑板桥嫁女"); // "Zhèng Bǎnqiáo jiànǚ"
convert(dictionary, "这两本都是宋本。"); // "Zhè liǎng běn dōu shì Sòng běn."
convert(dictionary, "我看见熊妈妈。"); // "Wǒ kànjiàn xióng māma."
```

The dictionary flags 186 characters standing alone as proper nouns (毛, 云, 东, 江, 王 and 熊 among them). The flag says that the words a character begins are mostly names. In running text the same character is usually the ordinary word (hair, a cloud, east, a river, a king, a bear).

A one-character word keeps its capital where the words around it mark a name:

- 老, 小 or 姓 in front of it (老王, 他姓毛)
- a title after it, such as 先生, 老师, 氏 or a kinship term like 奶奶, directly or after a one-character given name (王先生, 王奶奶, 李民先生)
- a proper noun beside it (李华)
- a character beside it that jieba knows only inside names, tagged `nr`, `ns`, `nz` or `x` (吉姆, 李樱)

- 本, 朝 or 代 after a dynasty (宋本, a Song edition)

A kinship term such as 妈妈 or 妈 leaves 熊 alone. Children's stories call a mother bear 熊妈妈 or 熊妈.

A surname, one or two characters the dictionary does not know as words, and a title make a personal name. The given name takes a capital as well, and two characters of it are joined:

```ts
convert(dictionary, "请你告诉李民先生。"); // "Qǐng nǐ gàosu Lǐ Mín xiānsheng."
convert(dictionary, "王小明同学来了。"); // "Wáng Xiǎomíng tóngxué lái le."
convert(dictionary, "向王老师问好。"); // "Xiàng Wáng lǎoshī wènhǎo."
```

The given name has to be loose characters that are no surname, no function word and no character typical of a foreign name (斯, 尔, 德, 特 and others), so 伍德太太 and 韦斯特先生 are left as they were. Kinship terms, 将军 and 同志 do not count as titles here (熊妈妈, 宁朔将军, 全党同志). Names a text holds without a title are better declared with the [`names` option](../converting/#personal-names).

Some surnames are ordinary words too common for the dictionary to flag (马 a horse, 严 strict, 张 a measure word). A title after one of them gives it a capital, and so does 本, 朝 or 代 after an unflagged dynasty such as 明. A number or a demonstrative in front cancels this (两张老师的照片 is two photos). The list is in `src/orthography/surnames.ts` and leaves out surnames that are also a preposition or a verb a title follows, such as 向 and 谢 (向老师问好, 谢老师).

Sayings name historical figures the dictionary lacks, and their given names decode as ordinary words. 板桥 in 郑板桥嫁女 is a plank bridge, and 干 in 蒋干盗书 is a verb. A verb or a noun after a surname-like character marks a cloud or a fortune as often as a name (云是天空中的水汽团, 福生有基), so these names are listed in `src/orthography/listed-names.ts` with the pinyin each is written in. The table sets readings as well as capitals. 藏王 is the ski resort Zaō, and the decode reads its 藏 as `cáng`:

```ts
convert(dictionary, "我去年冬天去藏王滑雪。"); // "Wǒ qùnián dōngtiān qù Zàngwáng huáxuě."
convert(dictionary, "拜佛进了吕祖庙"); // "bàifó jìnle Lǚzǔ Miào"
```

A gloss in brackets is read past. In 贾(假)门贾(假)氏(事) the second 贾 is read before 氏, its title, and is written `Jiǎ(jiǎ)mén Jiǎ(jiǎ)shì(shì)`. The text either side of a bracketed Han gloss reads on as if the gloss were absent.

A run made of the character alone keeps the capital. The rule is in `src/orthography/lone-name.ts` and runs with the other grouping rules, so `grouping: false` leaves every flagged character capitalised.

Over the 88,866 corpus lines the rule changes 621. In a sample of 50 of them, 24 were ordinary words that lost a wrong capital (百兽之王, 一头熊, 往南飞, 他胸口很多毛). Six were names that lost a needed capital, such as 雲哲, 淑華 and the 梅 of a girl called May. The other 20 sat inside transliterated names the dictionary lacks. Those were already written wrong, as in `Ān Dé sēn` for 安德森, which now reads `Ān dé sēn`.

## Apostrophes (隔音符号)

```ts
convert(dictionary, "西安"); // "Xī'ān"
convert(dictionary, "天安门"); // "Tiān'ānmén"
convert(dictionary, "女儿"); // "nǚ'ér"
convert(dictionary, "海鸥"); // "hǎi'ōu"
```

By default, an apostrophe precedes a non-initial syllable beginning with `a`, `o` or `e` within a word. Initial `i`, `u` and `ü` are written with `y` or `w` and do not need this separator.

`apostrophe: "standard"` inserts an apostrophe only when omitting it would create an ambiguous spelling, following GB/T 16159. The default is `"always"`.

## Punctuation

By default, `。，、；：？！` become Latin punctuation with the appropriate following space:

```ts
convert(dictionary, "北京。"); // "Běijīng."
convert(dictionary, "北京。", { punctuation: "keep" }); // "Běijīng。"
```

Brackets and quotation marks are left alone under either setting. A mark inside a closing quotation mark or bracket stays against it, and its space moves past the closing mark:

```ts
convert(dictionary, "“我会回来，”汤姆说。"); // "“Wǒ huì huílai,” Tāngmǔ shuō."
```

A closing quotation mark is spaced from a word after it. `’` is also the English apostrophe, and it counts as a closing mark only after an open `‘`. `don’t` and `l’homme` keep their apostrophes inside the word.

Speech that a colon introduces starts with a capital, as a sentence does. A word quoted inside a sentence keeps its small letter:

```ts
convert(dictionary, "拉胡尔说：“你好。”"); // "Lāhú'ěr shuō: “Nǐ hǎo.”"
```

## 儿 and 儿化

The dictionary records how 儿 behaves in each word:

```ts
convert(dictionary, "玩儿"); // "wánr", retroflex suffix, one syllable
convert(dictionary, "女儿"); // "nǚ'ér", full syllable, needs an apostrophe
convert(dictionary, "儿子"); // "érzi", full syllable, word-initial
```

Erhua flags come from CC-CEDICT's explicit `r5` token. The dictionary build checks that these readings survive parsing and formatting.

<a id="where-it-stops"></a>

## Limitations

PinyinJS implements part of GB/T 16159-2012. `pnpm standard` converts the 387 examples the standard prints in clauses 5.1 to 6.5 and reports how many come out as printed. The full tier writes 334 of them (86.3%) the standard's way.

Known gaps include:

| GB/T 16159 says                                                       | What happens now                                |
| --------------------------------------------------------------------- | ----------------------------------------------- |
| a noun and a 方位词 apart (山上 `shān shàng`), 天上 `tiānshang` solid | each is written as the dictionary holds it      |
| 红彤彤 `hóngtōngtōng`, 黄澄澄 `huángdēngdēng`                         | the sources' `tóngtóng` and `dèngdèng`          |
| 谁 `shuí`, 回来 `huílái`, 还是 `háishì`, 刚刚 `gānggāng`              | `shéi`, `huílai`, `háishi`, `gānggang`          |
| a personal name takes capitals: 王建国 `Wáng Jiànguó`                 | only where a title, a prefix or `names` says so |
| 成语 outside the curated list                                         | written solid, no hyphen                        |
| a three-syllable 熟语 by its words: 背黑锅 `bēi hēiguō`               | written as the dictionary entry, solid          |
| a phrase tagged a 成语 by its words: 据我所知 `jù wǒ suǒ zhī`         | written solid, as a four-character 成语 is      |
| Arabic numerals kept: 635分机 `635 fēnjī`                             | read aloud unless `numbers` is `"keep"`         |
| 《》 written as «»                                                    | left as 《》                                    |

These cases require boundaries or readings that the available dictionary data cannot reliably supply. About 25 of the 53 misses are names the standard capitalises with no sign of a name in the text (王建国, 国际书店, 酒仙桥).

Rules based on part-of-speech tags cover only tagged entries. In the measured dictionary, 487,552 of 721,718 Han words had no tag. These rules cannot apply to roughly two thirds of the vocabulary.

<!-- card
```ts
convert(dictionary, "走着"); // "zǒuzhe"
convert(dictionary, "我的"); // "wǒ de"
convert(dictionary, "黄河"); // "Huáng Hé"
convert(dictionary, "看看"); // "kànkan"
```
-->
