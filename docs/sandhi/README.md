# Sandhi

Tone sandhi changes a syllable's tone according to its context. PinyinJS applies it to parsed syllables, including changes across word boundaries.

```ts
import { applySandhi, readWord } from "@kensio/pinyinjs";

const buShi = readWord("bùshì") ?? [];
applySandhi(buShi); // bú shì, 不 flattens before a fourth tone
applySandhi(buShi, { yiBu: false }); // unchanged

const niHao = readWord("nǐhǎo") ?? [];
applySandhi(niHao); // unchanged by default
applySandhi(niHao, { thirdTone: true }); // ní hǎo
```

The dictionary stores underlying tones. This lets you choose whether to apply sandhi when formatting a reading.

## 一 and 不

On by default.

不 changes from `bù` to `bú` before a fourth tone:

```ts
convert(dictionary, "不是"); // "bú shì"
convert(dictionary, "不对"); // "bú duì"
convert(dictionary, "不行"); // "bùxíng", 行 is second tone here, so no change
```

一 changes from `yī` to `yì` before tones 1, 2 and 3, and to `yí` before tone 4. It keeps `yī` in ordinals and final position:

```ts
convert(dictionary, "一天"); // "yì tiān", before first tone
convert(dictionary, "一起"); // "yìqǐ", before third tone
convert(dictionary, "一个"); // "yí gè", before fourth tone
convert(dictionary, "一样"); // "yíyàng"
convert(dictionary, "第一"); // "dì-yī", ordinal, unchanged
```

### The characters 一 and 不

Both rules apply to a character rather than to a sound. 医, 依, 衣 and 伊 are all `yī`, and 部, 布, 步 and 埠 are all `bù`. None of them changes tone for what follows it:

```ts
convert(dictionary, "医生"); // "yīshēng", not yìshēng
convert(dictionary, "依然"); // "yīrán"
convert(dictionary, "部队"); // "bùduì", not búduì
convert(dictionary, "全部是"); // "quánbù shì", across a word boundary too
```

`convert` knows which Han characters it read and applies both rules only to 一 and 不. `applySandhi` given pinyin alone has only the spelling, so `pinyinjs sandhi yīshēng` still changes a 医 it cannot see.

### A 一 that ends a word

一 assimilates to the syllable it counts, and that syllable is inside its own word. A 一 at the end of a longer word counts nothing, so it keeps `yī` whatever starts the next word:

```ts
convert(dictionary, "唯一办法"); // "wéiyī bànfǎ", not wéiyí
convert(dictionary, "统一中国"); // "tǒngyī Zhōngguó"
convert(dictionary, "星期一去"); // "xīngqīyī qù"
convert(dictionary, "一个"); // "yí gè", here 一 is a word on its own
```

The last line is the distinction. A 一 counting a 个 is a one-syllable word that joins the following word's group, while the 一 of 唯一 is already inside a word. 不 behaves differently and still changes at the end of a word, since what it negates is often in the next one.

This comes from the word boundaries the decoder found. Supply a `SandhiGrouping` to `applySandhi` where you know them.

<a id="toneless-bu"></a>

### 不 without a tone

`convert` writes 不 with no tone in a potential complement, where it stands between a verb and the result the verb cannot reach. It does the same in words that grew out of one:

```ts
convert(dictionary, "对不起"); // "duìbuqǐ"
convert(dictionary, "差不多了。"); // "Chàbuduō le."
convert(dictionary, "他着急得睡不着。"); // "Tā zháojí de shuì bu zháo."
convert(dictionary, "我做不到"); // "wǒ zuò budào"
convert(dictionary, "是不是"); // "shìbúshì", a question keeps the tone
convert(dictionary, "迫不及待"); // "pòbùjídài", so does a 成语
```

The dictionary stores every 不 as `bù`, so the choice is made after decoding, from the words around each 不, and before the sandhi above.

- A word the dictionary holds with 不 second keeps it toneless when its third character is a result (了不得, 忍不住, 比不上, 买不起, 来不及, 说不定, 想不开, 看不见 and others). 差不多, 冷不丁 and 冷不防 are listed by name. A 成语 keeps the tone, and so does a word whose verb and result are the same character (是不是, 好不好).
- A 不 the decode reads on its own is toneless where the 着 or 了 after it was read `zháo` or `liǎo` as a result, or where a verb comes before it and a result after it (住, 起, 及, 动, 完, 见, 到, 掉, 清, 惯, 下, 出, 开, 出来, 起来, 下来 or 下去).
- A verb that takes a clause keeps the tone after it, so 我想不去 and 我决定不去了 read `bú qù`. 说 and 想 still take 出, 起, 出来 and 起来 as results (说不出来, 想不起来). 不到 before a count is "fewer than" and keeps its tone (出国不到一个月).

