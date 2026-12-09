# Conformance

Each pinyinjs release publishes a conformance file. It records what pinyinjs returns for a fixed set of inputs. Another implementation (pinyinswift is the first) runs the same inputs and compares its results against the file.

## What a release attaches

The GitHub Release for each version carries these files as assets:

| Asset              | Contents                                                        |
| ------------------ | --------------------------------------------------------------- |
| `conformance.json` | Inputs and outputs for the public API, written for this version |
| `manifest.json`    | The data format version, the tiers, file sizes and source URLs  |
| `*.keys`           | Each tier's sorted keys, one per line                           |
| `*.entries`        | Each tier's readings, one line per key, in key order            |
| `*.freq`           | Each tier's quantised frequencies, packed two per byte          |
| `full.counts`      | Raw corpus counts for the `full` tier                           |
| `script.map`       | The 简体 and 繁體 conversion tables                             |

The data files are the same files the npm package ships in `data/`. Download them by tag:

```console
$ gh release download "v$VERSION" --repo KensioSoftware/pinyinjs
```

Pin an implementation to one release and take the data and the conformance file from that release together. The conformance outputs depend on the data, and a file from one version tested against data from another will fail.

## The data format

`manifest.json` states `format`, the version of the encoding the data files use. A reader checks it before parsing and refuses a number it does not know. The number goes up whenever a reader of the old encoding would misread the new files (a column added or moved, a new flag or separator, a change to how readings or frequencies are packed, or a file added or renamed). A rebuild that only changes the readings keeps the same number.

Keys in a `.keys` file are sorted by UTF-16 code unit. A reader that binary-searches them has to compare in the same order. Comparing by Unicode scalar or by grapheme cluster gives a different order for characters outside the Basic Multilingual Plane, such as the CJK Extension B characters in the `full` tier.

## The conformance file

The file is JSON. Its top level holds five fields:

| Field        | Meaning                                                                  |
| ------------ | ------------------------------------------------------------------------ |
| `format`     | The version of this file's layout, raised when a field changes meaning   |
| `pinyinjs`   | The pinyinjs version that wrote it                                       |
| `dataFormat` | The data format version of the files it was written against              |
| `offsets`    | The unit every position in an output is counted in, currently `"utf-16"` |
| `suites`     | The suites, in a fixed order                                             |

Each suite makes one call over many inputs:

```json
{
  "name": "convert",
  "call": "convert(dictionary, args[0], args[1])",
  "tier": "full",
  "cases": [
    { "args": ["你好", { "notation": "numbers" }], "output": "ni3 hao3" }
  ]
}
```

`call` is the JavaScript expression each case evaluates. `args` are the arguments that follow the dictionary, script tables or reverse index the function takes. `tier` names the dictionary tier the call used, and is `null` for a call that takes no dictionary. `output` is the return value as JSON.

The suites cover these areas:

- Conversion of the gold corpus (`test/fixtures/gold/gold-cases.ts`) and a set of mixed texts, with each `ConvertOptions` field varied one at a time, on all three tiers.
- Conversion of single words. Every `core` key, every fifth `standard` key and every fiftieth `full` key.
- Segmenting, slugs, HTML output, Wade-Giles and the other transcription systems, and script conversion, over the same texts.
- Matching and checking, with pinyinjs's own conversion typed back as it is, without tones and run together.
- Candidates and homophones from the reverse index.
- Every syllable in the dictionary in every tone, written in each notation and transcription system, and read back.
- Numbers, percentages and fractions in hanzi, with each `NumeralOptions` field varied.

A suite stands alone. An implementation that has not ported a function yet can skip its suites and report them as skipped.

### Comparing outputs

Compare `output` as JSON values, with three rules:

- `null` stands for `undefined`. A property pinyinjs set to `undefined` appears with the value `null`. A property pinyinjs left out is missing from the object.
- Positions (`at`, `length` and the ranges `match` returns) count UTF-16 code units, the way JavaScript string indices do. An API that counts Unicode scalars or grapheme clusters has to convert before comparing. The difference shows on characters outside the Basic Multilingual Plane and on pinyin written with combining tone marks.
- Numbers are IEEE 754 doubles, and an equality test on the parsed values is enough.

The file records behaviour and makes no claim about correctness. Where pinyinjs reads a word wrong, the file holds the wrong reading. A fix to pinyinjs changes the file in the next release, and another implementation picks the fix up by moving its pin and porting whatever then fails.

### Writing it locally

```console
$ pnpm conformance conformance.json
```

The second argument sets the version recorded in the file. It defaults to the version in `package.json`. The release workflow runs the same command with the version it is about to publish. The file has one case per line, and `diff` between two versions' files shows which cases changed.

<!-- card
```console
$ gh release download "v$VERSION" \
    --pattern conformance.json
$ jq -c '.suites[0].cases[0]' conformance.json
{"args":["你好",{}],"output":"nǐ hǎo"}
```
-->
