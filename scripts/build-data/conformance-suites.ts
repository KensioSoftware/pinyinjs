import {
  convert,
  convertGreedily,
  convertPieces,
} from "../../src/decode/convert.js";
import type { ConvertOptions } from "../../src/decode/convert-options.js";
import {
  type ScriptOptions,
  toScript,
  toScriptPieces,
} from "../../src/decode/script.js";
import { segment } from "../../src/decode/segment.js";
import type { Dictionary } from "../../src/dictionary/dictionary.js";
import type { Tier } from "../../src/dictionary/tiers.js";
import { convertToHtml, type HtmlOptions } from "../../src/format/html.js";
import { slug, type SlugOptions } from "../../src/format/slug.js";
import {
  convertToWadeGiles,
  toTranscription,
} from "../../src/format/transcription.js";
import { check, type CheckOptions } from "../../src/grade/check.js";
import {
  fractionHanzi,
  numeralHanzi,
  type NumeralOptions,
  percentHanzi,
  readNumeral,
} from "../../src/numerals/numerals.js";
import type { ScriptTables } from "../../src/script/conversion.js";
import { candidates, homophonesOf } from "../../src/search/candidates.js";
import { match } from "../../src/search/match.js";
import type { ReverseIndex } from "../../src/search/reverse-index.js";
import { DICTIONARY_SYLLABLES } from "../../src/syllable/inventory.js";
import { splitSyllables } from "../../src/syllable/split.js";
import {
  readSyllable,
  type Syllable,
  writeSyllable,
} from "../../src/syllable/syllable.js";
import { stripToneMarks, toneFromMarks } from "../../src/tone/tone-mark.js";
import { TONES } from "../../src/tone/tone.js";
import {
  readBopomofo,
  writeBopomofo,
} from "../../src/transcription/bopomofo.js";
import { readGwoyeu, writeGwoyeu } from "../../src/transcription/gwoyeu.js";
import { readIpa, writeIpa } from "../../src/transcription/ipa.js";
import { TRANSCRIPTION_SYSTEMS } from "../../src/transcription/systems.js";
import {
  readWadeGiles,
  writeWadeGiles,
} from "../../src/transcription/wade-giles.js";
import { readYale, writeYale } from "../../src/transcription/yale.js";
import { SCRIPT_TARGETS } from "../../src/decode/script-types.js";
import { GOLD_CASES } from "../../test/fixtures/gold/gold-cases.js";

/**
 * One call and what it returned.
 *
 * `args` are the call's arguments after the dictionary, script tables or
 * reverse index it takes, in order. `output` is the return value as JSON, with
 * `undefined` written as `null`.
 */
export interface ConformanceCase {
  readonly args: readonly unknown[];
  readonly output: unknown;
}

/**
 * A set of cases that all make the same call.
 *
 * `call` is the JavaScript expression each case evaluates, written with
 * `args[0]` and so on, so that a port can see exactly what was called without
 * reading this file.
 */
export interface ConformanceSuite {
  readonly name: string;
  readonly call: string;
  /**
   * The dictionary tier the call ran against. Undefined, and so `null` in the
   * file, for a call that takes no dictionary.
   */
  readonly tier: Tier | undefined;
  readonly cases: readonly ConformanceCase[];
}

/**
 * What the suites run against.
 */
export interface ConformanceContext {
  readonly dictionaries: Readonly<Record<Tier, Dictionary>>;
  readonly keys: Readonly<Record<Tier, readonly string[]>>;
  readonly scriptTables: ScriptTables;
  readonly reverseIndex: ReverseIndex;
}

/**
 * Text with digits, punctuation and Latin letters mixed in, which the gold
 * corpus has few of. Only the inputs are chosen here: the expected outputs are
 * whatever pinyinjs returns.
 */
const MIXED_TEXTS: readonly string[] = [
  "2026年12月9日",
  "下午3点15分",
  "他有3个孩子",
  "价格是12.5元",
  "打八折，省了20%",
  "第1章",
  "1/3的人",
  "我用iPhone 15拍照",
  "“你好！”他说。",
  "你吃了吗？我吃了。",
  "一二三四五",
  "零一二三",
  "电话是13800138000",
  "公元前221年",
  "北京大学的学生",
  "西安和海鸥",
  "一个一个地来",
  "不是不想去",
  "我想买两本书",
  "他二十二岁",
  "第二天",
  "老王和小李",
  "你好嗎？",
  "這是臺灣的學校",
  "頭髮很長",
  "熊妈回家",
  "don’t 我们",
  "“词”word",
];

/**
 * Every text the text suites run over, with the locale it is read in.
 */