The core tier holds no words, and a 不 between two characters there could be in 走不动 or in 固定不动. It drops the tone only before a 着 or 了 that a rule has read as a result.

國語 writes these 不 with a tone (對不起 is `duìbùqǐ` in the 國語辭典), so `locale: "zh-TW"` keeps it. `yiBu: false` keeps it as well, along with the rest of 一 and 不 sandhi. `applySandhi` given pinyin alone has no words to go on and leaves 不 as it finds it. A toneless 不 keeps the tone it had as its `originalTone`, so Gwoyeu Romatzyh writes 对不起 as `duey.buh.chii`.

Over 88,866 corpus lines the change makes 1,045 不 toneless in the full tier, 954 in the standard tier and 26 in the core tier, and 44 over both CPP splits in the standard and full tiers. A sample of 50 from the full tier were all corrections.

<a id="the-一-that-is-a-digit"></a>

### 一 in numbers and ordinals

Counting uses can change the tone of 一. Digit sequences and ordinals retain its underlying tone:

```ts
convert(dictionary, "十一月"); // "shíyīyuè", a last digit, not a quantity
convert(dictionary, "十一点"); // "shíyīdiǎn"
convert(dictionary, "第一次"); // "dì-yī cì", ordinal
convert(dictionary, "万一你来"); // "wànyī nǐ lái"
convert(dictionary, "31日"); // "sānshíyī rì", the same through the digits
convert(dictionary, "一个"); // "yí gè", still counting, so still assimilates
convert(dictionary, "当时一个人"); // "dāngshí yí gè rén", 时 is not 十
convert(dictionary, "那是一条狗"); // "nà shì yì tiáo gǒu", nor is 是
```

The rule identifies a number-final 一 by a preceding numeral and the absence of a following numeral. The middle 一 in 一百一十 still counts 十 and remains eligible for sandhi.

A 一 that names a date, a floor, a grade or a digit keeps `yī` as well:

```ts
convert(dictionary, "一月"); // "yīyuè", January
convert(dictionary, "十月一号"); // "shíyuè yī hào"
convert(dictionary, "十月一日"); // "shíyuè yī rì"
convert(dictionary, "一九八六年"); // "yī jiǔ bā liù nián"
convert(dictionary, "一楼"); // "yī lóu"
convert(dictionary, "三年级一班"); // "sān niánjí yī bān"
convert(dictionary, "1月1日"); // "yīyuè yī rì"
convert(dictionary, "一个月"); // "yí gè yuè", a count
convert(dictionary, "一日三餐"); // "yírìsāncān", also a count
```

A counted 月, 号 or 楼 takes a measure word (一个月, 一栋楼), so a bare one after 一 is read as a name. 大一号 and 小一号 are sizes and still count. 一日 is a date only after 月, because on its own it is usually a span of time (一日三餐, 有朝一日). A 一 beside another digit (二零零一, 一九八六) is read digit by digit unless a place word follows (一二百). 班 is a class after 级 and a count anywhere else (下一班车). After 第, a 一 that a place word follows still counts, so 第120节 is `dì yìbǎi'èrshí jié`.

These rules read the 汉字 only, since `yuè` is 越 and 乐 as often as 月. A digit takes the 汉字 either side of it from the text around the number.

The rules mistake a few counts for names. 一月 means "one month" in literary prose (阅时一月, 一月有余), and these read `yīyuè`. Over the 17,635 corpus lines that hold a 一, the change retones 192 lines. Dates and years written in digits account for most of them. Reading every changed line turned up those four literary 一月 and no other regressions.

`convert` uses the source Chinese characters to distinguish numeral uses. `applySandhi` can also work from pinyin alone, but identical spellings can be ambiguous. For example, `shí` may represent 十 or 时, `dì` may represent 第 or 地, and `yī` may represent 一 or 医.

In 88,866 corpus lines, providing the characters corrected 1,575 一 tone decisions compared with using spellings alone. The count was measured for this rule alone, before the two rules above were added:

|                                         |       |
| --------------------------------------- | ----: |
| 一 after 是 (是一个, 那是一样)          | 1,338 |
| after 前, 试, 晚, 释, 始, 时, 弟        |   231 |
| a real 十 shedding a wrong assimilation |     6 |
| broken                                  |     0 |

The spelling-based numeral set excludes 亿 because its reading overlaps with non-numeral characters such as 意 and 议. Character-aware conversion can distinguish these cases. Its numeral set includes 十, 百, 千 and 万, with traditional and financial forms.

