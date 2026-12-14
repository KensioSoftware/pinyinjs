import { characterCount } from "../script/characters.js";

/**
 * How GB/T 16159 writes a word that no rule gets right.
 *
 * `parts` are the 简体 characters of each written word, in order, and must
 * concatenate back to `word` exactly — checked by a test, since a typo would
 * otherwise silently drop characters from a conversion.
 */
export interface SpacedWord {
  readonly word: string;
  readonly parts: readonly string[];
  /** Which clause of the standard, and why no rule can reach it. */
  readonly reason: string;
  /**
   * Whether the entry is a name divided from its generic, which holds only
   * where the name stands alone. 长江 is `Cháng Jiāng`, and the 长江 of
   * 长江大桥 is the specific of a larger name and is written `Chángjiāng
   * Dàqiáo`.
   */
  readonly isName?: true;
}

/**
 * Words whose written spacing has to be listed rather than derived.
 *
 * ORTHOGRAPHY.md calls for this and the measurements in
 * [ROADMAP.md](../../.claude/ROADMAP.md) say why it cannot be a rule instead.
 * Three rules were sized against the whole dictionary and rejected: jieba tags
 * 不是 and 不但 both `c` where the standard writes `bú shì` and `bùdàn`; of 247
 * two-character numeral+量词 candidates a large share are lexicalised (大米,
 * 层次, 片段); and 黄河 is `Huáng Hé` where 青海 is `Qīnghǎi`, with nothing in
 * the data to separate them.
 *
 * **Keep this small**, on the same principle as the reading overrides: anything
 * a rule can reach belongs in a rule. Entries are the standard's own worked
 * examples, and each says which clause it comes from. It is deliberately not a
 * complete 正词法 implementation — the entries here are the ones this package
 * has a case for, and the list grows as cases arrive rather than by guessing at
 * them.
 *
 * A single part forces the opposite of a split: 中国人 is decoded as 中国 + 人
 * and written as one word.
 */
export const SPACED_WORDS: readonly SpacedWord[] = [
  // ── 6.2.3 否定副词分写 ──────────────────────────────────
  {
    word: "不是",
    parts: ["不", "是"],
    reason:
      "The negative adverb is written apart from what it negates. jieba tags this `c`, the same tag it gives 不但, which is written together.",
  },
  {
    word: "不好",
    parts: ["不", "好"],
    reason: "The negative adverb is written apart from what it negates.",
  },
  {
    word: "不对",
    parts: ["不", "对"],
    reason: "The negative adverb is written apart from what it negates.",
  },

  // ── 6.3.1 专名和通名分写 ──────────────────────────────────
  {
    word: "黄河",
    parts: ["黄", "河"],
    reason:
      "Proper name and generic term are written separately and both capitalised. No rule reaches a two-character name: 青海 is Qīnghǎi and 上海 is Shànghǎi.",
    isName: true,
  },
  {
    word: "长江",
    parts: ["长", "江"],
    reason: "Proper name and generic term are written separately.",
    isName: true,
  },
  {
    word: "泰山",
    parts: ["泰", "山"],
    reason: "Proper name and generic term are written separately.",
    isName: true,
  },
  {
    word: "华山",
    parts: ["华", "山"],
    reason: "Proper name and generic term are written separately.",
    isName: true,
  },
  {
    word: "珠江",
    parts: ["珠", "江"],
    reason: "Proper name and generic term are written separately.",
    isName: true,
  },

  // ── 6.3.4 国名、民族名加"人"连写 ────────────────────────
  {
    word: "中国人",
    parts: ["中国人"],
    reason:
      "A nationality is written as one word. The decode splits it into 中国 and 人 because that is the likelier segmentation, and no suffix tag marks 人.",
  },
  {
    word: "美国人",
    parts: ["美国人"],
    reason: "A nationality is written as one word.",
  },
  {
    word: "外国人",
    parts: ["外国人"],
    reason: "A nationality is written as one word.",
  },

  // ── 5.6 并列的词、语素之间用连接号 ──────────────────────
  {
    word: "中小学",
    parts: ["中", "-小学"],
    reason:
      "Middle and primary schools, two words sharing 学. A part that opens with a hyphen is joined to the part before it with one.",
  },
  {
    word: "中小學",
    parts: ["中", "-小學"],
    reason: "The 繁體 form.",
  },
  {
    word: "人机对话",
    parts: ["人", "-机", "对话"],
    reason: "Man and machine, side by side.",
  },
  {
    word: "陆海空军",
    parts: ["陆", "-海", "-空军"],
    reason: "Army, navy and air force, sharing 军.",
  },
  {
    word: "陸海空軍",
    parts: ["陸", "-海", "-空軍"],
    reason: "The 繁體 form.",
  },
  {
    word: "辩证唯物主义",
    parts: ["辩证", "-唯物", "主义"],
    reason: "Dialectical and materialist, side by side.",
  },
  {
    word: "长三角",
    parts: ["长", "-三角"],
    reason: "An abbreviation of 长江三角洲, with the hyphen 5.6 gives one.",
  },
  {
    word: "珠三角",
    parts: ["珠", "-三角"],
    reason: "An abbreviation of 珠江三角洲.",
  },

  // ── 6.1.5.5 代表月日的数词，中间加连接号 ────────────────
  {
    word: "五四",
    parts: ["五", "-四"],
    reason: "The fourth of May 1919. The numerals of a date take a hyphen.",
  },
  {
    word: "九一八",
    parts: ["九", "-一", "-八"],
    reason: "The eighteenth of September 1931.",
  },

  // ── 6.1.9.1 结构助词“之”分写 ────────────────────────────
  {
    word: "之一",
    parts: ["之", "一"],
    reason:
      "The particle 之 is written apart. 之后 and 之间 are words of their own and stay whole.",
  },

  // ── 6.1.1 词 ───────────────────────────────────────────
  {
    word: "在理",
    parts: ["在理"],
    reason:
      "One word, *reasonable*. Only the full tier holds it, as a phrase, and the decode reads 在 and 理 as words of their own.",
  },
];

/**
 * The table keyed by word, with the longest entries findable first.
 */
export const SPACED_WORD_FORMS: ReadonlyMap<string, readonly string[]> =
  new Map(SPACED_WORDS.map((spaced) => [spaced.word, spaced.parts]));

/**
 * The entries that divide a name from its generic only where it stands alone.
 */
export const SPACED_NAMES: ReadonlySet<string> = new Set(
  SPACED_WORDS.filter((spaced) => spaced.isName === true).map(
    (spaced) => spaced.word,
  ),
);

/**
 * The longest word in the table, which bounds how far a scan has to look.
 */
export const LONGEST_SPACED_WORD: number = Math.max(
  0,
  ...SPACED_WORDS.map((spaced) => characterCount(spaced.word)),
);