function texts(): readonly {
  readonly text: string;
  readonly locale?: "zh-CN" | "zh-TW";
}[] {
  const seen = new Set<string>();
  const all: { text: string; locale?: "zh-CN" | "zh-TW" }[] = [];
  for (const goldCase of GOLD_CASES) {
    const key = `${goldCase.hanzi}\u0000${goldCase.locale ?? ""}`;
    if (!seen.has(key)) {
      seen.add(key);
      all.push({
        text: goldCase.hanzi,
        ...(goldCase.locale !== undefined && { locale: goldCase.locale }),
      });
    }
  }
  for (const text of MIXED_TEXTS) {
    all.push({ text });
  }
  return all;
}

/**
 * Just the texts.
 */
function textsOnly(): readonly string[] {
  return [...new Set(texts().map((entry) => entry.text))];
}

/**
 * Every `n`th entry, starting from the first, for a sample that is the same on
 * every run.
 */
function everyNth<T>(items: readonly T[], n: number): readonly T[] {
  return items.filter((_, index) => index % n === 0);
}

/**
 * The options each convert variant sets, one field at a time away from the
 * defaults.
 */
const CONVERT_VARIANTS: readonly ConvertOptions[] = [
  {},
  { notation: "numbers" },
  { notation: "superscript" },
  { notation: "none" },
  { locale: "zh-CN" },
  { locale: "zh-TW" },
  { sandhi: { yiBu: false } },
  { sandhi: { thirdTone: true } },
  { apostrophe: "always" },
  { apostrophe: "never" },
  { capitals: "proper" },
  { capitals: "none" },
  { punctuation: "keep" },
  { grouping: false },
  { numbers: "keep" },
];

/**
 * Texts converted with reading hints, each hint chosen to change the reading
 * the unhinted conversion gives. The `convert` suite converts each text without
 * hints as well, as the control.
 */
const HINTED_TEXTS: readonly (readonly [string, ConvertOptions])[] = [
  ["银行", { readings: { 银行: "yin2 xing2" } }],
  ["重要", { readings: { 重要: "chong2 yao4" } }],
  ["我得去银行还钱", { readings: [{ word: "还钱", reading: "hai2 qian2" }] }],
  ["长大", { readings: [{ at: 0, reading: "chang2" }] }],
  ["他数了数桌上的数字", { readings: [{ at: 1, reading: "shu4" }] }],
  [
    "长时间看手机会损伤眼睛",
    {
      readings: [
        { word: "长时间", reading: "zhang3 shi2 jian1" },
        { at: 6, reading: "kuai4" },
      ],
    },
  ],
];

const SLUG_VARIANTS: readonly SlugOptions[] = [
  {},
  { tones: "numbers" },
  { syllables: "separate" },
  { umlaut: "u" },
  { separator: "_" },
];

const HTML_VARIANTS: readonly HtmlOptions[] = [
  {},
  { toneClasses: false },
  { markUncertain: true },
  { lang: false },
];

/**
 * 繁體 texts written with variant glyphs, which conversion folds before it reads.
 * `toScriptPieces` still has to report each character as it was written.
 */
const VARIANT_GLYPH_TEXTS: readonly string[] = ["麪包裏", "羣眾在屋裏"];

/**
 * Typed answers the converted pinyin never contains: the `u:` spelling of ü, a
 * decomposed tone mark (a vowel and a combining mark), and punctuation after
 * both.
 */
const TYPED_EDGE_CASES: readonly (readonly [string, string])[] = [
  ["女", "nu:3"],
  ["女", "nu:"],
  ["绿色", "lu: se."],
  ["妈", "ma\u0304"],
  ["马", "ma\u030C."],
];

/**
 * Queries that leave off an 儿化 r inside a word, as well as at the end.
 */
const INNER_ERHUA_QUERIES: readonly string[] = ["jinge", "jinrge", "yihuir"];

const CHECK_VARIANTS: readonly CheckOptions[] = [
  {},
  { tones: "required" },
  { spacing: "required" },
];

const NUMERAL_VARIANTS: readonly NumeralOptions[] = [
  {},
  { style: "digits" },
  { liang: "always" },
  { liang: "never" },
  { counts: true },
  { yao: true },
  // `zero` applies to the digits style only, and 〇 is its default.
  { style: "digits", zero: "零" },
];

const NUMERAL_VALUES: readonly string[] = [
  ...Array.from({ length: 111 }, (_, index) => String(index)),
  "200",
  "202",
  "220",
  "1000",
  "1001",
  "1010",
  "1100",
  "2000",
  "2222",
  "10000",
  "10001",
  "20000",
  "100000",
  "1000000",
  "10000000",
  "100000000",
  "200000000",
  "123456789",
  "1000000000000",
  "3.14",
  "0.5",
  "2.0",
  "-7",
  "007",
  "13800138000",
];

