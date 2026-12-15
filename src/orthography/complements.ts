/**
 * A one-syllable verb and the one-syllable complement after it.
 *
 * GB/T 16159-2012 6.1.2.4 writes the two as one word where both are a single
 * syllable (搞坏 `gǎohuài`, 走来 `zǒulái`, 化为 `huàwéi`) and apart otherwise
 * (走进来 `zǒu jìnlái`, 整理好 `zhěnglǐ hǎo`). The dictionary holds the common
 * pairs (打死, 看见, 听懂), and the rest decode as two words.
 */
import type { DecodedWord } from "../decode/word.js";
import { characterCount, toCharacters } from "../script/characters.js";
import { type GroupingRule, join } from "./rule.js";
import { NEUTRAL_TONE, type Tone } from "../tone/tone.js";

/**
 * jieba's verb tag and the catch-all tag it gives many verbs (选, 穿).
 */
const VERB_TAGS: ReadonlySet<string> = new Set(["v", "zg"]);

/**
 * Verbs that take a whole clause or another verb after them.
 *
 * 想走, 要完 and 爱住 are a verb and what it governs. The directional verbs
 * are here too, since 来到 and 进来 are dictionary words and anything else
 * after one of them starts a new phrase.
 */
const GOVERNING_VERBS: ReadonlySet<string> = new Set(
  toCharacters(
    "是有没沒要会會能想可该該得肯敢愿願让讓叫请請使令像如无無爱愛怕教帮幫陪等试試算" +
      "来來去到上下进進出回过過起开開在给給被把将將",
  ),
);

/**
 * The results a verb is written solid with.
 *
 * Each is rarely a verb or an object of its own straight after a one-syllable
 * verb. 好, 走, 对 and 会 are left out, since 说好不去 and 学会计 are as
 * likely as 说好 and 学会.
 */
const RESULTS: ReadonlySet<string> = new Set(
  toCharacters("完坏壞掉懂错錯破碎断斷饱飽醉腻膩垮塌醒透满滿住死光成到"),
);

/**
 * The verbs of motion and carrying that 来 and 去 follow as a direction.
 *
 * A list, because 来 and 去 are verbs of their own after anything else: 我想
 * 来 and 请去 are two words.
 */
const MOVING_VERBS: ReadonlySet<string> = new Set(
  toCharacters(
    "走跑飞飛拿送带帶寄搬赶趕游爬跳冲衝传傳吹飘飄流滚滾追运運派买買借取端抬扔扑撲" +
      "迎驶駛奔逃闯闖拉推提抱背牵牽领領引换換招捎递遞射投涌湧袭襲刮划骑騎挤擠转轉钻鑽" +
      "溜踢抢搶捡撿弄搞",
  ),
);

/**
 * The verbs 为 follows as a complement, read `wéi`: 选为 *elect as*, 化为
 * *turn into*.
 */
const BECOMING_VERBS: ReadonlySet<string> = new Set(
  toCharacters(
    "选選化评評定改升译譯封转轉誉譽贬貶列视視称稱变變分立判命尊拜推聘降并併合划劃折写寫读讀",
  ),
);

const DIRECTIONS: ReadonlySet<string> = new Set(toCharacters("来來去"));

/**
 * 上 and 下, which are complements where a 了 follows them.
 *
 * Either is a verb of its own after most verbs (去上课, 想下车). With 了 after
 * it and a one-syllable verb in front, it is the direction that verb moves in:
 * 闭上了眼睛 is `bìshangle yǎnjing` and 播下了种子 is `bōxiàle zhǒngzi`.
 */
const PERFECTED_DIRECTIONS: ReadonlySet<string> = new Set(toCharacters("上下"));
const PERFECTIVE = "了";
const BECOMING: ReadonlySet<string> = new Set(toCharacters("为為"));

/**
 * Whether a word is a single character read as a single syllable.
 */
function isSingle(word: DecodedWord): boolean {
  return (
    toCharacters(word.text).length === 1 &&
    word.reading.length === 1 &&
    word.reading[0]?.erhua !== true &&
    !word.isProperNoun
  );
}

/**
 * Whether a complement is written solid with the verb before it.
 */
function isComplementOf(
  word: DecodedWord,
  verb: DecodedWord,
  next: DecodedWord | undefined,
): boolean {
  if (!isSingle(word) || !isSingle(verb) || word.separator !== undefined) {
    return false;
  }
  if (PERFECTED_DIRECTIONS.has(word.text)) {
    return (
      next?.text === PERFECTIVE &&
      VERB_TAGS.has(verb.partOfSpeech) &&
      !GOVERNING_VERBS.has(verb.text)
    );
  }
  if (BECOMING.has(word.text)) {
    return BECOMING_VERBS.has(verb.text);
  }
  if (DIRECTIONS.has(word.text)) {
    return MOVING_VERBS.has(verb.text);
  }
  return (
    RESULTS.has(word.text) &&
    VERB_TAGS.has(verb.partOfSpeech) &&
    !GOVERNING_VERBS.has(verb.text) &&
    word.reading[0]?.tone !== NEUTRAL_TONE
  );
}

/**
 * The complement as it is read: 为 after a verb is `wéi`. A reading the
 * caller asserted is kept.
 */
function asComplement(word: DecodedWord, isHinted: boolean): DecodedWord {
  return BECOMING.has(word.text) && !isHinted
    ? {
        ...word,
        reading: word.reading.map((syllable) => ({
          ...syllable,
          tone: RISING_TONE,
        })),
      }
    : word;
}

const RISING_TONE: Tone = 2;

/**
 * 搞坏 is `gǎohuài`, 走来 `zǒulái` and 选为 `xuǎnwéi`.
 *
 * Only two single syllables are joined, and only once: the verb has to stand
 * as a word of its own, so 吃完 takes no third syllable.
 */
export const VERB_COMPLEMENTS: GroupingRule = {
  name: "verb-complements",
  apply: (words, _dictionary, context) => {
    const hinted = context?.hinted ?? new Set<number>();
    const grouped: DecodedWord[] = [];
    let isJoined = false;
    let offset = 0;
    for (const [at, word] of words.entries()) {
      const head = grouped.at(-1);
      const start = offset;
      offset += characterCount(word.text);
      if (
        head !== undefined &&
        !isJoined &&
        isComplementOf(word, head, words[at + 1])
      ) {
        grouped[grouped.length - 1] = join(
          head,
          asComplement(word, hinted.has(start)),
        );
        isJoined = true;
        continue;
      }
      grouped.push(word);
      isJoined = false;
    }
    return grouped;
  },
};
