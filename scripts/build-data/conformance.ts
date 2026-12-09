/**
 * Write what pinyinjs returns for a fixed set of inputs, as JSON, for other
 * implementations to test themselves against.
 *
 *   pnpm conformance [output path] [version]
 *
 * The output path defaults to `conformance.json`, and the version to the one in
 * package.json. The release workflow passes the version it is about to publish,
 * and attaches the file to the GitHub Release beside the data files. See
 * docs/conformance/.
 *
 * The file records behaviour, not correctness: where pinyinjs is wrong, so is
 * the file, and fixing pinyinjs changes it.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Dictionary } from "../../src/dictionary/dictionary.js";
import { fileSource } from "../../src/dictionary/node-source.js";
import {
  DATA_FORMAT,
  loadDictionary,
  loadScriptTables,
} from "../../src/dictionary/source.js";
import { TIERS, type Tier } from "../../src/dictionary/tiers.js";
import { ReverseIndex } from "../../src/search/reverse-index.js";
import { conformanceSuites } from "./conformance-suites.js";
import { DATA_DIR } from "./sources.js";

/**
 * The version of the layout of the conformance file itself.
 *
 * Raise it when a reader of the old layout would misread the new one: a field
 * renamed, removed or given a new meaning. Adding a suite leaves it alone.
 */
const CONFORMANCE_FORMAT = 1;

/**
 * A value as JSON, refusing anything JSON would quietly lose.
 *
 * `JSON.stringify` writes a Map or a Set as `{}` and drops a function without
 * a word, which here would publish an expected output of nothing. Failing the
 * run is better than that. `undefined` becomes `null`, so that a property
 * pinyinjs set to `undefined` is present in the file rather than missing.
 */
function toJson(value: unknown): string {
  return JSON.stringify(value, (key, field: unknown) => {
    if (field instanceof Map || field instanceof Set) {
      throw new TypeError(`${key} is a ${field.constructor.name}`);
    }
    if (typeof field === "function") {
      throw new TypeError(`${key} is a function`);
    }
    // JSON has a null and no undefined, and a reader should see the property.
    // oxlint-disable-next-line unicorn/no-null
    return field === undefined ? null : field;
  });
}

/**
 * Every key of a tier, in the order the tier stores them.
 */
async function keysOf(tier: Tier): Promise<readonly string[]> {
  const blob = await readFile(path.join(DATA_DIR, `${tier}.keys`), "utf8");
  return blob.split("\n").filter((key) => key !== "");
}

const outputArgument = process.argv[2];
const versionArgument = process.argv[3];
const output = path.resolve(outputArgument ?? "conformance.json");
const version =
  versionArgument ??
  (
    JSON.parse(
      await readFile(path.join(DATA_DIR, "..", "package.json"), "utf8"),
    ) as { readonly version: string }
  ).version;

const source = fileSource(DATA_DIR);
const loaded = await Promise.all(
  TIERS.map(
    async (tier) => [tier, await loadDictionary(source, tier)] as const,
  ),
);
const dictionaries = Object.fromEntries(loaded) as Record<Tier, Dictionary>;
const keys = Object.fromEntries(
  await Promise.all(
    TIERS.map(async (tier) => [tier, await keysOf(tier)] as const),
  ),
) as Record<Tier, readonly string[]>;

const suites = conformanceSuites({
  dictionaries,
  keys,
  scriptTables: await loadScriptTables(source),
  reverseIndex: ReverseIndex.of(dictionaries.full),
});

/**
 * A suite written one case to a line, so that a diff between two releases'
 * files shows the cases that changed rather than a whole suite on one line.
 */
function suiteJson(suite: (typeof suites)[number]): string {
  const { cases, ...header } = suite;
  const opening = toJson(header).replace(/\}$/u, ',"cases":[');
  return [opening, cases.map((each) => toJson(each)).join(",\n"), "]}"].join(
    "\n",
  );
}

const body = [
  "{",
  `"format":${String(CONFORMANCE_FORMAT)},`,
  `"pinyinjs":${toJson(version)},`,
  `"dataFormat":${String(DATA_FORMAT)},`,
  `"offsets":"code-points",`,
  `"suites":[`,
  suites.map((suite) => suiteJson(suite)).join(",\n"),
  "]}",
  "",
].join("\n");

await writeFile(output, body);

const cases = suites.reduce((total, suite) => total + suite.cases.length, 0);
process.stderr.write(
  `wrote ${String(suites.length)} suites, ${String(cases)} cases, ${String(Math.round(body.length / 1024))} KB to ${output}\n`,
);