/**
 * Every syllable the dictionary uses, in every tone, in a fixed order.
 */
function syllables(): readonly Syllable[] {
  return [...DICTIONARY_SYLLABLES].toSorted().flatMap((spelling) =>
    TONES.flatMap((tone) => {
      const syllable = readSyllable(`${spelling}${String(tone)}`);
      return syllable === undefined ? [] : [syllable];
    }),
  );
}

/**
 * A suite that runs one call over a list of argument lists.
 */
function suite(
  name: string,
  call: string,
  tier: Tier | undefined,
  inputs: readonly (readonly unknown[])[],
  run: (...args: never[]) => unknown,
): ConformanceSuite {
  return {
    name,
    call,
    tier,
    cases: inputs.map((args) => ({
      args,
      output: (run as (...args: readonly unknown[]) => unknown)(...args),
    })),
  };
}

/**
 * The suites over hanzi text: conversion and everything built on it.
 */
function textSuites(context: ConformanceContext): ConformanceSuite[] {
  const { dictionaries, scriptTables } = context;
  const full = dictionaries.full;
  const all = texts();
  const plain = textsOnly();

  const convertInputs = [
    ...all.flatMap(({ text, locale }) =>
      CONVERT_VARIANTS.map((options) => [
        text,
        locale !== undefined && options.locale === undefined
          ? { ...options, locale }
          : options,
      ]),
    ),
    ...HINTED_TEXTS,
  ];

  return [
    suite(
      "convert",
      "convert(dictionary, args[0], args[1])",
      "full",
      convertInputs,
      (text: string, options: ConvertOptions) => convert(full, text, options),
    ),
    ...(["core", "standard"] as const).map((tier) =>
      suite(
        `convert-${tier}`,
        "convert(dictionary, args[0], args[1])",
        tier,
        all.map(({ text, locale }) => [
          text,
          locale === undefined ? {} : { locale },
        ]),
        (text: string, options: ConvertOptions) =>
          convert(dictionaries[tier], text, options),
      ),
    ),
    suite(
      "convertGreedily",
      "convertGreedily(dictionary, args[0])",
      "full",
      plain.map((text) => [text]),
      (text: string) => convertGreedily(full, text),
    ),
    suite(
      "segment",
      "segment(dictionary, args[0])",
      "full",
      plain.map((text) => [text]),
      (text: string) => segment(full, text),
    ),
    suite(
      "slug",
      "slug(dictionary, args[0], args[1])",
      "full",
      plain.flatMap((text) => SLUG_VARIANTS.map((options) => [text, options])),
      (text: string, options: SlugOptions) => slug(full, text, options),
    ),
    suite(
      "convertToHtml",
      "convertToHtml(dictionary, args[0], args[1])",
      "full",
      plain.flatMap((text) => HTML_VARIANTS.map((options) => [text, options])),
      (text: string, options: HtmlOptions) =>
        convertToHtml(full, text, options),
    ),
    suite(
      "convertToWadeGiles",
      "convertToWadeGiles(dictionary, args[0], args[1])",
      "full",
      plain.flatMap((text) => [
        [text, {}],
        [text, { notation: "none" }],
      ]),
      (text: string, options: ConvertOptions) =>
        convertToWadeGiles(full, text, options),
    ),
    suite(
      "toTranscription",
      "toTranscription(convertPieces(dictionary, args[0]), (syllables) => system.word(syllables, true), { capitals: system.capitals }), where system is the TRANSCRIPTION_SYSTEMS entry named args[1]",
      "full",
      plain.flatMap((text) =>
        TRANSCRIPTION_SYSTEMS.map((system) => [text, system.name]),
      ),
      (text: string, name: string) => {
        const system = TRANSCRIPTION_SYSTEMS.find((each) => each.name === name);
        if (system === undefined) {
          throw new Error(`no transcription system named ${name}`);
        }
        return toTranscription(
          convertPieces(full, text),
          (written) => system.word(written, true),
          { capitals: system.capitals },
        );
      },
    ),
    suite(
      "toScript",
      "toScript(dictionary, scriptTables, args[0], args[1])",
      "full",
      plain.flatMap((text) => SCRIPT_TARGETS.map((to) => [text, { to }])),
      (
        text: string,
        options: { readonly to: (typeof SCRIPT_TARGETS)[number] },
      ) => toScript(full, scriptTables, text, options),
    ),
    suite(
      "toScriptPieces",
      "toScriptPieces(dictionary, scriptTables, args[0], args[1])",
      "full",
      [
        ...plain.flatMap((text) => [
          [text, { to: "zh-Hant" }],
          [text, { to: "zh-Hans" }],
        ]),
        ...VARIANT_GLYPH_TEXTS.flatMap((text) => [
          [text, { from: "Hant", to: "zh-Hant-HK" }],
          [text, { from: "Hant", to: "zh-Hans" }],
        ]),
      ],
      (text: string, options: ScriptOptions) =>
        toScriptPieces(full, scriptTables, text, options),
    ),
    ...matchAndCheckSuites(full, plain),
  ];
}