Turn both off with `sandhi: { yiBu: false }`, or `--no-sandhi` at the command
line.

## Third tone

Off by default.

A third tone can become a second tone before another third tone. For example, 你好 is spoken `ní hǎo`. Standard pinyin spelling retains `nǐ hǎo`:

```ts
convert(dictionary, "好好"); // "hǎohǎo"
convert(dictionary, "好好", { sandhi: { thirdTone: true } }); // "háohǎo"
```

Enable third-tone sandhi for pronunciation guides or speech exercises. Leave it disabled when you want ordinary written pinyin.

```ts
const henHao = readWord("hěnhǎo") ?? [];
applySandhi(henHao); // hěn hǎo
applySandhi(henHao, { thirdTone: true }); // hén hǎo
```

<a id="its-domain-is-the-prosodic-foot"></a>

### Word and phrase grouping

Third-tone sandhi depends on prosodic feet, groups of syllables pronounced together. It is strongest within a foot and more optional across larger boundaries. The reference used here is [Shih 1986](https://www.researchgate.net/publication/36071823_The_Prosodic_Domain_of_Tone_Sandhi_in_Chinese).

PinyinJS approximates these groups with three rules:

```ts
const said = { sandhi: { thirdTone: true } };
convert(dictionary, "展览馆", said); // "zhánlánguǎn", 展览 + 馆
convert(dictionary, "纸老虎", said); // "zhǐláohǔ", 纸 + 老虎
convert(dictionary, "老板很好", said); // "láobǎn hén hǎo"
```

1. Within a word, dictionary boundaries determine the order of changes. 展覽館 splits as 展覽 + 館, while 紙老虎 splits as 紙 + 老虎. A split requires both parts to be dictionary words, and the most even split is preferred.
2. A one-syllable word joins the following word's group. This changes 很 in 很喜歡 and 我 and 也 in 我也很好 (`wó yé hén hǎo`).
3. Two multi-syllable words remain separate groups. For example, 行長 and 很喜歡 keep the boundary in `hángzhǎng hén xǐhuan`.

The approximation misses one-syllable words that attach to the preceding word. For example, it writes 保管好 as `báoguǎn hǎo`, while the intended pronunciation is `báoguán hǎo`. Resolving this requires grammatical information beyond word boundaries.

## Across word boundaries

The pass processes the complete syllable array. 一 and 不 can change tone in response to a syllable in the next word.

Third-tone sandhi and 一 also need word grouping. `convert` supplies the decoder's groups. A direct `applySandhi` call treats the reading as one word unless you supply `SandhiGrouping`:

```ts
const reading = readWord("hángzhǎnghěnxǐhuan") ?? [];
applySandhi(reading, { thirdTone: true }); // háng zháng hén xǐ huan
applySandhi(reading, { thirdTone: true }, [2, 1, 2]); // háng zhǎng hén xǐ huan
```

Each grouping entry describes one word, using either its syllable count or the counts of its parts. For example, `[[1, 2]]` describes 紙老虎. Groupings with the wrong total syllable count are ignored. The `sandhi` CLI command derives groups from spaces in its input.

## Options

`applySandhi(syllables, options?, grouping?, characters?)` accepts the same options as [`ConvertOptions.sandhi`](../options/#sandhi). The optional `characters` array associates each syllable with its source Han character, and is what identifies 一 and 不. Use `undefined` when one character cannot represent the syllable:

| Field       | Default | Does                         |
| ----------- | ------- | ---------------------------- |
| `yiBu`      | `true`  | 一 and 不 tone changes       |
| `thirdTone` | `false` | third tone before third tone |

Options are merged with the defaults. `{ thirdTone: true }` keeps `yiBu` enabled.

<a id="where-it-stops"></a>

## Limitations

Erhua is stored in the dictionary and handled by [orthography](../orthography/). The sandhi pass does not change it. The half-third tone before a non-third tone has no separate pinyin spelling and is not marked.

## From the command line

```console
$ pinyinjs sandhi bùshì
bùshì  bú shì

$ pinyinjs sandhi --third-tone nǐhǎo
nǐhǎo  ní hǎo
```

`sandhi` accepts written pinyin and runs without a dictionary. The `--no-sandhi` and `--third-tone` flags also work with `convert`, `html` and `explain`.

<!-- card
```ts
convert(dictionary, "不是"); // "bú shì"
convert(dictionary, "一个"); // "yí gè"
convert(dictionary, "好好"); // "hǎohǎo"
convert(dictionary, "好好", { sandhi: { thirdTone: true } });
// "háohǎo"
```
-->