/**
 * Pinyin typed back against a text: searching it and grading it.
 *
 * The typed pinyin is pinyinjs's own conversion of the text, as it is and with
 * the tones taken off, which is what a learner and a search box mostly type.
 */
function matchAndCheckSuites(
  full: Dictionary,
  plain: readonly string[],
): ConformanceSuite[] {
  const typed = plain.flatMap((text) => {
    const written = convert(full, text);
    return [
      [text, written],
      [text, stripToneMarks(written)],
      [text, stripToneMarks(written).replaceAll(/[\s']/gu, "").toLowerCase()],
    ];
  });

  return [
    suite(
      "match",
      "match(dictionary, args[0], args[1])",
      "full",
      typed,
      (haystack: string, query: string) => match(full, haystack, query),
    ),
    suite(
      "check",
      "check(dictionary, args[0], args[1], args[2])",
      "full",
      [...typed, ...TYPED_EDGE_CASES].flatMap((args) =>
        CHECK_VARIANTS.map((options) => [...args, options]),
      ),
      (text: string, written: string, options: CheckOptions) =>
        check(full, text, written, options),
    ),
  ];
}

/**
 * Conversion of single dictionary words, tier by tier.
 *
 * The text suites cover sentences; these cover vocabulary, where most of a
 * reader's mistakes would show. Every `core` key, and an even sample of the
 * larger tiers.
 */
function wordSuites(context: ConformanceContext): ConformanceSuite[] {
  const { dictionaries, keys, scriptTables, reverseIndex } = context;
  const samples: Readonly<Record<Tier, readonly string[]>> = {
    core: keys.core,
    standard: everyNth(keys.standard, 5),
    full: everyNth(keys.full, 50),
  };
  const searched = everyNth(keys.core, 20);

  return [
    ...(["core", "standard", "full"] as const).map((tier) =>
      suite(
        `convert-words-${tier}`,
        "convert(dictionary, args[0])",
        tier,
        samples[tier].map((key) => [key]),
        (key: string) => convert(dictionaries[tier], key),
      ),
    ),
    suite(
      "toScript-words",
      "toScript(dictionary, scriptTables, args[0], args[1])",
      "full",
      samples.core.flatMap((key) => [
        [key, { to: "zh-Hans" }],
        [key, { to: "zh-Hant" }],
      ]),
      (
        key: string,
        options: { readonly to: (typeof SCRIPT_TARGETS)[number] },
      ) => toScript(dictionaries.full, scriptTables, key, options),
    ),
    suite(
      "candidates",
      "candidates(ReverseIndex.of(dictionary), args[0], args[1])",
      "full",
      [
        ...INNER_ERHUA_QUERIES.map((query) => [query, { limit: 10 }]),
        ...searched.flatMap((key) => {
          const numbered = convert(dictionaries.full, key, {
            notation: "numbers",
          })
            .replaceAll(/[\s']/gu, "")
            .toLowerCase();
          return [
            [numbered, { limit: 10 }],
            [numbered.replaceAll(/\d/gu, ""), { limit: 10 }],
          ];
        }),
      ],
      (query: string, options: { readonly limit: number }) =>
        candidates(reverseIndex, query, options),
    ),
    suite(
      "homophonesOf",
      "homophonesOf(ReverseIndex.of(dictionary), args[0], args[1])",
      "full",
      searched.map((key) => [key, { limit: 10 }]),
      (key: string, options: { readonly limit: number }) =>
        homophonesOf(reverseIndex, key, options),
    ),
  ];
}

/**
 * The suites that need no dictionary: syllables, tones, transcriptions and
 * numbers.
 */
function syllableSuites(): ConformanceSuite[] {
  const every = syllables();
  const marked = every.map((syllable) => writeSyllable(syllable));
  const asArgs = every.map((syllable) => [syllable]);

  const writers: readonly (readonly [
    string,
    string,
    (syllable: Syllable) => string,
  ])[] = [
    [
      "writeSyllable-marks",
      'writeSyllable(args[0], "marks")',
      (s): string => writeSyllable(s, "marks"),
    ],
    [
      "writeSyllable-numbers",
      'writeSyllable(args[0], "numbers")',
      (s): string => writeSyllable(s, "numbers"),
    ],
    [
      "writeSyllable-superscript",
      'writeSyllable(args[0], "superscript")',
      (s): string => writeSyllable(s, "superscript"),
    ],
    [
      "writeSyllable-none",
      'writeSyllable(args[0], "none")',
      (s): string => writeSyllable(s, "none"),
    ],
    [
      "writeBopomofo",
      "writeBopomofo(args[0])",
      (s): string => writeBopomofo(s),
    ],
    [
      "writeWadeGiles",
      "writeWadeGiles(args[0])",
      (s): string => writeWadeGiles(s),
    ],
    ["writeYale", "writeYale(args[0])", (s): string => writeYale(s)],
    ["writeGwoyeu", "writeGwoyeu(args[0])", (s): string => writeGwoyeu(s)],
    ["writeIpa", "writeIpa(args[0])", (s): string => writeIpa(s)],
  ];

  const readers: readonly [
    string,
    (syllable: Syllable) => string,
    (text: string) => unknown,
  ][] = [
    ["readBopomofo", (s): string => writeBopomofo(s), readBopomofo],
    ["readWadeGiles", (s): string => writeWadeGiles(s), readWadeGiles],
    ["readYale", (s): string => writeYale(s), readYale],
    ["readGwoyeu", (s): string => writeGwoyeu(s), readGwoyeu],
    ["readIpa", (s): string => writeIpa(s), readIpa],
  ];

  const words = [
    ...new Set(
      GOLD_CASES.flatMap((goldCase) =>
        goldCase.pinyin
          .toLowerCase()
          .split(/[\s,.!?;:"“”‘’…—-]+/u)
          .filter((word) => word !== ""),
      ),
    ),
  ].toSorted();

  return [
    ...writers.map(([name, call, write]) =>
      suite(name, call, undefined, asArgs, write),
    ),
    suite(
      "readSyllable",
      "readSyllable(args[0])",
      undefined,
      marked.map((text) => [text]),
      readSyllable,
    ),
    suite(
      "readSyllable-numbers",
      "readSyllable(args[0])",
      undefined,
      every.map((syllable) => [writeSyllable(syllable, "numbers")]),
      readSyllable,
    ),
    ...readers.map(([name, write, read]) =>
      suite(
        name,
        `${name}(args[0])`,
        undefined,
        every.map((syllable) => [write(syllable)]),
        read,
      ),
    ),
    suite(
      "stripToneMarks",
      "stripToneMarks(args[0])",
      undefined,
      marked.map((text) => [text]),
      stripToneMarks,
    ),
    suite(
      "toneFromMarks",
      "toneFromMarks(args[0])",
      undefined,
      marked.map((text) => [text]),
      toneFromMarks,
    ),
    suite(
      "splitSyllables",
      "splitSyllables(args[0])",
      undefined,
      words.map((word) => [word]),
      splitSyllables,
    ),
    ...numeralSuites(),
  ];
}

/**
 * Numbers read out and written in hanzi.
 */
function numeralSuites(): ConformanceSuite[] {
  const inputs = NUMERAL_VALUES.flatMap((value) =>
    NUMERAL_VARIANTS.map((options) => [value, options]),
  );
  return [
    suite(
      "numeralHanzi",
      "numeralHanzi(args[0], args[1])",
      undefined,
      inputs,
      numeralHanzi,
    ),
    suite(
      "readNumeral",
      "readNumeral(args[0], args[1])",
      undefined,
      inputs,
      readNumeral,
    ),
    suite(
      "percentHanzi",
      "percentHanzi(args[0], args[1])",
      undefined,
      ["0", "5", "12.5", "50", "100", "250"].map((value) => [value, {}]),
      percentHanzi,
    ),
    suite(
      "fractionHanzi",
      "fractionHanzi(args[0], args[1], args[2])",
      undefined,
      [
        ["1", "2"],
        ["1", "3"],
        ["2", "3"],
        ["3", "4"],
        ["5", "8"],
        ["99", "100"],
      ].map((pair) => [...pair, {}]),
      fractionHanzi,
    ),
  ];
}

/**
 * Every suite, in a fixed order.
 */
export function conformanceSuites(
  context: ConformanceContext,
): readonly ConformanceSuite[] {
  return [...textSuites(context), ...wordSuites(context), ...syllableSuites()];
}
